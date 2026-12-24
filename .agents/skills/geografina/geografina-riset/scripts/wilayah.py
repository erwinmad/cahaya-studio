"""Impor dan periksa aset wilayah GeografIna yang dipakai secara lokal."""

import argparse
from collections import Counter, defaultdict
from datetime import datetime, timezone
import fcntl
import json
from math import isfinite
import os
from pathlib import Path
import re
import shutil
import subprocess
import tarfile
import tempfile
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[5]
DATA = ROOT / "props/geografina/wilayah"
CACHE = ROOT / ".cache/geografina"
BRANCHES = {"wilayah": "master", "wilayah_boundaries": "main", "wilayah_logo": "main"}
LEVELS = ("provinsi", "kab-kota", "kecamatan", "desa-kelurahan")
CODE = r"\d{2}(?:\.\d{2}(?:\.\d{2}(?:\.\d{4})?)?)?"
SQL_STRING = r"'((?:[^'\\]|\\.|'')*)'"
CODE_ROW = re.compile(rf"^\s*\('({CODE})',\s*{SQL_STRING}\)[,;]", re.M)
BOUNDARY_ROW = re.compile(rf"\('({CODE})',\s*{SQL_STRING},\s*[^,]+,\s*[^,]+,\s*'([^']*)'\)")
BOUNDARY_START = re.compile(rf"\('({CODE})',")
BOUNDARY_FILE = re.compile(r"db/(?:prov|kab|kec|kel/\d{2})/[^/]+\.sql")
LOGO = re.compile(r"(?:prov/img/(\d{2})|kab/(\d{2})/img/(\2\.\d{2}))\.png")
THUMBNAIL = re.compile(r"(?:prov/thumbs/(\d{2})|kab/(\d{2})/thumbs/(\2\.\d{2}))_thumbs\.png")
PNG_HEADER = b"\x89PNG\r\n\x1a\n"
PNG_END = b"\x00\x00\x00\x00IEND\xaeB\x60\x82"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, value, pretty=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    separators = None if pretty else (",", ":")
    path.write_text(json.dumps(value, ensure_ascii=False, allow_nan=False,
                               indent=2 if pretty else None, separators=separators) + "\n",
                    encoding="utf-8")


def github(url):
    return urlopen(Request(url, headers={"User-Agent": "GeografIna-asset-import"}), timeout=90)


def download(url, path):
    if path.is_file():
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(path.name + ".part")
    for attempt in range(3):
        try:
            with github(url) as response, partial.open("wb") as output:
                content_length = response.headers.get("Content-Length")
                shutil.copyfileobj(response, output)
            expected_size = int(content_length or 0)
            if expected_size and partial.stat().st_size != expected_size:
                raise OSError(f"Unduhan terpotong untuk {url}.")
            partial.replace(path)
            return path
        except OSError as error:
            partial.unlink(missing_ok=True)
            permanent = isinstance(error, HTTPError) and error.code < 500 and error.code != 429
            if permanent or attempt == 2:
                raise
            time.sleep(attempt + 1)


def sql_name(value):
    return re.sub(r"\\(['\\])", r"\1", value).replace("''", "'")


def read_codes(path):
    index = {}
    for code, name in CODE_ROW.findall(path.read_text(encoding="utf-8-sig")):
        if code in index:
            raise ValueError(f"Kode ganda dalam indeks wilayah: {code}")
        index[code] = sql_name(name)
    if not index:
        raise ValueError("Indeks kode wilayah kosong.")
    for code in index:
        if "." in code and code.rsplit(".", 1)[0] not in index:
            raise ValueError(f"Kode induk tidak ditemukan untuk {code}.")
    return dict(sorted(index.items()))


def signed_area(ring):
    origin_x, origin_y = ring[0]
    return sum((x1 - origin_x) * (y2 - origin_y) - (x2 - origin_x) * (y1 - origin_y)
               for (x1, y1), (x2, y2) in zip(ring, ring[1:]))


def valid_position(point):
    longitude, latitude = point
    return (isfinite(longitude) and isfinite(latitude)
            and -180 <= longitude <= 180 and -90 <= latitude <= 90)


def normalize_ring(source, exterior, changes):
    # Sumber menggunakan [lintang, bujur]. GeoJSON menggunakan [bujur, lintang].
    ring = [[longitude, latitude] for latitude, longitude in source]
    if any(not valid_position(point) for point in ring):
        raise ValueError("Koordinat di luar rentang GeoJSON.")
    if not ring:
        changes["cincin_degenerat"] += 1
        return None
    if ring[0] != ring[-1]:
        ring.append(ring[0])
        changes["cincin_ditutup"] += 1
    area = signed_area(ring)
    if len(ring) < 4 or area == 0:
        changes["cincin_degenerat"] += 1
        return None
    if (area > 0) != exterior:
        ring.reverse()
    return ring


def convert_path(value, changes):
    path = json.loads(value) if value else None
    if not path:
        return None, False
    if isinstance(path[0][0], (int, float)):
        polygons = [[path]]
    else:
        polygons = path if isinstance(path[0][0][0], list) else [path]
    valid = []
    for exterior, *interiors in polygons:
        ring = normalize_ring(exterior, True, changes)
        if ring is None:
            changes["poligon_degenerat"] += 1
            continue
        holes = [normalize_ring(interior, False, changes) for interior in interiors]
        valid.append([ring, *(hole for hole in holes if hole is not None)])
    if not valid:
        return None, False
    if len(valid) == 1:
        exterior = valid[0][0]
        longitudes, latitudes = zip(*exterior)
        rectangle = len(valid[0]) == 1 and len(exterior) == 5 and len(set(longitudes)) == len(set(latitudes)) == 2
        return {"type": "Polygon", "coordinates": valid[0]}, rectangle
    return {"type": "MultiPolygon", "coordinates": valid}, False


def group_filename(code):
    level = code.count(".")
    if level == 3:
        return f"desa-kelurahan/{code[:2]}/{code[:5]}.geojson"
    return "provinsi.geojson" if level == 0 else f"{LEVELS[level]}/{code[:2]}.geojson"


def build_geojson(files, index, destination):
    seen = set()
    changes = Counter()
    for file, payload in files:
        groups = defaultdict(list)
        text = payload.decode("utf-8-sig")
        expected_rows = len(BOUNDARY_START.findall(text))
        rows = BOUNDARY_ROW.findall(text)
        if not rows or len(rows) != expected_rows:
            raise ValueError(f"Ada baris batas yang gagal dibaca di {file}.")
        for code, _, path in rows:
            if code not in index or code in seen:
                raise ValueError(f"Kode geometri tidak dikenal atau ganda: {code}")
            seen.add(code)
            try:
                geometry, rectangle = convert_path(path, changes)
            except (ValueError, TypeError, IndexError) as error:
                raise ValueError(f"Geometri {code} gagal dikonversi: {error}") from error
            if geometry is None:
                continue
            properties = {"kode": code, "nama": index[code]}
            if rectangle:
                properties["catatan_batas"] = "Geometri sumber berbentuk kotak indikatif."
            groups[group_filename(code)].append({
                "type": "Feature", "id": code, "properties": properties, "geometry": geometry,
            })
        for filename, features in groups.items():
            geojson = destination / "geojson" / filename
            if geojson.is_file():
                features.extend(read_json(geojson)["features"])
            write_json(geojson, {"type": "FeatureCollection", "features": sorted(features, key=lambda f: f["id"])})
    return changes


def logo_identity(path):
    match = LOGO.fullmatch(path)
    if match:
        return "asli", match[1] or match[3]
    match = THUMBNAIL.fullmatch(path)
    if match:
        return "thumbnail", match[1] or match[3]
    return None


def archive_files(file, matches):
    found = set()
    try:
        with tarfile.open(file, "r|gz") as archive:
            for entry in archive:
                path = entry.name.partition("/")[2]
                if not entry.isfile() or not matches(path):
                    continue
                with archive.extractfile(entry) as source:
                    data = source.read()
                if path in found or len(data) != entry.size:
                    raise ValueError(f"Berkas hulu tidak utuh atau ganda: {path}")
                found.add(path)
                yield path, data
        if not found:
            raise ValueError(f"Berkas yang dibutuhkan tidak ada dalam {file.name}.")
    except (tarfile.ReadError, EOFError):
        file.unlink(missing_ok=True)
        raise


def unpack_logos(files, destination):
    for path, data in files:
        if not data.startswith(PNG_HEADER) or not data.endswith(PNG_END):
            raise ValueError(f"PNG hulu tidak utuh: {path}")
        output = destination / "logo" / path
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(data)


def collect_sources():
    sources = {}
    for repo, branch in BRANCHES.items():
        url = f"https://github.com/cahyadsn/{repo}"
        result = subprocess.run(["git", "ls-remote", "--exit-code", f"{url}.git", f"refs/heads/{branch}"],
                                capture_output=True, check=True, text=True, timeout=45,
                                env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
        commit, _, _ = result.stdout.partition("\t")
        if not re.fullmatch(r"[a-f0-9]{40}", commit):
            raise ValueError(f"Commit sumber tidak terbaca: {url}")
        sources[repo] = {"url": url, "commit": commit,
                         "lisensi_repositori": f"lisensi/{repo}.txt"}
    return sources


def import_assets(destination, sources):
    def fetch(repo, path):
        commit = sources[repo]["commit"]
        raw = f"https://raw.githubusercontent.com/cahyadsn/{repo}/{commit}/{path}"
        return download(raw, CACHE / "sumber" / repo / commit / path)

    def tarball(repo, filename):
        commit = sources[repo]["commit"]
        return download(f"https://codeload.github.com/cahyadsn/{repo}/tar.gz/{commit}",
                        CACHE / "sumber" / repo / commit / filename)

    original_files = []
    datasets = archive_files(tarball("wilayah", "wilayah.tar.gz"), re.compile(r"db/[^/]+\.sql").fullmatch)
    for path, payload in datasets:
        relative = Path("data-sumber") / Path(path).name
        (destination / relative).parent.mkdir(parents=True, exist_ok=True)
        (destination / relative).write_bytes(payload)
        original_files.append(relative.as_posix())
    index = read_codes(destination / "data-sumber/wilayah.sql")
    write_json(destination / "indeks.json", index, pretty=True)

    boundaries = archive_files(tarball("wilayah_boundaries", "boundaries.tar.gz"), BOUNDARY_FILE.fullmatch)
    changes = build_geojson(boundaries, index, destination)
    for repo, source in sources.items():
        path = destination / source["lisensi_repositori"]
        path.parent.mkdir(exist_ok=True)
        shutil.copyfile(fetch(repo, "LICENSE"), path)
        if repo != "wilayah_logo":
            readme = fetch(repo, "README.md").read_text(encoding="utf-8-sig")
            rule = re.search(r"Kepmendagri\s+(?:(?:No\.?|Nomor)\s+)?([\d.-]+\s+Tahun\s+\d{4})", readme, re.I)
            if rule:
                source["rujukan"] = f"Kepmendagri No. {rule[1]}"

    unpack_logos(archive_files(tarball("wilayah_logo", "logo.tar.gz"), logo_identity), destination)
    manifest = {
        "diambil_pada": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sumber": sources,
        "catatan_geometri": "Batas disederhanakan oleh repositori sumber. Koordinat ditulis sebagai bujur, lintang.",
        "normalisasi_geometri": dict(sorted(changes.items())),
        "data_sumber_wilayah": sorted(original_files),
        **inspect_data(destination, index),
    }
    write_json(destination / "manifest.json", manifest, pretty=True)


def polygons(geometry):
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    if geometry["type"] == "MultiPolygon":
        return geometry["coordinates"]
    raise ValueError(f"Jenis batas tidak didukung: {geometry['type']}")


def inspect_data(directory, index):
    found = set()
    rectangles = 0
    files = sorted((directory / "geojson").rglob("*.geojson"))
    for file in files:
        collection = read_json(file)
        if collection["type"] != "FeatureCollection" or not collection["features"]:
            raise ValueError(f"Koleksi kosong atau salah format: {file.name}")
        for feature in collection["features"]:
            code = feature["id"]
            properties = feature["properties"]
            if (code in found or code not in index or feature["type"] != "Feature"
                    or properties["kode"] != code or properties["nama"] != index[code]
                    or file.relative_to(directory / "geojson").as_posix() != group_filename(code)):
                raise ValueError(f"Fitur atau lokasi GeoJSON tidak cocok: {code}")
            if "catatan_batas" in properties:
                rectangles += 1
            shapes = polygons(feature["geometry"])
            if not shapes:
                raise ValueError(f"Geometri kosong: {code}")
            for polygon in shapes:
                if not polygon:
                    raise ValueError(f"Poligon kosong: {code}")
                for i, ring in enumerate(polygon):
                    if (len(ring) < 4 or ring[0] != ring[-1]
                            or any(not valid_position(point) for point in ring)
                            or (signed_area(ring) <= 0 if i == 0 else signed_area(ring) >= 0)):
                        raise ValueError(f"Cincin tidak valid: {code}")
            found.add(code)
    counts = Counter(LEVELS[code.count(".")] for code in found)
    if set(counts) != set(LEVELS):
        raise ValueError("Paket GeoJSON harus memuat semua tingkat wilayah.")
    logo_codes = {"asli": set(), "thumbnail": set()}
    for file in (directory / "logo").rglob("*.png"):
        logo = logo_identity(file.relative_to(directory / "logo").as_posix())
        if logo is None or logo[1] in logo_codes[logo[0]]:
            raise ValueError(f"Jalur logo tidak valid atau ganda: {file.name}")
        with file.open("rb") as source:
            if source.read(8) != PNG_HEADER or file.stat().st_size < 20:
                raise ValueError(f"PNG tidak valid: {file.name}")
            source.seek(-len(PNG_END), 2)
            if source.read() != PNG_END:
                raise ValueError(f"PNG terpotong: {file.name}")
        logo_codes[logo[0]].add(logo[1])
    if not all(logo_codes.values()):
        raise ValueError("Paket logo lokal harus memuat PNG asli dan thumbnail.")
    expected_logos = {code for code in index if code.count(".") < 2}
    return {"jumlah_geometri": {level: counts[level] for level in LEVELS},
            "jumlah_geometri_kotak_indikatif": rectangles,
            "jumlah_logo_png": len(logo_codes["asli"]), "jumlah_thumbnail": len(logo_codes["thumbnail"]),
            "tanpa_geometri": sorted(index.keys() - found),
            "tanpa_logo": sorted(expected_logos - logo_codes["asli"]),
            "tanpa_thumbnail": sorted(expected_logos - logo_codes["thumbnail"]),
            "logo_tanpa_kode": sorted(set.union(*logo_codes.values()) - expected_logos)}


def check(directory):
    manifest = read_json(directory / "manifest.json")
    index = read_json(directory / "indeks.json")
    report = inspect_data(directory, index)
    if any(report[key] != manifest[key] for key in report):
        raise ValueError("Isi paket aset berbeda dari manifest.")
    for source in manifest["sumber"].values():
        if not (directory / source["lisensi_repositori"]).is_file():
            raise ValueError("Berkas lisensi sumber hilang.")
    for relative in manifest["data_sumber_wilayah"]:
        if not (directory / relative).is_file():
            raise ValueError(f"Berkas data sumber hilang: {relative}")
    return manifest


def fetch_latest(update):
    CACHE.mkdir(parents=True, exist_ok=True)
    DATA.parent.mkdir(parents=True, exist_ok=True)
    with (CACHE / "impor.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        has_manifest = (DATA / "manifest.json").is_file()
        if has_manifest and not update:
            return check(DATA)
        if not has_manifest and DATA.exists() and any(DATA.iterdir()):
            raise ValueError(f"{DATA} berisi berkas tanpa manifest. Pilih lokasi yang tersedia.")
        sources = collect_sources()
        with tempfile.TemporaryDirectory(prefix=".impor-", dir=DATA.parent) as temporary:
            staged = Path(temporary) / "wilayah"
            import_assets(staged, sources)
            manifest = read_json(staged / "manifest.json")
            previous = Path(temporary) / "sebelumnya"
            try:
                if DATA.exists():
                    DATA.rename(previous)
                staged.rename(DATA)
            except (OSError, KeyboardInterrupt):
                if previous.exists() and not DATA.exists():
                    previous.rename(DATA)
                raise
        return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    importer = commands.add_parser("unduh", help="Siapkan salinan aset wilayah.")
    importer.add_argument("--perbarui", action="store_true", help="Impor versi hulu dan ganti salinan lokal.")
    commands.add_parser("cek", help="Validasi data lokal terhadap manifest.")
    search = commands.add_parser("cari", help="Cari kode dan nama di indeks lokal.")
    search.add_argument("kata_kunci")
    args = parser.parse_args()
    try:
        if args.action == "cari":
            index = read_json(DATA / "indeks.json")
            query = args.kata_kunci.casefold()
            matches = ([(query, index[query])] if query in index else
                       [(code, name) for code, name in index.items() if query in name.casefold()])
            if not matches:
                raise SystemExit(f"Wilayah tidak ditemukan: {args.kata_kunci}")
            for code, name in matches:
                print(f"{code}\t{name}")
            return
        manifest = fetch_latest(args.perbarui) if args.action == "unduh" else check(DATA)
    except (OSError, ValueError, KeyError, EOFError, tarfile.TarError, subprocess.SubprocessError) as error:
        raise SystemExit(f"Aset wilayah gagal diproses: {error}") from error
    counts = ", ".join(f"{name} {count}" for name, count in manifest["jumlah_geometri"].items())
    print(f"{DATA}: {counts}, {manifest['jumlah_logo_png']} logo PNG, {manifest['jumlah_thumbnail']} thumbnail")
    for field in ("tanpa_geometri", "tanpa_logo", "tanpa_thumbnail", "logo_tanpa_kode"):
        if manifest[field]:
            print(f"{field.replace('_', ' ').capitalize()}: {', '.join(manifest[field])}")


if __name__ == "__main__":
    main()
