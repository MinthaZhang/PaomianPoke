# -*- coding: utf-8 -*-
"""
泡面牌 · 设计表 → 游戏数据 同步脚本
=================================================
读取项目根目录的 cards_design.xlsx，生成：

  src/data/jokers.json       顶部被动人设牌（泡面牌）
  src/data/consumables.json  消耗品（候面牌 / 219牌 / 社死牌）
  src/data/gameConfig.json   术语、花色、牌型、关卡、经济、Boss

规则：
  * 只读取【你的设计】列；卡名为空的行会被标记 enabled=false 并跳过。
  * 数值一律从“原版效果与数值公式”列解析，原始英文/中文术语不进入游戏。
  * 所有卡面美术由 art.py 程序化生成内联 SVG，不依赖任何外部图片。

用法：
  python scripts/sync_excel.py            # 默认读取 ./cards_design.xlsx
  python scripts/sync_excel.py 路径.xlsx
"""
import json
import os
import re
import sys

import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

import art
import decorate as deco  # noqa: E402

OUT_DIR = os.path.join(ROOT, "src", "data")

RARITY = {"普通": "common", "罕见": "uncommon", "稀有": "rare", "传奇": "legendary"}
RARITY_COST = {"common": 1.0, "uncommon": 1.15, "rare": 1.3, "legendary": 1.0}


def n(text, pattern, default=None):
    m = re.search(pattern, text or "")
    if not m:
        if default is not None:
            return default
        raise ValueError(f"无法从「{text}」中解析出数值（pattern={pattern}）")
    return float(m.group(1))


def ni(text, pattern, default=None):
    v = n(text, pattern, default)
    return int(v)


# ------------------------------------------------------------------ 小丑牌效果表
# 每个函数接收【原版效果】原文，返回结构化 effect —— 数值全部来自表格。
EFFECTS = {
    "JK_01": lambda t: {"type": "flatMult", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_02": lambda t: {"type": "suitMult", "suit": "D", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_03": lambda t: {"type": "suitMult", "suit": "H", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_04": lambda t: {"type": "suitMult", "suit": "S", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_05": lambda t: {"type": "suitMult", "suit": "C", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_06": lambda t: {"type": "handMult", "hand": "pair", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_07": lambda t: {"type": "handMult", "hand": "three", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_08": lambda t: {"type": "handMult", "hand": "twoPair", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_09": lambda t: {"type": "handMult", "hand": "straight", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_10": lambda t: {"type": "handMult", "hand": "flush", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_11": lambda t: {"type": "handChips", "hand": "pair", "chips": ni(t, r"\+(\d+)\s*筹码")},
    "JK_12": lambda t: {"type": "handChips", "hand": "three", "chips": ni(t, r"\+(\d+)\s*筹码")},
    "JK_13": lambda t: {"type": "handChips", "hand": "twoPair", "chips": ni(t, r"\+(\d+)\s*筹码")},
    "JK_14": lambda t: {"type": "handChips", "hand": "straight", "chips": ni(t, r"\+(\d+)\s*筹码")},
    "JK_15": lambda t: {"type": "handChips", "hand": "flush", "chips": ni(t, r"\+(\d+)\s*筹码")},
    "JK_16": lambda t: {
        "type": "smallHandMult",
        "maxCards": ni(t, r"少于或等于\s*(\d+)\s*张"),
        "mult": ni(t, r"\+(\d+)\s*倍率"),
    },
    "JK_17": lambda t: {"type": "mime", "retriggers": 1},
    "JK_18": lambda t: {"type": "creditCard", "debtLimit": ni(t, r"\$(\d+)")},
    "JK_19": lambda t: {
        "type": "flatMultDestroy",
        "mult": ni(t, r"\+(\d+)\s*倍率"),
        "chance": ni(t, r"1/(\d+)"),
    },
    "JK_20": lambda t: {
        "type": "xMultDestroy",
        "x": n(t, r"×([\d.]+)\s*倍率"),
        "chance": ni(t, r"1/(\d+)"),
    },
    "JK_21": lambda t: {
        "type": "rankMult",
        "ranks": ["A", "2", "3", "5", "8"],
        "mult": ni(t, r"\+(\d+)\s*倍率"),
    },
    "JK_22": lambda t: {"type": "faceChips", "chips": ni(t, r"\+(\d+)\s*筹码")},
    "JK_23": lambda t: {"type": "perJokerMult", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_24": lambda t: {"type": "delayedGratification", "perDiscard": ni(t, r"\$(\d+)")},
    "JK_25": lambda t: {"type": "rideTheBus", "perHand": ni(t, r"\+(\d+)\s*倍率")},
    "JK_26": lambda t: {
        "type": "moneyMult",
        "per": ni(t, r"\$(\d+)"),
        "mult": ni(t, r"\+(\d+)\s*倍率"),
    },
    "JK_27": lambda t: {"type": "ceremonialDagger", "sellMultiplier": ni(t, r"售价的\s*(\d+)\s*倍")},
    "JK_28": lambda t: {"type": "blueprint"},
    "JK_29": lambda t: {"type": "brainstorm"},
    "JK_30": lambda t: {"type": "fourFingers"},
    "JK_31": lambda t: {"type": "shortcut"},
    "JK_32": lambda t: {"type": "vagabond", "threshold": ni(t, r"\$(\d+)")},
    "JK_33": lambda t: {"type": "heldRankXMult", "rank": "K", "x": n(t, r"×([\d.]+)\s*倍率")},
    "JK_34": lambda t: {"type": "oopsSixes"},
    "JK_35": lambda t: {"type": "sockAndBuskin", "retriggers": 1},
    "JK_36": lambda t: {"type": "hangingChad", "retriggers": ni(t, r"额外重新触发\s*(\d+)\s*次")},
    "JK_37": lambda t: {"type": "vampire", "xPerCard": n(t, r"×([\d.]+)\s*倍率")},
    "JK_38": lambda t: {"type": "moneyChips", "perDollar": ni(t, r"\$1.*?\+(\d+)\s*筹码")},
    "JK_39": lambda t: {
        "type": "moneyMultPer",
        "per": ni(t, r"\$(\d+)"),
        "mult": ni(t, r"\+(\d+)\s*倍率"),
    },
    "JK_40": lambda t: {"type": "madness", "x": n(t, r"×([\d.]+)\s*倍率")},
    "JK_41": lambda t: {"type": "erosion", "mult": ni(t, r"\+(\d+)\s*倍率")},
    "JK_42": lambda t: {
        "type": "misprint",
        "min": ni(t, r"\+(\d+)\s*到"),
        "max": ni(t, r"到\s*\+(\d+)\s*倍率"),
    },
    "JK_43": lambda t: {"type": "hologram", "xPerCard": n(t, r"×([\d.]+)\s*倍率")},
    "JK_44": lambda t: {"type": "yorick", "perDiscards": ni(t, r"每累计弃掉\s*(\d+)\s*张"), "x": n(t, r"×([\d.]+)\s*倍率")},
    "JK_45": lambda t: {"type": "smeared"},
}


def badge_for(effect):
    t = effect["type"]
    if t in ("flatMult", "handMult", "smallHandMult", "perJokerMult", "rankMult", "faceChips",
             "handChips", "erosion"):
        v = effect.get("mult") or effect.get("chips")
        return f"+{v:g}"
    if t == "suitMult":
        return f"+{effect['mult']:g}"
    if t == "flatMultDestroy":
        return f"+{effect['mult']:g}"
    if t == "xMultDestroy":
        return f"×{effect['x']:g}"
    if t == "heldRankXMult":
        return f"×{effect['x']:g}"
    if t == "moneyMult" or t == "moneyMultPer":
        return f"+{effect['mult']:g}/¥{effect['per']}"
    if t == "moneyChips":
        return f"+{effect['perDollar']:g}/¥"
    if t == "vampire":
        return f"×{1 + effect['xPerCard']:g}"
    if t == "hologram":
        return f"×{1 + effect['xPerCard']:g}"
    if t == "yorick":
        return f"×{effect['x']:g}"
    if t == "misprint":
        return f"{effect['min']}-{effect['max']}"
    if t == "delayedGratification":
        return f"¥{effect['perDiscard']:g}"
    if t == "creditCard":
        return f"-¥{effect['debtLimit']}"
    if t == "smallHandMult":
        return f"≤{effect['maxCards']}"
    if t == "flatMultDestroy":
        return f"+{effect['mult']:g}"
    return ""


# ------------------------------------------------------------------ 消耗品效果表
TAROT_EFFECTS = {
    "TR_01": {"type": "fool"},
    "TR_02": {"type": "enhance", "enhancement": "lucky", "count": 2},
    "TR_03": {"type": "enhance", "enhancement": "mult", "count": 2},
    "TR_04": {"type": "createTarots", "count": 2},
    "TR_05": {"type": "enhance", "enhancement": "bonus", "count": 2},
    "TR_06": {"type": "enhance", "enhancement": "wild", "count": 1},
    "TR_07": {"type": "enhance", "enhancement": "steel", "count": 1},
    "TR_08": {"type": "enhance", "enhancement": "glass", "count": 1},
    "TR_09": {"type": "doubleMoney", "cap": 20},
    "TR_10": {"type": "wheelEdition", "chance": 4},
    "TR_11": {"type": "rankUp", "count": 2},
    "TR_12": {"type": "destroy", "count": 2},
    "TR_13": {"type": "copyCard", "count": 2},
    "TR_14": {"type": "sellValueMoney", "cap": 50},
    "TR_15": {"type": "enhance", "enhancement": "gold", "count": 1},
    "TR_17": {"type": "suitChange", "suit": "H", "count": 3},
    "TR_18": {"type": "suitChange", "suit": "D", "count": 3},
    "TR_19": {"type": "suitChange", "suit": "C", "count": 3},
    "TR_20": {"type": "suitChange", "suit": "S", "count": 3},
}
SPECTRAL_EFFECTS = {
    "SP_01": {"type": "immolate", "destroy": 5, "money": 20},
    "SP_02": {"type": "legendary"},
    "SP_03": {"type": "blackHole"},
    "SP_04": {"type": "ectoplasm"},
    "SP_05": {"type": "ankh"},
}
HAND_LABEL = {"highCard": "挽尊", "pair": "精算", "twoPair": "牌坊", "three": "跟风",
              "straight": "消费链", "flush": "随大流", "fullHouse": "小众哥", "four": "小丑时刻",
              "straightFlush": "小丑传说"}
PLANET_NAMES = ["黄毛", "绿毛", "紫毛", "红毛", "蓝毛", "粉毛", "灰毛", "白毛", "黑毛"]
PLANET_HANDS = ["highCard", "pair", "twoPair", "three", "straight", "flush", "fullHouse",
                "four", "straightFlush"]

SUIT_GLYPH = {"H": "♥", "S": "♠", "D": "♦", "C": "♣"}
SUIT_NAME = {"H": "浪漫", "S": "虚荣", "D": "抠门", "C": "阴暗"}


def cell(row, i):
    v = row[i] if i < len(row) else None
    return "" if v is None else str(v).strip()


def find_col(header, *needles):
    # 优先匹配【你的设计】列，避免 "卡名" 命中 "原版卡名"
    for i, h in enumerate(header):
        text = str(h)
        if "你的设计" in text and all(nd in text for nd in needles):
            return i
    for i, h in enumerate(header):
        text = str(h)
        if all(nd in text for nd in needles):
            return i
    raise KeyError(f"找不到列 {needles}，表头={header}")


def read_sheet(wb, index):
    ws = wb.worksheets[index]
    rows = [list(r) for r in ws.iter_rows(values_only=True)]
    header = rows[0]
    return ws.title, header, rows[1:]


def build_jokers(wb):
    title, header, rows = read_sheet(wb, 0)
    c = {k: find_col(header, v) for k, v in {
        "id": "ID", "archetype": "机制流派", "original": "原版卡名", "rarity": "稀有度",
        "cost": "价格", "original_effect": "原版效果", "timing": "触发时机",
        "name": "卡名", "desc": "描述", "note": "微调", "keywords": "画面关键词",
    }.items()}
    out = []
    for row in rows:
        cid = cell(row, c["id"])
        if not cid.startswith("JK_"):
            continue
        name = cell(row, c["name"])
        status = cell(row, c["keywords"])
        enabled = bool(name)
        rarity = RARITY.get(cell(row, c["rarity"]), "common")
        effect = EFFECTS[cid](cell(row, c["original_effect"]))
        out.append({
            "id": cid,
            "name": name or cell(row, c["original"]),
            "enabled": enabled,
            "originalName": cell(row, c["original"]),
            "archetype": cell(row, c["archetype"]),
            "rarity": rarity,
            "cost": int(float(cell(row, c["cost"]) or 0)),
            "timing": cell(row, c["timing"]),
            "desc": cell(row, c["desc"]),
            "note": cell(row, c["note"]),
            "keywords": status,
            "status": cell(row, 11),
            "effect": effect,
            "badge": badge_for(effect),
            "isJoker": True,
            "svgContent": art.joker_svg(cid, badge_for(effect)),
        })
    return out


def build_consumables(wb):
    title, header, rows = read_sheet(wb, 1)
    c = {k: find_col(header, v) for k, v in {
        "id": "ID", "kind": "大类", "original": "原版卡名",
        "original_effect": "原版效果", "name": "卡名", "desc": "描述",
    }.items()}
    tarots, planets, spectrals = [], [], []
    for row in rows:
        cid = cell(row, c["id"])
        if not cid:
            continue
        name = cell(row, c["name"])
        kind_raw = cell(row, c["kind"])
        base = {
            "enabled": bool(name),
            "originalName": cell(row, c["original"]),
            "desc": cell(row, c["desc"]),
            "originalEffect": cell(row, c["original_effect"]),
        }
        if cid == "TR_16":
            # 星星/月亮/太阳/世界 在原表中合并为一行 → 拆成 4 张主机牌，各指定一种花色
            hosts = [("TR_17", "Switch"), ("TR_18", "PS4"), ("TR_19", "Xbox"), ("TR_20", "PC")]
            for hid, hname in hosts:
                eff = TAROT_EFFECTS[hid]
                item = {
                    "id": hid, "name": hname, "kind": "tarot", "cost": 3, **base,
                    "enabled": bool(name) and bool(hname), "effect": eff,
                    "desc": f"将选中的最多 3 张牌转换为【{deco.SUIT_SYMBOL[eff['suit']]}{SUIT_NAME[eff['suit']]}】花色",
                    "requiresCards": True, "maxTargets": eff["count"],
                    "svgContent": art.consumable_svg(hid),
                }
                tarots.append(item)
            continue
        if cid.startswith("TR_"):
            eff = TAROT_EFFECTS[cid]
            kind = "tarot"
            cost = 3
            item = {
                "id": cid, "name": name or cell(row, c["original"]), "kind": kind,
                "cost": cost, **base, "effect": eff,
                "requiresCards": eff["type"] in ("enhance", "rankUp", "destroy", "copyCard", "suitChange"),
                "maxTargets": eff.get("count", 0),
            }
            item["svgContent"] = art.consumable_svg(cid)
            tarots.append(item)
        elif cid.startswith("PL_"):
            for i, (pname, hand) in enumerate(zip(PLANET_NAMES, PLANET_HANDS)):
                pid = f"PL_{i + 1:02d}"
                eff = {"type": "upgradeHand", "hand": hand, "levels": 1}
                item = {
                    "id": pid, "name": pname, "kind": "planet", "cost": 3, **base,
                    "enabled": bool(name), "effect": eff,
                    "requiresCards": False, "maxTargets": 0,
                    "desc": f"使【{HAND_LABEL[hand]}】牌型等级 +1（永久提升该牌型基础排面值与嘴硬倍率）",
                    "svgContent": art.consumable_svg(pid),
                }
                planets.append(item)
        elif cid.startswith("SP_"):
            eff = SPECTRAL_EFFECTS[cid]
            item = {
                "id": cid, "name": name or cell(row, c["original"]), "kind": "spectral",
                "cost": 4, **base, "effect": eff,
                "requiresCards": False, "maxTargets": 0,
                "svgContent": art.consumable_svg(cid),
            }
            spectrals.append(item)
    return tarots, planets, spectrals


def build_config(wb, jokers):
    title, header, rows = read_sheet(wb, 2)
    terms, suits, hands, bosses = [], [], [], []
    for row in rows:
        category = cell(row, 0)
        original = cell(row, 1)
        rule = cell(row, 2)
        name = cell(row, 3)
        extra = cell(row, 4)
        if category == "核心计分单位":
            terms.append({"key": original, "name": name, "desc": extra})
        elif category == "四大花色":
            sid = {"♥": "H", "♠": "S", "♦": "D", "♣": "C"}[original[0]]
            clean = name.replace("♥", "").replace("♠", "").replace("♦", "").replace("♣", "")
            suits.append({"id": sid, "name": clean,
                          "label": deco.SUIT_SYMBOL[sid] + clean,
                          "desc": extra, "svg": art.SUIT_ART[sid]})
        elif category == "牌型名称":
            hands.append({"originalName": original, "name": name, "desc": extra})
        elif category == "Boss关卡词条":
            bosses.append({"originalName": original, "name": name, "desc": extra, "rule": rule})
    assert len(suits) == 4 and len(hands) == 9 and len(bosses) == 6

    hand_defs = {
        "highCard": ("高牌", 5, 1, 10, 1),
        "pair": ("一对", 10, 2, 15, 1),
        "twoPair": ("两对", 20, 2, 20, 1),
        "three": ("三条", 30, 3, 20, 2),
        "straight": ("顺子", 30, 4, 30, 3),
        "flush": ("同花", 35, 4, 15, 2),
        "fullHouse": ("葫芦", 40, 4, 25, 2),
        "four": ("四条", 60, 7, 30, 3),
        "straightFlush": ("同花顺", 100, 8, 40, 4),
        "five": ("五条", 120, 12, 35, 3),
        "flushHouse": ("同花葫芦", 140, 14, 40, 3),
        "flushFive": ("同花五条", 160, 16, 50, 3),
    }
    hand_out = []
    for hid, (nm, oc, om, lc, lm) in hand_defs.items():
        display = nm
        desc = ""
        for h in hands:
            if h["originalName"] == nm or h["originalName"].startswith(nm + " "):
                display = h["name"]
                desc = h["desc"]
        label = display if display == nm else "%s(%s)" % (display, nm)
        hand_out.append({
            "id": hid, "name": display, "originalName": nm, "label": label, "desc": desc,
            "baseChips": oc, "baseMult": om, "levelChips": lc, "levelMult": lm,
            "secret": hid in ("five", "flushHouse", "flushFive"),
        })

    ante_labels = ["大一上", "大一下", "大二上", "大二下", "大三上", "大三下", "大四上", "大四下"]
    ante_bases = [300, 800, 2000, 5000, 11000, 20000, 35000, 50000]
    antes = [{"ante": i + 1, "label": ante_labels[i], "base": ante_bases[i],
              "small": ante_bases[i], "big": int(ante_bases[i] * 1.5), "boss": ante_bases[i] * 2}
             for i in range(8)]

    boss_effects = [
        {"type": "hook", "cards": 2, "icon": "small"},
        {"type": "debuffSuit", "suit": "C", "icon": "boss"},
        {"type": "cardCost", "money": 1, "icon": "big"},
        {"type": "noDiscards", "icon": "boss"},
        {"type": "oneHand", "targetScale": 0.6, "icon": "big"},
        {"type": "wall", "targetScale": 2, "icon": "boss"},
    ]
    boss_out = []
    for i, b in enumerate(bosses):
        boss_out.append({
            "id": f"boss{i + 1}", "name": b["name"], "desc": b["desc"],
            "rule": b["rule"], "effect": boss_effects[i],
            "svg": art.BLIND_ART[boss_effects[i]["icon"]],
        })

    return {
        "meta": {"title": "泡面牌", "subtitle": "一包泡面的赌命人生", "version": "0.1.0",
                 "character": {"name": "泡面", "tag": "大二男大学生", "desc": "穿卫衣、熬夜打牌、生活费见底的青年男大学生"},
                 "faceNames": {"J": "牛冰", "Q": "洋屁", "K": "钟元"}},
        "term": {
            "chips": "排面值", "mult": "嘴硬倍率", "money": "生活费", "currency": "¥",
            "joker": "泡面牌", "consumable": "消耗品",
            "tarot": "候面牌", "planet": "219牌", "spectral": "社死牌",
            "blind": {"small": "小测", "big": "期中", "boss": "期末"},
            "score": "嘴硬总分",
        },
        "suits": suits,
        "ranks": [
            {"rank": r, "label": r, "chips": c}
            for r, c in [("2", 2), ("3", 3), ("4", 4), ("5", 5), ("6", 6), ("7", 7),
                         ("8", 8), ("9", 9), ("10", 10), ("J", 10), ("Q", 10), ("K", 10), ("A", 11)]
        ],
        "hands": hand_out,
        "antes": antes,
        "blindScale": {"small": 1, "big": 1.5, "boss": 2},
        "bosses": boss_out,
        "rules": {
            "deckSize": 52,
            "handSize": 8,
            "hands": 4,
            "discards": 3,
            "maxSelect": 5,
            "jokerSlots": 5,
            "consumableSlots": 2,
            "shopSlots": 3,
            "startMoney": 4,
            "moneyFloor": -20,
            "interestPer": 5,
            "interestCap": 5,
            "blindReward": {"small": 3, "big": 4, "boss": 5},
            "handReward": 1,
            "rerollBase": 5,
            "rerollStep": 1,
            "sellRatio": 0.5,
        },
        "enhancements": [
            {"id": "bonus", "name": "奖励牌", "desc": "+30 排面值", "color": "#4d96ff"},
            {"id": "mult", "name": "嘴硬值牌", "desc": "+4 嘴硬倍率", "color": "#ff4d6d"},
            {"id": "wild", "name": "万能牌", "desc": "可视为任意花色", "color": "#9b5de5"},
            {"id": "glass", "name": "玻璃牌", "desc": "×2 嘴硬倍率，1/4 碎裂", "color": "#9be7ff"},
            {"id": "steel", "name": "钢铁牌", "desc": "留在手中 ×1.5 嘴硬倍率", "color": "#8d99ae"},
            {"id": "gold", "name": "黄金牌", "desc": "回合结束留在手中 +¥3", "color": "#ffd93d"},
            {"id": "lucky", "name": "幸运牌", "desc": "1/5 +20 嘴硬；1/15 +¥20", "color": "#7ee787"},
        ],
        "editions": [
            {"id": "foil", "name": "闪箔", "desc": "+50 排面值", "color": "#5ee7ff"},
            {"id": "holo", "name": "镭射", "desc": "+10 嘴硬倍率", "color": "#ff8fa3"},
            {"id": "poly", "name": "多彩", "desc": "×1.5 嘴硬倍率", "color": "#cbb8ff"},
            {"id": "negative", "name": "负片", "desc": "槽位 +1", "color": "#2b2d42"},
        ],
        "art": {"cardBack": art.CARD_BACK, "blinds": art.BLIND_ART, "faces": art.FACE_ART},
        "texts": {
            "play": "出牌", "discard": "弃牌", "selectHint": "选 1~5 张牌",
            "shop": "小卖部", "next": "下一关", "reroll": "刷新",
            "win": "毕业了！", "lose": "挂科了…", "restart": "重新开始",
        },
    }


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "cards_design.xlsx")
    if not os.path.exists(path):
        raise SystemExit(f"找不到设计表：{path}")
    wb = openpyxl.load_workbook(path, data_only=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    jokers = build_jokers(wb)
    tarots, planets, spectrals = build_consumables(wb)
    config = build_config(wb, jokers)

    # 术语装饰：花色名补符号、自定义牌型名补原术语
    hand_pairs = [(h["name"], h["originalName"]) for h in config["hands"]]
    deco.decorate_tree({"list": jokers}, hand_pairs)
    deco.decorate_tree({"list": tarots + planets + spectrals}, hand_pairs)
    deco.decorate_tree(config, hand_pairs)

    def dump(name, data):
        with open(os.path.join(OUT_DIR, name), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=1)

    dump("jokers.json", {"list": jokers})
    dump("consumables.json", {
        "list": tarots + planets + spectrals,
        "pool": {"tarot": [t["id"] for t in tarots], "planet": [p["id"] for p in planets],
                 "spectral": [s["id"] for s in spectrals]},
    })
    dump("gameConfig.json", config)

    enabled = [j for j in jokers if j["enabled"]]
    print(f"[OK] 小丑牌 {len(jokers)} 张（启用 {len(enabled)}）")
    print(f"[OK] 消耗品 {len(tarots) + len(planets) + len(spectrals)} 张"
          f"（候面牌 {len(tarots)} / 219牌 {len(planets)} / 社死牌 {len(spectrals)}）")
    print(f"[OK] 花色 {len(config['suits'])} · 牌型 {len(config['hands'])} · 关卡 {len(config['antes'])} · Boss {len(config['bosses'])}")
    for j in jokers:
        if not j["enabled"]:
            print(f"  ! {j['id']} 未填写自定义卡名，已标记为禁用")


if __name__ == "__main__":
    main()
