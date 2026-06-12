from draw_asset_sheets import Canvas, OUT, color


def wall_panel(g, x, y, size=64):
    g.rect(x + 3, y + 3, size - 6, size - 6, color("#3f484f"))
    g.stroke(x + 3, y + 3, size - 6, size - 6, color("#12161a"), 2)
    g.rect(x + 7, y + 7, size - 14, size - 14, color("#59636b"))
    g.stroke(x + 8, y + 8, size - 16, size - 16, color("#242b31"), 2)
    g.line(x + size * 0.5, y + 9, x + size * 0.5, y + size - 10, color("#374047"))
    g.line(x + 9, y + size * 0.5, x + size - 10, y + size * 0.5, color("#374047"))
    for px, py in ((10, 10), (size - 13, 10), (10, size - 13), (size - 13, size - 13)):
        g.rect(x + px, y + py, 3, 3, color("#7c8790"))


def wall_cracks(g, x, y, scale=1.0, tint="#171b20"):
    c = color(tint)
    cx = x + 32 * scale
    cy = y + 32 * scale
    lines = (
        (-14, -5, -26, -15),
        (-13, -4, -22, 5),
        (-4, -14, -8, -28),
        (2, -14, 12, -25),
        (13, -4, 27, -12),
        (14, 7, 27, 16),
        (2, 14, 11, 27),
        (-8, 13, -19, 25),
        (-15, 6, -29, 11),
    )
    for x0, y0, x1, y1 in lines:
        g.line(cx + x0 * scale, cy + y0 * scale, cx + x1 * scale, cy + y1 * scale, c, max(1, round(2 * scale)))


def breach_hole(g, x, y, scale=1.0, with_rim=True):
    cx = x + 32 * scale
    cy = y + 32 * scale
    pts = (
        (cx - 17 * scale, cy - 16 * scale),
        (cx - 6 * scale, cy - 23 * scale),
        (cx + 3 * scale, cy - 18 * scale),
        (cx + 14 * scale, cy - 22 * scale),
        (cx + 22 * scale, cy - 9 * scale),
        (cx + 18 * scale, cy + 4 * scale),
        (cx + 24 * scale, cy + 16 * scale),
        (cx + 8 * scale, cy + 23 * scale),
        (cx - 4 * scale, cy + 19 * scale),
        (cx - 18 * scale, cy + 24 * scale),
        (cx - 24 * scale, cy + 10 * scale),
        (cx - 19 * scale, cy - 3 * scale),
    )
    if with_rim:
        rim = []
        for px, py in pts:
            dx = px - cx
            dy = py - cy
            rim.append((cx + dx * 1.12, cy + dy * 1.12))
        g.poly(rim, color("#a7a9a0"))
        g.poly(tuple((cx + (px - cx) * 1.04, cy + (py - cy) * 1.04) for px, py in pts), color("#4c3f39"))
    g.poly(pts, color("#030507"))
    for px, py in ((-10, -15), (15, -9), (18, 10), (-14, 14), (5, 20)):
        g.px(cx + px * scale, cy + py * scale, color("#68dfff"))


def debris(g, x, y, scale=1.0):
    rocks = ((46, 13, 4), (53, 25, 3), (48, 44, 5), (15, 49, 3), (12, 18, 3), (58, 36, 2))
    for rx, ry, rr in rocks:
        g.poly(
            (
                (x + (rx - rr) * scale, y + ry * scale),
                (x + rx * scale, y + (ry - rr) * scale),
                (x + (rx + rr) * scale, y + (ry + 1) * scale),
                (x + (rx - 1) * scale, y + (ry + rr) * scale),
            ),
            color("#747b80"),
        )
        g.line(x + (rx - rr) * scale, y + ry * scale, x + rx * scale, y + (ry - rr) * scale, color("#a4adb2"))


def air_line(g, x0, y0, x1, y1, strong=True):
    g.line(x0, y0, x1, y1, color("#8ed7ff", 170 if strong else 120), 2 if strong else 1)
    g.line(x1 - 4, y1 - 3, x1, y1, color("#8ed7ff", 170 if strong else 120), 2)
    g.line(x1 - 4, y1 + 3, x1, y1, color("#8ed7ff", 170 if strong else 120), 2)


def draw_airflow(g, x, y):
    air_line(g, x + 19, y + 26, x + 53, y + 14)
    air_line(g, x + 18, y + 34, x + 56, y + 31)
    air_line(g, x + 21, y + 42, x + 50, y + 50, False)
    g.circle(x + 25, y + 30, 2, color("#4fd6ff", 160))
    g.circle(x + 38, y + 22, 2, color("#4fd6ff", 160))
    g.circle(x + 44, y + 39, 1, color("#4fd6ff", 160))


def patch_panel(g, x, y, size=64, clamps="amber", failed=False):
    px = x + 12
    py = y + 15
    w = size - 24
    h = size - 30
    g.rect(px - 3, py - 3, w + 6, h + 6, color("#15191d"))
    g.rect(px, py, w, h, color("#4d565c"))
    g.stroke(px, py, w, h, color("#9aa2a9"), 2)
    for i in range(5):
        g.line(px + 3 + i * 9, py + 3, px + 8 + i * 9, py + 3, color("#d49a33"), 2)
        g.line(px + 3 + i * 9, py + h - 4, px + 8 + i * 9, py + h - 4, color("#d49a33"), 2)
    g.rect(px + w // 2 - 5, py + h // 2 - 7, 10, 14, color("#8c6a2c"))
    g.stroke(px + w // 2 - 7, py + h // 2 - 9, 14, 18, color("#c89534"))

    states = {
        "grey": ("#586169", "#2c3238"),
        "amber": ("#d79a2e", "#4b3d24"),
        "green": ("#4bd060", "#244b2c"),
        "red": ("#e34b43", "#4c2424"),
    }
    rim, core = states[clamps]
    points = ((px - 8, py - 8), (px + w - 8, py - 8), (px - 8, py + h - 8), (px + w - 8, py + h - 8))
    for i, (cx, cy) in enumerate(points):
        local_rim = color("#e34b43") if failed and i == 3 else color(rim)
        local_core = color("#4c2424") if failed and i == 3 else color(core)
        g.rect(cx, cy, 16, 16, color("#15191d"))
        g.stroke(cx - 1, cy - 1, 18, 18, local_rim, 2)
        g.circle(cx + 8, cy + 8, 5, local_core)
        g.circle(cx + 8, cy + 8, 2, color("#b9c1c5"))


def sparks(g, x, y, large=False):
    cx = x + 47
    cy = y + 44
    rays = ((-13, -4), (-8, -11), (0, -14), (8, -10), (13, -3), (10, 7), (2, 12), (-9, 8))
    for dx, dy in rays:
        g.line(cx, cy, cx + dx, cy + dy, color("#ffc86d"), 2 if large else 1)
    g.circle(cx, cy, 4 if large else 2, color("#fff0b0"))


def make_states():
    g = Canvas(384, 64)
    for i in range(6):
        wall_panel(g, i * 64, 0)

    wall_cracks(g, 0, 0)
    breach_hole(g, 0, 0)
    g.rect(9, 9, 12, 4, color("#f04d42"))

    wall_cracks(g, 64, 0)
    breach_hole(g, 64, 0)
    draw_airflow(g, 64, 0)
    debris(g, 64, 0)

    wall_cracks(g, 128, 0)
    breach_hole(g, 128, 0)
    patch_panel(g, 128, 0, clamps="amber")
    g.line(128 + 14, 42, 128 + 50, 22, color("#7fd4ff", 150), 2)

    wall_cracks(g, 192, 0)
    breach_hole(g, 192, 0)
    patch_panel(g, 192, 0, clamps="amber")

    wall_cracks(g, 256, 0)
    breach_hole(g, 256, 0)
    patch_panel(g, 256, 0, clamps="red", failed=True)
    sparks(g, 256, 0, True)

    wall_cracks(g, 320, 0, tint="#26352d")
    patch_panel(g, 320, 0, clamps="green")
    g.rect(320 + 25, 9, 14, 4, color("#54e970"))
    return g


def make_tiles():
    g = Canvas(256, 32)
    for i in range(8):
        x = i * 32
        g.rect(x + 2, 2, 28, 28, color("#4c565d"))
        g.stroke(x + 2, 2, 28, 28, color("#151a1f"), 1)
        g.line(x + 16, 4, x + 16, 28, color("#323a40"))
        g.line(x + 4, 16, x + 28, 16, color("#323a40"))
    g.line(32 + 7, 18, 32 + 14, 11, color("#171b20"), 2)
    g.line(32 + 14, 11, 32 + 24, 14, color("#171b20"), 2)
    g.line(32 + 14, 11, 32 + 12, 4, color("#171b20"), 1)
    breach_hole(g, 64, 0, 0.5)
    breach_hole(g, 96, 0, 0.5)
    g.line(96 + 12, 15, 96 + 29, 7, color("#8ed7ff", 150), 1)
    g.line(96 + 12, 19, 96 + 30, 22, color("#8ed7ff", 150), 1)
    g.rect(128 + 7, 8, 18, 16, color("#4d565c"))
    g.stroke(128 + 7, 8, 18, 16, color("#d49a33"), 1)
    g.rect(160 + 6, 7, 20, 18, color("#4d565c"))
    g.stroke(160 + 6, 7, 20, 18, color("#4bd060"), 2)
    g.rect(192 + 9, 8, 14, 4, color("#f04d42"))
    g.rect(192 + 10, 17, 12, 7, color("#273038"))
    g.rect(224 + 9, 8, 14, 4, color("#54e970"))
    g.rect(224 + 10, 17, 12, 7, color("#273038"))
    return g


def draw_clamp(g, x, y, rim, lamp, failed=False):
    g.rect(x + 5, y + 5, 22, 22, color("#15191d"))
    g.stroke(x + 4, y + 4, 24, 24, color(rim), 2)
    g.rect(x + 9, y + 8, 14, 16, color("#3d454b"))
    g.stroke(x + 9, y + 8, 14, 16, color("#777f86"), 1)
    g.circle(x + 16, y + 16, 6, color("#20262b"))
    g.circle(x + 16, y + 16, 3, color(lamp))
    g.rect(x + 11, y + 22, 10, 3, color("#252c32"))
    if failed:
        g.line(x + 10, y + 9, x + 22, y + 23, color("#f04d42"), 2)
        g.line(x + 22, y + 9, x + 10, y + 23, color("#f04d42"), 2)


def make_clamps():
    g = Canvas(128, 32)
    draw_clamp(g, 0, 0, "#69737c", "#5e6870")
    draw_clamp(g, 32, 0, "#d49a33", "#ffc85b")
    draw_clamp(g, 64, 0, "#49d05e", "#6aff7d")
    draw_clamp(g, 96, 0, "#e34b43", "#ff655c", True)
    return g


def arrow(g, x, y, direction):
    if direction == "right":
        pts = ((x + 8, y + 16), (x + 24, y + 16), (x + 20, y + 11), (x + 29, y + 16), (x + 20, y + 21), (x + 24, y + 16))
    elif direction == "left":
        pts = ((x + 24, y + 16), (x + 8, y + 16), (x + 12, y + 11), (x + 3, y + 16), (x + 12, y + 21), (x + 8, y + 16))
    elif direction == "up":
        pts = ((x + 16, y + 24), (x + 16, y + 8), (x + 11, y + 12), (x + 16, y + 3), (x + 21, y + 12), (x + 16, y + 8))
    else:
        pts = ((x + 16, y + 8), (x + 16, y + 24), (x + 11, y + 20), (x + 16, y + 29), (x + 21, y + 20), (x + 16, y + 24))
    for i in range(len(pts) - 1):
        g.line(*pts[i], *pts[i + 1], color("#86d8ff", 170), 2)
    g.line(x + 8, y + 20, x + 23, y + 20, color("#3fc3ff", 90), 1)


def make_fx():
    g = Canvas(256, 32)
    for i, d in enumerate(("right", "left", "up", "down")):
        arrow(g, i * 32, 0, d)
    for frame, ox in enumerate((128, 160)):
        cx, cy = ox + 16, 16
        rays = ((-10, -4), (-6, -11), (0, -13), (7, -9), (12, -1), (8, 8), (-2, 11), (-9, 5))
        for dx, dy in rays:
            g.line(cx, cy, cx + dx + frame, cy + dy, color("#ffc86d"), 1 + frame)
        g.circle(cx, cy, 2 + frame, color("#fff0b0"))
    debris(g, 192, -10, 0.5)
    g.circle(240, 16, 10, color("#30caff", 60))
    g.circle(240, 16, 6, color("#4fe1ff", 80))
    g.line(231, 16, 249, 16, color("#9deaff", 130), 2)
    g.line(240, 7, 240, 25, color("#9deaff", 130), 2)
    return g


def make_ui():
    g = Canvas(128, 32)
    for i in range(4):
        x = i * 32
        g.rect(x + 3, 3, 26, 26, color("#15191d"))
        g.stroke(x + 3, 3, 26, 26, color("#6c747b"), 1)
    g.line(8, 17, 14, 23, color("#5ee86a"), 3)
    g.line(14, 23, 25, 9, color("#5ee86a"), 3)
    g.circle(48, 16, 9, color("#d49a33"))
    g.circle(48, 16, 6, color("#15191d"))
    g.rect(47, 5, 3, 6, color("#d49a33"))
    g.rect(47, 21, 3, 6, color("#d49a33"))
    g.rect(37, 15, 6, 3, color("#d49a33"))
    g.rect(53, 15, 6, 3, color("#d49a33"))
    g.line(72, 9, 88, 25, color("#f05243"), 3)
    g.line(88, 9, 72, 25, color("#f05243"), 3)
    g.rect(102, 10, 20, 12, color("#4d565c"))
    g.stroke(102, 10, 20, 12, color("#d49a33"), 1)
    g.rect(106, 14, 12, 4, color("#252c32"))
    return g


def make_preview(states, tiles, clamps, fx, ui):
    g = Canvas(1250, 520, color("#11161c"))
    sections = ((18, 18, 1200, 230), (18, 275, 860, 210))
    for x, y, w, h in sections:
        g.rect(x, y, w, h, color("#1d242c"))
        g.stroke(x, y, w, h, color("#56616b"), 2)
    g.blit(states, 34, 34, 3)
    g.blit(tiles, 34, 292, 3)
    g.blit(clamps, 34, 394, 3)
    g.blit(fx, 450, 292, 2)
    g.blit(ui, 450, 380, 3)
    g.rect(18, 256, 1200, 3, color("#9aa5ad"))
    g.rect(18, 492, 860, 3, color("#9aa5ad"))
    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    states = make_states()
    tiles = make_tiles()
    clamps = make_clamps()
    fx = make_fx()
    ui = make_ui()
    preview = make_preview(states, tiles, clamps, fx, ui)
    outputs = {
        "hull_breach_states_64.png": states,
        "hull_breach_tiles_32.png": tiles,
        "hull_breach_clamps_32.png": clamps,
        "hull_breach_fx_32.png": fx,
        "hull_breach_ui_32.png": ui,
        "hull_breach_contact_sheet.png": preview,
    }
    for name, image in outputs.items():
        image.save(name)
    print("\n".join(str(OUT / name) for name in outputs))


if __name__ == "__main__":
    main()
