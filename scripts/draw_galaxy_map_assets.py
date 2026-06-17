from random import Random

from draw_asset_sheets import Canvas, OUT, color
from draw_inventory_assets import blit_region, draw_centered_text, draw_text


DARK = "#202933"
MID = "#2f3a44"
EDGE = "#8fa0aa"
CYAN = "#5fd4ff"
GREEN = "#65e693"
ORANGE = "#f59a42"
RED = "#e84d4d"
YELLOW = "#ffd46b"
PURPLE = "#b984ff"
BLUE = "#579cff"

NODE_LABELS = (
    "CURRENT POSITION",
    "LOCKED UNKNOWN",
    "SMALL ENEMY",
    "HEAVY ENEMY",
    "ELITE ENEMY",
    "DISTRESS SIGNAL",
    "AMBUSH",
    "SHOP",
    "WRECK",
    "UPGRADE CACHE",
    "FACTION CHECKPOINT",
    "ANOMALY",
    "SECTOR EXIT BOSS",
    "COMPLETED NODE",
    "SELECTED NODE",
    "UNAVAILABLE NODE",
)

FACTION_LABELS = ("PIRATES", "ALLIANCE", "THE ALTERNATIVE", "UNKNOWN")

UI_LABELS = (
    "ROUTE HORIZONTAL",
    "ROUTE DIAG UP",
    "ROUTE DIAG DOWN",
    "ROUTE LOCKED",
    "ROUTE COMPLETED",
    "NODE NORMAL",
    "NODE HOVER",
    "NODE SELECTED",
    "RISK LOW",
    "RISK MEDIUM",
    "RISK HIGH",
    "REWARD SCRAP",
    "REWARD METAL",
    "REWARD FUEL",
    "REWARD UPGRADE",
    "BOSS WARNING",
)

UI_IDS = (
    "route_line_horizontal",
    "route_line_diagonal_up",
    "route_line_diagonal_down",
    "route_line_locked",
    "route_line_completed",
    "node_frame_normal",
    "node_frame_hover",
    "node_frame_selected",
    "risk_low",
    "risk_medium",
    "risk_high",
    "reward_scrap",
    "reward_metal",
    "reward_fuel",
    "reward_upgrade_part",
    "boss_warning",
)


def glow(g, cx, cy, hex_value, r=7):
    c = color(hex_value)
    g.circle(cx, cy, r + 4, (*c[:3], 30))
    g.circle(cx, cy, r + 1, (*c[:3], 78))
    g.circle(cx, cy, max(1, r // 2), c)


def tiny_light(g, x, y, hex_value):
    g.rect(x - 1, y - 1, 3, 3, color("#071015"))
    g.rect(x, y, 1, 1, color(hex_value))


def node_disc(g, x, y, rim=CYAN, fill="#121b23", radius=12):
    g.circle(x + 16, y + 16, radius + 2, color("#05090e", 180))
    g.circle(x + 16, y + 16, radius, color(fill))
    g.circle(x + 16, y + 16, radius, color(rim, 70))
    g.stroke(x + 5, y + 5, 22, 22, color("#0a1016"), 1)


def target_ring(g, x, y, c=CYAN, selected=False):
    t = 2 if selected else 1
    g.stroke(x + 5, y + 5, 22, 22, color(c), t)
    g.line(x + 16, y + 2, x + 16, y + 8, color(c), t)
    g.line(x + 16, y + 24, x + 16, y + 30, color(c), t)
    g.line(x + 2, y + 16, x + 8, y + 16, color(c), t)
    g.line(x + 24, y + 16, x + 30, y + 16, color(c), t)


def draw_ship(g, x, y, accent=CYAN, heavy=False, elite=False):
    body = "#3b4650" if not heavy else "#4b4240"
    rim = "#9aa8b1" if not elite else "#ffd46b"
    if heavy:
        g.poly(((x + 5, y + 23), (x + 16, y + 5), (x + 27, y + 23), (x + 20, y + 20), (x + 16, y + 27), (x + 12, y + 20)), color(body))
        g.stroke(x + 8, y + 9, 16, 15, color("#111820"), 1)
        g.rect(x + 10, y + 17, 12, 5, color("#2a3036"))
    else:
        g.poly(((x + 7, y + 23), (x + 16, y + 7), (x + 25, y + 23), (x + 17, y + 20), (x + 15, y + 20)), color(body))
    g.line(x + 16, y + 7, x + 16, y + 25, color(rim), 1)
    g.rect(x + 13, y + 14, 6, 4, color(accent))
    g.rect(x + 10, y + 23, 3, 3, color("#e85b32"))
    g.rect(x + 19, y + 23, 3, 3, color("#e85b32"))
    if elite:
        g.rect(x + 10, y + 4, 3, 3, color(YELLOW))
        g.rect(x + 15, y + 2, 3, 4, color(YELLOW))
        g.rect(x + 20, y + 4, 3, 3, color(YELLOW))


def draw_lock(g, x, y, c="#8fa0aa"):
    g.line(x + 11, y + 15, x + 11, y + 11, color(c), 2)
    g.line(x + 11, y + 11, x + 20, y + 11, color(c), 2)
    g.line(x + 20, y + 11, x + 20, y + 15, color(c), 2)
    g.rect(x + 9, y + 15, 14, 10, color("#222a31"))
    g.stroke(x + 8, y + 14, 16, 12, color(c), 1)
    g.rect(x + 15, y + 18, 2, 4, color("#0d141a"))


def draw_check(g, x, y, c=GREEN, t=3):
    g.line(x + 7, y + 17, x + 13, y + 23, color(c), t)
    g.line(x + 13, y + 23, x + 25, y + 9, color(c), t)


def draw_cross(g, x, y, c=RED, t=3):
    g.line(x + 9, y + 9, x + 23, y + 23, color(c), t)
    g.line(x + 23, y + 9, x + 9, y + 23, color(c), t)


def draw_skull(g, x, y, c="#dfe8ec", accent=RED):
    g.circle(x + 16, y + 14, 9, color(c))
    g.rect(x + 10, y + 17, 12, 8, color(c))
    g.rect(x + 11, y + 12, 4, 4, color("#101419"))
    g.rect(x + 18, y + 12, 4, 4, color("#101419"))
    g.rect(x + 15, y + 17, 3, 3, color("#101419"))
    for px in (12, 16, 20):
        g.rect(x + px, y + 23, 2, 4, color("#101419"))
    g.rect(x + 9, y + 7, 14, 3, color(accent))


def draw_distress(g, x, y):
    node_disc(g, x, y, ORANGE, "#251611")
    for r in (8, 12):
        g.circle(x + 16, y + 13, r, color(CYAN, 34))
    g.line(x + 7, y + 8, x + 12, y + 11, color(CYAN), 1)
    g.line(x + 25, y + 8, x + 20, y + 11, color(CYAN), 1)
    g.rect(x + 14, y + 13, 4, 11, color("#d9f8e6"))
    g.rect(x + 15, y + 7, 2, 7, color("#d9f8e6"))
    g.rect(x + 11, y + 23, 10, 2, color("#d9f8e6"))
    g.rect(x + 15, y + 10, 2, 8, color(RED))
    g.rect(x + 15, y + 20, 2, 2, color(RED))


def draw_shop(g, x, y):
    node_disc(g, x, y, "#65e693", "#111d19")
    g.rect(x + 8, y + 12, 16, 12, color("#2b343c"))
    g.stroke(x + 7, y + 11, 18, 14, color("#8fa0aa"), 1)
    for i, c in enumerate((ORANGE, "#26313a", ORANGE, "#26313a")):
        g.rect(x + 8 + i * 4, y + 9, 4, 4, color(c))
    g.rect(x + 12, y + 17, 8, 6, color("#151b20"))
    g.circle(x + 23, y + 20, 4, color("#d7b65a"))
    g.rect(x + 22, y + 18, 2, 4, color("#49380f"))


def draw_wreck(g, x, y):
    node_disc(g, x, y, "#8fa0aa", "#171d22")
    g.poly(((x + 6, y + 21), (x + 15, y + 8), (x + 20, y + 18), (x + 26, y + 14), (x + 21, y + 25)), color("#68747d"))
    g.poly(((x + 11, y + 23), (x + 16, y + 15), (x + 23, y + 25)), color("#303942"))
    g.line(x + 9, y + 18, x + 24, y + 12, color("#111820"), 2)
    g.rect(x + 22, y + 21, 3, 3, color(ORANGE))
    g.rect(x + 5, y + 10, 3, 2, color("#8fa0aa"))
    g.rect(x + 25, y + 7, 2, 2, color("#8fa0aa"))


def draw_cache(g, x, y):
    node_disc(g, x, y, "#ffd46b", "#241d12")
    g.rect(x + 8, y + 12, 16, 12, color("#313b43"))
    g.stroke(x + 7, y + 11, 18, 14, color("#c89846"), 2)
    g.rect(x + 13, y + 15, 6, 5, color(CYAN))
    g.line(x + 16, y + 8, x + 16, y + 4, color(GREEN), 2)
    g.line(x + 16, y + 4, x + 12, y + 8, color(GREEN), 2)
    g.line(x + 16, y + 4, x + 20, y + 8, color(GREEN), 2)


def draw_checkpoint(g, x, y):
    node_disc(g, x, y, "#579cff", "#111c28")
    g.rect(x + 7, y + 8, 5, 17, color("#485966"))
    g.rect(x + 20, y + 8, 5, 17, color("#485966"))
    g.rect(x + 9, y + 10, 14, 4, color("#26313a"))
    g.rect(x + 9, y + 21, 14, 3, color("#26313a"))
    g.poly(((x + 16, y + 12), (x + 22, y + 16), (x + 20, y + 23), (x + 16, y + 26), (x + 12, y + 23), (x + 10, y + 16)), color(BLUE))
    g.stroke(x + 10, y + 12, 12, 14, color("#b9d8ff"), 1)
    tiny_light(g, x + 9, y + 9, CYAN)
    tiny_light(g, x + 23, y + 9, CYAN)


def draw_anomaly(g, x, y):
    node_disc(g, x, y, PURPLE, "#171226")
    glow(g, x + 16, y + 16, PURPLE, 7)
    g.line(x + 8, y + 17, x + 16, y + 8, color("#e5caff"), 2)
    g.line(x + 16, y + 8, x + 24, y + 14, color("#a970ff"), 2)
    g.line(x + 24, y + 14, x + 18, y + 24, color("#62e8dd"), 2)
    g.line(x + 18, y + 24, x + 9, y + 20, color("#a970ff"), 2)
    g.circle(x + 16, y + 16, 3, color("#071015"))


def draw_boss_node(g, x, y):
    node_disc(g, x, y, RED, "#251111", 13)
    target_ring(g, x, y, RED, True)
    draw_skull(g, x, y + 1, "#f1d0c8", RED)
    g.line(x + 6, y + 6, x + 12, y + 11, color(ORANGE), 2)
    g.line(x + 26, y + 6, x + 20, y + 11, color(ORANGE), 2)


def draw_node_icon(g, frame, label):
    x = frame * 32
    if label == "current_position":
        node_disc(g, x, 0, CYAN, "#10202b")
        target_ring(g, x, 0, CYAN, True)
        g.poly(((x + 16, 6), (x + 25, 24), (x + 16, 20), (x + 7, 24)), color("#d8f8ff"))
        g.rect(x + 14, 14, 4, 5, color(CYAN))
    elif label == "locked_unknown":
        node_disc(g, x, 0, "#67727a", "#11161b")
        draw_lock(g, x, 0, "#79858c")
        g.rect(x + 15, 5, 3, 3, color("#9aa4aa"))
    elif label == "small_enemy":
        node_disc(g, x, 0, RED, "#211314")
        draw_ship(g, x, 0, RED)
    elif label == "heavy_enemy":
        node_disc(g, x, 0, ORANGE, "#241715")
        draw_ship(g, x, 0, ORANGE, True)
    elif label == "elite_enemy":
        node_disc(g, x, 0, YELLOW, "#251611")
        draw_ship(g, x, 0, RED, True, True)
        g.stroke(x + 5, 5, 22, 22, color(YELLOW), 1)
    elif label == "distress_signal":
        draw_distress(g, x, 0)
    elif label == "ambush":
        node_disc(g, x, 0, RED, "#201114")
        target_ring(g, x, 0, RED, False)
        g.poly(((x + 16, 6), (x + 21, 18), (x + 16, 15), (x + 11, 18)), color("#222a31"))
        for px, py in ((7, 8), (25, 8), (16, 26)):
            g.line(x + 16, 16, x + px, py, color(RED), 2)
    elif label == "shop":
        draw_shop(g, x, 0)
    elif label == "wreck":
        draw_wreck(g, x, 0)
    elif label == "upgrade_cache":
        draw_cache(g, x, 0)
    elif label == "faction_checkpoint":
        draw_checkpoint(g, x, 0)
    elif label == "anomaly":
        draw_anomaly(g, x, 0)
    elif label == "sector_exit_boss":
        draw_boss_node(g, x, 0)
    elif label == "completed_node":
        node_disc(g, x, 0, GREEN, "#112018")
        draw_check(g, x, 0, GREEN, 3)
    elif label == "selected_node":
        node_disc(g, x, 0, CYAN, "#111f29")
        target_ring(g, x, 0, CYAN, True)
        g.circle(x + 16, 16, 4, color(CYAN))
    elif label == "unavailable_node":
        node_disc(g, x, 0, "#59636b", "#15191d")
        draw_cross(g, x, 0, "#7a838a", 3)


def make_nodes():
    frame_ids = tuple(label.lower().replace(" ", "_") for label in NODE_LABELS)
    g = Canvas(32 * len(frame_ids), 32)
    for i, label in enumerate(frame_ids):
        draw_node_icon(g, i, label)
    return g


def draw_faction_icon(g, frame, faction):
    x = frame * 32
    if faction == "pirates":
        node_disc(g, x, 0, RED, "#241315")
        draw_skull(g, x, 0, "#dfe8ec", RED)
        g.line(x + 7, 27, x + 25, 17, color("#9aa4aa"), 2)
        g.line(x + 25, 27, x + 7, 17, color("#9aa4aa"), 2)
    elif faction == "alliance":
        node_disc(g, x, 0, BLUE, "#101b29")
        g.poly(((x + 16, 5), (x + 25, 10), (x + 23, 22), (x + 16, 28), (x + 9, 22), (x + 7, 10)), color(BLUE))
        g.stroke(x + 8, 7, 16, 20, color("#cfe6ff"), 1)
        g.poly(((x + 16, 9), (x + 18, 15), (x + 24, 15), (x + 19, 18), (x + 21, 24), (x + 16, 20), (x + 11, 24), (x + 13, 18), (x + 8, 15), (x + 14, 15)), color("#e6f4ff"))
    elif faction == "the_alternative":
        node_disc(g, x, 0, PURPLE, "#171426")
        g.poly(((x + 16, 5), (x + 27, 16), (x + 16, 27), (x + 5, 16)), color("#2b3440"))
        g.poly(((x + 16, 5), (x + 27, 16), (x + 16, 16)), color(CYAN))
        g.poly(((x + 16, 27), (x + 5, 16), (x + 16, 16)), color(GREEN))
        g.line(x + 16, 6, x + 16, 26, color("#111820"), 2)
        g.line(x + 6, 16, x + 26, 16, color("#111820"), 2)
    else:
        node_disc(g, x, 0, "#8fa0aa", "#151b20")
        g.circle(x + 16, 16, 8, color("#27313a"))
        g.circle(x + 16, 16, 2, color("#aab4ba"))
        for px, py in ((16, 5), (27, 16), (16, 27), (5, 16)):
            g.rect(x + px - 1, py - 1, 3, 3, color("#68747d"))


def make_factions():
    g = Canvas(32 * len(FACTION_LABELS), 32)
    for i, faction in enumerate(("pirates", "alliance", "the_alternative", "unknown")):
        draw_faction_icon(g, i, faction)
    return g


def route_line(g, x, y, kind):
    if kind == "horizontal":
        g.line(x + 1, y + 16, x + 31, y + 16, color(CYAN, 210), 3)
        g.line(x + 1, y + 16, x + 31, y + 16, color("#d8f8ff"), 1)
    elif kind == "diagonal_up":
        g.line(x + 1, y + 26, x + 31, y + 6, color(CYAN, 210), 3)
        g.line(x + 1, y + 26, x + 31, y + 6, color("#d8f8ff"), 1)
    elif kind == "diagonal_down":
        g.line(x + 1, y + 6, x + 31, y + 26, color(CYAN, 210), 3)
        g.line(x + 1, y + 6, x + 31, y + 26, color("#d8f8ff"), 1)
    elif kind == "locked":
        for sx in range(1, 29, 8):
            g.line(x + sx, y + 16, x + sx + 4, y + 16, color("#69747c"), 2)
        draw_lock(g, x, y - 2, "#7f8a92")
    elif kind == "completed":
        g.line(x + 1, y + 16, x + 31, y + 16, color(GREEN, 210), 3)
        for sx in (8, 16, 24):
            g.rect(x + sx - 1, y + 15, 3, 3, color("#e5ffe9"))


def node_frame(g, x, y, c, selected=False):
    t = 2 if selected else 1
    g.stroke(x + 5, y + 5, 22, 22, color(c), t)
    g.rect(x + 3, y + 3, 5, 2, color(c))
    g.rect(x + 24, y + 3, 5, 2, color(c))
    g.rect(x + 3, y + 27, 5, 2, color(c))
    g.rect(x + 24, y + 27, 5, 2, color(c))


def risk_icon(g, x, y, level):
    colors = (GREEN, ORANGE, RED)
    c = colors[level - 1]
    g.poly(((x + 16, y + 5), (x + 28, y + 26), (x + 4, y + 26)), color(c))
    g.poly(((x + 16, y + 9), (x + 24, y + 24), (x + 8, y + 24)), color("#171b20"))
    for i in range(level):
        g.rect(x + 10 + i * 5, y + 19 - i * 4, 3, 5 + i * 4, color(c))


def reward_scrap(g, x, y):
    g.rect(x + 7, y + 18, 11, 5, color("#7b8790"))
    g.rect(x + 12, y + 12, 10, 4, color("#a15f34"))
    g.line(x + 6, y + 22, x + 21, y + 8, color("#c4cbd0"), 2)
    g.line(x + 20, y + 21, x + 25, y + 12, color("#353f48"), 2)
    g.rect(x + 5, y + 24, 4, 3, color(ORANGE))
    g.rect(x + 23, y + 23, 3, 3, color("#66727a"))


def reward_metal(g, x, y):
    for i in range(3):
        yy = y + 11 + i * 5
        g.poly(((x + 9, yy), (x + 24, yy), (x + 21, yy + 4), (x + 6, yy + 4)), color("#c6d2d9"))
        g.line(x + 8, yy + 1, x + 22, yy + 1, color("#f0f7fa"), 1)


def reward_fuel(g, x, y):
    g.rect(x + 10, y + 7, 12, 19, color("#34414a"))
    g.stroke(x + 9, y + 6, 14, 21, color("#8fa0aa"), 1)
    g.rect(x + 12, y + 10, 8, 11, color("#1d252c"))
    g.rect(x + 13, y + 15, 6, 5, color("#55e6c1"))
    g.rect(x + 14, y + 4, 4, 3, color("#8fa0aa"))
    g.line(x + 20, y + 8, x + 26, y + 13, color("#8fa0aa"), 2)


def reward_upgrade(g, x, y):
    g.rect(x + 8, y + 9, 16, 15, color("#28313a"))
    g.stroke(x + 7, y + 8, 18, 17, color("#8fa0aa"), 1)
    g.rect(x + 11, y + 12, 10, 6, color("#182029"))
    tiny_light(g, x + 12, y + 21, GREEN)
    tiny_light(g, x + 20, y + 21, CYAN)
    g.line(x + 16, y + 5, x + 16, y + 27, color("#59656e"), 1)
    g.line(x + 5, y + 16, x + 27, y + 16, color("#59656e"), 1)


def boss_warning(g, x, y):
    g.poly(((x + 16, y + 4), (x + 29, y + 27), (x + 3, y + 27)), color(RED))
    g.poly(((x + 16, y + 8), (x + 25, y + 25), (x + 7, y + 25)), color("#211012"))
    draw_skull(g, x, y + 3, "#e8d5cc", RED)


def draw_ui_icon(g, frame, label):
    x = frame * 32
    if label.startswith("route_line_"):
        route_line(g, x, 0, label.replace("route_line_", ""))
    elif label == "node_frame_normal":
        node_frame(g, x, 0, "#71808a")
    elif label == "node_frame_hover":
        node_frame(g, x, 0, CYAN)
        g.circle(x + 16, 16, 10, color(CYAN, 45))
    elif label == "node_frame_selected":
        node_frame(g, x, 0, ORANGE, True)
        target_ring(g, x, 0, ORANGE, True)
    elif label == "risk_low":
        risk_icon(g, x, 0, 1)
    elif label == "risk_medium":
        risk_icon(g, x, 0, 2)
    elif label == "risk_high":
        risk_icon(g, x, 0, 3)
    elif label == "reward_scrap":
        reward_scrap(g, x, 0)
    elif label == "reward_metal":
        reward_metal(g, x, 0)
    elif label == "reward_fuel":
        reward_fuel(g, x, 0)
    elif label == "reward_upgrade_part":
        reward_upgrade(g, x, 0)
    elif label == "boss_warning":
        boss_warning(g, x, 0)


def make_ui():
    g = Canvas(32 * len(UI_IDS), 32)
    for i, label in enumerate(UI_IDS):
        draw_ui_icon(g, i, label)
    return g


def make_background():
    rng = Random(20260615)
    g = Canvas(1024, 576, color("#061019"))

    for x in range(0, 1024, 64):
        g.line(x, 0, x, 575, color("#24313b", 55), 1)
    for y in range(0, 576, 64):
        g.line(0, y, 1023, y, color("#24313b", 55), 1)
    for x in range(-160, 1024, 128):
        g.line(x, 575, x + 360, 0, color("#1a2730", 38), 1)

    nebula_specs = (
        (210, 150, 92, "#213b57", 55),
        (358, 360, 130, "#2b234c", 45),
        (750, 210, 112, "#173c40", 50),
        (860, 430, 76, "#4a2b2d", 35),
    )
    for cx, cy, r, hex_value, alpha in nebula_specs:
        for i in range(5):
            ox = rng.randint(-52, 52)
            oy = rng.randint(-36, 36)
            rr = max(16, r - i * 18 + rng.randint(-8, 8))
            g.circle(cx + ox, cy + oy, rr, color(hex_value, alpha // (i + 1)))

    for _ in range(520):
        x = rng.randrange(0, 1024)
        y = rng.randrange(0, 576)
        if rng.random() < 0.08:
            g.rect(x, y, 2, 2, color("#d7eaff", rng.randint(170, 240)))
        else:
            g.px(x, y, color("#b8d7ff", rng.randint(95, 210)))

    for _ in range(55):
        x = rng.randrange(20, 1004)
        y = rng.randrange(20, 556)
        length = rng.randint(10, 28)
        g.line(x, y, x + length, y - rng.randint(2, 8), color("#6aa8d8", rng.randint(40, 85)), 1)

    for cx, cy in ((140, 460), (288, 300), (470, 230), (666, 312), (842, 150), (900, 390)):
        g.circle(cx, cy, 4, color("#0b151e"))
        g.stroke(cx - 6, cy - 6, 12, 12, color("#42515c", 1), 1)
    for a, b in (((140, 460), (288, 300)), ((288, 300), (470, 230)), ((470, 230), (666, 312)), ((666, 312), (842, 150)), ((666, 312), (900, 390))):
        g.line(a[0], a[1], b[0], b[1], color("#2d5365", 75), 2)

    return g


def blit_scaled_down(dst, src, dx, dy, out_w, out_h):
    for yy in range(out_h):
        sy = int(yy * src.height / out_h)
        for xx in range(out_w):
            sx = int(xx * src.width / out_w)
            i = (sy * src.width + sx) * 4
            c = tuple(src.data[i : i + 4])
            if c[3] > 0:
                dst.px(dx + xx, dy + yy, c)


def contact_section(g, title, labels, sheet, y, columns=8):
    cell_w = 132
    rows = (len(labels) + columns - 1) // columns
    height = 44 + rows * 88
    g.rect(18, y, 1088, height, color("#1d242c"))
    g.stroke(18, y, 1088, height, color("#56616b"), 2)
    draw_text(g, 34, y + 12, title, "#8fa0aa", 2)
    for i, label in enumerate(labels):
        col = i % columns
        row = i // columns
        cell_x = 42 + col * cell_w
        cell_y = y + 34 + row * 88
        blit_region(g, sheet, i * 32, 0, 32, 32, cell_x, cell_y, 2)
        draw_centered_text(g, cell_x + 32, cell_y + 70, label, "#8fa0aa", 1)
    return y + height + 18


def make_contact_sheet(nodes, factions, ui, background):
    g = Canvas(1130, 860, color("#11161c"))
    y = 18
    y = contact_section(g, "GALAXY MAP NODES", NODE_LABELS, nodes, y, 8)
    y = contact_section(g, "FACTIONS", FACTION_LABELS, factions, y, 4)
    y = contact_section(g, "MAP UI", UI_LABELS, ui, y, 8)

    g.rect(18, y, 1088, 184, color("#1d242c"))
    g.stroke(18, y, 1088, 184, color("#56616b"), 2)
    draw_text(g, 34, y + 12, "BACKGROUND PREVIEW", "#8fa0aa", 2)
    blit_scaled_down(g, background, 42, y + 38, 256, 144)
    g.stroke(42, y + 38, 256, 144, color("#8fa0aa"), 1)
    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    nodes = make_nodes()
    factions = make_factions()
    ui = make_ui()
    background = make_background()
    images = {
        "galaxy_map_nodes_32.png": nodes,
        "galaxy_map_factions_32.png": factions,
        "galaxy_map_ui_32.png": ui,
        "galaxy_map_background.png": background,
        "galaxy_map_contact_sheet.png": make_contact_sheet(nodes, factions, ui, background),
    }
    for name, image in images.items():
        image.save(name)
    print("\n".join(str(OUT / name) for name in images))


if __name__ == "__main__":
    main()
