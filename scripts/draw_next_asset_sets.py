from draw_asset_sheets import Canvas, OUT, color


SYSTEMS = ("reactor", "pilot", "weapons", "shields", "life", "engines", "medbay")
STATES = ("ok", "damaged", "broken", "repairing")


def glow(g, cx, cy, c, r=7):
    g.circle(cx, cy, r + 2, (*c[:3], 45))
    g.circle(cx, cy, r, (*c[:3], 120))
    g.circle(cx, cy, max(1, r // 2), c)


def crack(g, x, y, scale=1.0, c="#11161a"):
    for x0, y0, x1, y1 in (
        (3, 21, 10, 14),
        (10, 14, 17, 17),
        (17, 17, 24, 9),
        (13, 16, 10, 25),
        (20, 15, 27, 21),
    ):
        g.line(x + x0 * scale, y + y0 * scale, x + x1 * scale, y + y1 * scale, color(c), max(1, round(scale)))


def sparks(g, x, y, size=32, big=False):
    cx = x + size * 0.72
    cy = y + size * 0.62
    rays = ((-8, -2), (-5, -8), (0, -10), (6, -6), (10, -1), (6, 6), (-2, 8), (-8, 4))
    for dx, dy in rays:
        g.line(cx, cy, cx + dx, cy + dy, color("#ffc56a"), 2 if big else 1)
    g.circle(cx, cy, 3 if big else 2, color("#fff1a8"))


def smoke(g, x, y, size=32, frame=0):
    puffs = (
        (12, 21, 5, "#6e7374"),
        (17, 15, 7, "#8b9090"),
        (22, 20, 5, "#5d6262"),
        (15, 10, 4, "#a7aaaa"),
    )
    for px, py, r, c in puffs:
        g.circle(x + px + frame, y + py - frame, r, color(c, 150))


def machine_base(g, x, y, accent="#75d8ff"):
    g.rect(x + 4, y + 7, 24, 20, color("#2b333a"))
    g.stroke(x + 4, y + 7, 24, 20, color("#8a949c"), 2)
    g.rect(x + 8, y + 10, 16, 5, color(accent))
    g.rect(x + 9, y + 20, 4, 3, color("#e0c85f"))
    g.rect(x + 16, y + 20, 4, 3, color("#6fe083"))


def draw_system_icon(g, x, y, sys, state="ok"):
    accent = {
        "reactor": "#ffa63f",
        "pilot": "#6bd9ff",
        "weapons": "#f07a42",
        "shields": "#75dcff",
        "life": "#6ee5ae",
        "engines": "#58aaf4",
        "medbay": "#77d59a",
    }[sys]
    if sys == "reactor":
        g.rect(x + 6, y + 5, 20, 24, color("#303840"))
        g.stroke(x + 5, y + 4, 22, 26, color("#9aa4aa"), 2)
        glow(g, x + 16, y + 17, color(accent), 7)
        g.line(x + 16, y + 6, x + 16, y + 28, color("#5f371d"), 2)
    elif sys == "pilot":
        machine_base(g, x, y, accent)
        g.rect(x + 9, y + 17, 14, 7, color("#20282e"))
        g.line(x + 12, y + 20, x + 20, y + 20, color("#c8f7ff"))
    elif sys == "weapons":
        g.rect(x + 7, y + 9, 18, 17, color("#33383e"))
        g.stroke(x + 6, y + 8, 20, 19, color("#939ba2"), 2)
        g.rect(x + 10, y + 3, 4, 12, color("#646d74"))
        g.rect(x + 18, y + 3, 4, 12, color("#646d74"))
        g.rect(x + 13, y + 16, 6, 7, color(accent))
    elif sys == "shields":
        g.circle(x + 16, y + 16, 12, color("#263f4c"))
        g.circle(x + 16, y + 16, 9, color("#2b9fd0"))
        g.circle(x + 16, y + 16, 5, color("#c9f6ff"))
        for px, py in ((16, 3), (29, 16), (16, 29), (3, 16)):
            g.circle(x + px, y + py, 2, color(accent))
    elif sys == "life":
        g.rect(x + 5, y + 8, 22, 18, color("#303936"))
        g.stroke(x + 4, y + 7, 24, 20, color("#87948d"), 2)
        for i, h in enumerate((10, 13, 8)):
            g.rect(x + 8 + i * 6, y + 19 - h, 4, h, color(accent))
        g.circle(x + 11, y + 11, 3, color("#b7ffe8"))
    elif sys == "engines":
        g.rect(x + 5, y + 6, 22, 19, color("#31383f"))
        g.stroke(x + 4, y + 5, 24, 21, color("#7f8a92"), 2)
        g.rect(x + 9, y + 8, 14, 11, color("#4e5961"))
        glow(g, x + 16, y + 24, color(accent), 5)
    elif sys == "medbay":
        g.rect(x + 7, y + 5, 18, 23, color("#d4dedb"))
        g.stroke(x + 6, y + 4, 20, 24, color("#7c8888"), 2)
        g.rect(x + 14, y + 9, 4, 12, color(accent))
        g.rect(x + 10, y + 13, 12, 4, color(accent))
        g.rect(x + 24, y + 10, 4, 13, color("#2f4144"))

    if state == "damaged":
        crack(g, x, y)
        g.rect(x + 24, y + 8, 3, 8, color("#88412d"))
        g.rect(x + 25, y + 9, 2, 2, color("#ff9d4a"))
        smoke(g, x + 1, y - 2, frame=1)
    elif state == "broken":
        g.rect(x + 5, y + 6, 23, 22, color("#050708", 115))
        crack(g, x, y, 1.0, "#000000")
        g.line(x + 8, y + 8, x + 24, y + 24, color("#e34b43"), 2)
        g.line(x + 24, y + 8, x + 8, y + 24, color("#e34b43"), 2)
        smoke(g, x, y - 3, frame=2)
    elif state == "repairing":
        g.stroke(x + 2, y + 2, 28, 28, color("#69dfff"), 2)
        g.line(x + 8, y + 26, x + 26, y + 8, color("#69dfff"), 2)
        sparks(g, x, y)


def make_system_damage():
    g = Canvas(32 * len(SYSTEMS), 32 * len(STATES))
    for row, state in enumerate(STATES):
        for col, sys in enumerate(SYSTEMS):
            draw_system_icon(g, col * 32, row * 32, sys, state)
    return g


def draw_flame(g, x, y, frame=0):
    offsets = ((0, 0), (1, -2), (-1, 1), (2, -1))[frame % 4]
    ox, oy = offsets
    g.circle(x + 16, y + 24, 8, color("#ff6a2a"))
    g.poly(((x + 7, y + 26), (x + 12 + ox, y + 12 + oy), (x + 16, y + 20), (x + 21 - ox, y + 7 - oy), (x + 25, y + 26)), color("#e94721"))
    g.poly(((x + 11, y + 26), (x + 16 + ox, y + 14), (x + 21, y + 26)), color("#ffd36b"))
    g.rect(x + 7, y + 27, 18, 2, color("#5a2018", 190))


def draw_scorch(g, x, y, large=False):
    g.circle(x + 16, y + 20, 8 if large else 6, color("#0c0d0d", 220))
    g.circle(x + 16, y + 20, 5 if large else 3, color("#2a211b", 210))
    for px, py in ((7, 18), (25, 16), (11, 27), (23, 26), (15, 10)):
        g.px(x + px, y + py, color("#4a382d"))


def draw_foam(g, x, y, frame=0):
    for i, (px, py, r) in enumerate(((9, 22, 5), (16, 18, 7), (23, 22, 5), (14, 25, 4), (21, 26, 3))):
        g.circle(x + px + (frame % 2), y + py - (frame // 2), r, color("#d8f3ff", 185))
        g.circle(x + px, y + py, max(1, r - 3), color("#ffffff", 210))
    g.line(x + 6, y + 27, x + 27, y + 24, color("#8ed8ff", 150), 1)


def make_fire_set():
    g = Canvas(384, 32)
    for i in range(4):
        draw_flame(g, i * 32, 0, i)
    for i in range(3):
        smoke(g, 128 + i * 32, -1, frame=i)
    draw_scorch(g, 224, 0)
    draw_scorch(g, 256, 0, True)
    for i in range(3):
        draw_foam(g, 288 + i * 32, 0, i)
    return g


def door_frame(g, x, y, airlock=False):
    g.rect(x + 3, y + 4, 26, 24, color("#1a2026"))
    g.stroke(x + 2, y + 3, 28, 26, color("#74808a"), 2)
    if airlock:
        g.stroke(x + 5, y + 6, 22, 20, color("#4e6e62"), 2)
        g.rect(x + 5, y + 12, 3, 8, color("#58d28f"))
        g.rect(x + 24, y + 12, 3, 8, color("#58d28f"))
    else:
        g.rect(x + 4, y + 7, 3, 18, color("#c99336"))
        g.rect(x + 25, y + 7, 3, 18, color("#c99336"))


def draw_door(g, x, y, state, airlock=False):
    door_frame(g, x, y, airlock)
    if state == "open":
        g.rect(x + 7, y + 7, 18, 18, color("#050708"))
        g.rect(x + 5, y + 5, 4, 22, color("#48535c"))
        g.rect(x + 23, y + 5, 4, 22, color("#48535c"))
    else:
        g.rect(x + 7, y + 7, 18, 18, color("#3b444c"))
        g.line(x + 16, y + 8, x + 16, y + 24, color("#15191d"), 2)
        g.stroke(x + 9, y + 9, 14, 14, color("#21272e"), 1)
    if state == "locked":
        g.rect(x + 12, y + 13, 8, 9, color("#9c2d29"))
        g.stroke(x + 11, y + 12, 10, 11, color("#f05b4f"), 1)
        g.line(x + 14, y + 12, x + 14, y + 9, color("#e0c260"), 1)
        g.line(x + 14, y + 9, x + 18, y + 9, color("#e0c260"), 1)
        g.line(x + 18, y + 9, x + 18, y + 12, color("#e0c260"), 1)
    elif state == "venting":
        g.rect(x + 7, y + 7, 18, 18, color("#2f3940"))
        for oy in (10, 16, 22):
            g.line(x + 6, y + oy, x + 26, y + oy - 4, color("#cfe8f0", 130), 2)
    elif state == "damaged":
        crack(g, x, y)
        g.rect(x + 23, y + 19, 3, 3, color("#f15b3d"))
        sparks(g, x, y)


def make_doors():
    g = Canvas(256, 32)
    frames = (
        ("closed", False),
        ("open", False),
        ("locked", False),
        ("venting", False),
        ("damaged", False),
        ("closed", True),
        ("open", True),
        ("venting", True),
    )
    for i, (state, airlock) in enumerate(frames):
        draw_door(g, i * 32, 0, state, airlock)
    return g


def draw_role_crew(g, x, y, role, facing="down", step=0):
    spec = {
        "pilot": ("#344a5a", "#f0a23e", "#9ae6ff"),
        "medic": ("#d6dfdc", "#54bf84", "#baf8ff"),
        "security": ("#243744", "#e04d45", "#84cfff"),
        "scientist": ("#46524d", "#60d8c2", "#a5f0ff"),
    }[role]
    suit, accent, visor = map(color, spec)
    dark = color("#20262c")
    shadow = color("#000000", 80)
    leg_a, leg_b = ((-1, 1) if step == 1 else (1, -1) if step == 2 else (0, 0))
    g.rect(x + 10, y + 27, 12, 2, shadow)
    g.rect(x + 10 + leg_a, y + 21, 5, 7, dark)
    g.rect(x + 17 + leg_b, y + 21, 5, 7, dark)
    g.rect(x + 9 + leg_a, y + 26, 6, 3, color("#343c43"))
    g.rect(x + 17 + leg_b, y + 26, 6, 3, color("#343c43"))
    if facing == "left":
        g.rect(x + 5, y + 14, 5, 10, suit)
        g.rect(x + 22, y + 15, 4, 8, suit)
    elif facing == "right":
        g.rect(x + 22, y + 14, 5, 10, suit)
        g.rect(x + 6, y + 15, 4, 8, suit)
    else:
        g.rect(x + 5, y + 15, 5, 9, suit)
        g.rect(x + 22, y + 15, 5, 9, suit)
    g.rect(x + 9, y + 12, 14, 12, suit)
    g.stroke(x + 8, y + 11, 16, 14, color("#15191d"))
    g.rect(x + 15, y + 12, 2, 12, accent)
    g.rect(x + 11, y + 18, 10, 4, color("#333d44"))
    if role == "medic":
        g.rect(x + 13, y + 18, 6, 2, accent)
        g.rect(x + 15, y + 16, 2, 6, accent)
    elif role == "security":
        g.rect(x + 11, y + 17, 10, 3, color("#161c22"))
        g.rect(x + 21, y + 19, 5, 2, color("#84909a"))
    elif role == "scientist":
        g.rect(x + 10, y + 18, 4, 3, color("#75f0df"))
        g.rect(x + 18, y + 18, 4, 3, color("#7e8aff"))
    else:
        g.rect(x + 12, y + 18, 8, 3, accent)
    g.circle(x + 16, y + 9, 8, color("#2f373e"))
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
    g.rect(x + 15, y + 5, 2, 9, accent)


def make_crew_roles():
    g = Canvas(256, 128)
    frames = (("down", 0), ("up", 0), ("left", 0), ("right", 0), ("down", 1), ("down", 2), ("left", 1), ("right", 2))
    for row, role in enumerate(("pilot", "medic", "security", "scientist")):
        for col, (facing, step) in enumerate(frames):
            draw_role_crew(g, col * 32, row * 32, role, facing, step)
    return g


def make_combat_fx():
    g = Canvas(512, 32)
    # 0-2 laser shot and impact
    g.line(4, 16, 28, 16, color("#ff493d"), 3)
    g.line(7, 15, 26, 15, color("#fff1a6"), 1)
    g.line(36, 16, 62, 16, color("#ff7a36"), 4)
    g.line(40, 15, 58, 15, color("#fff7a8"), 2)
    sparks(g, 64, 0, big=True)
    # 3-5 slug/missile/trail
    g.rect(101, 13, 14, 6, color("#c7c7bb"))
    g.rect(96, 14, 5, 4, color("#f06c2f"))
    g.stroke(101, 13, 14, 6, color("#31363c"), 1)
    g.poly(((132, 16), (146, 9), (154, 16), (146, 23)), color("#bbc2c4"))
    g.rect(129, 14, 7, 4, color("#e95e35"))
    smoke(g, 159, -2, frame=1)
    # 6-8 shield impacts
    for i, ox in enumerate((192, 224, 256)):
        g.circle(ox + 16, 16, 11 - i * 2, color("#6dd6ff", 90))
        g.stroke(ox + 5 + i, 5 + i, 22 - i * 2, 22 - i * 2, color("#9ce8ff", 150), 1)
        g.line(ox + 3, 16, ox + 13, 16, color("#9ce8ff"), 2)
    # 9-10 hull impact
    sparks(g, 288, 0)
    draw_scorch(g, 320, 0, True)
    # 11-14 explosion/debris
    for i, ox in enumerate((352, 384, 416)):
        g.circle(ox + 16, 17, 5 + i * 3, color("#ff6a2a"))
        g.circle(ox + 16, 17, 3 + i, color("#ffe08a"))
        for dx, dy in ((-10, -4), (9, -7), (-6, 9), (11, 7)):
            g.rect(ox + 16 + dx, 17 + dy, 2, 2, color("#5f4c3c"))
    for px, py in ((454, 13), (462, 17), (471, 10), (476, 22), (485, 15), (493, 20)):
        g.poly(((px - 3, py), (px, py - 3), (px + 3, py + 1), (px, py + 3)), color("#6d7377"))
    # 15 flash ring
    g.circle(496, 16, 12, color("#4fd6ff", 70))
    g.circle(496, 16, 6, color("#b8f8ff", 130))
    g.line(484, 16, 508, 16, color("#cfffff", 170), 2)
    g.line(496, 4, 496, 28, color("#cfffff", 170), 2)
    return g


def prop_frame(g, x, y, size):
    g.rect(x + 2, y + 2, size - 4, size - 4, color("#000000", 40))


def draw_prop(g, x, y, size, kind):
    s = size / 64.0
    prop_frame(g, x, y, size)
    if kind == "bridge":
        g.rect(x + 8 * s, y + 18 * s, 48 * s, 28 * s, color("#263039"))
        g.stroke(x + 7 * s, y + 17 * s, 50 * s, 30 * s, color("#7e8a92"), max(1, round(2 * s)))
        for i, c in enumerate(("#4fe48e", "#55d6ff", "#e0c45f")):
            g.rect(x + (13 + i * 13) * s, y + 23 * s, 9 * s, 10 * s, color(c))
        g.rect(x + 18 * s, y + 38 * s, 28 * s, 5 * s, color("#151b20"))
    elif kind == "reactor":
        g.rect(x + 18 * s, y + 8 * s, 28 * s, 48 * s, color("#303840"))
        g.stroke(x + 17 * s, y + 7 * s, 30 * s, 50 * s, color("#9aa4aa"), max(1, round(2 * s)))
        glow(g, x + 32 * s, y + 32 * s, color("#ffa63f"), round(14 * s))
        for ox in (12, 48):
            g.rect(x + ox * s, y + 18 * s, 5 * s, 30 * s, color("#21282e"))
    elif kind == "medbay":
        g.rect(x + 16 * s, y + 8 * s, 32 * s, 48 * s, color("#d5dfdc"))
        g.stroke(x + 15 * s, y + 7 * s, 34 * s, 50 * s, color("#778584"), max(1, round(2 * s)))
        g.rect(x + 22 * s, y + 16 * s, 20 * s, 10 * s, color("#79d6a0"))
        g.rect(x + 29 * s, y + 12 * s, 6 * s, 30 * s, color("#62bf88"))
        g.rect(x + 22 * s, y + 28 * s, 20 * s, 18 * s, color("#46545a"))
    elif kind == "weapons":
        g.rect(x + 10 * s, y + 18 * s, 44 * s, 30 * s, color("#30363d"))
        g.stroke(x + 9 * s, y + 17 * s, 46 * s, 32 * s, color("#87919a"), max(1, round(2 * s)))
        for ox in (18, 30, 42):
            g.rect(x + ox * s, y + 8 * s, 6 * s, 22 * s, color("#65717a"))
        g.rect(x + 26 * s, y + 34 * s, 12 * s, 10 * s, color("#e8783f"))
    elif kind == "oxygen":
        g.rect(x + 10 * s, y + 14 * s, 44 * s, 36 * s, color("#303a38"))
        g.stroke(x + 9 * s, y + 13 * s, 46 * s, 38 * s, color("#87958f"), max(1, round(2 * s)))
        for i, h in enumerate((24, 30, 20)):
            g.rect(x + (16 + i * 12) * s, y + (42 - h) * s, 8 * s, h * s, color("#69dfaa"))
        g.rect(x + 20 * s, y + 44 * s, 24 * s, 4 * s, color("#151c20"))
    elif kind == "engine":
        g.rect(x + 9 * s, y + 12 * s, 46 * s, 32 * s, color("#2f363d"))
        g.stroke(x + 8 * s, y + 11 * s, 48 * s, 34 * s, color("#7f8a92"), max(1, round(2 * s)))
        for ox in (15, 26, 37):
            g.rect(x + ox * s, y + 16 * s, 8 * s, 24 * s, color("#4d5961"))
        glow(g, x + 32 * s, y + 50 * s, color("#58aaf4"), round(9 * s))


def make_room_props(size=64):
    g = Canvas(size * 6, size)
    for i, kind in enumerate(("bridge", "reactor", "medbay", "weapons", "oxygen", "engine")):
        draw_prop(g, i * size, 0, size, kind)
    return g


def make_contact_sheet(images):
    rows = (
        ("system_damage_32.png", 3),
        ("fire_set_32.png", 3),
        ("doors_airlocks_32.png", 3),
        ("crew_roles_32.png", 3),
        ("weapon_shield_fx_32.png", 2),
        ("room_props_64.png", 2),
        ("room_props_96.png", 1),
    )
    row_heights = [images[name].height * scale + 28 for name, scale in rows]
    canvas_height = 36 + sum(row_heights) + 18 * len(rows)
    g = Canvas(1320, canvas_height, color("#11161c"))
    y = 18
    for name, scale in rows:
        img = images[name]
        h = img.height * scale + 28
        g.rect(18, y, 1284, h, color("#1d242c"))
        g.stroke(18, y, 1284, h, color("#56616b"), 2)
        g.blit(img, 34, y + 14, scale)
        g.rect(18, y + h + 6, 1284, 3, color("#9aa5ad"))
        y += h + 18
    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    images = {
        "system_damage_32.png": make_system_damage(),
        "fire_set_32.png": make_fire_set(),
        "doors_airlocks_32.png": make_doors(),
        "crew_roles_32.png": make_crew_roles(),
        "weapon_shield_fx_32.png": make_combat_fx(),
        "room_props_64.png": make_room_props(64),
        "room_props_96.png": make_room_props(96),
    }
    images["next_assets_contact_sheet.png"] = make_contact_sheet(images)
    for name, image in images.items():
        image.save(name)
    print("\n".join(str(OUT / name) for name in images))


if __name__ == "__main__":
    main()
