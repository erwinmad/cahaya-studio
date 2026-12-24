"""Buat peta PNG GeografIna dari GeoJSON yang sudah tersedia secara lokal."""

import argparse
from functools import lru_cache
from math import cos, radians
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from wilayah import DATA, group_filename, polygons, read_json, valid_position


INK = "#142e32"
MUTED = "#435d60"
PAPER = "#faf8f1"
WATER = "#e4eff1"
LAND = "#d1ded6"
BORDER = "#8a9f96"
FOCUS = "#16706c"
SUBDIVISION = "#a7e0d3"
PIN = "#a33b22"


@lru_cache(maxsize=None)
def font(size, bold=False):
    fonts = (["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "DejaVuSans-Bold.ttf"] if bold
             else ["/System/Library/Fonts/Supplemental/Arial.ttf", "DejaVuSans.ttf"])
    for face in fonts:
        try:
            return ImageFont.truetype(face, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


@lru_cache(maxsize=None)
def features(filename):
    return read_json(DATA / "geojson" / filename)["features"]


def positions(shape):
    for polygon in polygons(shape["geometry"]):
        yield from polygon[0]


def fit_projection(geometries, points, size, padding):
    places = [position for feature in geometries for position in positions(feature)]
    places.extend(points)
    west, east = min(p[0] for p in places), max(p[0] for p in places)
    south, north = min(p[1] for p in places), max(p[1] for p in places)
    longitude, latitude = (west + east) / 2, (south + north) / 2
    ratio = cos(radians(latitude))
    width, height = size
    scale = min((width - 2 * padding) / max((east - west) * ratio, 1e-6),
                (height - 2 * padding) / max(north - south, 1e-6))

    def project(point):
        return (width / 2 + (point[0] - longitude) * ratio * scale,
                height / 2 - (point[1] - latitude) * scale)

    return project


def paint(image, shapes, project, fill, stroke, width=1):
    draw = ImageDraw.Draw(image)
    for feature in shapes:
        for polygon in polygons(feature["geometry"]):
            exterior, *holes = [[project(point) for point in ring] for ring in polygon]
            if fill and not holes:
                draw.polygon(exterior, fill=fill)
            elif fill:
                mask = Image.new("L", image.size)
                stencil = ImageDraw.Draw(mask)
                stencil.polygon(exterior, fill=255)
                for hole in holes:
                    stencil.polygon(hole, fill=0)
                image.paste(fill, mask=mask)
            for ring in (exterior, *holes):
                draw.line(ring, fill=stroke, width=width)


def load_markers(path):
    if not path:
        return []
    data = read_json(path)
    if not isinstance(data, list):
        raise ValueError("Berkas titik harus memuat daftar nama, bujur, dan lintang.")
    markers = []
    for index, record in enumerate(data, start=1):
        point = (record["bujur"], record["lintang"])
        if not str(record["nama"]).strip() or not valid_position(point):
            raise ValueError(f"Titik {index} tidak memiliki nama atau koordinat yang valid.")
        markers.append(point)
    return markers


def draw_markers(image, markers, project):
    draw = ImageDraw.Draw(image)
    labels = []
    offsets = [(0, 0), (24, -27), (-24, -27), (24, 27), (-24, 27), (0, -43), (0, 43)]
    for point in markers:
        x, y = project(point)
        for dx, dy in offsets:
            label = (x + dx, y + dy)
            if all((label[0] - cx) ** 2 + (label[1] - cy) ** 2 > 30 ** 2 for cx, cy in labels):
                break
        labels.append(label)
        draw.line((x, y, *label), fill=PIN, width=2)
        draw.ellipse((x - 4, y - 4, x + 4, y + 4), fill=PIN)
    for number, (x, y) in enumerate(labels, start=1):
        draw.ellipse((x - 14, y - 14, x + 14, y + 14), fill=PIN, outline=PAPER, width=2)
        draw.text((x, y), str(number), fill=PAPER, font=font(15, True), anchor="mm")


def render_panel(size, extent, provinces, peers, chosen, subdivisions, markers, *, inset=False):
    image = Image.new("RGB", size, WATER)
    project = fit_projection(extent, markers, size, 15 if inset else 72)
    paint(image, provinces, project, LAND, BORDER)
    paint(image, peers, project, LAND, BORDER)
    paint(image, chosen, project, FOCUS, "#0e504d", width=1 if inset else 3)
    paint(image, subdivisions, project, None, SUBDIVISION)
    if markers:
        draw_markers(image, markers, project)
    if not inset:
        draw = ImageDraw.Draw(image)
        draw.rounded_rectangle((16, 16, 67, 94), radius=10, fill=PAPER)
        draw.text((42, 29), "U", fill=INK, font=font(16, True), anchor="mt")
        draw.polygon([(42, 49), (31, 78), (42, 70), (53, 78)], fill=FOCUS)
    return image


def grouped_features(codes):
    return [feature for file in sorted({group_filename(code) for code in codes}) for feature in features(file)]


def render(codes, national, title, markers, detailed):
    index = read_json(DATA / "indeks.json")
    for code in codes:
        if code not in index:
            raise ValueError(f"Kode wilayah tidak terdaftar: {code}")
    provinces = features("provinsi.geojson")
    peers = grouped_features(codes)
    chosen = [feature for feature in peers if feature["id"] in codes]
    if missing := set(codes) - {feature["id"] for feature in chosen}:
        raise ValueError(f"Geometri lokal tidak tersedia untuk: {', '.join(sorted(missing))}")
    single = codes[0] if len(codes) == 1 else None
    prov_codes = {code[:2] for code in codes}
    chosen_provinces = [feature for feature in provinces if feature["id"] in prov_codes]
    context_is_province = len(prov_codes) == 1 and all("." in code for code in codes) and not national
    context_name = index[next(iter(prov_codes))] if context_is_province else "Indonesia"
    context_extent = chosen_provinces if context_is_province else provinces
    context_focus = chosen if context_is_province else chosen_provinces
    subdivisions = []
    if detailed and single and single.count(".") < 2 and not national:
        level = "kecamatan" if "." in single else "kab-kota"
        subdivisions = [feature for feature in features(f"{level}/{single[:2]}.geojson")
                        if feature["id"].startswith(f"{single}.")]

    image = Image.new("RGB", (1080, 1260), PAPER)
    draw = ImageDraw.Draw(image)
    title = title or (index[single] if single else "Indonesia" if not codes else "Wilayah di Indonesia")
    size = 58
    while size > 23 and draw.textlength(title, font=font(size, True)) > 980:
        size -= 2
    if draw.textlength(title, font=font(size, True)) > 980:
        raise ValueError("Judul peta terlalu panjang. Pilih judul yang lebih pendek.")
    draw.text((48, 52), title, fill=INK, font=font(size, True), anchor="lt")
    draw.text((50, 128), "Peta wilayah administrasi", fill=MUTED, font=font(27), anchor="lt")

    extent = provinces if national or not chosen else chosen
    image.paste(render_panel((984, 730), extent, provinces, peers, chosen, subdivisions, markers), (48, 184))
    draw = ImageDraw.Draw(image)
    draw.rectangle((48, 184, 1031, 913), outline=BORDER)
    if chosen and not national:
        draw.text((48, 946), f"Lokasi di {context_name}", fill=INK, font=font(22, True), anchor="lt")
        image.paste(render_panel((368, 198), context_extent, provinces, peers, context_focus, [], [], inset=True), (48, 981))
        draw.rectangle((48, 981, 415, 1178), outline=BORDER)

    legend_x = 470 if chosen and not national else 48
    items = [(FOCUS, "Wilayah yang disorot")] if chosen else [(LAND, "Wilayah administrasi Indonesia")]
    if subdivisions:
        label = "Batas kecamatan" if "." in single else "Batas kabupaten dan kota"
        items.append((SUBDIVISION, label))
    if markers:
        items.append((PIN, "Nomor lokasi mengikuti daftar di README"))
    draw.text((legend_x, 946), "Keterangan", fill=INK, font=font(22, True), anchor="lt")
    for row, (color, label) in enumerate(items):
        y = 992 + 44 * row
        draw.rounded_rectangle((legend_x, y, legend_x + 25, y + 22), radius=4, fill=color, outline=BORDER)
        draw.text((legend_x + 40, y), label, fill=MUTED, font=font(22), anchor="lt")

    snapshot = read_json(DATA / "manifest.json")["sumber"]["wilayah_boundaries"]["commit"][:8]
    provenance = "Ada geometri kotak indikatif" if any("catatan_batas" in feature["properties"]
                                                       for feature in chosen) else "Batas disederhanakan"
    draw.line((48, 1204, 1031, 1204), fill=BORDER)
    draw.text((48, 1220), f"{provenance} · cahyadsn/wilayah_boundaries · {snapshot}",
              fill=MUTED, font=font(18), anchor="lt")
    return image


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--kode", action="append", default=[], help="Kode wilayah. Bisa diulang.")
    parser.add_argument("--nasional", action="store_true", help="Tampilkan seluruh Indonesia.")
    parser.add_argument("--judul", help="Judul pada gambar peta.")
    parser.add_argument("--titik", type=Path, help="JSON berisi daftar nama, bujur dan lintang.")
    parser.add_argument("--tanpa-rincian", action="store_true", help="Sembunyikan batas wilayah di dalam objek utama.")
    parser.add_argument("--out", type=Path, required=True, help="Lokasi PNG hasil.")
    args = parser.parse_args()
    if not args.kode and not args.nasional:
        parser.error("Gunakan --kode atau --nasional.")
    if args.out.suffix.lower() != ".png":
        parser.error("Berkas keluaran harus berupa .png.")
    try:
        image = render(list(dict.fromkeys(args.kode)), args.nasional, args.judul,
                       load_markers(args.titik), not args.tanpa_rincian)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        image.save(args.out, format="PNG", optimize=True)
    except (OSError, ValueError, TypeError, KeyError) as error:
        raise SystemExit(f"Peta gagal dibuat: {error}") from error
    print(args.out)


if __name__ == "__main__":
    main()
