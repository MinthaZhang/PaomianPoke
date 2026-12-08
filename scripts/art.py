# -*- coding: utf-8 -*-
"""
泡面牌 · 程序化 SVG 美术库
------------------------------------------------
不依赖任何外部图片，所有卡面 / 花色 / 牌背都用内联 SVG 生成。
统一风格：高饱和填充 + 粗黑描边（#1a1a1a, 3~4px）+ 扁平卡通风。
"""

SK = "#1a1a1a"
FONT = "Impact, 'Arial Black', 'Noto Sans SC', sans-serif"


def wrap(inner, w=120, h=160):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w}" height="{h}">{inner}</svg>'
    )


def place(name, cx, cy, s=0.5, rot=0):
    icon = ICONS[name]
    return (
        f'<g transform="translate({cx - 50 * s:.1f},{cy - 50 * s:.1f}) '
        f'scale({s}) rotate({rot} 50 50)">{icon}</g>'
    )


def sparkle(x, y, size=4, color="#ffffff"):
    return (
        f'<path d="M{x},{y - size} L{x + size * 0.32:.1f},{y - size * 0.32:.1f} '
        f'L{x + size},{y} L{x + size * 0.32:.1f},{y + size * 0.32:.1f} '
        f'L{x},{y + size} L{x - size * 0.32:.1f},{y + size * 0.32:.1f} '
        f'L{x - size},{y} L{x - size * 0.32:.1f},{y - size * 0.32:.1f} Z" '
        f'fill="{color}" stroke="{SK}" stroke-width="1.6"/>'
    )


# ============================================================ 图标库 (100x100)
ICONS = {}

ICONS["coin"] = (
    f'<ellipse cx="50" cy="66" rx="31" ry="12" fill="#e0a800" stroke="{SK}" stroke-width="4"/>'
    f'<ellipse cx="50" cy="54" rx="31" ry="12" fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<text x="50" y="60" text-anchor="middle" font-family="{FONT}" font-size="17" '
    f'fill="{SK}">¥</text>'
)
ICONS["coin_big"] = (
    f'<circle cx="50" cy="50" r="34" fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="50" cy="50" r="25" fill="none" stroke="{SK}" stroke-width="3"/>'
    f'<text x="50" y="61" text-anchor="middle" font-family="{FONT}" font-size="30" '
    f'fill="{SK}">¥</text>'
)
ICONS["heart"] = (
    f'<path d="M50 84 C18 62 16 36 33 28 C44 23 50 32 50 38 C50 32 56 23 67 28 '
    f'C84 36 82 62 50 84 Z" fill="#ff4d6d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M30 40 q4 -8 12 -8" fill="none" stroke="#fff" stroke-width="4" '
    f'stroke-linecap="round" opacity="0.8"/>'
)
ICONS["spade"] = (
    f'<path d="M50 18 C36 38 16 48 16 64 C16 78 30 85 42 77 C47 74 49 69 50 64 '
    f'C51 69 53 74 58 77 C70 85 84 78 84 64 C84 48 64 38 50 18 Z" '
    f'fill="#7fb2ff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M43 70 L57 70 L53 92 L47 92 Z" fill="#7fb2ff" stroke="{SK}" stroke-width="4"/>'
)
ICONS["diamond"] = (
    f'<path d="M50 14 L86 52 L50 90 L14 52 Z" fill="#ff8fa3" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M50 30 L70 52 L50 74 L30 52 Z" fill="#ffd6de" opacity="0.75"/>'
)
ICONS["club"] = (
    f'<circle cx="50" cy="34" r="17" fill="#7ee787" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="33" cy="62" r="17" fill="#7ee787" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="67" cy="62" r="17" fill="#7ee787" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M44 62 L56 62 L52 90 L48 90 Z" fill="#7ee787" stroke="{SK}" stroke-width="4"/>'
)
ICONS["steam"] = (
    f'<path d="M34 70 q-10 -16 2 -28 q8 -8 2 -18" fill="none" stroke="#ffffff" '
    f'stroke-width="7" stroke-linecap="round"/>'
    f'<path d="M54 74 q-10 -18 2 -30 q8 -8 2 -18" fill="none" stroke="#ffffff" '
    f'stroke-width="7" stroke-linecap="round"/>'
    f'<path d="M74 70 q-10 -16 2 -28 q8 -8 2 -18" fill="none" stroke="#ffffff" '
    f'stroke-width="7" stroke-linecap="round"/>'
)
ICONS["sunglasses"] = (
    f'<path d="M10 40 L90 40" stroke="{SK}" stroke-width="6"/>'
    f'<rect x="12" y="34" width="34" height="26" rx="8" fill="#111" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="54" y="34" width="34" height="26" rx="8" fill="#111" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M46 44 q4 -4 8 0" fill="none" stroke="{SK}" stroke-width="5"/>'
    f'<path d="M20 42 l10 10" stroke="#5ee7ff" stroke-width="3"/>'
    f'<path d="M62 42 l10 10" stroke="#5ee7ff" stroke-width="3"/>'
)
ICONS["clown_hat"] = (
    f'<path d="M50 10 L72 62 L28 62 Z" fill="#ff5f6d" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="50" cy="10" r="8" fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M28 62 L72 62 L76 70 L24 70 Z" fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M38 34 L46 46 M62 34 L54 46" stroke="{SK}" stroke-width="3"/>'
)
ICONS["lightning"] = (
    f'<path d="M58 8 L26 56 L46 56 L38 92 L76 42 L54 42 Z" fill="#ffe066" '
    f'stroke="{SK}" stroke-width="4" stroke-linejoin="round"/>'
)
ICONS["flame"] = (
    f'<path d="M50 8 C62 30 78 36 78 62 C78 80 66 92 50 92 C34 92 22 80 22 62 '
    f'C22 46 32 40 38 24 C42 36 46 40 50 44 C48 30 50 18 50 8 Z" fill="#ff7b3d" '
    f'stroke="{SK}" stroke-width="4"/>'
    f'<path d="M50 50 C56 62 62 66 62 74 C62 82 56 86 50 86 C44 86 38 82 38 74 '
    f'C38 66 44 62 50 50 Z" fill="#ffd93d"/>'
)
ICONS["calculator"] = (
    f'<rect x="20" y="8" width="60" height="84" rx="8" fill="#9be7ff" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="28" y="16" width="44" height="20" rx="4" fill="#123" stroke="{SK}" stroke-width="3"/>'
    + "".join(
        f'<rect x="{30 + (i % 3) * 15}" y="{44 + (i // 3) * 15}" width="10" height="10" rx="2" '
        f'fill="#fff" stroke="{SK}" stroke-width="3"/>'
        for i in range(9)
    )
)
ICONS["knife"] = (
    f'<path d="M22 78 L64 12 L72 20 L34 84 Z" fill="#dfe6ee" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M34 84 L22 78 L30 70 L40 76 Z" fill="#8b5a2b" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M60 22 L68 30" stroke="#ff4d6d" stroke-width="4"/>'
    f'<circle cx="72" cy="78" r="8" fill="#ff4d6d" stroke="{SK}" stroke-width="3"/>'
)
ICONS["mask"] = (
    f'<path d="M16 20 q34 -10 68 0 q2 46 -18 60 q-16 12 -32 0 q-20 -14 -18 -60 Z" '
    f'fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M30 42 q8 -10 16 0 q-8 8 -16 0 Z" fill="{SK}"/>'
    f'<path d="M54 42 q8 -10 16 0 q-8 8 -16 0 Z" fill="{SK}"/>'
    f'<path d="M34 66 q16 14 32 0" fill="none" stroke="{SK}" stroke-width="4"/>'
)
ICONS["tail"] = (
    f'<path d="M30 84 C70 84 84 62 70 46 C58 32 34 40 36 58 C38 74 60 74 62 62" '
    f'fill="none" stroke="#ffb347" stroke-width="12" stroke-linecap="round"/>'
    f'<path d="M30 84 C70 84 84 62 70 46 C58 32 34 40 36 58 C38 74 60 74 62 62" '
    f'fill="none" stroke="{SK}" stroke-width="3"/>'
)
ICONS["eyes_shadow"] = (
    f'<path d="M8 46 q42 -30 84 0 q-10 34 -42 34 q-32 0 -42 -34 Z" fill="#2b2d42" '
    f'stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="34" cy="52" r="9" fill="#ffe066"/>'
    f'<circle cx="66" cy="52" r="9" fill="#ffe066"/>'
    f'<circle cx="34" cy="52" r="4" fill="{SK}"/>'
    f'<circle cx="66" cy="52" r="4" fill="{SK}"/>'
)
ICONS["bulb"] = (
    f'<circle cx="50" cy="42" r="26" fill="#ffe066" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M40 66 L60 66 L58 84 L42 84 Z" fill="#c9c9c9" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M50 12 v-8 M18 28 l-8 -6 M82 28 l8 -6 M10 52 h-6 M96 52 h6" '
    f'stroke="{SK}" stroke-width="4" stroke-linecap="round"/>'
    f'<path d="M44 40 q6 8 12 0" fill="none" stroke="{SK}" stroke-width="3"/>'
)
ICONS["half_cup"] = (
    f'<path d="M24 30 L52 34 L48 84 L22 78 Z" fill="#fff6e0" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M52 34 q10 4 6 14" fill="none" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M66 26 l8 8 l-8 8 l-8 -8 Z" fill="#ff4d6d" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M60 66 l6 6 M72 60 l6 6 M64 80 l6 6" stroke="{SK}" stroke-width="3"/>'
)
ICONS["two_cups"] = (
    f'<path d="M12 40 L40 40 L38 82 L14 82 Z" fill="#9be7ff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M60 40 L88 40 L86 82 L62 82 Z" fill="#ffb3c7" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M40 46 q10 4 10 12" fill="none" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M50 22 L50 34 M45 28 L55 28" stroke="{SK}" stroke-width="4"/>'
)
ICONS["credit_card"] = (
    f'<rect x="8" y="28" width="84" height="50" rx="7" fill="#ff5f6d" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="8" y="38" width="84" height="10" fill="{SK}"/>'
    f'<rect x="16" y="56" width="18" height="14" rx="3" fill="#ffd93d" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M44 62 h34 M44 70 h22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
)
ICONS["motherboard"] = (
    f'<rect x="8" y="10" width="84" height="80" rx="5" fill="#2f6b3f" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="34" y="34" width="30" height="30" rx="3" fill="#8d99ae" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M14 22 h14 v14 M86 30 h-12 v16 M18 76 h20 v-12 M70 80 v-14 h14" '
    f'fill="none" stroke="#ffd93d" stroke-width="3"/>'
    f'<circle cx="24" cy="60" r="5" fill="#ffd93d" stroke="{SK}" stroke-width="2"/>'
)
ICONS["chart"] = (
    f'<path d="M12 88 L12 14 M12 88 L92 88" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="22" y="60" width="14" height="26" fill="#ffd93d" stroke="{SK}" stroke-width="3"/>'
    f'<rect x="42" y="44" width="14" height="42" fill="#7ee787" stroke="{SK}" stroke-width="3"/>'
    f'<rect x="62" y="24" width="14" height="62" fill="#ff5f6d" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M20 54 L46 36 L58 46 L82 16" fill="none" stroke="#5ee7ff" stroke-width="4"/>'
    f'<path d="M74 16 h8 v8" fill="none" stroke="#5ee7ff" stroke-width="4"/>'
)
ICONS["hdd"] = (
    f'<rect x="10" y="24" width="80" height="54" rx="5" fill="#8d99ae" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="42" cy="51" r="19" fill="#dfe6ee" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="42" cy="51" r="5" fill="{SK}"/>'
    f'<path d="M56 44 L74 36" stroke="{SK}" stroke-width="5"/>'
    f'<path d="M18 70 h20" stroke="#ffd93d" stroke-width="4"/>'
)
ICONS["abstract"] = (
    f'<circle cx="34" cy="36" r="18" fill="#ff8fa3" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M56 18 L88 60 L52 70 Z" fill="#5ee7ff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M14 70 q12 -14 24 0 q12 14 24 0 q12 -14 24 0" fill="none" '
    f'stroke="#ffe066" stroke-width="7" stroke-linecap="round"/>'
)
ICONS["cart"] = (
    f'<path d="M10 20 L22 20 L32 64 L82 64" fill="none" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M24 30 L88 30 L80 58 L30 58 Z" fill="#ffb347" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="38" cy="80" r="8" fill="#2b2d42" stroke="{SK}" stroke-width="3"/>'
    f'<circle cx="72" cy="80" r="8" fill="#2b2d42" stroke="{SK}" stroke-width="3"/>'
)
ICONS["curl"] = (
    f'<path d="M50 88 C20 88 18 60 34 52 C48 45 58 56 50 64 C44 70 36 64 40 58" '
    f'fill="none" stroke="#8b5a2b" stroke-width="10" stroke-linecap="round"/>'
    f'<path d="M50 88 C20 88 18 60 34 52 C48 45 58 56 50 64 C44 70 36 64 40 58" '
    f'fill="none" stroke="{SK}" stroke-width="3"/>'
    f'<circle cx="50" cy="86" r="7" fill="#ffb3c7" stroke="{SK}" stroke-width="3"/>'
)
ICONS["dagger"] = (
    f'<path d="M50 6 L60 46 L50 58 L40 46 Z" fill="#dfe6ee" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M26 56 L74 56" stroke="{SK}" stroke-width="7"/>'
    f'<path d="M50 58 L50 92" stroke="#8b5a2b" stroke-width="7"/>'
    f'<circle cx="50" cy="92" r="6" fill="#ffd93d" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M50 20 v16" stroke="#ff4d6d" stroke-width="4"/>'
)
ICONS["blueprint"] = (
    f'<rect x="6" y="14" width="88" height="72" rx="4" fill="#1f4e8c" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M14 22 h72 M14 30 h40 M14 78 h72 M20 38 h18 v22 h-18 Z M58 36 h26 M58 44 h26 '
    f'M58 52 h18" fill="none" stroke="#9be7ff" stroke-width="3"/>'
    f'<circle cx="72" cy="70" r="9" fill="none" stroke="#9be7ff" stroke-width="3"/>'
)
ICONS["bags"] = (
    f'<path d="M12 40 L42 40 L38 86 L16 86 Z" fill="#ffb3c7" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M18 40 q9 -14 18 0" fill="none" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M56 32 L88 32 L84 86 L60 86 Z" fill="#9be7ff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M62 32 q10 -16 20 0" fill="none" stroke="{SK}" stroke-width="3"/>'
)
ICONS["chocolate"] = (
    f'<path d="M18 12 H82 V60 L70 58 L64 66 L54 60 L44 68 L34 60 L24 66 L18 62 Z" '
    f'fill="#6b3e1f" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M18 30 H82 M18 48 H82 M40 12 V60 M62 12 V60" stroke="#3d2210" stroke-width="3"/>'
)
ICONS["door"] = (
    f'<rect x="24" y="8" width="52" height="84" rx="3" fill="#8b5a2b" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="32" y="16" width="36" height="26" rx="2" fill="#ffe066" stroke="{SK}" stroke-width="3"/>'
    f'<text x="50" y="35" text-anchor="middle" font-family="{FONT}" font-size="16" fill="{SK}">后门</text>'
    f'<circle cx="66" cy="60" r="4" fill="#ffd93d" stroke="{SK}" stroke-width="2"/>'
)
ICONS["wallet"] = (
    f'<path d="M10 34 H84 V82 H10 Z" fill="#8d99ae" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M10 34 q0 -10 10 -10 H74 q8 0 8 10" fill="#a8b3c4" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="62" y="48" width="26" height="18" rx="4" fill="#ffd93d" stroke="{SK}" stroke-width="3"/>'
    f'<circle cx="34" cy="58" r="10" fill="#2b2d42" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M30 54 l8 8 M38 54 l-8 8" stroke="#fff" stroke-width="2"/>'
)
ICONS["pants"] = (
    f'<path d="M26 10 H74 L78 88 H58 L50 48 L42 88 H22 Z" fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M26 10 H74 M50 20 V40" stroke="{SK}" stroke-width="3"/>'
)
ICONS["dice"] = (
    f'<rect x="14" y="14" width="72" height="72" rx="10" fill="#fff" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="34" cy="34" r="7" fill="{SK}"/><circle cx="66" cy="34" r="7" fill="{SK}"/>'
    f'<circle cx="50" cy="50" r="7" fill="{SK}"/>'
    f'<circle cx="34" cy="66" r="7" fill="{SK}"/><circle cx="66" cy="66" r="7" fill="{SK}"/>'
)
ICONS["hand_coin"] = (
    f'<path d="M8 66 q10 -16 26 -12 l16 5 q10 4 6 12 q-4 8 -14 6 l-14 -4" '
    f'fill="#ffc9a3" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M14 76 q14 12 34 12 q20 0 34 -10" fill="none" stroke="{SK}" stroke-width="4"/>'
    + place("coin", 66, 34, 0.42)
)
ICONS["shirt"] = (
    f'<path d="M14 26 L30 16 L40 26 L36 34 L36 80 L14 80 Z" fill="#ff8fa3" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M46 26 L62 16 L72 26 L68 34 L68 80 L46 80 Z" fill="#5ee7ff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M22 26 q8 8 16 0 M54 26 q8 8 16 0" fill="none" stroke="{SK}" stroke-width="3"/>'
)
ICONS["lipstick"] = (
    f'<rect x="34" y="46" width="32" height="44" rx="4" fill="#2b2d42" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M36 46 V26 q0 -10 14 -14 q14 4 14 14 V46 Z" fill="#ff4d6d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M36 40 H64" stroke="{SK}" stroke-width="3"/>'
)
ICONS["toothbrush"] = (
    f'<rect x="46" y="20" width="12" height="66" rx="5" fill="#5ee7ff" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="32" y="10" width="40" height="16" rx="6" fill="#fff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M36 12 v10 M42 12 v10 M48 12 v10 M54 12 v10 M60 12 v10 M66 12 v10" '
    f'stroke="{SK}" stroke-width="2"/>'
)
ICONS["sneaker"] = (
    f'<path d="M8 70 Q10 44 30 40 L46 36 L54 50 L78 54 Q92 58 92 72 L92 78 L8 78 Z" '
    f'fill="#fff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M8 70 L92 70" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M30 52 q14 12 34 8" fill="none" stroke="#ff4d6d" stroke-width="5"/>'
    f'<path d="M46 36 L54 50" stroke="{SK}" stroke-width="3"/>'
)
ICONS["packet"] = (
    f'<path d="M22 18 L78 18 L74 90 L26 90 Z" fill="#ffb347" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M22 18 L78 18 L72 30 L28 30 Z" fill="#e07b00" stroke="{SK}" stroke-width="3"/>'
    f'<circle cx="50" cy="58" r="16" fill="#fff6e0" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M42 58 h16 M50 50 v16" stroke="{SK}" stroke-width="3"/>'
    f'<text x="50" y="84" text-anchor="middle" font-family="{FONT}" font-size="12" fill="{SK}">空</text>'
)
ICONS["star5"] = (
    f'<path d="M50 8 L61 36 L91 38 L67 57 L75 86 L50 69 L25 86 L33 57 L9 38 L39 36 Z" '
    f'fill="#ffe066" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M38 50 h24 M38 60 h18" stroke="{SK}" stroke-width="3"/>'
)
ICONS["thread"] = (
    f'<path d="M12 20 C60 4 90 30 60 50 C36 66 20 44 44 40 C64 36 74 62 54 76 '
    f'C40 86 24 82 18 72" fill="none" stroke="#ff8fa3" stroke-width="7" stroke-linecap="round"/>'
    f'<circle cx="14" cy="76" r="7" fill="none" stroke="{SK}" stroke-width="3"/>'
)
ICONS["trash"] = (
    f'<path d="M24 30 L76 30 L70 88 L30 88 Z" fill="#7ee787" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="18" y="20" width="64" height="10" rx="4" fill="#4caf50" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M42 20 v-6 h16 v6" fill="none" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M40 44 v32 M50 44 v32 M60 44 v32" stroke="{SK}" stroke-width="3"/>'
)
ICONS["sheet"] = (
    f'<path d="M8 40 L112 40 L104 92 L16 92 Z" fill="#fff6e0" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M8 40 L30 24 L90 24 L112 40" fill="#ffe9c7" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M58 50 q22 -6 26 12 q4 18 -18 18 q-20 0 -22 -14 q-2 -12 14 -16 Z" '
    f'fill="#8b5a2b" opacity="0.85" stroke="{SK}" stroke-width="3"/>'
)
ICONS["crown"] = (
    f'<path d="M14 70 L10 24 L34 42 L50 16 L66 42 L90 24 L86 70 Z" fill="#ffd93d" '
    f'stroke="{SK}" stroke-width="4" stroke-linejoin="round"/>'
    f'<circle cx="34" cy="55" r="4" fill="#ff4d6d" stroke="{SK}" stroke-width="2"/>'
    f'<circle cx="50" cy="55" r="4" fill="#5ee7ff" stroke="{SK}" stroke-width="2"/>'
    f'<circle cx="66" cy="55" r="4" fill="#ff4d6d" stroke="{SK}" stroke-width="2"/>'
)
ICONS["planet"] = (
    f'<circle cx="50" cy="50" r="26" fill="#9b5de5" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M26 56 q-14 8 -12 16 q2 6 16 2" fill="none" stroke="{SK}" stroke-width="4"/>'
    f'<ellipse cx="50" cy="50" rx="44" ry="12" fill="none" stroke="{SK}" stroke-width="4" '
    f'transform="rotate(-18 50 50)"/>'
    f'<circle cx="38" cy="38" r="6" fill="#ffb3c7"/>'
)
ICONS["book"] = (
    f'<path d="M14 16 H48 V84 H14 Z" fill="#ffe066" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M52 16 H86 V84 H52 Z" fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M48 16 q4 6 4 12 v56 q0 -6 4 -12" fill="none" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M22 30 h18 M22 40 h18 M22 50 h12 M60 30 h18 M60 40 h18 M60 50 h12" '
    f'stroke="{SK}" stroke-width="3"/>'
)
ICONS["skull"] = (
    f'<path d="M50 12 C30 12 20 28 20 46 C20 58 26 64 32 68 L32 84 L68 84 L68 68 '
    f'C74 64 80 58 80 46 C80 28 70 12 50 12 Z" fill="#f1f1f1" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="36" cy="46" r="9" fill="{SK}"/><circle cx="64" cy="46" r="9" fill="{SK}"/>'
    f'<path d="M46 60 L50 68 L54 60 Z" fill="{SK}"/>'
    f'<path d="M40 84 v-12 M50 84 v-12 M60 84 v-12" stroke="{SK}" stroke-width="3"/>'
)
ICONS["bed"] = (
    f'<path d="M12 40 H36 V84 H12 Z" fill="#8b5a2b" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M36 60 H96 V84 H36 Z" fill="#ff8fa3" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M30 52 H60 q8 0 8 8 H30 Z" fill="#fff" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M96 44 v40" stroke="{SK}" stroke-width="5"/>'
)
ICONS["bank"] = (
    f'<path d="M50 12 L92 36 H8 Z" fill="#fff6e0" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="14" y="40" width="72" height="40" fill="#e8e8e8" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M26 44 v32 M40 44 v32 M54 44 v32 M68 44 v32 M82 44 v32" stroke="{SK}" stroke-width="3"/>'
    f'<rect x="8" y="80" width="84" height="8" fill="#c9c9c9" stroke="{SK}" stroke-width="3"/>'
)
ICONS["sword"] = (
    f'<path d="M50 6 L58 44 L50 52 L42 44 Z" fill="#dfe6ee" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M24 54 H76" stroke="{SK}" stroke-width="8"/>'
    f'<path d="M50 54 V76" stroke="#ffd93d" stroke-width="8"/>'
    f'<circle cx="50" cy="78" r="7" fill="#ffd93d" stroke="{SK}" stroke-width="3"/>'
)
ICONS["carrot"] = (
    f'<path d="M50 92 L26 40 Q50 30 74 40 Z" fill="#ff8c42" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M40 50 l6 10 M56 46 l-2 12 M46 66 l8 8" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M44 34 q-12 -20 2 -28 q8 8 8 20 M56 30 q6 -18 20 -18 q0 14 -12 22" '
    f'fill="#7ee787" stroke="{SK}" stroke-width="4"/>'
)
ICONS["ghost"] = (
    f'<path d="M22 84 V46 q0 -30 28 -30 q28 0 28 30 v38 l-9 -8 l-9 8 l-10 -8 l-10 8 '
    f'l-9 -8 Z" fill="#cbb8ff" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="40" cy="46" r="6" fill="{SK}"/><circle cx="60" cy="46" r="6" fill="{SK}"/>'
    f'<path d="M44 60 q6 6 12 0" fill="none" stroke="{SK}" stroke-width="3"/>'
)
ICONS["controller"] = (
    f'<path d="M16 44 q0 -20 20 -20 h28 q20 0 20 20 q6 24 -10 30 q-10 4 -16 -6 '
    f'H36 q-6 10 -16 6 q-16 -6 -4 -30 Z" fill="#5ee7ff" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M32 44 h12 M38 38 v12" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="62" cy="40" r="5" fill="#ff5f6d" stroke="{SK}" stroke-width="2"/>'
    f'<circle cx="72" cy="50" r="5" fill="#ffd93d" stroke="{SK}" stroke-width="2"/>'
)
ICONS["monitor"] = (
    f'<rect x="8" y="14" width="84" height="56" rx="5" fill="#2b2d42" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="14" y="20" width="72" height="44" fill="#9be7ff" stroke="{SK}" stroke-width="2"/>'
    f'<path d="M50 70 v12 M34 86 h32" stroke="{SK}" stroke-width="5"/>'
    f'<path d="M24 52 l14 -14 l10 8 l16 -16" fill="none" stroke="#7ee787" stroke-width="3"/>'
)
ICONS["shield"] = (
    f'<path d="M50 8 L88 22 V52 q0 30 -38 42 q-38 -12 -38 -42 V22 Z" fill="#8d99ae" '
    f'stroke="{SK}" stroke-width="4"/>'
    f'<path d="M50 24 V76 M32 42 H68" stroke="#ffd93d" stroke-width="5"/>'
)
ICONS["bowl"] = (
    f'<path d="M12 50 H88 Q86 84 50 84 Q14 84 12 50 Z" fill="#fff6e0" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M12 50 H88" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M34 50 q-6 -8 0 -14 M50 50 q-6 -10 0 -18 M66 50 q-6 -8 0 -14" '
    f'fill="none" stroke="#ff7b3d" stroke-width="4" stroke-linecap="round"/>'
)
ICONS["wheel"] = (
    f'<circle cx="50" cy="50" r="38" fill="#ffd93d" stroke="{SK}" stroke-width="4"/>'
    f'<circle cx="50" cy="50" r="30" fill="none" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M50 12 V88 M12 50 H88 M23 23 L77 77 M77 23 L23 77" stroke="{SK}" stroke-width="3"/>'
    f'<circle cx="50" cy="50" r="8" fill="#ff5f6d" stroke="{SK}" stroke-width="3"/>'
)
ICONS["apple"] = (
    f'<path d="M50 22 C24 14 10 44 18 66 q8 24 32 26 q24 -2 32 -26 C90 44 76 14 50 22 Z" '
    f'fill="#ff5f6d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M50 24 q0 -14 10 -18 q2 12 -8 18 Z" fill="#7ee787" stroke="{SK}" stroke-width="3"/>'
    f'<path d="M28 44 q4 -8 10 -8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
)
ICONS["telephone"] = (
    f'<rect x="20" y="14" width="60" height="76" rx="10" fill="#ff5f6d" stroke="{SK}" stroke-width="4"/>'
    f'<rect x="28" y="24" width="44" height="34" rx="4" fill="#9be7ff" stroke="{SK}" stroke-width="3"/>'
    f'<circle cx="38" cy="70" r="4" fill="#fff"/><circle cx="50" cy="70" r="4" fill="#fff"/>'
    f'<circle cx="62" cy="70" r="4" fill="#fff"/>'
)
ICONS["arrow_cycle"] = (
    f'<path d="M26 44 a26 26 0 1 1 4 34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
    f'<path d="M26 34 L26 52 L44 52" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
)
ICONS["bread"] = (
    f'<path d="M12 52 q0 -26 24 -26 q12 0 14 8 q2 -8 14 -8 q24 0 24 26 q0 28 -38 34 '
    f'q-38 -6 -38 -34 Z" fill="#e0a800" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M26 40 q8 6 4 16 M46 36 q8 8 4 18 M66 40 q8 6 4 16" fill="none" '
    f'stroke="#8b5a2b" stroke-width="3"/>'
)
ICONS["heart_break"] = (
    f'<path d="M50 84 C18 62 16 36 33 28 C44 23 50 32 50 38 C50 32 56 23 67 28 '
    f'C84 36 82 62 50 84 Z" fill="#ff4d6d" stroke="{SK}" stroke-width="4"/>'
    f'<path d="M50 38 L42 52 L54 60 L44 74" fill="none" stroke="{SK}" stroke-width="4"/>'
)


# ============================================================ 泡面（青年男大学生）
def student(expr="happy", body="#fff6e0", shirt="#ff7b3d", top=66, x=60, w=64, h=64, half=False):
    """泡面 —— 穿卫衣、熬夜打牌、生活费见底的青年男大学生（正面半身像）。

    body  : 卫衣主色
    shirt : 内搭 T 恤色
    top   : 头顶 y 坐标；x/w/h 控制头的位置与大小
    """
    hw, hh = w, h
    lx, rx = x - hw / 2, x + hw / 2
    skin, skin_d = "#ffd9b0", "#e8b98f"
    hair = "#241c1a"
    ey = top + hh * 0.52
    my = top + hh * 0.78
    ex1, ex2 = x - hw * 0.21, x + hw * 0.21
    out = []

    # ---- 卫衣肩线（在头后面）----
    out.append(
        f'<path d="M{x - 53},{162} C{x - 50},{141} {x - 32},{130} {x - 15},{129} '
        f'L{x + 15},{129} C{x + 32},{130} {x + 50},{141} {x + 53},{162} Z" '
        f'fill="{body}" stroke="{SK}" stroke-width="4" stroke-linejoin="round"/>'
    )
    # 卫衣胸口的口袋线
    out.append(
        f'<path d="M{x - 26},{152} h52" fill="none" stroke="{SK}" stroke-width="2" '
        f'opacity="0.28" stroke-linecap="round"/>'
    )
    # 卫衣帽子（颈后一圈）
    out.append(
        f'<path d="M{x - 22},{131} C{x - 16},{122} {x + 16},{122} {x + 22},{131} '
        f'C{x + 12},{136} {x - 12},{136} {x - 22},{131} Z" fill="{body}" stroke="{SK}" '
        f'stroke-width="3.5" stroke-linejoin="round"/>'
    )
    # 抽绳
    for s in (-1, 1):
        out.append(
            f'<path d="M{x + s * 7},{132} q{s * 1.5},9 {s * 3},15" fill="none" stroke="#f2f2f2" '
            f'stroke-width="2.6" stroke-linecap="round"/>'
        )
        out.append(f'<circle cx="{x + s * 10}" cy="{148}" r="2.2" fill="#f2f2f2" stroke="{SK}" stroke-width="1"/>')
    # 脖子
    out.append(
        f'<rect x="{x - 9}" y="{top + hh - 8}" width="18" height="18" rx="4" fill="{skin_d}" '
        f'stroke="{SK}" stroke-width="3"/>'
    )
    # 内搭 T 恤领口
    out.append(
        f'<path d="M{x - 12},{129} Q{x},{140} {x + 12},{129} Z" fill="{shirt}" stroke="{SK}" '
        f'stroke-width="3" stroke-linejoin="round"/>'
    )

    # ---- 背光 ----
    out.append(
        f'<ellipse cx="{x}" cy="{top + hh * 0.46}" rx="{hw * 0.78:.1f}" ry="{hh * 0.72:.1f}" '
        f'fill="#ffffff" opacity="0.18"/>'
    )

    # ---- 耳朵 ----
    for s in (-1, 1):
        out.append(
            f'<circle cx="{x + s * (hw / 2 - 1)}" cy="{top + hh * 0.55}" r="6" fill="{skin}" '
            f'stroke="{SK}" stroke-width="3.5"/>'
        )

    # ---- 脸 ----
    out.append(
        f'<rect x="{lx}" y="{top}" width="{hw}" height="{hh}" rx="{hw * 0.42:.1f}" '
        f'fill="{skin}" stroke="{SK}" stroke-width="4"/>'
    )

    # ---- 乱糟糟的短发 ----
    if not half:
        hair_path = (
            f"M{lx + 1},{top + 20} "
            f"Q{lx - 1},{top - 15} {x},{top - 17} "
            f"Q{rx + 1},{top - 15} {rx - 1},{top + 20} "
            f"L{rx - 4},{top + 26} L{rx - 8},{top + 10} L{rx - 13},{top + 24} "
            f"L{rx - 18},{top + 8} L{rx - 24},{top + 20} L{x + 6},{top + 4} "
            f"L{x - 10},{top + 21} L{x - 18},{top + 5} L{x - 25},{top + 19} "
            f"L{lx + 12},{top + 8} L{lx + 6},{top + 24} L{lx + 2},{top + 14} Z"
        )
        out.append(
            f'<path d="{hair_path}" fill="{hair}" stroke="{SK}" stroke-width="3.5" '
            f'stroke-linejoin="round"/>'
        )
        out.append(
            f'<path d="M{lx + 8},{top + 4} q8,-7 17,-5" fill="none" stroke="#4a3b34" '
            f'stroke-width="2.4" stroke-linecap="round"/>'
        )
        # 呆毛
        out.append(
            f'<path d="M{x + 4},{top - 17} q6,-11 14,-9 q-6,4 -6,11" fill="{hair}" '
            f'stroke="{SK}" stroke-width="2.6" stroke-linejoin="round"/>'
        )

    # ---- 眼睛 ----
    if expr == "dead":
        for ex in (ex1, ex2):
            out.append(
                f'<path d="M{ex - 5},{ey - 5} l10 10 M{ex + 5},{ey - 5} l-10 10" '
                f'stroke="{SK}" stroke-width="4" stroke-linecap="round"/>'
            )
    elif expr == "wink":
        out.append(f'<circle cx="{ex1}" cy="{ey}" r="5.2" fill="{SK}"/>')
        out.append(f'<circle cx="{ex1 - 1.6}" cy="{ey - 2}" r="1.7" fill="#fff"/>')
        out.append(
            f'<path d="M{ex2 - 6},{ey} q6 -6 12 0" fill="none" stroke="{SK}" '
            f'stroke-width="4" stroke-linecap="round"/>'
        )
    else:
        big = expr == "shock"
        for ex in (ex1, ex2):
            out.append(f'<circle cx="{ex}" cy="{ey}" r="{6.4 if big else 5.4}" fill="{SK}"/>')
            out.append(f'<circle cx="{ex - 1.7}" cy="{ey - 2.2}" r="{2 if big else 1.8}" fill="#fff"/>')
        if expr in ("smug", "angry"):
            out.append(
                f'<path d="M{ex1 - 7},{ey - 7} q7 -4 14 0 M{ex2 - 7},{ey - 7} q7 -4 14 0" '
                f'fill="none" stroke="{SK}" stroke-width="3.4" stroke-linecap="round"/>'
            )

    # ---- 熬夜眼袋 ----
    if expr not in ("happy", "dead"):
        for ex in (ex1, ex2):
            out.append(
                f'<path d="M{ex - 6},{ey + 8} q6 5 12 0" fill="none" stroke="#9c6350" '
                f'stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>'
            )

    # ---- 眉毛（生气）----
    if expr == "angry":
        out.append(
            f'<path d="M{ex1 - 9},{ey - 15} l12 6 M{ex2 + 9},{ey - 15} l-12 6" '
            f'stroke="{SK}" stroke-width="4" stroke-linecap="round"/>'
        )

    # ---- 嘴巴 ----
    if expr == "happy":
        out.append(
            f'<path d="M{x - 10},{my} q10 12 20 0" fill="none" stroke="{SK}" '
            f'stroke-width="4" stroke-linecap="round"/>'
        )
    elif expr == "smug":
        out.append(
            f'<path d="M{x - 11},{my + 2} q11 5 22 -5" fill="none" stroke="{SK}" '
            f'stroke-width="4" stroke-linecap="round"/>'
        )
    elif expr == "shock":
        out.append(f'<ellipse cx="{x}" cy="{my + 2}" rx="6.5" ry="8" fill="{SK}"/>')
        out.append(f'<circle cx="{x}" cy="{my + 6}" r="2.6" fill="#ff8fa3"/>')
    elif expr == "angry":
        out.append(
            f'<path d="M{x - 10},{my + 5} q10 -9 20 0" fill="none" stroke="{SK}" '
            f'stroke-width="4" stroke-linecap="round"/>'
        )
    elif expr == "cry":
        out.append(
            f'<path d="M{x - 10},{my + 6} q10 -9 20 0" fill="none" stroke="{SK}" '
            f'stroke-width="4" stroke-linecap="round"/>'
        )
        out.append(
            f'<path d="M{ex1 - 6},{ey + 8} q-3 13 2 17 q5 -4 2 -17 Z" fill="#5ee7ff" '
            f'stroke="{SK}" stroke-width="2"/>'
        )
    elif expr == "dead":
        out.append(f'<path d="M{x - 8},{my + 4} h16" stroke="{SK}" stroke-width="4"/>')
    else:
        out.append(f'<path d="M{x - 8},{my + 2} h16" stroke="{SK}" stroke-width="4"/>')

    # ---- 腮红 ----
    if expr in ("happy", "smug", "wink"):
        out.append(f'<circle cx="{ex1 - 7}" cy="{my - 6}" r="5.5" fill="#ff8fa3" opacity="0.72"/>')
        out.append(f'<circle cx="{ex2 + 7}" cy="{my - 6}" r="5.5" fill="#ff8fa3" opacity="0.72"/>')
    return "".join(out)


def bg_rect(color, pattern="dots"):
    out = [
        f'<rect x="2" y="2" width="116" height="156" rx="13" fill="{color}" '
        f'stroke="{SK}" stroke-width="4"/>'
    ]
    if pattern == "dots":
        dots = "".join(
            f'<circle cx="{12 + (i % 5) * 24}" cy="{14 + (i // 5) * 26}" r="2.4" fill="#ffffff" '
            f'opacity="0.2"/>'
            for i in range(30)
        )
        out.append(dots)
    elif pattern == "stripes":
        out.append(
            "".join(
                f'<path d="M{x} 0 L{x + 40} 160" stroke="#ffffff" stroke-width="8" '
                f'opacity="0.12"/>'
                for x in (-60, -20, 20, 60, 100)
            )
        )
    else:
        out.append(
            f'<circle cx="60" cy="80" r="46" fill="#ffffff" opacity="0.1"/>'
        )
    out.append(
        f'<path d="M10 12 q50 -8 100 0" fill="none" stroke="#ffffff" stroke-width="4" '
        f'opacity="0.35" stroke-linecap="round"/>'
    )
    return "".join(out)


# ============================================================ 小丑牌美术配置
JOKER_ART = {
    "JK_01": dict(bg="#ff5f6d", accent="#ffd93d", expr="happy", icons=["steam"], pattern="dots"),
    "JK_02": dict(bg="#ffd93d", accent="#e0a800", expr="smug", icons=["diamond"], pattern="stripes"),
    "JK_03": dict(bg="#ff8fa3", accent="#ff4d6d", expr="happy", icons=["heart"], pattern="dots"),
    "JK_04": dict(bg="#9b5de5", accent="#cbb8ff", expr="smug", icons=["spade", "bed"], pattern="stripes"),
    "JK_05": dict(bg="#7ee787", accent="#2f6b3f", expr="neutral", icons=["club", "bread"], pattern="dots"),
    "JK_06": dict(bg="#5ee7ff", accent="#1f4e8c", expr="smug", icons=["sunglasses"], pattern="stripes"),
    "JK_07": dict(bg="#ffb347", accent="#ff5f6d", expr="happy", icons=["clown_hat"], pattern="dots"),
    "JK_08": dict(bg="#f15bb5", accent="#ffe066", expr="shock", icons=["lightning"], pattern="stripes"),
    "JK_09": dict(bg="#ff7b3d", accent="#ffd93d", expr="angry", icons=["flame"], pattern="dots"),
    "JK_10": dict(bg="#4d96ff", accent="#9be7ff", expr="smug", icons=["calculator"], pattern="stripes"),
    "JK_11": dict(bg="#00bbf9", accent="#dfe6ee", expr="smug", icons=["knife"], pattern="dots"),
    "JK_12": dict(bg="#9b5de5", accent="#ffd93d", expr="wink", icons=["mask"], pattern="dots"),
    "JK_13": dict(bg="#ffb347", accent="#8b5a2b", expr="smug", icons=["tail"], pattern="stripes"),
    "JK_14": dict(bg="#2b2d42", accent="#5ee7ff", expr="angry", icons=["eyes_shadow"], pattern="dots"),
    "JK_15": dict(bg="#ffe066", accent="#ffb347", expr="happy", icons=["bulb"], pattern="stripes"),
    "JK_16": dict(bg="#bdbdbd", accent="#ff8fa3", expr="neutral", icons=["half_cup"], pattern="dots"),
    "JK_17": dict(bg="#7ee787", accent="#fff6e0", expr="smug", icons=["two_cups"], pattern="dots"),
    "JK_18": dict(bg="#ff5f6d", accent="#ffd93d", expr="shock", icons=["credit_card"], pattern="stripes"),
    "JK_19": dict(bg="#2b2d42", accent="#8d99ae", expr="dead", icons=["motherboard"], pattern="dots"),
    "JK_20": dict(bg="#4d96ff", accent="#7ee787", expr="happy", icons=["motherboard", "arrow_cycle"], pattern="stripes"),
    "JK_21": dict(bg="#00bbf9", accent="#ffe066", expr="smug", icons=["chart"], pattern="dots"),
    "JK_22": dict(bg="#8d99ae", accent="#5ee7ff", expr="shock", icons=["hdd"], pattern="stripes"),
    "JK_23": dict(bg="#f15bb5", accent="#5ee7ff", expr="wink", icons=["abstract"], pattern="dots"),
    "JK_24": dict(bg="#7ee787", accent="#ffb347", expr="cry", icons=["cart"], pattern="stripes"),
    "JK_25": dict(bg="#c79a5b", accent="#ffb3c7", expr="smug", icons=["curl"], pattern="dots"),
    "JK_26": dict(bg="#ffd93d", accent="#8d99ae", expr="happy", icons=["hdd", "coin"], pattern="stripes"),
    "JK_27": dict(bg="#7a1f2b", accent="#ff4d6d", expr="angry", icons=["dagger"], pattern="dots"),
    "JK_28": dict(bg="#4d96ff", accent="#9be7ff", expr="neutral", icons=["blueprint"], pattern="stripes"),
    "JK_29": dict(bg="#ffb3c7", accent="#ff5f6d", expr="happy", icons=["bags", "arrow_cycle"], pattern="dots"),
    "JK_30": dict(bg="#8b5a2b", accent="#ffd93d", expr="happy", icons=["chocolate"], pattern="stripes"),
    "JK_31": dict(bg="#7ee787", accent="#8b5a2b", expr="smug", icons=["door"], pattern="dots"),
    "JK_32": dict(bg="#bdbdbd", accent="#ffd93d", expr="cry", icons=["wallet"], pattern="stripes"),
    "JK_33": dict(bg="#ffe066", accent="#ff8c42", expr="smug", icons=["pants"], pattern="dots"),
    "JK_34": dict(bg="#9b5de5", accent="#ffd93d", expr="happy", icons=["dice"], pattern="stripes"),
    "JK_35": dict(bg="#ffd93d", accent="#ff8c42", expr="happy", icons=["hand_coin"], pattern="dots"),
    "JK_36": dict(bg="#ff8fa3", accent="#5ee7ff", expr="happy", icons=["shirt"], pattern="stripes"),
    "JK_37": dict(bg="#f15bb5", accent="#cbb8ff", expr="smug", icons=["lipstick"], pattern="dots"),
    "JK_38": dict(bg="#5ee7ff", accent="#dfe6ee", expr="dead", icons=["toothbrush"], pattern="stripes"),
    "JK_39": dict(bg="#ffb347", accent="#ff4d6d", expr="smug", icons=["sneaker"], pattern="dots"),
    "JK_40": dict(bg="#ff5f6d", accent="#2b2d42", expr="angry", icons=["credit_card"], pattern="stripes"),
    "JK_41": dict(bg="#bdbdbd", accent="#ffb347", expr="cry", icons=["packet"], pattern="dots"),
    "JK_42": dict(bg="#ffd93d", accent="#7ee787", expr="happy", icons=["star5"], pattern="stripes"),
    "JK_43": dict(bg="#9b5de5", accent="#ff8fa3", expr="wink", icons=["thread"], pattern="dots"),
    "JK_44": dict(bg="#7ee787", accent="#ff5f6d", expr="dead", icons=["trash"], pattern="stripes"),
    "JK_45": dict(bg="#c9b37e", accent="#8b5a2b", expr="smug", icons=["sheet"], pattern="dots"),
}

# ============================================================ 消耗品美术配置
# kind: tarot / planet / spectral
CONSUMABLE_ART = {
    "TR_01": dict(kind="tarot", icon="clown_hat", bg="#7b2cbf", accent="#ffd93d", label="候"),
    "TR_02": dict(kind="tarot", icon="steam", bg="#e63946", accent="#ffe066", label="汤"),
    "TR_03": dict(kind="tarot", icon="heart", bg="#9d4edd", accent="#ff8fa3", label="卜"),
    "TR_04": dict(kind="tarot", icon="crown", bg="#e09f3e", accent="#ffd93d", label="帝"),
    "TR_05": dict(kind="tarot", icon="bowl", bg="#7b2cbf", accent="#7ee787", label="汤"),
    "TR_06": dict(kind="tarot", icon="heart", bg="#d00070", accent="#ffb3c7", label="恋"),
    "TR_07": dict(kind="tarot", icon="shield", bg="#3a0ca3", accent="#9be7ff", label="车"),
    "TR_08": dict(kind="tarot", icon="sword", bg="#9d0208", accent="#ffd93d", label="义"),
    "TR_09": dict(kind="tarot", icon="apple", bg="#e85d04", accent="#ffd93d", label="隐"),
    "TR_10": dict(kind="tarot", icon="wheel", bg="#7209b7", accent="#ffd93d", label="轮"),
    "TR_11": dict(kind="tarot", icon="shield", bg="#f77f00", accent="#fff6e0", label="力"),
    "TR_12": dict(kind="tarot", icon="ghost", bg="#3d405b", accent="#cbb8ff", label="吊"),
    "TR_13": dict(kind="tarot", icon="skull", bg="#22223b", accent="#ff4d6d", label="死"),
    "TR_14": dict(kind="tarot", icon="bank", bg="#1b4332", accent="#ffd93d", label="节"),
    "TR_15": dict(kind="tarot", icon="hdd", bg="#5a189a", accent="#ff4d6d", label="魔"),
    "TR_16": dict(kind="tarot", icon="arrow_cycle", bg="#0077b6", accent="#9be7ff", label="换"),
    # 星球牌（9 张）
    "PL_01": dict(kind="planet", icon="planet", bg="#ffd93d", accent="#ff8c42", label="Ⅰ"),
    "PL_02": dict(kind="planet", icon="planet", bg="#7ee787", accent="#2f6b3f", label="Ⅱ"),
    "PL_03": dict(kind="planet", icon="planet", bg="#9b5de5", accent="#cbb8ff", label="Ⅲ"),
    "PL_04": dict(kind="planet", icon="planet", bg="#ff5f6d", accent="#ffb3c7", label="Ⅳ"),
    "PL_05": dict(kind="planet", icon="planet", bg="#4d96ff", accent="#9be7ff", label="Ⅴ"),
    "PL_06": dict(kind="planet", icon="planet", bg="#f15bb5", accent="#ffb3c7", label="Ⅵ"),
    "PL_07": dict(kind="planet", icon="planet", bg="#8d99ae", accent="#dfe6ee", label="Ⅶ"),
    "PL_08": dict(kind="planet", icon="planet", bg="#fff6e0", accent="#bdbdbd", label="Ⅷ"),
    "PL_09": dict(kind="planet", icon="planet", bg="#2b2d42", accent="#8d99ae", label="Ⅸ"),
    # 幻灵牌
    "SP_01": dict(kind="spectral", icon="coin_big", bg="#0b090a", accent="#ffd93d", label="献"),
    "SP_02": dict(kind="spectral", icon="crown", bg="#0b090a", accent="#ffd93d", label="炫"),
    "SP_03": dict(kind="spectral", icon="bed", bg="#0b090a", accent="#cbb8ff", label="床"),
    "SP_04": dict(kind="spectral", icon="ghost", bg="#0b090a", accent="#9be7ff", label="魂"),
    "SP_05": dict(kind="spectral", icon="sword", bg="#0b090a", accent="#ffd93d", label="剑"),
    # Switch / PS4 / Xbox / PC 换花色
    "TR_17": dict(kind="tarot", icon="controller", bg="#e63946", accent="#fff6e0", label="Switch"),
    "TR_18": dict(kind="tarot", icon="controller", bg="#0077b6", accent="#9be7ff", label="PS4"),
    "TR_19": dict(kind="tarot", icon="controller", bg="#2f6b3f", accent="#7ee787", label="Xbox"),
    "TR_20": dict(kind="tarot", icon="monitor", bg="#2b2d42", accent="#5ee7ff", label="PC"),
}


def _lum(col):
    col = col.lstrip("#")
    r, g, b = int(col[0:2], 16), int(col[2:4], 16), int(col[4:6], 16)
    return 0.299 * r + 0.587 * g + 0.114 * b


def _shade(col, f):
    col = col.lstrip("#")
    r, g, b = int(col[0:2], 16), int(col[2:4], 16), int(col[4:6], 16)
    return "#%02x%02x%02x" % (int(r * f), int(g * f), int(b * f))


def joker_svg(jid, badge=""):
    spec = JOKER_ART[jid]
    inner = [bg_rect(spec["bg"], spec["pattern"])]
    icons = spec["icons"]
    if len(icons) == 1:
        inner.append(place(icons[0], 60, 44, 0.62, -6))
    else:
        inner.append(place(icons[0], 34, 44, 0.4, -10))
        inner.append(place(icons[1], 84, 50, 0.36, 8))
    inner.append(sparkle(18, 24, 5, "#ffffff"))
    inner.append(sparkle(100, 36, 4, "#fff6e0"))
    body = spec["accent"]
    if abs(_lum(body) - _lum(spec["bg"])) < 52:
        body = _shade(body, 0.62)
    shirt = "#fff6e0" if _lum(spec["bg"]) < 140 else "#2b2d42"
    inner.append(student(spec["expr"], body=body, shirt=shirt))
    if badge:
        w = 16 + len(badge) * 11
        inner.append(
            f'<rect x="{60 - w / 2}" y="6" width="{w}" height="21" rx="10" fill="{SK}" '
            f'stroke="#ffffff" stroke-width="2"/>'
        )
        inner.append(
            f'<text x="60" y="22" text-anchor="middle" font-family="{FONT}" font-size="14" '
            f'fill="#ffe066">{badge}</text>'
        )
    return wrap("".join(inner))


def consumable_svg(cid):
    spec = CONSUMABLE_ART[cid]
    kind = spec["kind"]
    inner = [bg_rect(spec["bg"], "none" if kind != "planet" else "dots")]
    # 内框
    inner.append(
        f'<rect x="12" y="12" width="96" height="136" rx="8" fill="none" stroke="#ffffff" '
        f'stroke-width="2.5" opacity="0.55"/>'
    )
    if kind == "spectral":
        inner.append(
            f'<path d="M60 8 q10 18 0 30 q-10 -12 0 -30 Z" fill="{spec["accent"]}" opacity="0.8"/>'
        )
    if kind == "tarot":
        inner.append(
            f'<circle cx="60" cy="62" r="34" fill="#ffffff" opacity="0.14" stroke="#ffffff" '
            f'stroke-width="2"/>'
        )
        inner.append(place(spec["icon"], 60, 62, 0.62))
    elif kind == "planet":
        inner.append(
            f'<circle cx="60" cy="60" r="42" fill="#ffffff" opacity="0.22"/>'
        )
        inner.append(place(spec["icon"], 60, 58, 0.86))
    else:
        inner.append(
            f'<path d="M60 20 L92 44 L84 104 L36 104 L28 44 Z" fill="#ffffff" opacity="0.1" '
            f'stroke="{spec["accent"]}" stroke-width="2"/>'
        )
        inner.append(place(spec["icon"], 60, 60, 0.62))
    label = spec["label"]
    fs = 15 if len(label) <= 2 else 11
    inner.append(
        f'<rect x="24" y="118" width="72" height="24" rx="12" fill="{spec["accent"]}" '
        f'stroke="{SK}" stroke-width="2.5"/>'
    )
    inner.append(
        f'<text x="60" y="135" text-anchor="middle" font-family="{FONT}" font-size="{fs}" '
        f'fill="{SK}">{label}</text>'
    )
    inner.append(sparkle(24, 26, 4, "#ffffff"))
    inner.append(sparkle(96, 24, 3, "#ffffff"))
    return wrap("".join(inner))


# ============================================================ 花色 / 牌背 / 盲注图标
SUIT_ART = {
    "H": ('<path d="M50 88 C16 64 14 34 33 25 C44 20 50 30 50 37 C50 30 56 20 67 25 '
          'C86 34 84 64 50 88 Z" fill="#ff4d6d" stroke="#1a1a1a" stroke-width="4"/>'),
    "S": ('<path d="M50 12 C35 34 14 46 14 62 C14 77 29 85 42 76 C47 73 49 68 50 63 '
          'C51 68 53 73 58 76 C71 85 86 77 86 62 C86 46 65 34 50 12 Z" fill="#2b2d42" '
          'stroke="#1a1a1a" stroke-width="4"/>'
          '<path d="M42 69 L58 69 L54 90 L46 90 Z" fill="#2b2d42" stroke="#1a1a1a" stroke-width="4"/>'),
    "D": ('<path d="M50 10 L88 50 L50 90 L12 50 Z" fill="#ff8fa3" stroke="#1a1a1a" stroke-width="4"/>'),
    "C": ('<circle cx="50" cy="34" r="17" fill="#2f6b3f" stroke="#1a1a1a" stroke-width="4"/>'
          '<circle cx="32" cy="62" r="17" fill="#2f6b3f" stroke="#1a1a1a" stroke-width="4"/>'
          '<circle cx="68" cy="62" r="17" fill="#2f6b3f" stroke="#1a1a1a" stroke-width="4"/>'
          '<path d="M44 62 L56 62 L52 90 L48 90 Z" fill="#2f6b3f" stroke="#1a1a1a" stroke-width="4"/>'),
}

CARD_BACK = wrap(
    bg_rect("#8f1d2c", "stripes")
    + '<rect x="10" y="10" width="100" height="140" rx="9" fill="none" stroke="#ffd93d" '
      'stroke-width="2.5" opacity="0.8"/>'
    + place("bowl", 60, 66, 0.66)
    + '<text x="60" y="132" text-anchor="middle" font-family="Impact, sans-serif" font-size="17" '
      'fill="#ffd93d" stroke="#1a1a1a" stroke-width="3" paint-order="stroke">泡面牌</text>'
)

BLIND_ART = {
    "small": wrap(
        bg_rect("#3a86ff", "dots")
        + place("bowl", 60, 62, 0.8)
        + '<text x="60" y="138" text-anchor="middle" font-family="Impact, sans-serif" '
          'font-size="18" fill="#ffffff" stroke="#1a1a1a" stroke-width="3" paint-order="stroke">'
          '小测</text>'
    ),
    "big": wrap(
        bg_rect("#ff006e", "stripes")
        + place("calculator", 60, 60, 0.78)
        + '<text x="60" y="138" text-anchor="middle" font-family="Impact, sans-serif" '
          'font-size="18" fill="#ffffff" stroke="#1a1a1a" stroke-width="3" paint-order="stroke">'
          '期中</text>'
    ),
    "boss": wrap(
        bg_rect("#6a040f", "dots")
        + place("skull", 60, 60, 0.82)
        + '<text x="60" y="138" text-anchor="middle" font-family="Impact, sans-serif" '
          'font-size="18" fill="#ffd93d" stroke="#1a1a1a" stroke-width="3" paint-order="stroke">'
          '期末</text>'
    ),
}



# ============================================================ 人头牌 (J/Q/K) 肖像
# J = 牛冰（肌肉中年男）  Q = 洋屁（刻薄瘦中年女）  K = 钟元（睿智老教授）


def _face_halo(color, cx=60, cy=98, rx=46, ry=54, op=0.16):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{color}" opacity="{op}"/>'


def _face_j():
    """牛冰：寸头、方下巴、厚眉、灰背心肌肉男"""
    o = [_face_halo("#7fb2ff")]
    o.append(
        f'<path d="M8,160 L14,128 C28,112 44,106 60,106 C76,106 92,112 106,128 L112,160 Z" '
        f'fill="#8a97a6" stroke="{SK}" stroke-width="3.5"/>'
    )
    o.append(f'<path d="M42,108 C46,120 74,120 78,108" stroke="{SK}" stroke-width="3" fill="none"/>')
    o.append(f'<path d="M34,124 C44,138 76,138 86,124" stroke="{SK}" stroke-width="2.4" fill="none" opacity="0.45"/>')
    o.append(f'<path d="M60,118 L60,140" stroke="{SK}" stroke-width="2.4" opacity="0.5"/>')
    o.append(f'<path d="M47,84 L73,84 L73,110 L47,110 Z" fill="#d99365" stroke="{SK}" stroke-width="3"/>')
    o.append(
        f'<path d="M24,44 C24,26 96,26 96,44 L96,74 C96,92 80,100 60,100 C40,100 24,92 24,74 Z" '
        f'fill="#e8a878" stroke="{SK}" stroke-width="3.5"/>'
    )
    o.append(f'<circle cx="24" cy="62" r="6" fill="#e8a878" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<circle cx="96" cy="62" r="6" fill="#e8a878" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<path d="M25,52 L25,52 C25,22 95,22 95,52 L95,50 L25,50 Z" fill="#2a231f"/>')
    o.append(f'<path d="M25,50 C25,22 95,22 95,50" stroke="{SK}" stroke-width="3" fill="none"/>')
    o.append(f'<rect x="25" y="49" width="7" height="16" fill="#2a231f" stroke="{SK}" stroke-width="2"/>')
    o.append(f'<rect x="88" y="49" width="7" height="16" fill="#2a231f" stroke="{SK}" stroke-width="2"/>')
    o.append(f'<path d="M34,42 C42,36 78,36 86,42" stroke="#4a3b34" stroke-width="2" fill="none" opacity="0.5"/>')
    o.append(f'<path d="M33,60 L55,55 L57,61 L35,66 Z" fill="#2a231f"/>')
    o.append(f'<path d="M87,60 L65,55 L63,61 L85,66 Z" fill="#2a231f"/>')
    o.append(f'<circle cx="44" cy="73" r="3.6" fill="{SK}"/>')
    o.append(f'<circle cx="76" cy="73" r="3.6" fill="{SK}"/>')
    o.append(f'<circle cx="45.2" cy="71.8" r="1.1" fill="#fff"/>')
    o.append(f'<circle cx="77.2" cy="71.8" r="1.1" fill="#fff"/>')
    o.append(f'<path d="M60,72 L66,84 L54,84 Z" fill="#d99365" stroke="{SK}" stroke-width="2.2" stroke-linejoin="round"/>')
    o.append(f'<path d="M46,87 Q60,96 74,84" stroke="{SK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>')
    o.append(f'<path d="M74,84 L78,81" stroke="{SK}" stroke-width="3" stroke-linecap="round"/>')
    for hx, hy in [(31, 72), (29, 80), (34, 88), (41, 94), (79, 94), (86, 88), (91, 80), (89, 72)]:
        o.append(f'<circle cx="{hx}" cy="{hy}" r="1.4" fill="#2a231f" opacity="0.5"/>')
    return "".join(o)


def _face_q():
    """洋屁：瘦脸尖下巴、齐刘海波波头、猫眼细框眼镜、薄唇下撇"""
    o = [_face_halo("#ff9ec4")]
    o.append(
        f'<path d="M24,160 L30,132 C42,116 78,116 90,132 L96,160 Z" '
        f'fill="#8b3fd6" stroke="{SK}" stroke-width="3.5"/>'
    )
    o.append(f'<path d="M47,118 L60,136 L73,118 L66,112 L60,120 L54,112 Z" fill="#fff6e0" stroke="{SK}" stroke-width="2.4"/>')
    o.append(f'<path d="M48,120 Q60,134 72,120" stroke="#f0c419" stroke-width="1.6" fill="none"/>')
    o.append(f'<circle cx="60" cy="135" r="2.6" fill="#fff3b0" stroke="{SK}" stroke-width="1.6"/>')
    o.append(f'<path d="M54,76 L66,76 L66,112 L54,112 Z" fill="#f7c9a8" stroke="{SK}" stroke-width="2.6"/>')
    o.append(
        f'<path d="M30,42 C30,22 90,22 90,42 L90,66 C90,86 76,96 60,96 C44,96 30,86 30,66 Z" '
        f'fill="#ffe0c8" stroke="{SK}" stroke-width="3.5"/>'
    )
    o.append(f'<circle cx="30" cy="62" r="5" fill="#ffe0c8" stroke="{SK}" stroke-width="2.6"/>')
    o.append(f'<circle cx="90" cy="62" r="5" fill="#ffe0c8" stroke="{SK}" stroke-width="2.6"/>')
    o.append(f'<circle cx="30" cy="69" r="1.9" fill="#f0c419" stroke="{SK}" stroke-width="1.3"/>')
    o.append(f'<circle cx="90" cy="69" r="1.9" fill="#f0c419" stroke="{SK}" stroke-width="1.3"/>')
    o.append(
        f'<path d="M29,70 L29,46 C29,22 91,22 91,46 L91,70 L80,74 L80,44 C80,34 40,34 40,44 L40,74 Z" '
        f'fill="#241c1a" stroke="{SK}" stroke-width="3.2"/>'
    )
    o.append(f'<path d="M40,44 C44,38 76,38 80,44" stroke="#4a3b34" stroke-width="2" fill="none" opacity="0.55"/>')
    o.append(f'<path d="M41,54 L54,51" stroke="{SK}" stroke-width="2.6" stroke-linecap="round"/>')
    o.append(f'<path d="M79,51 L66,48" stroke="{SK}" stroke-width="2.6" stroke-linecap="round"/>')
    o.append(f'<path d="M41,61 L55,59 L55,69 L41,69 Z" fill="#ffffff" fill-opacity="0.45" stroke="{SK}" stroke-width="1.7"/>')
    o.append(f'<path d="M79,61 L65,59 L65,69 L79,69 Z" fill="#ffffff" fill-opacity="0.45" stroke="{SK}" stroke-width="1.7"/>')
    o.append(f'<path d="M55,64 L65,64" stroke="{SK}" stroke-width="1.7"/>')
    o.append(f'<path d="M41,61 L34,57" stroke="{SK}" stroke-width="1.7"/>')
    o.append(f'<path d="M79,61 L86,57" stroke="{SK}" stroke-width="1.7"/>')
    o.append(f'<path d="M44,65 L52,64" stroke="{SK}" stroke-width="2.6" stroke-linecap="round"/>')
    o.append(f'<path d="M68,64 L76,65" stroke="{SK}" stroke-width="2.6" stroke-linecap="round"/>')
    o.append(f'<path d="M60,71 L63,79 L57,79 Z" fill="#f7c9a8" stroke="{SK}" stroke-width="1.7"/>')
    o.append(f'<path d="M52,86 Q60,83 68,86" stroke="#d94f6a" stroke-width="3" fill="none" stroke-linecap="round"/>')
    o.append(f'<path d="M68,86 L71,84" stroke="{SK}" stroke-width="1.9" stroke-linecap="round"/>')
    o.append(f'<path d="M37,72 L42,77" stroke="{SK}" stroke-width="1.5" opacity="0.3"/>')
    o.append(f'<path d="M83,72 L78,77" stroke="{SK}" stroke-width="1.5" opacity="0.3"/>')
    return "".join(o)


def _face_k():
    """钟元：谢顶白发、白眉、圆框眼镜、八字胡+山羊胡、开衫领带"""
    o = [_face_halo("#ffd93d", op=0.2)]
    o.append(
        f'<path d="M14,160 L20,130 C34,114 46,108 60,108 C74,108 86,114 100,130 L106,160 Z" '
        f'fill="#2f4f3f" stroke="{SK}" stroke-width="3.5"/>'
    )
    o.append(f'<path d="M46,114 L60,142 L74,114 L60,108 Z" fill="#fff6e0" stroke="{SK}" stroke-width="2.4"/>')
    o.append(f'<path d="M60,114 L66,122 L60,138 L54,122 Z" fill="#b23a48" stroke="{SK}" stroke-width="2.2"/>')
    o.append(f'<path d="M20,130 C32,116 44,110 52,112 L46,126 L26,144 Z" fill="#3d6350" stroke="{SK}" stroke-width="2.6"/>')
    o.append(f'<path d="M100,130 C88,116 76,110 68,112 L74,126 L94,144 Z" fill="#3d6350" stroke="{SK}" stroke-width="2.6"/>')
    o.append(f'<path d="M49,84 L71,84 L71,110 L49,110 Z" fill="#ffd0a8" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<rect x="28" y="22" width="64" height="70" rx="19" fill="#ffdfc2" stroke="{SK}" stroke-width="3.5"/>')
    o.append(f'<circle cx="28" cy="58" r="6" fill="#ffdfc2" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<circle cx="92" cy="58" r="6" fill="#ffdfc2" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<path d="M40,34 C48,28 72,28 80,34" stroke="#ffffff" stroke-width="3.4" fill="none" opacity="0.55"/>')
    o.append(f'<path d="M28,54 C22,40 27,32 35,31 L37,50 Z" fill="#f2f2f2" stroke="{SK}" stroke-width="2.6"/>')
    o.append(f'<path d="M92,54 C98,40 93,32 85,31 L83,50 Z" fill="#f2f2f2" stroke="{SK}" stroke-width="2.6"/>')
    o.append(f'<path d="M36,50 C42,46 54,46 58,50" stroke="#f7f7f7" stroke-width="4" fill="none" stroke-linecap="round"/>')
    o.append(f'<path d="M84,50 C78,46 66,46 62,50" stroke="#f7f7f7" stroke-width="4" fill="none" stroke-linecap="round"/>')
    o.append(f'<circle cx="46" cy="67" r="12" fill="#ffffff" fill-opacity="0.35" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<circle cx="74" cy="67" r="12" fill="#ffffff" fill-opacity="0.35" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<path d="M58,67 L62,67" stroke="{SK}" stroke-width="3"/>')
    o.append(f'<path d="M34,63 L28,59" stroke="{SK}" stroke-width="2.4"/>')
    o.append(f'<path d="M86,63 L92,59" stroke="{SK}" stroke-width="2.4"/>')
    o.append(f'<circle cx="46" cy="68" r="3" fill="{SK}"/>')
    o.append(f'<circle cx="74" cy="68" r="3" fill="{SK}"/>')
    o.append(f'<path d="M34,74 C38,78 44,79 48,77" stroke="{SK}" stroke-width="1.5" fill="none" opacity="0.45"/>')
    o.append(f'<path d="M86,74 C82,78 76,79 72,77" stroke="{SK}" stroke-width="1.5" fill="none" opacity="0.45"/>')
    o.append(f'<path d="M60,66 C64,72 64,80 60,82 C56,80 56,72 60,66 Z" fill="#f2b98f" stroke="{SK}" stroke-width="1.8"/>')
    o.append(f'<path d="M60,86 C56,82 46,82 42,86 C46,90 56,90 60,87 Z" fill="#f7f7f7" stroke="{SK}" stroke-width="2.2"/>')
    o.append(f'<path d="M60,86 C64,82 74,82 78,86 C74,90 64,90 60,87 Z" fill="#f7f7f7" stroke="{SK}" stroke-width="2.2"/>')
    o.append(
        f'<path d="M50,92 C52,104 68,104 70,92 C68,98 64,100 60,100 C56,100 52,98 50,92 Z" '
        f'fill="#f7f7f7" stroke="{SK}" stroke-width="2.2"/>'
    )
    o.append(f'<path d="M54,90 Q60,94 66,90" stroke="{SK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>')
    return "".join(o)


FACE_ART = {
    "J": wrap(_face_j()),
    "Q": wrap(_face_q()),
    "K": wrap(_face_k()),
}


def face_svg(rank):
    return FACE_ART[rank]


def all_art():
    return {
        "jokers": {jid: joker_svg(jid) for jid in JOKER_ART},
        "consumables": {cid: consumable_svg(cid) for cid in CONSUMABLE_ART},
        "suits": SUIT_ART,
        "cardBack": CARD_BACK,
        "blinds": BLIND_ART,
        "faces": FACE_ART,
    }


if __name__ == "__main__":
    import json, io

    data = all_art()
    with io.open("scripts/_art_preview.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
    print("art ok:", len(data["jokers"]), "jokers,", len(data["consumables"]), "consumables")
