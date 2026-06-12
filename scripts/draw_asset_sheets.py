from pathlib import Path
import struct
import zlib


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "graphics"


def color(hex_value, alpha=255):
    hex_value = hex_value.lstrip("#")
    return (
        int(hex_value[0:2], 16),
        int(hex_value[2:4], 16),
        int(hex_value[4:6], 16),
        alpha,
    )


def chunk(name, payload):
    head = name.encode("ascii")
    return (
        struct.pack(">I", len(payload))
        + head
        + payload
        + struct.pack(">I", zlib.crc32(head + payload) & 0xFFFFFFFF)
    )


def write_png(path, width, height, rgba):
    raw = bytearray()
    row_size = width * 4
    for y in range(height):
        raw.append(0)
        start = y * row_size
        raw.extend(rgba[start : start + row_size])
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    path.write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk("IHDR", ihdr)
        + chunk("IDAT", zlib.compress(bytes(raw), 9))
        + chunk("IEND", b"")
    )


class Canvas:
    def __init__(self, width, height, bg=None):
        self.width = width
        self.height = height
        self.data = bytearray(width * height * 4)
        if bg is not None:
            for i in range(width * height):
                self.data[i * 4 : i * 4 + 4] = bytes(bg)

    def px(self, x, y, c):
        x = int(round(x))
        y = int(round(y))
        if x < 0 or y < 0 or x >= self.width or y >= self.height:
            return
        i = (y * self.width + x) * 4
        sa = c[3] / 255.0
        da = self.data[i + 3] / 255.0
        oa = sa + da * (1.0 - sa)
        if oa <= 0:
            self.data[i : i + 4] = b"\0\0\0\0"
            return
        self.data[i] = round((c[0] * sa + self.data[i] * da * (1.0 - sa)) / oa)
        self.data[i + 1] = round((c[1] * sa + self.data[i + 1] * da * (1.0 - sa)) / oa)
        self.data[i + 2] = round((c[2] * sa + self.data[i + 2] * da * (1.0 - sa)) / oa)
        self.data[i + 3] = round(oa * 255)

    def rect(self, x, y, w, h, c):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)):
                self.px(xx, yy, c)

    def stroke(self, x, y, w, h, c, t=1):
        self.rect(x, y, w, t, c)
        self.rect(x, y + h - t, w, t, c)
        self.rect(x, y, t, h, c)
        self.rect(x + w - t, y, t, h, c)

    def line(self, x0, y0, x1, y1, c, t=1):
        steps = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(int(steps) + 1):
            x = x0 + (x1 - x0) * i / steps
            y = y0 + (y1 - y0) * i / steps
            self.rect(round(x) - t // 2, round(y) - t // 2, t, t, c)

    def circle(self, cx, cy, r, c):
        rr = r * r
        for y in range(int(cy - r), int(cy + r) + 1):
            for x in range(int(cx - r), int(cx + r) + 1):
                if (x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr:
                    self.px(x, y, c)

    def poly(self, pts, c):
        min_y = int(min(p[1] for p in pts))
        max_y = int(max(p[1] for p in pts)) + 1
        for y in range(min_y, max_y):
            xs = []
            for i, p in enumerate(pts):
                q = pts[i - 1]
                if (p[1] > y) != (q[1] > y):
                    xs.append(p[0] + (y - p[1]) * (q[0] - p[0]) / (q[1] - p[1]))
            xs.sort()
            for i in range(0, len(xs), 2):
                if i + 1 >= len(xs):
                    break
                for x in range(int(xs[i]), int(xs[i + 1]) + 1):
                    self.px(x, y, c)

    def blit(self, src, x, y, scale=1):
        for sy in range(src.height):
            for sx in range(src.width):
                i = (sy * src.width + sx) * 4
                c = tuple(src.data[i : i + 4])
                if c[3] == 0:
                    continue
                self.rect(x + sx * scale, y + sy * scale, scale, scale, c)

    def save(self, name):
        OUT.mkdir(parents=True, exist_ok=True)
        write_png(OUT / name, self.width, self.height, self.data)


def tile_frame(g, x, y, base="#394147", trim="#1d2329"):
    g.rect(x, y, 32, 32, color(base))
    g.stroke(x, y, 32, 32, color("#161a1f"))
    g.stroke(x + 3, y + 3, 26, 26, color(trim))
    for px, py in ((5, 5), (26, 6), (7, 26), (25, 25)):
        g.px(x + px, y + py, color("#68727a"))


def make_tiles():
    g = Canvas(256, 64)
    for i in range(16):
        tile_frame(g, (i % 8) * 32, (i // 8) * 32)

    x, y = 0, 0
    g.rect(x + 6, y + 15, 20, 1, color("#59636a"))
    g.rect(x + 15, y + 6, 1, 20, color("#2d333a"))

    x = 32
    g.rect(x + 4, y + 4, 24, 24, color("#434c53"))
    g.stroke(x + 6, y + 6, 20, 20, color("#20262c"), 2)
    g.line(x + 7, y + 16, x + 25, y + 16, color("#68737a"))

    x = 64
    g.rect(x + 5, y + 5, 22, 22, color("#22282e"))
    for k in range(5):
        g.line(x + 7 + k * 4, y + 6, x + 7 + k * 4, y + 26, color("#77828a"), 2)
    g.stroke(x + 4, y + 4, 24, 24, color("#111418"), 2)

    x = 96
    g.rect(x, y, 32, 32, color("#555f68"))
    g.rect(x + 4, y + 4, 24, 24, color("#313942"))
    g.rect(x + 10, y + 10, 12, 12, color("#252b33"))
    g.stroke(x + 2, y + 2, 28, 28, color("#8a949e"))

    x = 128
    g.rect(x, y, 32, 32, color("#222831"))
    g.rect(x, y, 12, 32, color("#56606a"))
    g.rect(x, y, 32, 12, color("#56606a"))
    g.stroke(x + 4, y + 4, 23, 23, color("#11161b"), 2)
    g.rect(x + 6, y + 6, 5, 5, color("#909aa4"))

    x = 160
    g.rect(x + 3, y + 5, 26, 22, color("#2a3038"))
    g.rect(x + 7, y + 8, 18, 16, color("#68747e"))
    g.line(x + 16, y + 8, x + 16, y + 24, color("#21272e"), 2)
    g.rect(x + 6, y + 14, 20, 3, color("#f08c3b"))
    g.stroke(x + 4, y + 5, 24, 22, color("#11161a"), 2)

    x = 192
    g.rect(x + 4, y + 4, 24, 24, color("#11161a"))
    g.rect(x + 4, y + 4, 6, 24, color("#68747e"))
    g.rect(x + 22, y + 4, 6, 24, color("#68747e"))
    g.rect(x + 10, y + 4, 12, 4, color("#313942"))
    g.rect(x + 10, y + 24, 12, 4, color("#313942"))
    g.rect(x + 9, y + 14, 14, 3, color("#72d2ff"))

    x = 224
    g.rect(x + 5, y + 5, 22, 22, color("#303840"))
    g.line(x + 5, y + 8, x + 27, y + 8, color("#6c777f"), 2)
    g.line(x + 5, y + 24, x + 27, y + 24, color("#6c777f"), 2)
    g.line(x + 8, y + 5, x + 8, y + 27, color("#20262c"), 2)
    g.line(x + 24, y + 5, x + 24, y + 27, color("#20262c"), 2)

    y = 32
    x = 0
    g.rect(x + 6, y + 6, 20, 20, color("#3d4449"))
    g.line(x + 8, y + 23, x + 15, y + 16, color("#15191d"), 2)
    g.line(x + 15, y + 16, x + 23, y + 20, color("#15191d"), 2)
    g.rect(x + 20, y + 6, 4, 10, color("#7a4a2d"))
    g.rect(x + 22, y + 7, 2, 2, color("#f0a14d"))

    x = 32
    g.rect(x + 2, y + 2, 28, 28, color("#4e5961"))
    g.circle(x + 16, y + 16, 10, color("#070b10"))
    g.circle(x + 16, y + 16, 6, color("#020306"))
    for x0, y0, x1, y1 in ((5, 10, 13, 14), (25, 8, 18, 14), (6, 24, 14, 19), (26, 24, 19, 19)):
        g.line(x + x0, y + y0, x + x1, y + y1, color("#8a6a51"), 2)
    g.px(x + 12, y + 12, color("#4dc6ff"))
    g.px(x + 21, y + 17, color("#4dc6ff"))

    x = 64
    g.rect(x + 4, y + 20, 24, 6, color("#c99b32"))
    for k in range(5):
        g.line(x + 5 + k * 6, y + 25, x + 11 + k * 6, y + 20, color("#151619"), 2)

    room_tiles = (
        ("#34414a", "#6ed8bc"),
        ("#344742", "#77d7ad"),
        ("#493c31", "#ffd46b"),
        ("#493638", "#e9b150"),
        ("#2e454c", "#63c8e8"),
    )
    for i, (base, accent) in enumerate(room_tiles, start=3):
        x = i * 32
        g.rect(x + 5, y + 5, 22, 22, color(base))
        if i == 3:
            g.line(x + 8, y + 12, x + 22, y + 12, color(accent), 2)
            g.line(x + 12, y + 12, x + 12, y + 24, color(accent))
            g.circle(x + 22, y + 12, 2, color("#b0fff1"))
        elif i == 4:
            g.rect(x + 14, y + 8, 4, 16, color(accent))
            g.rect(x + 8, y + 14, 16, 4, color(accent))
        elif i == 5:
            g.circle(x + 16, y + 16, 8, color("#a9602d"))
            g.circle(x + 16, y + 16, 4, color(accent))
        elif i == 6:
            g.line(x + 8, y + 24, x + 24, y + 8, color("#d67b46"), 2)
            g.rect(x + 8, y + 8, 16, 4, color("#6b737b"))
            g.rect(x + 11, y + 13, 10, 3, color(accent))
        else:
            g.rect(x + 8, y + 7, 16, 8, color(accent))
            g.rect(x + 10, y + 17, 4, 4, color("#8ee4ff"))
            g.rect(x + 18, y + 17, 4, 4, color("#f0d66c"))
    return g


def system_base(g, x, y, accent):
    g.rect(x + 5, y + 7, 22, 20, color("#2c343b"))
    g.stroke(x + 4, y + 6, 24, 22, color("#8b969f"), 2)
    g.rect(x + 8, y + 10, 16, 6, accent)
    g.rect(x + 9, y + 20, 4, 3, color("#f0d166"))
    g.rect(x + 16, y + 20, 4, 3, color("#71e08c"))


def make_systems():
    g = Canvas(224, 32)
    x = 0
    g.rect(x + 7, 5, 18, 23, color("#303942"))
    g.stroke(x + 6, 4, 20, 24, color("#9aa5ad"), 2)
    g.circle(x + 16, 16, 8, color("#c8752d"))
    g.circle(x + 16, 16, 4, color("#ffd76d"))
    g.line(x + 16, 6, x + 16, 26, color("#50301d"), 2)

    x = 32
    system_base(g, x, 0, color("#66d8f0"))
    g.rect(x + 10, 11, 12, 4, color("#153943"))
    g.rect(x + 13, 18, 6, 6, color("#52616a"))

    x = 64
    g.rect(x + 8, 8, 16, 18, color("#36383d"))
    g.stroke(x + 7, 7, 18, 20, color("#949ba2"), 2)
    g.rect(x + 10, 3, 4, 12, color("#666f78"))
    g.rect(x + 18, 3, 4, 12, color("#666f78"))
    g.rect(x + 13, 15, 6, 8, color("#de6b45"))
    g.rect(x + 12, 22, 8, 3, color("#f0b75c"))

    x = 96
    g.circle(x + 16, 16, 12, color("#264653"))
    g.circle(x + 16, 16, 9, color("#3ba1cc"))
    g.circle(x + 16, 16, 5, color("#a7efff"))
    for px, py in ((16, 2), (30, 16), (16, 30), (2, 16)):
        g.circle(x + px, py, 3, color("#7ddfff"))

    x = 128
    g.rect(x + 5, 8, 22, 17, color("#303a38"))
    g.stroke(x + 4, 7, 24, 19, color("#87958f"), 2)
    g.rect(x + 8, 12, 5, 9, color("#5bdbb4"))
    g.rect(x + 15, 10, 5, 12, color("#5bdbb4"))
    g.rect(x + 22, 13, 3, 7, color("#5bdbb4"))
    g.circle(x + 10, 11, 3, color("#a7ffe4"))

    x = 160
    g.rect(x + 6, 6, 20, 19, color("#32383e"))
    g.stroke(x + 5, 5, 22, 21, color("#7f8a92"), 2)
    g.rect(x + 9, 8, 14, 12, color("#4d5961"))
    g.circle(x + 16, 23, 6, color("#339cde"))
    g.circle(x + 16, 24, 3, color("#c7f6ff"))

    x = 192
    g.rect(x + 7, 5, 18, 23, color("#d7dfdc"))
    g.stroke(x + 6, 4, 20, 24, color("#7d8b8a"), 2)
    g.rect(x + 14, 9, 4, 12, color("#62b985"))
    g.rect(x + 10, 13, 12, 4, color("#62b985"))
    g.rect(x + 24, 10, 4, 13, color("#2f4144"))
    g.rect(x + 25, 12, 2, 5, color("#60e1bd"))
    return g


def crew_sprite(g, x, y, facing="down", step=0):
    suit = color("#59636b")
    dark = color("#242a30")
    trim = color("#f1993c")
    visor = color("#9ae6ff")
    g.rect(x + 10, y + 27, 12, 2, color("#000000", 80))
    leg_a, leg_b = ((-1, 1) if step == 1 else (1, -1) if step == 2 else (0, 0))
    g.rect(x + 10 + leg_a, y + 21, 5, 7, dark)
    g.rect(x + 17 + leg_b, y + 21, 5, 7, dark)
    g.rect(x + 9 + leg_a, y + 26, 6, 3, color("#363d43"))
    g.rect(x + 17 + leg_b, y + 26, 6, 3, color("#363d43"))
    if facing == "left":
        g.rect(x + 5, y + 14, 5, 10, color("#46505a"))
        g.rect(x + 22, y + 15, 4, 8, color("#46505a"))
    elif facing == "right":
        g.rect(x + 22, y + 14, 5, 10, color("#46505a"))
        g.rect(x + 6, y + 15, 4, 8, color("#46505a"))
    else:
        g.rect(x + 5, y + 15, 5, 9, color("#46505a"))
        g.rect(x + 22, y + 15, 5, 9, color("#46505a"))
    g.rect(x + 5, y + 22, 5, 3, color("#22272d"))
    g.rect(x + 22, y + 22, 5, 3, color("#22272d"))
    g.rect(x + 9, y + 12, 14, 12, suit)
    g.stroke(x + 8, y + 11, 16, 14, color("#15191d"))
    g.rect(x + 15, y + 12, 2, 12, trim)
    g.rect(x + 11, y + 18, 10, 4, color("#374049"))
    g.rect(x + 13, y + 19, 6, 2, color("#e9803d"))
    g.circle(x + 16, y + 9, 8, color("#2e363d"))
    g.circle(x + 16, y + 9, 6, suit)
    g.stroke(x + 10, y + 5, 12, 8, color("#15191d"))
    if facing == "up":
        g.rect(x + 12, y + 5, 8, 3, color("#313942"))
    elif facing == "left":
        g.rect(x + 10, y + 7, 7, 5, visor)
    elif facing == "right":
        g.rect(x + 15, y + 7, 7, 5, visor)
    else:
        g.rect(x + 11, y + 7, 10, 5, visor)
    g.rect(x + 15, y + 5, 2, 9, trim)
    g.px(x + 13, y + 8, color("#ffffff", 220))


def make_crew():
    g = Canvas(128, 64)
    frames = (
        ("down", 0),
        ("up", 0),
        ("left", 0),
        ("right", 0),
        ("down", 1),
        ("down", 2),
        ("left", 1),
        ("right", 2),
    )
    for i, (facing, step) in enumerate(frames):
        crew_sprite(g, (i % 4) * 32, (i // 4) * 32, facing, step)
    return g


def make_hazards():
    g = Canvas(128, 32)
    x = 0
    g.circle(x + 16, 22, 8, color("#ff6428"))
    g.poly(((x + 8, 24), (x + 13, 9), (x + 16, 18), (x + 20, 6), (x + 25, 24)), color("#e8451f"))
    g.poly(((x + 11, 24), (x + 16, 13), (x + 20, 24)), color("#ffd15f"))
    g.rect(x + 8, 26, 16, 2, color("#5a2018", 180))

    x = 32
    g.circle(x + 16, 16, 12, color("#4f554f"))
    g.circle(x + 16, 16, 9, color("#070b10"))
    g.circle(x + 16, 16, 5, color("#010306"))
    for x0, y0, x1, y1 in ((5, 11, 12, 13), (25, 8, 19, 14), (8, 25, 14, 19), (25, 24, 20, 19)):
        g.line(x + x0, y0, x + x1, y1, color("#9b765b"), 2)
    g.px(x + 13, 11, color("#66d9ff"))
    g.px(x + 20, 18, color("#66d9ff"))

    x = 64
    g.rect(x + 5, 5, 22, 22, color("#576069"))
    g.stroke(x + 4, 4, 24, 24, color("#a7b0b8"), 2)
    g.stroke(x + 8, 8, 16, 16, color("#2c3238"))
    g.rect(x + 10, 10, 12, 12, color("#3a4147"))
    g.stroke(x + 10, 10, 12, 12, color("#d6bc4e"))
    g.px(x + 8, 8, color("#f3d56a"))
    g.px(x + 23, 23, color("#f3d56a"))

    x = 96
    g.rect(x + 5, 7, 22, 19, color("#30363d"))
    g.stroke(x + 4, 6, 24, 21, color("#7d8790"), 2)
    g.rect(x + 9, 11, 10, 5, color("#31454c"))
    g.rect(x + 10, 12, 8, 3, color("#72d7ef"))
    g.line(x + 22, 5, x + 17, 15, color("#ffd45a"), 2)
    g.line(x + 17, 15, x + 25, 13, color("#ffd45a"), 2)
    g.line(x + 9, 28, x + 14, 19, color("#f59f45"), 2)
    g.line(x + 14, 19, x + 7, 20, color("#f59f45"), 2)
    g.rect(x + 20, 20, 3, 3, color("#e8442e"))
    return g


def make_enemy():
    g = Canvas(256, 160)
    cx, cy = 128, 78
    g.poly(((cx - 78, cy + 52), (cx - 42, cy + 70), (cx + 42, cy + 70), (cx + 78, cy + 52), (cx + 66, cy + 60), (cx - 66, cy + 60)), color("#000000", 70))
    g.poly(((cx - 18, cy - 28), (cx - 108, cy - 2), (cx - 118, cy + 48), (cx - 54, cy + 36), (cx - 24, cy + 10)), color("#3d314f"))
    g.poly(((cx + 18, cy - 28), (cx + 108, cy - 2), (cx + 118, cy + 48), (cx + 54, cy + 36), (cx + 24, cy + 10)), color("#3d314f"))
    g.poly(((cx - 23, cy - 20), (cx - 91, cy + 4), (cx - 94, cy + 36), (cx - 50, cy + 28), (cx - 26, cy + 8)), color("#655185"))
    g.poly(((cx + 23, cy - 20), (cx + 91, cy + 4), (cx + 94, cy + 36), (cx + 50, cy + 28), (cx + 26, cy + 8)), color("#655185"))
    g.poly(((cx, cy - 58), (cx - 34, cy - 25), (cx - 42, cy + 42), (cx - 20, cy + 66), (cx + 20, cy + 66), (cx + 42, cy + 42), (cx + 34, cy - 25)), color("#4b535a"))
    g.poly(((cx, cy - 46), (cx - 22, cy - 20), (cx - 26, cy + 34), (cx - 13, cy + 53), (cx + 13, cy + 53), (cx + 26, cy + 34), (cx + 22, cy - 20)), color("#2f373f"))
    g.line(cx, cy - 52, cx, cy + 58, color("#11161c"), 2)
    g.rect(cx - 14, cy - 37, 28, 16, color("#59646c"))
    g.stroke(cx - 15, cy - 38, 30, 18, color("#171b20"), 2)
    g.rect(cx - 17, cy - 13, 34, 11, color("#6a747b"))
    g.stroke(cx - 18, cy - 14, 36, 13, color("#171b20"))
    g.rect(cx - 12, cy + 8, 24, 16, color("#424a52"))
    g.stroke(cx - 13, cy + 7, 26, 18, color("#88939c"))
    g.circle(cx, cy + 16, 7, color("#b8b3a6"))
    g.rect(cx - 4, cy + 21, 8, 5, color("#b8b3a6"))
    g.circle(cx - 3, cy + 15, 2, color("#20242a"))
    g.circle(cx + 3, cy + 15, 2, color("#20242a"))
    g.rect(cx - 2, cy + 19, 4, 2, color("#20242a"))
    for sx in (-1, 1):
        g.rect(cx + sx * 66 - 5, cy + 16, 10, 38, color("#20262d"))
        g.stroke(cx + sx * 66 - 6, cy + 15, 12, 40, color("#78838c"), 2)
        g.rect(cx + sx * 86 - 4, cy + 26, 8, 31, color("#161b20"))
        g.stroke(cx + sx * 86 - 5, cy + 25, 10, 33, color("#69737c"))
        g.rect(cx + sx * 46 - 4, cy + 40, 8, 20, color("#20262d"))
        g.rect(cx + sx * 46 - 3, cy + 59, 6, 5, color("#e85b3a"))
        g.rect(cx + sx * 68 - 3, cy + 54, 6, 5, color("#e85b3a"))
        g.line(cx + sx * 38, cy - 13, cx + sx * 88, cy + 4, color("#191d23"), 2)
        g.line(cx + sx * 55, cy + 31, cx + sx * 101, cy + 41, color("#191d23"), 2)
    g.line(cx - 100, cy + 5, cx - 112, cy + 43, color("#9070c5"), 2)
    g.line(cx + 100, cy + 5, cx + 112, cy + 43, color("#9070c5"), 2)
    g.rect(cx - 32, cy + 30, 4, 6, color("#ff553e"))
    g.rect(cx + 28, cy + 30, 4, 6, color("#ff553e"))
    g.rect(cx - 50, cy + 8, 5, 4, color("#ff7b44"))
    g.rect(cx + 45, cy + 8, 5, 4, color("#ff7b44"))
    return g


def make_preview(tiles, systems, crew, hazards, enemy):
    g = Canvas(1180, 670, color("#11161c"))
    sections = (
        (18, 18, 804, 220),
        (18, 270, 700, 130),
        (18, 430, 420, 220),
        (760, 270, 400, 130),
        (760, 430, 300, 200),
    )
    for x, y, w, h in sections:
        g.rect(x, y, w, h, color("#1d242c"))
        g.stroke(x, y, w, h, color("#56616b"), 2)
    g.blit(tiles, 34, 34, 3)
    g.blit(systems, 34, 286, 3)
    g.blit(crew, 34, 446, 3)
    g.blit(hazards, 776, 286, 3)
    g.blit(enemy, 782, 450, 1)
    for x, y, w in ((18, 244, 804), (18, 406, 700), (18, 656, 420), (760, 406, 400), (760, 636, 300)):
        g.rect(x, y, w, 3, color("#9aa5ad"))
    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    tiles = make_tiles()
    systems = make_systems()
    crew = make_crew()
    hazards = make_hazards()
    enemy = make_enemy()
    preview = make_preview(tiles, systems, crew, hazards, enemy)
    outputs = {
        "tiles_ship_32.png": tiles,
        "systems_ship_32.png": systems,
        "crew_engineer_32.png": crew,
        "hazards_32.png": hazards,
        "enemy_raider_256x160.png": enemy,
        "asset_contact_sheet.png": preview,
    }
    for name, image in outputs.items():
        image.save(name)
    print("\n".join(str(OUT / name) for name in outputs))


if __name__ == "__main__":
    main()
