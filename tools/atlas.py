"""Build the fictional atlas used by src/Atlas.tsx.

Run from the project root using Python 3.12. The browser and Vercel build
use the checked-in TypeScript data, so this is only needed for map edits.

    python -m pip install shapely==2.2.0 numpy==2.5.5
    python tools/atlas.py

Coordinates are km from the north-west corner. The shape paths are
quantized to quarter-km units. The label anchors remain in km. Border
chains are shared, using hexadecimal province indices in world.ts order.
The order of the eight Voronoi cells per province defines the district
IDs used by parliament. After changing geography recheck cityIndices and
capitals in Atlas.tsx and consider save compatibility.
"""

from pathlib import Path
from numpy import sin as sine
import json
from random import Random
from math import hypot, sin, cos, pi
import shapely as s
from shapely import Polygon as P, Point as Pt
from shapely.ops import polylabel

random = Random(37806)


def fractal(a, b, t, cutoff=1.2):
    x, y = a
    dx = b[0] - x
    dy = b[1] - y
    d = hypot(dx, dy)
    if d < cutoff:
        return [a]
    f = random.uniform(0.36, 0.64)
    r = random.gauss(0, t * 1.3 / (1 + d * 0.007))
    r = min(0.40, max(-0.4, r))
    m = x + dx * f + dy * r, y + dy * f - dx * r
    return fractal(a, m, t, cutoff) + fractal(m, b, t, cutoff)


def points(st):
    ns = [int(i) for i in st.split()]
    return list(zip(ns[::2], ns[1::2]))


def line(nodes, t=0.145, cutoff=1.5):
    return sum((fractal(a, b, t, cutoff) for a, b in zip(nodes, nodes[1:])), []) + [
        nodes[-1]
    ]


def coast(st, t=0.18):
    return line(points(st), t)


def polygon(st, t=0.16):
    nodes = points(st)
    return P(line(nodes + [nodes[0]], t)).buffer(0)


# borders oriented clockwise within first-named district
b21 = coast("366 114 377 135 364 170", 0.118)
b24 = coast("364 170 336 175 316 194 280 210", 0.111)
b23 = coast("280 210 249 204 215 222 167 203", 0.12)
b18 = coast("578 88 548 120 570 158", 0.126)
b17 = coast("570 158 532 164 500 155 483 186", 0.11)
b14 = coast("483 186 453 197 420 170 398 179 364 170", 0.10)
b34 = coast("280 210 292 241 275 267 285 289", 0.114)
b35 = coast("285 289 253 299 228 322", 0.127)
b47 = coast("483 186 490 200 448 242", 0.12)
b40 = coast("448 242 423 252 420 277 396 310", 0.14)
b45 = coast("396 310 355 299 326 309 285 289", 0.118)
b50 = coast("396 310 411 350", 0.134)
b56 = coast("411 350 390 383 378 420", 0.124)
b07 = coast("448 242 476 248 504 228 526 235", 0.095)
b0a = coast("526 235 551 312", 0.132)
b06 = coast("500 333 458 317 411 350", 0.127)
b78 = coast("570 158 605 179 627 172 651 213", 0.10)
b79 = coast("651 213 615 250", 0.11)
b7a = coast("615 250 581 246 573 230 526 235", 0.114)
b89 = coast("812 157 759 154 722 166 697 201 651 213", 0.134)
b9a = coast("745 276 686 286 670 265 615 250", 0.10)
prov = [[] for _ in range(12)]


def province(i, *ls):
    z = []
    for a in ls:
        if z:
            assert z[-1] == a[0], (z[-1], a[0])
            z.pop()
        z += a
    assert z[-1] == z[0]
    prov[i].append(P(z).buffer(0))


province(
    0,
    b40[::-1],
    b07,
    b0a,
    coast("551 312 537 322 506 298 500 304 516 326 500 333", 0.116),
    b06,
    b50[::-1],
)
province(
    1,
    coast(
        "366 114 398 104 407 87 402 74 424 62 429 47 456 38 478 46 510 31 508 48 521 57 555 52 573 39 567 64 586 76 578 88"
    ),
    b18,
    b17,
    b14,
    b21[::-1],
)
province(
    2,
    coast(
        "167 203 133 189 162 171 169 150 196 150 218 125 233 130 264 104 249 85 256 80 307 98 315 121 361 104 366 114"
    ),
    b21,
    b24,
    b23,
)
province(
    3,
    coast(
        "228 322 212 344 181 337 191 318 162 312 148 293 116 304 99 286 108 275 123 275 132 245 105 241 85 224 132 228 142 209 167 203"
    ),
    b23[::-1],
    b34,
    b35,
)
province(4, b24[::-1], b14[::-1], b47, b40, b45, b34[::-1])
province(
    5,
    b35[::-1],
    b45[::-1],
    b50,
    b56,
    coast(
        "378 420 364 415 336 451 317 454 313 426 329 410 321 399 299 419 286 397 259 400 236 380 268 359 265 347 225 359 228 322"
    ),
)
province(
    6,
    b06[::-1],
    coast(
        "500 333 519 352 536 355 553 384 529 389 517 401 493 388 481 391 490 421 474 444 438 453 441 433 416 420 391 449 376 443 378 420"
    ),
    b56[::-1],
)
province(7, b17[::-1], b78, b79, b7a, b07[::-1], b47[::-1])
province(
    8,
    coast(
        "578 88 609 87 623 104 639 93 654 63 686 66 706 45 736 58 741 79 762 86 787 81 801 112 843 124 811 135 796 149 812 157",
        0.175,
    ),
    b89,
    b78[::-1],
    b18[::-1],
)
province(
    9,
    coast(
        "812 157 835 159 844 149 894 159 908 146 887 186 848 205 808 201 795 214 818 229 818 256 787 254 765 277 745 276"
    ),
    b9a,
    b79[::-1],
    b89[::-1],
)
province(
    10,
    b7a[::-1],
    b9a[::-1],
    coast(
        "745 276 742 312 702 337 696 355 715 372 687 377 646 354 629 365 609 355 611 336 577 304 558 338 551 312"
    ),
    b0a[::-1],
)
prov[11].append(
    polygon(
        "767 359 781 351 811 350 829 314 864 332 874 352 860 366 854 384 829 382 803 401 774 388 749 399 731 389 752 370"
    )
)
# offshore islands and reefs
for i, x, y, w, h in [
    (3, 98, 259, 11, 6),
    (2, 227, 91, 6, 11),
    (2, 289, 69, 20, 9),
    (2, 312, 80, 11, 5),
    (1, 390, 71, 8, 5),
    (1, 538, 30, 7, 4),
    (2, 110, 178, 12, 8),
    (2, 90, 183, 8, 8),
    (5, 304, 446, 6, 8),
    (5, 278, 436, 10, 5),
    (6, 510, 431, 17, 9),
    (6, 497, 445, 5, 5),
    (6, 428, 448, 6, 8),
    (8, 835, 103, 13, 8),
    (9, 861, 230, 12, 9),
    (9, 847, 247, 6, 11),
    (9, 806, 284, 11, 7),
    (9, 778, 295, 16, 6),
    (10, 603, 380, 10, 9),
    (10, 585, 351, 15, 7),
    (11, 764, 330, 11, 13),
    (11, 743, 339, 6, 7),
    (11, 815, 421, 22, 12),
    (11, 849, 416, 9, 7),
    (11, 871, 398, 6, 11),
    (11, 866, 308, 8, 4),
    (11, 902, 353, 19, 13),
    (11, 929, 333, 10, 7),
    (11, 868, 438, 7, 5),
    (11, 898, 382, 6, 9),
    (11, 788, 445, 7, 8),
    (11, 745, 412, 20, 9),
    (11, 773, 424, 6, 6),
    (11, 705, 433, 12, 8),
    (11, 678, 425, 5, 6),
]:

    def island(x, y, w, h):
        nodes = [
            (x + w * r * cos(a * pi / 5), y + h * r * sin(a * pi / 5))
            for a in range(10)
            for r in [random.uniform(0.55, 1.35)]
        ]
        prov[i].append(P(line(nodes + [nodes[0]], 0.17, 0.7)).buffer(0))

    island(x, y, w, h)
    for _ in range(random.randint(1, 6)):
        a = random.random() * pi * 2
        r = random.uniform(1.2, 1.9)
        island(
            x + w * r * cos(a),
            y + h * r * sin(a),
            random.uniform(0.8, 3.4),
            random.uniform(0.6, 2.6),
        )
# lakes
lakes = s.union_all(
    [
        polygon("338 219 349 236 361 244 372 230 371 249 355 254 344 245 335 241"),
        polygon("393 211 397 227 383 229"),
        polygon("373 261 365 280 361 261"),
        polygon("328 230 323 237 328 243"),
        polygon("678 120 670 100 664 113"),
    ]
)
bg = s.union_all(
    [
        polygon(
            "-15 -20 230 -20 179 10 161 29 135 22 110 36 98 76 77 78 55 108 20 99 -15 118"
        ),
        polygon("1010 -20 908 -20 886 24 896 57 928 53 947 79 979 84 974 122 1009 152"),
        polygon("1008 401 964 425 957 454 933 474 897 475 877 504 800 537 1024 537"),
        polygon("-30 291 25 313 35 342 75 354 83 379 62 397 53 409 -20 430"),
        polygon("29 110 14 142 45 152 57 130"),
        polygon("67 112 86 116 83 135 68 127"),
        polygon("1006 244 974 256 980 281 1008 291"),
    ]
)
areas = [s.union_all(polys).difference(lakes) for polys in prov]


def poly_parts(a):
    return [p for p in s.get_parts(a) if isinstance(p, P) and p.area > 0.35]


def coord(c):
    return str(round(c * 4))


def ringpath(r):
    return (
        "M" + " ".join(coord(x) + "," + coord(y) for x, y in list(r.coords)[:-1]) + "Z"
    )


def path(a):
    return "".join(
        ringpath(r)
        for p in poly_parts(a.simplify(0.32))
        for r in [p.exterior, *p.interiors]
    )


districts = []
centers = []
for i, a in enumerate(areas):
    # Lloyd relaxation on main landmass
    main = max(poly_parts(a), key=lambda p: p.area)
    seeds = []
    while len(seeds) < 8:
        l, t, r, b = main.bounds
        pt = Pt(random.uniform(l, r), random.uniform(t, b))
        if pt.within(main) and (not seeds or min(pt.distance(q) for q in seeds) > 15):
            seeds.append(pt)
    for _ in range(8):
        cells = list(
            s.voronoi_polygons(s.MultiPoint(seeds), extend_to=a, ordered=True).geoms
        )
        seeds = [c.intersection(main).centroid for c in cells]

    # Distort edges in a continuous field
    def warp(xy):
        x, y = xy[:, 0].copy(), xy[:, 1].copy()
        xy[:, 0] += (
            2.35 * sine(y / 6.7 + x / 14)
            + 0.85 * sine(y / 2.5 + x / 5)
            + 0.42 * sine(y / 1.24 + x * 1.5)
        )
        xy[:, 1] += (
            1.7 * sine(x / 6.2 - y / 8)
            + 0.98 * sine(x / 3.4 - y / 6)
            + 0.54 * sine(x / 1.15 - y * 1.1)
        )
        return xy

    ds = sorted(
        (s.transform(c.segmentize(2), warp).buffer(0).intersection(a) for c in cells),
        key=lambda p: p.centroid.y + p.centroid.x * 0.33,
    )
    for d in ds:
        pt = polylabel(max(poly_parts(d), key=lambda p: p.area), 0.6)
        centers.append([round(pt.x), round(pt.y)])
        districts.append(path(d))
    assert abs(sum(d.area for d in ds) - a.area) < 0.1
    print(i, round(a.area), [round(d.area) for d in ds], centers[-8:])
print("area", s.union_all(areas).area)
data = dict(
    shores=path(bg),
    provinces=[path(a) for a in areas],
    districts=districts,
    centers=centers,
)
out = Path(__file__).resolve().parents[1] / "src" / "atlasData.ts"
out.write_text(
    "// Hand-drawn coast and provincial topology, subdivided into 96 electoral districts.\n"
    + "\n".join(
        f'export const {k}={json.dumps(v,separators=(",",":"))};'
        for k, v in data.items()
    )
    + "\n"
)
