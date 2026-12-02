"""
Clips Natural Earth land (public domain) to a lon/lat box for the hex-map editor's real-map mode.

Download ne_10m_land.geojson and ne_10m_minor_islands.geojson from
https://github.com/nvkelso/natural-earth-vector/tree/master/geojson, then:

  python3 -I clip.py ne_10m_land.geojson ne_10m_minor_islands.geojson indonesia-philippines.json

Keeps outer rings only (lakes don't matter at board scale), Douglas-Peucker to ~450m, 3 decimals.
"""
import json, sys
BOX = (114.0, -12.0, 136.0, 15.0)  # lon min, lat min, lon max, lat max
TOL = 0.004
MIN_AREA = 2e-5

def clip(ring):
    x0, y0, x1, y1 = BOX
    planes = [(lambda p: p[0] - x0, 0, x0), (lambda p: x1 - p[0], 0, x1), (lambda p: p[1] - y0, 1, y0), (lambda p: y1 - p[1], 1, y1)]
    out = ring
    for side, axis, at in planes:
        inp, out = out, []
        for k, cur in enumerate(inp):
            prev = inp[k - 1]
            sc, sp = side(cur), side(prev)
            if (sc >= 0) != (sp >= 0):
                t = (at - prev[axis]) / (cur[axis] - prev[axis])
                out.append((prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])))
            if sc >= 0:
                out.append(cur)
        if not out:
            return out
    return out

def dp(pts, tol):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay
        n = (dx * dx + dy * dy) ** 0.5
        best, bi = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * (px - ax) - dx * (py - ay)) / n if n else ((px - ax) ** 2 + (py - ay) ** 2) ** 0.5
            if d > best:
                best, bi = d, i
        if best > tol:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]

def area(r):
    return abs(sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r)))) / 2

rings = []
for path in sys.argv[1:-1]:
    for feat in json.load(open(path))["features"]:
        g = feat["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for poly in polys:
            for ring in poly[:1]:
                xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
                if max(xs) < BOX[0] or min(xs) > BOX[2] or max(ys) < BOX[1] or min(ys) > BOX[3]:
                    continue
                r = clip([tuple(p[:2]) for p in ring[:-1]])
                if len(r) < 3 or area(r) < MIN_AREA:
                    continue

                r2 = dp(r + [r[0]], TOL)[:-1]
                if len(r2) >= 3:
                    rings.append([round(v, 3) for p in r2 for v in p])

out = {
    "source": "Natural Earth 10m land + minor islands (public domain), outer rings only, clipped to the box and simplified",
    "box": list(BOX),
    "rings": rings,
}
json.dump(out, open(sys.argv[-1], "w"), separators=(",", ":"))
print("rings", len(rings), "points", sum(len(r) // 2 for r in rings))
