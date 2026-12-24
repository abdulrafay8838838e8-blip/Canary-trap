"""Builds the map and globe geometry used by the frontend.

Usage: python tools/build_geo.py <folder with source data>

Sources (all public domain):
  Natural Earth 1:10m countries, Pakistan point of view   ne_10m_admin_0_countries_pak.geojson
  Natural Earth 1:10m rivers                              ne_10m_rivers_lake_centerlines.geojson
  Natural Earth 1:50m countries                           ne_50m_admin_0_countries.geojson
  NOAA ETOPO 20-minute elevation grid                     etopo20.gz

Writes frontend/src/data/geo/pakistan.json and frontend/public/geo/globe.bin
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import mapbox_earcut as earcut
import numpy as np
from contourpy import contour_generator, FillType
from scipy.ndimage import gaussian_filter, map_coordinates
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box, shape
from shapely.ops import linemerge, unary_union

SRC = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
LEVELS = [None, 260, 650, 1250, 2000, 2900, 3900, 4800]


def load(name):
    return json.loads((SRC / name).read_text())["features"]


def polygons(geom):
    if geom.is_empty:
        return []
    if isinstance(geom, Polygon):
        return [geom]
    return [g for g in getattr(geom, "geoms", []) for g in polygons(g)]


# ---------- elevation ----------
values = np.array(gzip.open(SRC / "etopo20.gz", "rt").read().split(), float).reshape(540, 1081)


def elevation(lon, lat):
    col = (np.mod(lon - 20, 360)) * 3
    row = (lat + 89.8333333) * 3
    return map_coordinates(values, [row, col], order=3, mode="nearest")


def noise(lon, lat, seed):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(lon)
    for octave in range(4):
        grid = rng.standard_normal((160, 160))
        freq = 0.9 * 2 ** octave
        out += map_coordinates(grid, [(lat - 18) * freq % 159, (lon - 58) * freq % 159],
                               order=3, mode="wrap") / 1.7 ** octave
    return out


def contour(lon, lat, z, level, keep):
    gen = contour_generator(lon, lat, z, fill_type=FillType.OuterOffset)
    pts, offs = gen.filled(level, 1e6)
    shapes = []
    for p, o in zip(pts, offs):
        rings = [p[a:b] for a, b in zip(o[:-1], o[1:])]
        poly = Polygon(rings[0], [r for r in rings[1:] if len(r) > 3]).buffer(0)
        if poly.area > keep:
            shapes.append(poly)
    return unary_union(shapes)


# ---------- Pakistan ----------
def project(lon, lat):
    return round(2.1 * (lon - 69.5), 3), round(-2.2 * (lat - 30.2), 3)


def ring(coords):
    return [v for lon, lat in list(coords)[:-1] for v in project(lon, lat)]


def encode(geom, min_area):
    return [[ring(p.exterior.coords)] + [ring(h.coords) for h in p.interiors if Polygon(h).area > min_area]
            for p in polygons(geom) if p.area > min_area]


# Dry ground: Balochistan and the western hills, then Cholistan and Thar.
SAND = [
    Polygon([(60, 24.6), (66.9, 24.9), (67.3, 26.2), (67.7, 27.7), (68.0, 28.5), (69.4, 28.9), (69.9, 30.2),
             (70.1, 31.4), (69.4, 32.2), (60, 33)]),
    Polygon([(74.3, 29.9), (73.1, 29.35), (71.9, 28.9), (70.6, 28.0), (69.4, 27.5), (69.2, 26.4), (69.0, 25.4),
             (69.3, 24.6), (69.4, 23.6), (75, 23.6)]),
]


def soften(poly, rounds=3):
    pts = list(poly.exterior.coords)[:-1]
    for _ in range(rounds):
        pts = [((3 * a[0] + b[0]) / 4, (3 * a[1] + b[1]) / 4) if k == 0 else ((a[0] + 3 * b[0]) / 4, (a[1] + 3 * b[1]) / 4)
               for a, b in zip(pts, pts[1:] + pts[:1]) for k in (0, 1)]
    wobble = [(x + 0.06 * np.sin(y * 9.1) + 0.03 * np.sin(y * 23), y + 0.06 * np.sin(x * 8.3 + 1)) for x, y in pts]
    return Polygon(wobble).buffer(0)


SAND = unary_union([soften(p) for p in SAND])

pak = next(shape(f["geometry"]) for f in load("ne_10m_admin_0_countries_pak.geojson")
           if f["properties"].get("ADM0_A3") == "PAK" or f["properties"].get("ADMIN") == "Pakistan")
pak = unary_union([p for p in polygons(pak) if p.area > 0.02])
border = pak.simplify(0.02)

glon, glat = np.meshgrid(np.arange(59, 81.01, 0.06), np.arange(20, 38.51, 0.06))
height = elevation(glon, glat)
height = height * (1 + 0.10 * noise(glon, glat, 7)) + 60 * noise(glon, glat, 11) * np.clip(height / 900, 0, 1)
height = gaussian_filter(height, 0.7)

boards = []
below = border
for i, level in enumerate(LEVELS):
    if level is None:
        area = border
    else:
        area = contour(glon, glat, height, level, 0.03).intersection(below.buffer(-0.035))
        area = area.buffer(0.03).buffer(-0.06).buffer(0.03).simplify(0.018)
    below = area
    sandy = area.intersection(SAND) if i < 4 else Polygon()
    green = area.difference(SAND.buffer(0)) if i < 4 else area
    boards.append({"level": i, "green": encode(green, 0.01), "sand": encode(sandy, 0.01)})

RIVERS = {"Indus": 1.0, "Jhelum": 0.62, "Chenab": 0.7, "Ravi": 0.55, "Sutlej": 0.66, "Kabul": 0.5, "Panjnad": 0.8}
rivers = []
for name, width in RIVERS.items():
    parts = []
    for f in load("ne_10m_rivers_lake_centerlines.geojson"):
        label = f["properties"].get("name_en") or f["properties"].get("name") or ""
        if label in (name, name + " River") and shape(f["geometry"]).intersects(border):
            parts.append(shape(f["geometry"]).intersection(border))
    lines = []
    for g in parts:
        lines += [g] if isinstance(g, LineString) else [x for x in getattr(g, "geoms", []) if isinstance(x, LineString)]
    if not lines:
        print("no river data for", name)
        continue
    merged = linemerge(lines) if len(lines) > 1 else lines[0]
    for line in ([merged] if isinstance(merged, LineString) else merged.geoms):
        if line.length > 0.25:
            pts = [v for lon, lat in line.simplify(0.015).coords for v in project(lon, lat)]
            rivers.append({"name": name, "width": width, "points": pts})

out = ROOT / "frontend/src/data/geo/pakistan.json"
out.write_text(json.dumps({"boards": boards, "rivers": rivers}, separators=(",", ":")))
print("pakistan.json", out.stat().st_size // 1024, "KB",
      [sum(len(r) // 2 for p in b["green"] + b["sand"] for r in p) for b in boards], len(rivers), "river lines")

# ---------- globe ----------
CELL = 7.5


def globe_layer(geom):
    """Cuts land into small cells so flat triangles hug the sphere, and keeps coast edges for the side walls."""
    verts, tris, walls = [], [], []

    def add(lon, lat):
        verts.append((round(lon * 100), round(lat * 100)))
        return len(verts) - 1

    for poly in polygons(geom):
        for r in [poly.exterior, *poly.interiors]:
            line = LineString(r.coords).segmentize(3)
            for (a, b), (c, d) in zip(line.coords[:-1], line.coords[1:]):
                if min(abs(a), abs(c)) < 179.9 and max(b, d) > -89.5:
                    walls += [add(a, b), add(c, d)]
        x0, y0, x1, y1 = poly.bounds
        for cx in np.arange(np.floor(x0 / CELL) * CELL, x1, CELL):
            for cy in np.arange(np.floor(y0 / CELL) * CELL, y1, CELL):
                for piece in polygons(poly.intersection(box(cx, cy, cx + CELL, cy + CELL))):
                    piece = piece.segmentize(CELL / 2)
                    rings = [np.array(r.coords)[:-1] for r in [piece.exterior, *piece.interiors]]
                    pts = np.vstack(rings)
                    index = earcut.triangulate_float64(pts, np.cumsum([len(r) for r in rings]).astype(np.uint32))
                    base = len(verts)
                    for lon, lat in pts:
                        add(lon, lat)
                    tris += [base + int(i) for i in index]
    return verts, tris, walls


world = [(f["properties"]["ADM0_A3"], shape(f["geometry"]).buffer(0)) for f in load("ne_50m_admin_0_countries.geojson")]
others = unary_union([g for _, g in world]).buffer(0.02).difference(pak.buffer(0.03))
others = unary_union([p for p in polygons(others.simplify(0.09)) if p.area > 0.12])
wlon, wlat = np.meshgrid(np.arange(-180, 180.01, 0.5), np.arange(-60, 84, 0.5))
wz = gaussian_filter(elevation(wlon, wlat), 1.2)
high = [contour(wlon, wlat, wz, lv, 1.2).simplify(0.14).buffer(0).intersection(others.buffer(-0.2)) for lv in (900, 2600)]
pk = [pak.simplify(0.03)] + [contour(glon, glat, height, lv, 0.1).simplify(0.05).buffer(0).intersection(pak.buffer(-0.12))
                             for lv in (900, 2600)]

blob = b""
layers = [globe_layer(g) for g in [others, *high, *pk]]
blob += struct.pack("<I", len(layers))
for verts, tris, walls in layers:
    blob += struct.pack("<III", len(verts), len(tris), len(walls))
for verts, tris, walls in layers:
    blob += np.array(tris, "<u4").tobytes() + np.array(walls, "<u4").tobytes() + np.array(verts, "<i2").tobytes()
dest = ROOT / "frontend/public/geo/globe.bin"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_bytes(blob)
print("globe.bin", len(blob) // 1024, "KB, gz", len(gzip.compress(blob)) // 1024, "KB", [(len(v), len(t) // 3) for v, t, _ in layers])
