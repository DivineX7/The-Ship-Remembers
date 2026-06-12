from draw_asset_sheets import Canvas, OUT, color


def glow(g, cx, cy, c, r=8):
    g.circle(cx, cy, r + 4, (*c[:3], 45))
    g.circle(cx, cy, r + 1, (*c[:3], 105))
    g.circle(cx, cy, max(2, r // 2), c)


def icon_frame(g, x, y, rim="#71808a", fill="#1b2229"):
    g.rect(x + 3, y + 3, 26, 26, color("#070a0e", 160))
    g.rect(x + 5, y + 5, 22, 22, color(fill))
    g.stroke(x + 4, y + 4, 24, 24, color(rim), 2)


def check(g, x, y, c="#5ee86a", t=3):
    g.line(x + 8, y + 17, x + 14, y + 23, color(c), t)
    g.line(x + 14, y + 23, x + 25, y + 9, color(c), t)


def cross(g, x, y, c="#f05243", t=3):
    g.line(x + 9, y + 9, x + 23, y + 23, color(c), t)
    g.line(x + 23, y + 9, x + 9, y + 23, color(c), t)


def bolt(g, x, y, c="#69dfff"):
    g.poly(((x + 18, y + 4), (x + 9, y + 17), (x + 15, y + 17), (x + 12, y + 28), (x + 24, y + 13), (x + 18, y + 13)), color(c))
    g.stroke(x + 8, y + 3, 17, 26, color("#102029"), 1)


def lock(g, x, y, c="#61e677"):
    icon_frame(g, x, y, "#49bd5b", "#15251b")
    g.line(x + 12, y + 15, x + 12, y + 11, color(c), 2)
    g.line(x + 12, y + 11, x + 20, y + 11, color(c), 2)
    g.line(x + 20, y + 11, x + 20, y + 15, color(c), 2)
    g.rect(x + 10, y + 15, 12, 9, color(c))
    g.rect(x + 15, y + 18, 2, 4, color("#123019"))


def alert_triangle(g, x, y, c="#f05243"):
    icon_frame(g, x, y, "#c54038", "#281716")
    g.poly(((x + 16, y + 7), (x + 27, y + 25), (x + 5, y + 25)), color(c))
    g.rect(x + 15, y + 13, 2, 7, color("#1b0f0f"))
    g.rect(x + 15, y + 22, 2, 2, color("#1b0f0f"))


def reactor_core(g, x, y, c="#57e6aa"):
    icon_frame(g, x, y, "#59727a", "#1d252b")
    g.rect(x + 11, y + 6, 10, 20, color("#33414a"))
    g.stroke(x + 10, y + 5, 12, 22, color("#9aa4aa"), 1)
    glow(g, x + 16, y + 16, color(c), 7)
    g.line(x + 16, y + 7, x + 16, y + 25, color("#14292f"), 1)


def timer(g, x, y):
    icon_frame(g, x, y, "#79929a", "#172027")
    g.circle(x + 16, y + 17, 9, color("#2b353c"))
    g.stroke(x + 7, y + 8, 18, 18, color("#c8e9f0"), 1)
    g.rect(x + 13, y + 5, 6, 3, color("#c8e9f0"))
    g.line(x + 16, y + 17, x + 16, y + 10, color("#c8e9f0"), 2)
    g.line(x + 16, y + 17, x + 21, y + 19, color("#c8e9f0"), 2)


def make_event_icons():
    g = Canvas(512, 32)
    reactor_core(g, 0, 0, "#55f083")
    reactor_core(g, 32, 0, "#57dfff")
    icon_frame(g, 64, 0, "#54d463", "#102318")
    g.rect(64 + 7, 11, 18, 11, color("#1f7f35"))
    g.stroke(64 + 7, 11, 18, 11, color("#70f080"), 1)
    g.line(64 + 10, 16, 64 + 22, 16, color("#eaffea"), 2)
    g.line(64 + 16, 10, 64 + 16, 22, color("#eaffea"), 2)
    timer(g, 96, 0)
    lock(g, 128, 0)
    alert_triangle(g, 160, 0)
    icon_frame(g, 192, 0, "#d84b43", "#231516")
    g.line(200, 21, 208, 13, color("#121518"), 2)
    g.line(208, 13, 216, 17, color("#121518"), 2)
    g.line(204, 25, 221, 8, color("#f05243"), 2)
    icon_frame(g, 224, 0, "#5bd66f", "#14261a")
    check(g, 224, 0)
    icon_frame(g, 256, 0, "#67dfff", "#112029")
    g.circle(272, 16, 10, color("#58d9ff", 70))
    g.stroke(262, 6, 20, 20, color("#9ceaff", 1), 1)
    g.line(260, 16, 284, 16, color("#9ceaff", 170), 2)
    icon_frame(g, 288, 0, "#f0a33d", "#211715")
    g.rect(296, 10, 17, 10, color("#e85b32"))
    g.stroke(295, 9, 19, 12, color("#ffc16a"), 1)
    g.circle(315, 15, 3, color("#fff0ad"))
    icon_frame(g, 320, 0, "#e04d45", "#241618")
    g.rect(327, 9, 18, 14, color("#e04d45", 115))
    g.stroke(326, 8, 20, 16, color("#ff786f"), 1)
    icon_frame(g, 352, 0, "#5ee86a", "#14261a")
    g.rect(359, 10, 18, 12, color("#283238"))
    g.stroke(358, 9, 20, 14, color("#6fe882"), 2)
    g.rect(364, 14, 8, 4, color("#6fe882"))
    icon_frame(g, 384, 0, "#8ec7ff", "#13212d")
    g.poly(((400, 6), (413, 16), (400, 26), (387, 16)), color("#86d8ff"))
    g.circle(400, 16, 5, color("#17364a"))
    icon_frame(g, 416, 0, "#f0a33d", "#211715")
    bolt(g, 416, 0, "#f0c24d")
    icon_frame(g, 448, 0, "#d84b43", "#231516")
    g.circle(464, 16, 9, color("#d84b43"))
    g.circle(460, 13, 2, color("#1d1011"))
    g.circle(468, 13, 2, color("#1d1011"))
    g.rect(460, 20, 8, 2, color("#1d1011"))
    icon_frame(g, 480, 0, "#6edfff", "#12242c")
    g.line(488, 18, 504, 18, color("#a8f3ff"), 2)
    g.line(500, 14, 507, 18, color("#a8f3ff"), 2)
    g.line(500, 22, 507, 18, color("#a8f3ff"), 2)
    return g


def progress_ring(g, x, y, pct, c="#62e878"):
    icon_frame(g, x, y, "#6d7a83", "#172027")
    g.circle(x + 16, y + 16, 11, color("#273139"))
    g.circle(x + 16, y + 16, 7, color("#111820"))
    segments = int(round(pct * 12))
    pts = ((16, 5), (22, 7), (27, 11), (28, 17), (25, 23), (20, 27), (14, 27), (8, 24), (5, 18), (5, 12), (9, 7), (14, 5))
    for i in range(segments):
        px, py = pts[i % len(pts)]
        g.rect(x + px - 1, y + py - 1, 3, 3, color(c))


def progress_bar(g, x, y, pct, c="#62e878", icon=None):
    g.rect(x + 1, y + 8, 94, 16, color("#0c1116"))
    g.stroke(x, y + 7, 96, 18, color("#5f6b73"), 1)
    if icon == "wrench":
        g.line(x + 7, y + 19, x + 17, y + 9, color("#98a2a8"), 2)
        g.circle(x + 18, y + 8, 3, color("#98a2a8"))
    fill = int(72 * pct)
    for i in range(6):
        sx = x + 20 + i * 11
        g.rect(sx, y + 12, 8, 8, color(c if i * 12 < fill else "#1b252c"))


def make_progress_ui():
    g = Canvas(512, 64)
    for i, pct in enumerate((0, 0.25, 0.5, 0.75, 1.0)):
        progress_ring(g, i * 32, 0, pct)
    icon_frame(g, 160, 0, "#54d463", "#14261a")
    check(g, 160, 0)
    icon_frame(g, 192, 0, "#68dfff", "#13232b")
    g.rect(198, 12, 20, 9, color("#273238"))
    g.stroke(197, 11, 22, 11, color("#70e6ff"), 2)
    g.rect(202, 15, 12, 3, color("#70e6ff"))
    icon_frame(g, 224, 0, "#e6a33d", "#251d13")
    g.rect(230, 10, 20, 13, color("#34383b"))
    g.stroke(229, 9, 22, 15, color("#d49a33"), 2)
    g.line(234, 16, 246, 16, color("#d49a33"), 1)
    for i, pct in enumerate((0, 0.25, 0.5, 0.75, 1.0)):
        progress_bar(g, i * 96, 32, pct, icon="wrench" if i == 0 else None)
    return g


def corner(g, x, y, c, flip_x=False, flip_y=False):
    ox = x + (32 if flip_x else 0)
    oy = y + (32 if flip_y else 0)
    sx = -1 if flip_x else 1
    sy = -1 if flip_y else 1
    g.rect(ox, oy, sx * 24, sy * 5, c)
    g.rect(ox, oy, sx * 5, sy * 24, c)
    g.rect(ox + sx * 6, oy + sy * 6, sx * 15, sy * 3, color("#15191d"))
    g.rect(ox + sx * 6, oy + sy * 6, sx * 3, sy * 15, color("#15191d"))


def make_room_alert_overlays():
    g = Canvas(256, 64)
    palettes = (("#f05243", "#321617"), ("#e6a33d", "#2b1d10"), ("#68dfff", "#112630"), ("#62e878", "#142619"))
    for i, (rim, fill) in enumerate(palettes):
        x = i * 64
        g.rect(x + 5, 5, 54, 54, color(fill, 80))
        corner(g, x + 7, 7, color(rim))
        corner(g, x + 57, 7, color(rim), True, False)
        corner(g, x + 7, 57, color(rim), False, True)
        corner(g, x + 57, 57, color(rim), True, True)
        if i == 0:
            alert_triangle(g, x + 16, 16)
        elif i == 1:
            bolt(g, x + 16, 16, "#f0c24d")
        elif i == 2:
            g.circle(x + 32, 32, 14, color("#68dfff", 70))
            g.stroke(x + 18, 18, 28, 28, color("#9ceaff"), 1)
        else:
            check(g, x + 16, 16)
    return g


def toast_panel(g, x, y, accent, kind):
    g.rect(x + 2, y + 4, 156, 32, color("#0b1015", 230))
    g.rect(x + 6, y + 8, 148, 24, color("#17212a"))
    g.stroke(x + 2, y + 4, 156, 32, color(accent), 2)
    g.rect(x + 62, y + 33, 36, 4, color(accent))
    if kind == "enemy":
        alert_triangle(g, x + 8, y + 4, accent)
    elif kind == "jump":
        g.poly(((x + 24, y + 10), (x + 39, y + 20), (x + 24, y + 30), (x + 9, y + 20)), color(accent))
        g.circle(x + 24, y + 20, 5, color("#102029"))
    elif kind == "destroyed":
        cross(g, x + 8, y + 4, accent)
    else:
        bolt(g, x + 8, y + 4, accent)
    for i in range(5):
        g.rect(x + 52 + i * 16, y + 17, 10, 4, color(accent if i < 3 else "#28343d"))


def make_toasts():
    g = Canvas(640, 40)
    specs = (("#f05243", "enemy"), ("#68dfff", "jump"), ("#f05243", "destroyed"), ("#e6a33d", "power"))
    for i, (accent, kind) in enumerate(specs):
        toast_panel(g, i * 160, 0, accent, kind)
    return g


def slot_bar(g, x, y, filled, total, c):
    g.rect(x + 1, y + 6, 62, 20, color("#0d1318"))
    g.stroke(x, y + 5, 64, 22, color("#56616b"), 1)
    for i in range(total):
        sx = x + 7 + i * 9
        g.rect(sx, y + 10, 6, 12, color(c if i < filled else "#1d2830"))


def hp_ring(g, x, y, pct, c):
    progress_ring(g, x, y, pct, c)
    g.rect(x + 12, y + 15, 8, 3, color(c))


def portrait_frame(g, x, y, accent):
    icon_frame(g, x, y, accent, "#18212a")
    g.circle(x + 16, y + 11, 6, color("#b7c4c8"))
    g.rect(x + 10, y + 17, 12, 8, color("#3f4b53"))
    g.rect(x + 8, y + 26, 16, 2, color(accent))


def make_hud_widgets():
    g = Canvas(512, 64)
    for i, fill in enumerate((0, 1, 2, 3, 4, 5)):
        slot_bar(g, i * 64, 0, fill, 5, "#5ee86a")
    for i, pct in enumerate((1, 0.75, 0.5, 0.25)):
        hp_ring(g, i * 32, 32, pct, "#62e878" if pct > 0.5 else "#e6a33d")
    for i, c in enumerate(("#f0a33d", "#54d463", "#e04d45", "#60d8c2")):
        portrait_frame(g, 160 + i * 32, 32, c)
    icon_frame(g, 288, 32, "#f05243", "#211517")
    g.rect(296, 43, 16, 5, color("#d84b43"))
    g.circle(304, 39, 6, color("#6d7377"))
    icon_frame(g, 320, 32, "#6edfff", "#13242d")
    g.circle(336, 48, 10, color("#6edfff", 70))
    g.line(326, 48, 346, 48, color("#aaf2ff"), 2)
    for i, c in enumerate(("#62e878", "#68dfff", "#e6a33d", "#f05243")):
        icon_frame(g, 352 + i * 32, 32, c, "#162027")
        g.rect(360 + i * 32, 46, 16, 4, color(c))
    return g


def make_debug_log_ui():
    g = Canvas(320, 128)
    g.rect(4, 4, 68, 24, color("#101820"))
    g.stroke(4, 4, 68, 24, color("#5f6b73"), 1)
    g.line(14, 11, 21, 16, color("#8edfff"), 2)
    g.line(21, 16, 14, 21, color("#8edfff"), 2)
    g.rect(32, 9, 28, 14, color("#1c2730"))
    g.stroke(32, 9, 28, 14, color("#5f6b73"), 1)
    g.rect(84, 4, 232, 24, color("#101820"))
    g.stroke(84, 4, 232, 24, color("#5f6b73"), 1)
    g.line(98, 19, 106, 11, color("#8edfff"), 2)
    g.line(106, 11, 114, 19, color("#8edfff"), 2)
    g.rect(4, 40, 312, 82, color("#0a0f13", 235))
    g.stroke(4, 40, 312, 82, color("#5f6b73"), 2)
    g.rect(8, 44, 304, 16, color("#121b22"))
    g.line(160, 56, 168, 48, color("#a8b7c0"), 2)
    g.line(168, 48, 176, 56, color("#a8b7c0"), 2)
    for i, c in enumerate(("#62e878", "#68dfff", "#e6a33d", "#f05243", "#a8b7c0")):
        y = 68 + i * 9
        g.rect(14, y, 22, 5, color("#172027"))
        g.rect(42, y, 150 - i * 14, 5, color(c))
    g.rect(300, 64, 5, 48, color("#26313a"))
    g.rect(300, 76, 5, 18, color("#71808a"))
    return g


def make_contact_sheet(images):
    rows = (
        ("event_feedback_icons_32.png", 3),
        ("action_progress_ui.png", 2),
        ("room_alert_overlays_64.png", 2),
        ("toast_panels_160x40.png", 2),
        ("hud_widgets_32.png", 2),
        ("debug_log_ui.png", 2),
    )
    heights = [images[name].height * scale + 28 for name, scale in rows]
    g = Canvas(1680, 36 + sum(heights) + 18 * len(rows), color("#11161c"))
    y = 18
    for name, scale in rows:
        img = images[name]
        h = img.height * scale + 28
        g.rect(18, y, 1620, h, color("#1d242c"))
        g.stroke(18, y, 1620, h, color("#56616b"), 2)
        g.blit(img, 34, y + 14, scale)
        g.rect(18, y + h + 6, 1620, 3, color("#9aa5ad"))
        y += h + 18
    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    images = {
        "event_feedback_icons_32.png": make_event_icons(),
        "action_progress_ui.png": make_progress_ui(),
        "room_alert_overlays_64.png": make_room_alert_overlays(),
        "toast_panels_160x40.png": make_toasts(),
        "hud_widgets_32.png": make_hud_widgets(),
        "debug_log_ui.png": make_debug_log_ui(),
    }
    images["feedback_ui_contact_sheet.png"] = make_contact_sheet(images)
    for name, image in images.items():
        image.save(name)
    print("\n".join(str(OUT / name) for name in images))


if __name__ == "__main__":
    main()
