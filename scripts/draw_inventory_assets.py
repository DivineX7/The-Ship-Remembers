from draw_asset_sheets import Canvas, OUT, color


DARK = "#202933"
MID = "#2f3a44"
EDGE = "#8fa0aa"
CYAN = "#5fd4ff"
GREEN = "#65e693"
ORANGE = "#f59a42"
RED = "#e84d4d"


FONT = {
    "A": ("111", "101", "111", "101", "101"),
    "B": ("110", "101", "110", "101", "110"),
    "C": ("111", "100", "100", "100", "111"),
    "D": ("110", "101", "101", "101", "110"),
    "E": ("111", "100", "110", "100", "111"),
    "F": ("111", "100", "110", "100", "100"),
    "G": ("111", "100", "101", "101", "111"),
    "H": ("101", "101", "111", "101", "101"),
    "I": ("111", "010", "010", "010", "111"),
    "J": ("001", "001", "001", "101", "111"),
    "K": ("101", "101", "110", "101", "101"),
    "L": ("100", "100", "100", "100", "111"),
    "M": ("101", "111", "111", "101", "101"),
    "N": ("101", "111", "111", "111", "101"),
    "O": ("111", "101", "101", "101", "111"),
    "P": ("111", "101", "111", "100", "100"),
    "Q": ("111", "101", "101", "111", "001"),
    "R": ("110", "101", "110", "101", "101"),
    "S": ("111", "100", "111", "001", "111"),
    "T": ("111", "010", "010", "010", "010"),
    "U": ("101", "101", "101", "101", "111"),
    "V": ("101", "101", "101", "101", "010"),
    "W": ("101", "101", "111", "111", "101"),
    "X": ("101", "101", "010", "101", "101"),
    "Y": ("101", "101", "010", "010", "010"),
    "Z": ("111", "001", "010", "100", "111"),
    " ": ("000", "000", "000", "000", "000"),
}


def draw_text(g, x, y, text, c="#8fa0aa", scale=2):
    ox = x
    for ch in text.upper():
        glyph = FONT.get(ch, FONT[" "])
        for yy, row in enumerate(glyph):
            for xx, bit in enumerate(row):
                if bit == "1":
                    g.rect(ox + xx * scale, y + yy * scale, scale, scale, color(c))
        ox += 4 * scale


def text_width(text, scale=2):
    return max(0, len(text) * 4 * scale - scale)


def draw_centered_text(g, cx, y, text, c="#8fa0aa", scale=2):
    draw_text(g, cx - text_width(text, scale) // 2, y, text, c, scale)


def blit_region(dst, src, sx, sy, sw, sh, dx, dy, scale=1):
    for yy in range(sh):
        for xx in range(sw):
            i = ((sy + yy) * src.width + (sx + xx)) * 4
            c = tuple(src.data[i : i + 4])
            if c[3] == 0:
                continue
            dst.rect(dx + xx * scale, dy + yy * scale, scale, scale, c)


def rim_box(g, x, y, w, h, fill="#172029", rim="#64727c", strong=False):
    g.rect(x, y, w, h, color("#000000", 45))
    g.rect(x + 1, y + 1, w - 2, h - 2, color(fill))
    g.stroke(x, y, w, h, color("#0a0f14"), 2 if strong else 1)
    g.line(x + 2, y + 2, x + w - 3, y + 2, color(rim), 1)
    g.line(x + 2, y + 2, x + 2, y + h - 3, color("#4e5a63"), 1)
    g.line(x + 2, y + h - 3, x + w - 3, y + h - 3, color("#10161c"), 1)


def tiny_light(g, x, y, c):
    g.rect(x, y, 2, 2, color(c))
    g.px(x + 1, y + 1, color("#eaffff"))


def ingot(g, x, y, w=17, h=8):
    g.poly(((x + 2, y), (x + w - 2, y), (x + w, y + 2), (x + w - 2, y + h), (x + 2, y + h), (x, y + 2)), color("#a7b1b8"))
    g.line(x + 3, y + 2, x + w - 4, y + 2, color("#e3eaed"), 1)
    g.line(x + 2, y + h - 1, x + w - 3, y + h - 1, color("#66717a"), 1)


def draw_scrap(g, x, y):
    g.rect(x + 4, y + 26, 25, 3, color("#070a0d", 190))
    g.poly(((x + 4, y + 18), (x + 13, y + 12), (x + 18, y + 22), (x + 7, y + 28)), color("#8b5736"))
    g.line(x + 7, y + 20, x + 15, y + 14, color("#d08948"), 1)
    g.poly(((x + 11, y + 7), (x + 27, y + 10), (x + 23, y + 21), (x + 8, y + 17)), color("#66727a"))
    g.line(x + 14, y + 9, x + 25, y + 11, color("#aab4ba"), 1)
    g.line(x + 11, y + 17, x + 23, y + 21, color("#333d44"), 1)
    g.rect(x + 18, y + 16, 10, 5, color("#9a4f35"))
    g.rect(x + 19, y + 17, 8, 2, color("#c66f3d"))
    g.circle(x + 19, y + 18, 2, color("#171b20"))
    g.circle(x + 27, y + 18, 2, color("#171b20"))
    g.rect(x + 8, y + 10, 6, 4, color("#b57942"))
    g.rect(x + 7, y + 9, 8, 1, color("#e1a565"))
    g.rect(x + 21, y + 5, 4, 9, color("#48535c"))
    g.rect(x + 22, y + 4, 2, 10, color("#9da8ae"))
    g.rect(x + 5, y + 23, 8, 4, color("#a95e39"))
    g.line(x + 5, y + 7, x + 18, y + 24, color("#0f151a"), 2)
    g.line(x + 10, y + 5, x + 24, y + 27, color("#11171c"), 1)
    g.line(x + 4, y + 23, x + 13, y + 18, color(ORANGE), 2)
    g.line(x + 13, y + 18, x + 23, y + 28, color(ORANGE), 1)
    for px, py, c in ((25, 7, "#a9b2b8"), (16, 26, "#c6cdd1"), (27, 25, "#7d8790"), (9, 25, "#d08045")):
        g.rect(x + px, y + py, 2, 2, color(c))


def draw_metal(g, x, y):
    ingot(g, x + 7, y + 9, 18, 8)
    ingot(g, x + 5, y + 16, 21, 9)
    g.rect(x + 9, y + 13, 13, 1, color("#f2f7f8", 190))


def draw_repair_parts(g, x, y):
    rim_box(g, x + 7, y + 15, 12, 9, "#46535b", "#9aa8ae")
    g.rect(x + 10, y + 18, 6, 3, color("#202a31"))
    for px, py in ((21, 10), (24, 14), (23, 22), (8, 10)):
        g.circle(x + px, y + py, 2, color("#a9b2b8"))
        g.circle(x + px, y + py, 1, color("#222a30"))
    g.line(x + 18, y + 23, x + 27, y + 14, color("#7d8991"), 2)
    g.rect(x + 22, y + 8, 5, 3, color("#59656d"))


def draw_upgrade_part(g, x, y):
    rim_box(g, x + 7, y + 8, 18, 18, "#1a2730", "#6e8893", True)
    g.rect(x + 10, y + 11, 12, 7, color("#2f3a44"))
    tiny_light(g, x + 11, y + 20, GREEN)
    tiny_light(g, x + 18, y + 20, CYAN)
    g.line(x + 13, y + 13, x + 20, y + 13, color("#82919a"), 1)
    g.line(x + 16, y + 18, x + 16, y + 23, color("#82919a"), 1)
    g.rect(x + 25, y + 13, 3, 8, color("#27333b"))
    g.rect(x + 26, y + 14, 1, 6, color(ORANGE))


def draw_empty_container(g, x, y):
    rim_box(g, x + 6, y + 10, 20, 16, "#28333c", "#8b7048", True)
    g.rect(x + 9, y + 13, 14, 8, color("#162028"))
    g.line(x + 9, y + 14, x + 22, y + 14, color("#52606a"), 1)
    g.rect(x + 12, y + 8, 8, 3, color("#6f5738"))


def draw_storage(g, x, y):
    rim_box(g, x + 4, y + 7, 24, 21, "#2b343c", "#b28343", True)
    g.rect(x + 6, y + 9, 20, 17, color("#303943"))
    g.stroke(x + 6, y + 9, 20, 17, color("#111820"), 1)
    g.rect(x + 8, y + 11, 16, 5, color("#172029"))
    g.line(x + 9, y + 16, x + 23, y + 16, color("#6a7882"), 1)
    g.line(x + 16, y + 9, x + 16, y + 25, color("#151b20"), 1)

    for px, py in ((6, 9), (22, 9), (6, 22), (22, 22)):
        g.rect(x + px, y + py, 4, 4, color("#7b8790"))
        g.rect(x + px + 1, y + py + 1, 2, 2, color("#25303a"))

    g.rect(x + 12, y + 12, 8, 2, color("#8fa0aa"))
    g.rect(x + 14, y + 17, 4, 6, color("#9c6f33"))
    g.rect(x + 15, y + 18, 2, 3, color(ORANGE))
    g.rect(x + 8, y + 23, 16, 3, color("#1c252d"))
    for stripe_x in (9, 15, 21):
        g.line(x + stripe_x, y + 25, x + stripe_x + 3, y + 23, color("#d29b45"), 1)
    tiny_light(g, x + 23, y + 10, CYAN)


def draw_pack(g, x, y):
    g.rect(x + 9, y + 10, 14, 16, color("#2a343d"))
    g.stroke(x + 8, y + 9, 16, 18, color("#8a969d"), 1)
    g.rect(x + 11, y + 13, 10, 5, color("#1a232b"))
    g.rect(x + 12, y + 19, 8, 4, color("#6e5940"))
    g.line(x + 9, y + 10, x + 6, y + 17, color("#5f6c75"), 2)
    g.line(x + 23, y + 10, x + 26, y + 17, color("#5f6c75"), 2)
    tiny_light(g, x + 20, y + 11, CYAN)


def draw_unknown(g, x, y):
    rim_box(g, x + 8, y + 8, 16, 18, "#27313a", "#7b858c")
    g.line(x + 13, y + 12, x + 18, y + 10, color("#c1c9ce"), 2)
    g.line(x + 18, y + 10, x + 21, y + 13, color("#c1c9ce"), 2)
    g.line(x + 21, y + 13, x + 16, y + 18, color("#c1c9ce"), 2)
    g.rect(x + 15, y + 22, 3, 3, color("#c1c9ce"))
    tiny_light(g, x + 10, y + 23, "#55626b")


def make_inventory_items():
    g = Canvas(32 * 8, 32)
    draw_scrap(g, 0, 0)
    draw_metal(g, 32, 0)
    draw_repair_parts(g, 64, 0)
    draw_upgrade_part(g, 96, 0)
    draw_empty_container(g, 128, 0)
    draw_storage(g, 160, 0)
    draw_pack(g, 192, 0)
    draw_unknown(g, 224, 0)
    return g


def slot(g, x, y, rim="#5f6d77", fill="#111820", accent=None, heavy=False):
    g.rect(x + 3, y + 3, 26, 26, color("#070a0e", 165))
    g.rect(x + 5, y + 5, 22, 22, color(fill))
    g.stroke(x + 4, y + 4, 24, 24, color("#0a0f14"), 2)
    g.line(x + 5, y + 5, x + 26, y + 5, color(rim), 1)
    g.line(x + 5, y + 5, x + 5, y + 26, color("#3f4b54"), 1)
    if heavy:
        g.rect(x + 7, y + 8, 4, 17, color("#47545d"))
        g.rect(x + 21, y + 8, 4, 17, color("#47545d"))
    if accent is not None:
        g.stroke(x + 2, y + 2, 28, 28, color(accent), 1)


def make_inventory_ui():
    g = Canvas(32 * 8, 32)

    slot(g, 0, 0)
    slot(g, 32, 0, "#7edfff", "#14202a", CYAN)
    g.line(37, 6, 56, 6, color(ORANGE), 1)
    g.line(37, 25, 56, 25, color(ORANGE), 1)

    slot(g, 64, 0, "#83929b", "#17212a")
    g.rect(71, 8, 18, 2, color("#8fa0aa", 125))
    g.rect(71, 23, 18, 2, color("#8fa0aa", 90))

    slot(g, 96, 0, "#38444c", "#0c1116")
    g.rect(102, 10, 20, 14, color("#000000", 95))
    g.line(104, 12, 122, 24, color("#4a2225"), 2)
    g.line(122, 12, 104, 24, color("#4a2225"), 2)

    slot(g, 128, 0, "#9c7743", "#171b1f", None, True)
    g.rect(137, 10, 14, 5, color("#63513a"))
    g.rect(137, 18, 14, 5, color("#36424a"))

    slot(g, 160, 0, "#6a8a94", "#142029")
    g.rect(170, 9, 12, 16, color("#2d3841"))
    g.stroke(169, 8, 14, 18, color("#8fa0aa"), 1)
    g.rect(172, 13, 8, 4, color("#6b5944"))
    tiny_light(g, 181, 10, CYAN)

    g.rect(198, 20, 11, 8, color("#0a0f14", 180))
    g.rect(199, 21, 9, 6, color("#17212a"))
    g.stroke(198, 20, 11, 8, color("#5f6d77"), 1)

    g.line(229, 16, 247, 16, color(CYAN), 3)
    g.line(242, 10, 250, 16, color(CYAN), 3)
    g.line(242, 22, 250, 16, color(CYAN), 3)
    g.line(229, 21, 239, 21, color(ORANGE), 1)

    return g


def make_contact_sheet(items, ui):
    item_labels = ("SCRAP", "METAL", "REPAIR", "UPGRADE", "BOX", "STORAGE", "PACK", "UNKNOWN")
    ui_labels = ("EMPTY", "SELECT", "HOVER", "DISABLED", "CARGO", "CREW", "BADGE", "TRANSFER")
    g = Canvas(976, 332, color("#11161c"))

    for row, (sheet, labels, title, y) in enumerate(((items, item_labels, "ITEMS", 20), (ui, ui_labels, "UI", 176))):
        g.rect(18, y, 940, 132, color("#1d242c"))
        g.stroke(18, y, 940, 132, color("#56616b"), 2)
        draw_text(g, 34, y + 12, title, "#8fa0aa", 2)
        for i, label in enumerate(labels):
            cell_x = 42 + i * 112
            blit_region(g, sheet, i * 32, 0, 32, 32, cell_x, y + 34, 3)
            draw_centered_text(g, cell_x + 48, y + 112, label, "#8fa0aa", 2)
        if row == 0:
            g.rect(18, 160, 940, 3, color("#9aa5ad"))

    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    items = make_inventory_items()
    ui = make_inventory_ui()
    images = {
        "inventory_items_32.png": items,
        "inventory_ui_32.png": ui,
        "inventory_contact_sheet.png": make_contact_sheet(items, ui),
    }
    for name, image in images.items():
        image.save(name)
    print("\n".join(str(OUT / name) for name in images))


if __name__ == "__main__":
    main()
