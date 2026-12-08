# -*- coding: utf-8 -*-
"""描述文本的术语装饰：花色自动带符号、自定义牌型名自动带原术语。

    【浪漫】        -> 【♥浪漫】
    【阴暗花色】     -> 【♣阴暗花色】
    包含【消费链】    -> 包含【消费链(顺子)】
    打出的每张♦(抠门) -> 不变（已经有符号）

规则：花色名前面已经是自己的符号时不重复添加；牌型名后面已经跟着 "(" 时不重复添加。
"""
import re

SUIT_NAME = {"H": "浪漫", "S": "虚荣", "D": "抠门", "C": "阴暗"}
SUIT_SYMBOL = {"H": "♥", "S": "♠", "D": "♦", "C": "♣"}

# 参与装饰的字段
TEXT_KEYS = ("desc", "note", "rule", "effectText")


def decorate_text(text, hands=()):
    if not text or not isinstance(text, str):
        return text
    out = text

    # 1) 牌型：占位符替换，避免「五条」抢走「同花五条」
    pairs = [(n, o) for n, o in hands if n and o and n != o]
    pairs.sort(key=lambda p: -len(p[0]))
    for i, (name, original) in enumerate(pairs):
        token = "\x01H%d\x01" % i
        if token in out:
            continue
        if re.search(re.escape(name) + r"(?!\()", out):
            out = re.sub(re.escape(name) + r"(?!\()", token, out)
            out = out.replace(token, "%s(%s)" % (name, original))

    # 2) 花色：先保护已有的 "♦(抠门)" / "♥浪漫" 写法，再给裸名字补符号
    guards = []
    for sid, name in SUIT_NAME.items():
        sym = SUIT_SYMBOL[sid]
        for pattern in (sym + "(" + name + ")", sym + name):
            token = "\x02S%d%d\x02" % (list(SUIT_NAME).index(sid), len(guards))
            if pattern in out:
                out = out.replace(pattern, token)
                guards.append((token, pattern))
    for sid, name in SUIT_NAME.items():
        sym = SUIT_SYMBOL[sid]
        out = re.sub(r"(?<![%s])%s" % ("".join(SUIT_SYMBOL.values()), re.escape(name)), sym + name, out)
    for token, pattern in guards:
        out = out.replace(token, pattern)
    return out


def decorate_tree(obj, hands=()):
    """递归遍历，只装饰文本字段。"""
    if isinstance(obj, dict):
        for k, v in list(obj.items()):
            if isinstance(v, str) and k in TEXT_KEYS:
                obj[k] = decorate_text(v, hands)
            elif isinstance(v, (dict, list)):
                decorate_tree(v, hands)
    elif isinstance(obj, list):
        for item in obj:
            decorate_tree(item, hands)
    return obj
