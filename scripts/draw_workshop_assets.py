from draw_asset_sheets import Canvas, OUT, color


DARK = "#202933"
MID = "#2f3a44"
EDGE = "#8fa0aa"
CYAN = "#5fd4ff"
GREEN = "#65e693"
ORANGE = "#f59a42"
RED = "#e84d4d"


def glow(g, cx, cy, c, r=6):
    g.circle(cx, cy, r + 3, (*c[:3], 36))
    g.circle(cx, cy, r + 1, (*c[:3], 95))
    g.circle(cx, cy, max(2, r // 2), c)


def spark(g, cx, cy, big=False):
    rays = ((-7, -2), (-4, -7), (1, -8), (6, -4), (8, 1), (4, 6), (-2, 7), (-7, 4))
    for dx, dy in rays:
        g.line(cx, cy, cx + dx, cy + dy, color("#ffc86d"), 2 if big else 1)
    g.circle(cx, cy, 2 if big else 1, color("#fff2b0"))


def bevel(g, x, y, w, h, fill=MID, rim=EDGE):
    g.rect(x, y, w, h, color("#000000", 45))
    g.rect(x + 1, y + 1, w - 2, h - 2, color(fill))
    g.stroke(x, y, w, h, color("#10161c"), 2)
    g.line(x + 2, y + 2, x + w - 3, y + 2, color(rim), 1)
    g.line(x + 2, y + 2, x + 2, y + h - 3, color("#5d6a73"), 1)
    g.line(x + 2, y + h - 3, x + w - 3, y + h - 3, color("#111820"), 1)


def display(g, x, y, w, h, c=CYAN, active=False, locked=False):
    fill = "#151d24" if not locked else "#2b171a"
    rim = RED if locked else "#64737d"
    g.rect(x, y, w, h, color(fill))
    g.stroke(x - 1, y - 1, w + 2, h + 2, color(rim), 1)
    if active:
        g.rect(x + 2, y + 2, w - 4, 3, color(c))
        g.rect(x + 3, y + h - 5, w - 8, 2, color("#d8fbff"))
    elif locked:
        g.line(x + 3, y + 3, x + w - 4, y + h - 4, color(RED), 2)
        g.line(x + w - 4, y + 3, x + 3, y + h - 4, color(RED), 2)
    else:
        g.rect(x + 3, y + h - 5, w - 6, 2, color("#46525c"))


def ingot(g, x, y, w=16, h=7):
    g.poly(((x + 2, y), (x + w - 2, y), (x + w, y + 2), (x + w - 2, y + h), (x + 2, y + h), (x, y + 2)), color("#a9b5bd"))
    g.line(x + 3, y + 2, x + w - 4, y + 2, color("#e0e7ea"), 1)
    g.line(x + 2, y + h - 1, x + w - 3, y + h - 1, color("#69747c"), 1)


def scrap_bits(g, x, y, scale=1):
    s = scale
    g.rect(x + 2 * s, y + 22 * s, 25 * s, 3 * s, color("#070a0d", 190))
    g.poly(((x + 3 * s, y + 15 * s), (x + 11 * s, y + 9 * s), (x + 16 * s, y + 19 * s), (x + 5 * s, y + 25 * s)), color("#8b5736"))
    g.poly(((x + 9 * s, y + 5 * s), (x + 25 * s, y + 8 * s), (x + 21 * s, y + 19 * s), (x + 7 * s, y + 15 * s)), color("#66727a"))
    g.rect(x + 17 * s, y + 13 * s, 10 * s, 5 * s, color("#9a4f35"))
    g.circle(x + 18 * s, y + 15 * s, max(1, 2 * s), color("#171b20"))
    g.circle(x + 26 * s, y + 15 * s, max(1, 2 * s), color("#171b20"))
    g.rect(x + 20 * s, y + 3 * s, 4 * s, 9 * s, color("#48535c"))
    g.rect(x + 21 * s, y + 2 * s, 2 * s, 10 * s, color("#9da8ae"))
    g.rect(x + 4 * s, y + 20 * s, 8 * s, 4 * s, color("#a95e39"))
    g.line(x + 5 * s, y + 5 * s, x + 19 * s, y + 24 * s, color("#10161b"), max(1, s))
    g.line(x + 3 * s, y + 20 * s, x + 13 * s, y + 15 * s, color(ORANGE), max(1, 2 * s))
    g.line(x + 13 * s, y + 15 * s, x + 23 * s, y + 25 * s, color(ORANGE), max(1, s))
    g.rect(x + 15 * s, y + 21 * s, 6 * s, 3 * s, color("#c6cdd1"))
    g.rect(x + 23 * s, y + 5 * s, 2 * s, 2 * s, color("#a9b2b8"))


def processor_body(g, x, y, state):
    bevel(g, x + 10, y + 13, 44, 40, DARK)
    g.rect(x + 14, y + 6, 20, 11, color("#252f38"))
    g.stroke(x + 13, y + 5, 22, 13, color("#72808a"), 2)
    g.rect(x + 18, y + 9, 13, 3, color("#10161b"))
    g.rect(x + 15, y + 27, 22, 15, color("#151c22"))
    g.stroke(x + 14, y + 26, 24, 17, color("#64707a"), 1)
    g.rect(x + 41, y + 18, 9, 24, color("#1a2229"))
    g.stroke(x + 40, y + 17, 11, 26, color("#596772"), 1)
    g.rect(x + 17, y + 45, 18, 5, color("#1b1110"))
    g.rect(x + 19, y + 45, 12, 4, color(ORANGE))

    if state == "idle":
        display(g, x + 37, y + 8, 13, 8, "#53616b")
        g.rect(x + 18, y + 31, 16, 5, color("#4f5a62"))
    elif state == "active":
        display(g, x + 37, y + 8, 13, 8, CYAN, True)
        g.rect(x + 18, y + 29, 16, 8, color("#f0b65e"))
        g.rect(x + 20, y + 31, 12, 4, color("#fff0a8"))
        glow(g, x + 27, y + 33, color(ORANGE), 6)
        spark(g, x + 47, y + 36, True)
    elif state == "full":
        display(g, x + 37, y + 8, 13, 8, GREEN, True)
        g.rect(x + 18, y + 31, 16, 5, color("#4f5a62"))
        g.rect(x + 36, y + 44, 17, 8, color("#162028"))
        g.stroke(x + 35, y + 43, 19, 10, color("#73808a"), 1)
        ingot(g, x + 38, y + 45, 13, 5)
        glow(g, x + 44, y + 48, color(GREEN), 5)


def crafting_table(g, x, y, state):
    bevel(g, x + 6, y + 21, 52, 32, DARK)
    g.rect(x + 11, y + 14, 42, 15, color("#202a32"))
    g.stroke(x + 10, y + 13, 44, 17, color("#71808a"), 1)
    g.rect(x + 13, y + 31, 36, 12, color("#111820"))
    g.line(x + 16, y + 35, x + 46, y + 35, color("#54616a"), 1)
    g.line(x + 28, y + 29, x + 18, y + 43, color("#8fa0aa"), 2)
    g.line(x + 20, y + 43, x + 34, y + 30, color("#5f6b73"), 1)
    g.circle(x + 48, y + 41, 3, color(ORANGE))
    display(g, x + 37, y + 7, 17, 11, GREEN if state == "active" else CYAN, state == "active", state == "locked")

    if state == "idle":
        g.rect(x + 17, y + 19, 16, 6, color("#38444c"))
        g.rect(x + 20, y + 21, 10, 2, color("#71808a"))
        g.rect(x + 34, y + 32, 8, 4, color("#26333b"))
    elif state == "active":
        g.poly(((x + 31, y + 5), (x + 47, y + 17), (x + 31, y + 29), (x + 15, y + 17)), color("#5fd4ff", 105))
        g.stroke(x + 15, y + 5, 32, 24, color("#a8f7ff"), 1)
        g.circle(x + 31, y + 17, 5, color(GREEN))
        glow(g, x + 31, y + 17, color(CYAN), 9)
        g.rect(x + 18, y + 36, 11, 4, color(GREEN))
        g.rect(x + 34, y + 36, 9, 4, color(CYAN))
    elif state == "locked":
        g.rect(x + 23, y + 30, 18, 14, color("#2b171a"))
        g.stroke(x + 22, y + 29, 20, 16, color(RED), 1)
        g.line(x + 27, y + 30, x + 27, y + 25, color("#f0c26a"), 2)
        g.line(x + 27, y + 25, x + 37, y + 25, color("#f0c26a"), 2)
        g.line(x + 37, y + 25, x + 37, y + 30, color("#f0c26a"), 2)
        g.rect(x + 29, y + 35, 7, 4, color(RED))


def make_workshop_machines():
    g = Canvas(64 * 6, 64)
    processor_body(g, 0, 0, "idle")
    processor_body(g, 64, 0, "active")
    processor_body(g, 128, 0, "full")
    crafting_table(g, 192, 0, "idle")
    crafting_table(g, 256, 0, "active")
    crafting_table(g, 320, 0, "locked")
    return g


def icon_frame(g, x, y, rim="#6e7d87", fill="#161f27"):
    g.rect(x + 4, y + 4, 24, 24, color(fill))
    g.stroke(x + 3, y + 3, 26, 26, color("#0b1015"), 2)
    g.line(x + 5, y + 5, x + 26, y + 5, color(rim), 1)
    g.line(x + 5, y + 5, x + 5, y + 26, color("#4e5a63"), 1)


def draw_lock_icon(g, x, y):
    icon_frame(g, x, y, "#b94c41", "#251619")
    g.line(x + 11, y + 15, x + 11, y + 11, color("#f0c26a"), 2)
    g.line(x + 11, y + 11, x + 21, y + 11, color("#f0c26a"), 2)
    g.line(x + 21, y + 11, x + 21, y + 15, color("#f0c26a"), 2)
    g.rect(x + 9, y + 15, 14, 9, color(RED))
    g.rect(x + 15, y + 18, 2, 4, color("#2b1414"))


def draw_check(g, x, y):
    icon_frame(g, x, y, "#4cbf65", "#13241a")
    g.line(x + 8, y + 17, x + 14, y + 23, color(GREEN), 3)
    g.line(x + 14, y + 23, x + 25, y + 9, color(GREEN), 3)


def draw_crafting_icons():
    g = Canvas(32 * 8, 32)

    icon_frame(g, 0, 0, "#8a6d57", "#1f1916")
    scrap_bits(g, 3, 5)

    icon_frame(g, 32, 0, "#8fa0aa", "#172027")
    ingot(g, 40, 12, 17, 8)
    ingot(g, 43, 18, 14, 6)

    icon_frame(g, 64, 0, "#6c8792", "#16212a")
    g.circle(80, 16, 8, color("#4f5b63"))
    for tx, ty in ((79, 5), (79, 25), (69, 15), (89, 15), (72, 8), (86, 22), (72, 22), (86, 8)):
        g.rect(tx, ty, 3, 3, color("#7f8b93"))
    g.circle(80, 16, 3, color("#141b21"))
    g.line(69, 24, 91, 24, color(CYAN), 2)
    g.line(86, 20, 92, 24, color(CYAN), 2)
    g.line(86, 28, 92, 24, color(CYAN), 2)

    icon_frame(g, 96, 0, "#65a2b2", "#151f27")
    g.rect(115, 9, 9, 12, color("#22414a"))
    g.stroke(114, 8, 11, 14, color(CYAN), 1)
    g.rect(117, 12, 5, 2, color(GREEN))
    g.line(104, 24, 116, 12, color("#a5b1b8"), 2)
    g.circle(118, 10, 3, color("#a5b1b8"))

    icon_frame(g, 128, 0, "#dd8d45", "#211816")
    g.rect(137, 9, 14, 15, color("#4b555c"))
    g.stroke(136, 8, 16, 17, color("#8fa0aa"), 1)
    g.poly(((156, 9), (162, 17), (158, 25), (153, 20), (156, 16)), color("#ff6a2a"))
    g.poly(((157, 13), (160, 18), (157, 22), (155, 18)), color("#ffd36b"))
    g.circle(144, 16, 5, color(GREEN, 120))
    g.line(140, 16, 148, 16, color(GREEN), 1)

    draw_lock_icon(g, 160, 0)
    draw_check(g, 192, 0)

    icon_frame(g, 224, 0, "#62d8d2", "#142027")
    g.rect(232, 13, 16, 11, color("#665035"))
    g.stroke(231, 12, 18, 13, color("#b58a45"), 1)
    g.rect(234, 10, 12, 5, color("#2f3a44"))
    g.rect(236, 11, 4, 2, color(GREEN))
    g.rect(242, 11, 4, 2, color(CYAN))
    g.rect(250, 8, 5, 15, color("#2b333a"))
    g.stroke(249, 7, 7, 17, color("#8fa0aa"), 1)
    g.rect(251, 11, 3, 2, color(GREEN))

    return g


def make_contact_sheet(images):
    g = Canvas(860, 302, color("#11161c"))
    g.rect(18, 18, 824, 156, color("#1d242c"))
    g.stroke(18, 18, 824, 156, color("#56616b"), 2)
    g.blit(images["workshop_machines_64.png"], 34, 32, 2)

    g.rect(18, 194, 824, 78, color("#1d242c"))
    g.stroke(18, 194, 824, 78, color("#56616b"), 2)
    g.blit(images["resource_crafting_icons_32.png"], 34, 210, 2)
    g.rect(18, 286, 824, 3, color("#9aa5ad"))
    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    images = {
        "workshop_machines_64.png": make_workshop_machines(),
        "resource_crafting_icons_32.png": draw_crafting_icons(),
    }
    images["workshop_contact_sheet.png"] = make_contact_sheet(images)
    for name, image in images.items():
        image.save(name)
    print("\n".join(str(OUT / name) for name in images))


if __name__ == "__main__":
    main()
