#!/usr/bin/env python3
"""Gera as ilustrações SVG em nanquim de 'A Maré que Sussurra' (versão pública).

Recria, a partir das descrições de data/assets.json, as 19 placas de cena,
o emblema do farol, os 18 retratos de NPC (6 NPCs × 3 expressões) e as
6 folhas de retratos — em preto e branco, traço e hachuras sobre papel
envelhecido, sem texto nas imagens. Também escreve docs/MIDIA.md mapeando
cada imagem original inventariada para o SVG correspondente.

Uso: python3 tools/generate_media.py
"""
import hashlib
import json
import math
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "assets", "img")
INK = "#171208"
PAPER = "#f2e8cf"
PAPER2 = "#e7d9b4"


def rng_for(name):
    return random.Random(int(hashlib.sha256(name.encode()).hexdigest()[:12], 16))


def paper_bg(rng, w=1200, h=800):
    lines = []
    for _ in range(46):
        x = rng.uniform(0, w)
        y = rng.uniform(0, h)
        lines.append(f'<path d="M{x:.0f} {y:.0f} l{rng.uniform(8, 42):.0f} {rng.uniform(-4, 4):.0f}" stroke="{PAPER2}" stroke-width="2" opacity="0.55"/>')
    return (
        f'<rect width="{w}" height="{h}" fill="{PAPER}"/>'
        f'<rect x="14" y="14" width="{w-28}" height="{h-28}" fill="none" stroke="{INK}" stroke-width="3" opacity="0.75"/>'
        + "".join(lines)
    )


def hachure(rng, x, y, w, h, n=16, angle=18):
    out = []
    for i in range(n):
        xx = x + (w / max(n - 1, 1)) * i
        out.append(f'<path d="M{xx:.0f} {y+h:.0f} L{xx+angle:.0f} {y:.0f}" stroke="{INK}" stroke-width="2.2" opacity="0.5"/>')
    return "".join(out)


def moon(cx, cy, r):
    return (
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="{cx-r*0.35:.0f}" cy="{cy-r*0.2:.0f}" r="{r*0.14:.0f}" fill="none" stroke="{INK}" stroke-width="3" opacity="0.7"/>'
        f'<circle cx="{cx+r*0.3:.0f}" cy="{cy+r*0.35:.0f}" r="{r*0.1:.0f}" fill="none" stroke="{INK}" stroke-width="3" opacity="0.7"/>'
    )


def waves(rng, y=620, w=1200, amp=26, tentacles=True):
    paths = []
    for row in range(3):
        yy = y + row * 46
        d = f"M0 {yy}"
        x = 0
        while x < w:
            x += rng.uniform(90, 170)
            d += f" Q{x-60:.0f} {yy-amp:.0f} {x:.0f} {yy}"
        paths.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{4-row}" opacity="{0.9-row*0.18}"/>')
    if tentacles:
        for tx in (180, 520, 900):
            paths.append(
                f'<path d="M{tx} {y+60} C{tx-40} {y-40} {tx+70} {y-30} {tx+30} {y-130} '
                f'C{tx+10} {y-180} {tx+80} {y-190} {tx+95} {y-140}" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                f'<circle cx="{tx+95}" cy="{y-140}" r="9" fill="{INK}"/>'
            )
    return "".join(paths)


def lighthouse(x=840, y=560, h=380, beam=True):
    top = y - h
    out = [
        f'<path d="M{x-46} {y} L{x-26} {top+70} L{x+26} {top+70} L{x+46} {y} Z" fill="none" stroke="{INK}" stroke-width="6"/>',
        f'<path d="M{x-34} {y-90} L{x+34} {y-90} M{x-30} {y-180} L{x+30} {y-180} M{x-27} {y-260} L{x+27} {y-260}" stroke="{INK}" stroke-width="4"/>',
        f'<rect x="{x-30}" y="{top+18}" width="60" height="52" fill="none" stroke="{INK}" stroke-width="6"/>',
        f'<path d="M{x-42} {top+18} L{x} {top-24} L{x+42} {top+18} Z" fill="{INK}"/>',
        f'<circle cx="{x}" cy="{top+44}" r="13" fill="{INK}"/>',
        f'<rect x="{x-11}" y="{y-70}" width="22" height="70" fill="{INK}"/>',
    ]
    if beam:
        out.append(f'<path d="M{x-16} {top+40} L{x-430} {top+110} L{x-420} {top+180} L{x-16} {top+56} Z" fill="{INK}" opacity="0.14"/>')
        out.append(f'<path d="M{x+16} {top+40} L{x+330} {top-30} L{x+330} {top+40} L{x+16} {top+56} Z" fill="{INK}" opacity="0.1"/>')
    return "".join(out)


def cliffs(rng, y=600):
    return (
        f'<path d="M0 {y} L180 {y-120} L420 {y-60} L650 {y-170} L900 {y-80} L1200 {y-150} L1200 800 L0 800 Z" fill="none" stroke="{INK}" stroke-width="5"/>'
        + hachure(rng, 60, y - 40, 1080, 160, 34, 26)
    )


def houses(rng, y=560, xs=(80, 260, 440, 620), flooded=False):
    out = []
    for x in xs:
        w = rng.uniform(120, 170)
        h = rng.uniform(120, 210)
        lean = rng.uniform(-7, 7)
        out.append(
            f'<g transform="rotate({lean:.1f} {x+w/2:.0f} {y})">'
            f'<path d="M{x} {y} L{x} {y-h} L{x+w/2:.0f} {y-h-56:.0f} L{x+w:.0f} {y-h} L{x+w:.0f} {y} Z" fill="none" stroke="{INK}" stroke-width="5"/>'
            f'<rect x="{x+18:.0f}" y="{y-h+34:.0f}" width="26" height="34" fill="{INK}" opacity="0.85"/>'
            f'<rect x="{x+w-46:.0f}" y="{y-h+52:.0f}" width="26" height="34" fill="none" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x+w/2-14:.0f}" y="{y-66}" width="28" height="66" fill="{INK}"/>'
            f'</g>'
        )
    if flooded:
        out.append(f'<path d="M0 {y+8} Q300 {y-14} 600 {y+8} T1200 {y+8}" fill="none" stroke="{INK}" stroke-width="4"/>')
    return "".join(out)


def boat(x=300, y=640, s=1.0):
    return (
        f'<g transform="translate({x} {y}) scale({s})">'
        f'<path d="M-150 0 L150 0 L105 58 L-105 58 Z" fill="none" stroke="{INK}" stroke-width="6"/>'
        f'<path d="M0 0 L0 -170 M0 -170 L95 -20 M0 -170 L-80 -30" stroke="{INK}" stroke-width="5" fill="none"/>'
        f'<path d="M6 -160 L88 -26 L6 -26 Z" fill="none" stroke="{INK}" stroke-width="4"/>'
        f'<path d="M-120 26 q14 -12 28 0 q14 12 28 0" fill="none" stroke="{INK}" stroke-width="4"/>'
        f'</g>'
    )


def figure(x, y, s=1.0):
    return (
        f'<g transform="translate({x} {y}) scale({s})" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round">'
        f'<circle cx="0" cy="-58" r="13" fill="{INK}"/>'
        f'<path d="M0 -45 L0 6 M0 -30 L26 -8 M0 6 L-16 44 M0 6 L18 44"/>'
        f'<rect x="24" y="-16" width="18" height="24" fill="{INK}"/>'
        f'</g>'
    )


def shelves(rng, x=90, y=150, cols=4, rows=4):
    out = []
    for c in range(cols):
        sx = x + c * 250
        out.append(f'<rect x="{sx}" y="{y}" width="210" height="430" fill="none" stroke="{INK}" stroke-width="5"/>')
        for r in range(rows):
            sy = y + 20 + r * 104
            out.append(f'<path d="M{sx+10} {sy+78} L{sx+200} {sy+78}" stroke="{INK}" stroke-width="4"/>')
            bx = sx + 16
            while bx < sx + 180:
                bw = rng.uniform(12, 24)
                bh = rng.uniform(48, 74)
                out.append(f'<rect x="{bx:.0f}" y="{sy+78-bh:.0f}" width="{bw:.0f}" height="{bh:.0f}" fill="none" stroke="{INK}" stroke-width="3"/>')
                bx += bw + 5
    return "".join(out)


def eye_entity(cx=600, cy=330, r=170):
    tent = []
    for a in (-70, -35, 0, 35, 70):
        rad = math.radians(a + 90)
        x2 = cx + math.cos(rad) * (r + 210)
        y2 = cy + abs(math.sin(rad)) * (r + 190)
        tent.append(f'<path d="M{cx} {cy+r-30} Q{cx+math.cos(rad)*r:.0f} {cy+r+90:.0f} {x2:.0f} {y2:.0f}" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
    return (
        "".join(tent)
        + f'<path d="M{cx-r-160} {cy} Q{cx} {cy-r-90} {cx+r+160} {cy} Q{cx} {cy+r+90} {cx-r-160} {cy} Z" fill="none" stroke="{INK}" stroke-width="7"/>'
        + f'<circle cx="{cx}" cy="{cy}" r="{r*0.62:.0f}" fill="none" stroke="{INK}" stroke-width="6"/>'
        + f'<circle cx="{cx}" cy="{cy}" r="{r*0.3:.0f}" fill="{INK}"/>'
    )


def gear(cx, cy, r, teeth=9):
    pts = []
    for i in range(teeth * 2):
        ang = math.pi * i / teeth
        rr = r if i % 2 == 0 else r * 0.82
        pts.append(f"{cx+math.cos(ang)*rr:.0f},{cy+math.sin(ang)*rr:.0f}")
    return (
        f'<polygon points="{" ".join(pts)}" fill="none" stroke="{INK}" stroke-width="6"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{r*0.3:.0f}" fill="none" stroke="{INK}" stroke-width="5"/>'
    )


def scene_svg(key, alt):
    rng = rng_for("cena-" + key)
    body = [paper_bg(rng)]
    if key == "hero":
        body += [moon(950, 180, 120), cliffs(rng, 610), houses(rng, 600, (70, 230, 390)), lighthouse(900, 600, 400), waves(rng, 640), figure(700, 560, 0.9)]
    elif key == "porto":
        body += [moon(180, 150, 80), houses(rng, 540, (60, 250, 450, 650)), f'<path d="M0 600 L1200 600" stroke="{INK}" stroke-width="6"/>', boat(420, 600, 1.1), boat(880, 620, 0.8),
                 "".join(f'<path d="M{x} 600 L{x} 470 M{x} 470 l26 0" stroke="{INK}" stroke-width="5"/><circle cx="{x+30}" cy="478" r="10" fill="{INK}"/>' for x in (150, 560, 980)), waves(rng, 680, tentacles=False)]
    elif key == "arquivo":
        body += [shelves(rng), f'<circle cx="1050" cy="170" r="80" fill="none" stroke="{INK}" stroke-width="6"/>', moon(1050, 170, 52),
                 f'<path d="M420 640 L780 640 L740 700 L460 700 Z" fill="none" stroke="{INK}" stroke-width="6"/>',
                 f'<path d="M560 640 L600 590 L640 640 M600 590 L600 640" stroke="{INK}" stroke-width="5" fill="none"/>',
                 f'<path d="M850 640 q10 -34 0 -58 q-10 24 0 58" fill="{INK}"/>']
    elif key == "abismo":
        body += [eye_entity(600, 320, 180), waves(rng, 600), figure(600, 640, 0.8)]
    elif key == "cidade":
        body += [moon(980, 160, 110), houses(rng, 560, (60, 260, 470, 680, 880), flooded=True),
                 f'<path d="M990 560 L990 330 L1030 280 L1070 330 L1070 560 M1030 280 L1030 230 M1014 250 L1046 250" fill="none" stroke="{INK}" stroke-width="6"/>',
                 waves(rng, 640, tentacles=False), figure(420, 600, 0.85)]
    elif key == "casa":
        body += [f'<rect x="120" y="120" width="960" height="560" fill="none" stroke="{INK}" stroke-width="6"/>',
                 f'<circle cx="880" cy="280" r="90" fill="none" stroke="{INK}" stroke-width="6"/>', moon(880, 280, 54),
                 f'<path d="M240 560 L620 560 L580 630 L280 630 Z" fill="none" stroke="{INK}" stroke-width="6"/>',
                 f'<path d="M360 560 L430 500 L500 560 M430 500 L430 560" stroke="{INK}" stroke-width="5" fill="none"/>',
                 f'<path d="M560 560 q10 -34 0 -58 q-10 24 0 58" fill="{INK}"/>',
                 f'<path d="M730 300 L860 300 L880 560 L710 560 Z" fill="none" stroke="{INK}" stroke-width="6"/><path d="M730 340 Q795 300 860 340" fill="none" stroke="{INK}" stroke-width="5"/>',
                 f'<path d="M120 470 Q600 430 1080 470" stroke="{INK}" stroke-width="3" opacity="0.6" fill="none"/>']
    elif key == "farol":
        body += [moon(200, 170, 115), cliffs(rng, 620), lighthouse(620, 620, 460), waves(rng, 650), figure(430, 580, 0.9)]
    elif key == "pensao":
        body += [moon(980, 170, 105), houses(rng, 600, (180, 430, 680)),
                 f'<rect x="520" y="300" width="170" height="60" fill="none" stroke="{INK}" stroke-width="5"/>',
                 f'<path d="M120 640 L120 480 M120 480 l34 0" stroke="{INK}" stroke-width="5"/><circle cx="162" cy="490" r="12" fill="{INK}"/>',
                 waves(rng, 690, tentacles=False)]
    elif key == "capela":
        body += [moon(220, 160, 90),
                 f'<path d="M430 620 L430 330 L600 240 L770 330 L770 620 Z" fill="none" stroke="{INK}" stroke-width="6"/>',
                 f'<path d="M560 240 L560 130 L640 130 L640 240 M600 130 L600 84 M578 106 L622 106" fill="none" stroke="{INK}" stroke-width="6"/>',
                 f'<circle cx="600" cy="185" r="26" fill="none" stroke="{INK}" stroke-width="5"/><path d="M600 160 q16 22 0 44 q-16 -22 0 -44" fill="{INK}"/>',
                 f'<path d="M540 620 L540 470 Q600 420 660 470 L660 620 Z" fill="{INK}"/>', houses(rng, 620, (60, 880)), waves(rng, 680, tentacles=False)]
    elif key == "praia":
        body += [moon(600, 190, 130), cliffs(rng, 560), boat(330, 620, 1.2), waves(rng, 620), figure(760, 580, 1.0),
                 "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="none" stroke="{INK}" stroke-width="3"/>' for x, y in ((180, 660), (520, 700), (980, 660)))]
    elif key == "lente":
        body += [f'<circle cx="600" cy="380" r="240" fill="none" stroke="{INK}" stroke-width="7"/>',
                 f'<circle cx="600" cy="380" r="170" fill="none" stroke="{INK}" stroke-width="5"/>',
                 f'<circle cx="600" cy="380" r="95" fill="none" stroke="{INK}" stroke-width="5"/>',
                 f'<circle cx="600" cy="380" r="34" fill="{INK}"/>',
                 "".join(f'<path d="M600 380 L{600+int(330*math.cos(a))} {380+int(330*math.sin(a))}" stroke="{INK}" stroke-width="3" opacity="0.55"/>' for a in [i * math.pi / 6 for i in range(12)]),
                 f'<path d="M360 620 L840 620 M420 620 L470 520 M780 620 L730 520" stroke="{INK}" stroke-width="6" fill="none"/>',
                 f'<circle cx="600" cy="380" r="265" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="10 14"/>']
    elif key == "nomes":
        body += [shelves(rng, 70, 110, 4, 4),
                 f'<path d="M400 640 L800 640 L760 720 L440 720 Z" fill="none" stroke="{INK}" stroke-width="6"/>',
                 f'<path d="M520 640 L600 560 L680 640 M600 560 L600 640" stroke="{INK}" stroke-width="5" fill="none"/>',
                 "".join(f'<path d="M{x} {y} q30 -8 60 0" stroke="{INK}" stroke-width="3" opacity="0.7" fill="none"/>' for x, y in ((470, 600), (620, 600), (470, 625), (620, 625))),
                 f'<path d="M0 740 Q600 700 1200 740" stroke="{INK}" stroke-width="4" fill="none"/>']
    elif key == "mare-alta":
        body += [moon(180, 150, 90), houses(rng, 500, (60, 280, 500, 720, 920), flooded=True), boat(360, 560, 1.0), boat(860, 540, 0.85),
                 waves(rng, 560), figure(620, 470, 0.8)]
    elif key == "caverna":
        body += [f'<path d="M120 720 L120 330 Q600 60 1080 330 L1080 720" fill="none" stroke="{INK}" stroke-width="8"/>',
                 hachure(rng, 150, 140, 900, 160, 30, 20),
                 f'<path d="M180 560 Q600 500 1020 560" stroke="{INK}" stroke-width="6" fill="none"/>',
                 "".join(f'<circle cx="{x}" cy="{y}" r="20" fill="none" stroke="{INK}" stroke-width="6"/>' for x, y in ((260, 540), (330, 530), (400, 525), (470, 522), (540, 522), (610, 525), (680, 530), (750, 538))),
                 f'<ellipse cx="600" cy="660" rx="230" ry="46" fill="none" stroke="{INK}" stroke-width="5"/>', moon(600, 650, 26), boat(880, 600, 0.7)]
    elif key == "barco":
        body += [moon(950, 160, 100), boat(600, 560, 2.0), waves(rng, 620), figure(600, 470, 0.9),
                 f'<path d="M120 700 Q600 650 1080 700" stroke="{INK}" stroke-width="4" fill="none"/>']
    elif key == "mare-parada":
        body += [moon(600, 180, 120), cliffs(rng, 520), lighthouse(950, 540, 330, beam=False),
                 f'<path d="M0 560 L1200 560" stroke="{INK}" stroke-width="5"/>',
                 f'<path d="M120 610 L1080 610 M220 660 L980 660" stroke="{INK}" stroke-width="3" opacity="0.6"/>',
                 f'<path d="M300 560 L380 640 L330 700 M760 560 L700 650 L790 710" stroke="{INK}" stroke-width="4" fill="none" opacity="0.8"/>',
                 figure(480, 520, 0.9)]
    elif key == "mecanismo":
        body += [gear(330, 330, 150), gear(600, 430, 190), gear(880, 300, 120), gear(850, 540, 90),
                 f'<path d="M150 660 L1050 660 M200 660 L260 540 M1000 660 L940 540" stroke="{INK}" stroke-width="6" fill="none"/>',
                 f'<path d="M600 120 L600 240 M560 160 L640 160" stroke="{INK}" stroke-width="5"/>']
    elif key == "rua-final":
        body += [moon(600, 150, 95), houses(rng, 600, (40, 240, 760, 950)),
                 f'<path d="M420 800 L560 520 L640 520 L780 800" fill="none" stroke="{INK}" stroke-width="5"/>',
                 figure(600, 620, 1.2),
                 "".join(f'<g transform="translate({x} {y})" stroke="{INK}" stroke-width="5" fill="none"><circle cx="0" cy="-40" r="10" fill="{INK}"/><path d="M0 -30 L0 30 M0 30 L-12 64 M0 30 L12 64"/></g>' for x, y in ((300, 560), (900, 560), (420, 600), (780, 600)))]
    elif key == "olho-final":
        eyes = []
        for (x, y, r) in ((220, 170, 60), (480, 120, 45), (760, 150, 55), (1010, 200, 48), (330, 300, 40), (900, 330, 42)):
            eyes.append(f'<path d="M{x-r-30} {y} Q{x} {y-r-24} {x+r+30} {y} Q{x} {y+r+24} {x-r-30} {y} Z" fill="none" stroke="{INK}" stroke-width="5"/><circle cx="{x}" cy="{y}" r="{r*0.45:.0f}" fill="{INK}"/>')
        body += eyes + [eye_entity(600, 430, 150), cliffs(rng, 660), lighthouse(150, 660, 260), figure(600, 690, 0.8)]
    else:
        body += [moon(950, 170, 100), cliffs(rng, 600), waves(rng, 630)]
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" role="img" aria-label="{alt}">'
        f'<title>{alt}</title>' + "".join(body) + "</svg>"
    )


def emblem_svg():
    rng = rng_for("emblema")
    body = [paper_bg(rng, 800, 800), moon(560, 210, 130),
            f'<path d="M80 620 L300 520 L520 590 L720 520 L720 800 L80 800 Z" fill="none" stroke="{INK}" stroke-width="6"/>',
            lighthouse(400, 620, 430), waves(rng, 640, w=800), figure(270, 590, 0.8)]
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="Emblema do Farol de Pedra Negra em nanquim">'
        f'<title>Emblema do Farol de Pedra Negra</title>' + "".join(body) + "</svg>"
    )


NPC_FEATURES = {
    "silas": "beard_beanie",
    "odete": "bun_notebook",
    "ines": "glasses_book",
    "marta": "shawl_amulet",
    "anselmo": "whitebeard_wax",
    "livia": "braid_net",
}


def portrait_svg(slug, name, expression, description):
    rng = rng_for(f"retrato-{slug}-{expression}")
    cx, cy = 300, 330
    parts = [paper_bg(rng, 600, 800)]
    # ombros / roupa
    parts.append(f'<path d="M120 800 L150 600 Q300 520 450 600 L480 800 Z" fill="none" stroke="{INK}" stroke-width="7"/>')
    parts.append(hachure(rng, 170, 620, 260, 150, 18, 16))
    # pescoço e cabeça
    parts.append(f'<path d="M272 470 L272 540 M328 470 L328 540" stroke="{INK}" stroke-width="7"/>')
    parts.append(f'<ellipse cx="{cx}" cy="{cy}" rx="118" ry="142" fill="none" stroke="{INK}" stroke-width="7"/>')
    # cabelo base
    parts.append(f'<path d="M186 300 Q196 176 300 168 Q404 176 414 300 Q360 226 300 224 Q240 226 186 300 Z" fill="{INK}"/>')
    feat = NPC_FEATURES.get(slug, "")
    if feat == "beard_beanie":
        parts.append(f'<path d="M196 250 Q300 196 404 250 L404 214 Q300 160 196 214 Z" fill="{INK}"/>')
        parts.append(f'<path d="M210 380 Q300 540 390 380 Q360 470 300 478 Q240 470 210 380 Z" fill="none" stroke="{INK}" stroke-width="6"/>')
        parts.append(hachure(rng, 235, 400, 130, 60, 12, 10))
    elif feat == "bun_notebook":
        parts.append(f'<circle cx="300" cy="150" r="42" fill="{INK}"/>')
        parts.append(f'<rect x="392" y="600" width="92" height="120" fill="none" stroke="{INK}" stroke-width="6"/><path d="M404 630 L472 630 M404 656 L472 656 M404 682 L452 682" stroke="{INK}" stroke-width="4"/>')
        parts.append(f'<path d="M196 300 Q186 420 214 470 M404 300 Q414 420 386 470" fill="none" stroke="{INK}" stroke-width="5"/>')
    elif feat == "glasses_book":
        parts.append(f'<circle cx="252" cy="330" r="40" fill="none" stroke="{INK}" stroke-width="6"/><circle cx="348" cy="330" r="40" fill="none" stroke="{INK}" stroke-width="6"/><path d="M292 330 L308 330" stroke="{INK}" stroke-width="6"/>')
        parts.append(f'<rect x="196" y="610" width="208" height="130" fill="none" stroke="{INK}" stroke-width="6"/><path d="M300 610 L300 740 M220 650 L282 640 M318 640 L380 650" stroke="{INK}" stroke-width="4" fill="none"/>')
    elif feat == "shawl_amulet":
        parts.append(f'<path d="M150 800 L190 560 Q300 500 410 560 L450 800 L390 800 L370 620 Q300 580 230 620 L210 800 Z" fill="none" stroke="{INK}" stroke-width="6"/>')
        parts.append(f'<circle cx="300" cy="560" r="20" fill="none" stroke="{INK}" stroke-width="6"/><path d="M300 540 L300 500" stroke="{INK}" stroke-width="5"/>')
        parts.append(f'<path d="M196 300 Q180 470 220 540 M404 300 Q420 470 380 540" fill="none" stroke="{INK}" stroke-width="5"/>')
    elif feat == "whitebeard_wax":
        parts.append(f'<path d="M200 370 Q300 590 400 370 Q370 500 300 520 Q230 500 200 370 Z" fill="none" stroke="{INK}" stroke-width="6"/>')
        parts.append(hachure(rng, 235, 400, 130, 90, 14, 8))
        parts.append(f'<circle cx="182" cy="340" r="14" fill="{INK}"/><circle cx="418" cy="340" r="14" fill="{INK}"/>')
    elif feat == "braid_net":
        parts.append(f'<path d="M400 240 q44 90 18 190 q-8 34 -30 54" fill="none" stroke="{INK}" stroke-width="9"/>')
        parts.append("".join(f'<path d="M{392+i*4} {300+i*36} q26 14 20 34" fill="none" stroke="{INK}" stroke-width="4"/>' for i in range(5)))
        parts.append("".join(f'<path d="M{150+i*30} 700 L{180+i*30} 760 M{150+i*30} 760 L{180+i*30} 700" stroke="{INK}" stroke-width="3" opacity="0.7"/>' for i in range(10)))
    # olhos / sobrancelhas / boca por expressão
    if expression == "neutra":
        parts.append(f'<path d="M222 306 Q252 296 282 306 M318 306 Q348 296 378 306" stroke="{INK}" stroke-width="6" fill="none"/>')
        parts.append(f'<circle cx="252" cy="332" r="9" fill="{INK}"/><circle cx="348" cy="332" r="9" fill="{INK}"/>')
        parts.append(f'<path d="M300 340 L292 386 Q300 394 310 386" stroke="{INK}" stroke-width="5" fill="none"/>')
        parts.append(f'<path d="M268 428 Q300 440 332 428" stroke="{INK}" stroke-width="6" fill="none"/>')
    elif expression == "tensa":
        parts.append(f'<path d="M222 300 L282 314 M378 300 L318 314" stroke="{INK}" stroke-width="7"/>')
        parts.append(f'<circle cx="252" cy="334" r="9" fill="{INK}"/><circle cx="348" cy="334" r="9" fill="{INK}"/>')
        parts.append(f'<path d="M300 342 L292 388 Q300 396 310 388" stroke="{INK}" stroke-width="5" fill="none"/>')
        parts.append(f'<path d="M266 432 L334 432" stroke="{INK}" stroke-width="6"/>')
        parts.append(f'<path d="M238 392 q-8 16 4 26 M362 392 q8 16 -4 26" stroke="{INK}" stroke-width="4" fill="none" opacity="0.7"/>')
    else:  # estranha
        parts.append(f'<path d="M222 302 Q252 288 282 302 M318 302 Q348 288 378 302" stroke="{INK}" stroke-width="6" fill="none"/>')
        parts.append(f'<circle cx="246" cy="330" r="9" fill="{INK}"/><circle cx="354" cy="330" r="9" fill="{INK}"/>')
        parts.append(f'<path d="M268 262 Q300 240 332 262 Q300 282 268 262 Z" fill="none" stroke="{INK}" stroke-width="5"/><circle cx="300" cy="262" r="8" fill="{INK}"/>')
        parts.append(f'<path d="M300 342 L292 388 Q300 396 310 388" stroke="{INK}" stroke-width="5" fill="none"/>')
        parts.append(f'<ellipse cx="300" cy="434" rx="20" ry="12" fill="none" stroke="{INK}" stroke-width="6"/>')
        parts.append("".join(f'<path d="M{x} {y} q26 -8 52 0" stroke="{INK}" stroke-width="3" opacity="0.65" fill="none"/>' for x, y in ((96, 300), (452, 280), (452, 360), (96, 380))))
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="{description} — expressão {expression}">'
        f'<title>{name} ({expression})</title>' + "".join(parts) + "</svg>"
    )


def sheet_svg(slug, name, portraits):
    # folha com as três expressões lado a lado (grupos internos simplificados)
    rng = rng_for("folha-" + slug)
    parts = [paper_bg(rng, 1200, 600)]
    labels = ["neutra", "tensa", "estranha"]
    for i, expr in enumerate(labels):
        x = 70 + i * 390
        parts.append(f'<rect x="{x}" y="70" width="340" height="460" fill="none" stroke="{INK}" stroke-width="5"/>')
        cx = x + 170
        parts.append(f'<ellipse cx="{cx}" cy="270" rx="92" ry="112" fill="none" stroke="{INK}" stroke-width="6"/>')
        parts.append(f'<path d="M{cx-88} 250 Q{cx-80} 150 {cx} 144 Q{cx+80} 150 {cx+88} 250 Q{cx+40} 192 {cx} 190 Q{cx-40} 192 {cx-88} 250 Z" fill="{INK}"/>')
        if expr == "neutra":
            parts.append(f'<circle cx="{cx-36}" cy="272" r="8" fill="{INK}"/><circle cx="{cx+36}" cy="272" r="8" fill="{INK}"/><path d="M{cx-26} 348 Q{cx} 358 {cx+26} 348" stroke="{INK}" stroke-width="5" fill="none"/>')
        elif expr == "tensa":
            parts.append(f'<path d="M{cx-62} 246 L{cx-12} 258 M{cx+62} 246 L{cx+12} 258" stroke="{INK}" stroke-width="6"/><circle cx="{cx-36}" cy="274" r="8" fill="{INK}"/><circle cx="{cx+36}" cy="274" r="8" fill="{INK}"/><path d="M{cx-26} 352 L{cx+26} 352" stroke="{INK}" stroke-width="5"/>')
        else:
            parts.append(f'<circle cx="{cx-40}" cy="270" r="8" fill="{INK}"/><circle cx="{cx+40}" cy="270" r="8" fill="{INK}"/><path d="M{cx-24} 214 Q{cx} 196 {cx+24} 214 Q{cx} 230 {cx-24} 214 Z" fill="none" stroke="{INK}" stroke-width="4"/><circle cx="{cx}" cy="214" r="6" fill="{INK}"/><ellipse cx="{cx}" cy="352" rx="16" ry="10" fill="none" stroke="{INK}" stroke-width="5"/>')
        parts.append(f'<path d="M{cx-110} 530 L{cx-90} 420 Q{cx} 380 {cx+90} 420 L{cx+110} 530 Z" fill="none" stroke="{INK}" stroke-width="5"/>')
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" role="img" aria-label="Folha de retratos de {name} em nanquim">'
        f'<title>Folha de retratos — {name}</title>' + "".join(parts) + "</svg>"
    )


def slugify(name):
    table = str.maketrans("áàâãéêíóôõúç", "aaaaeeiooouc")
    return name.lower().translate(table).replace(" ", "-")


def main():
    os.makedirs(IMG_DIR, exist_ok=True)
    with open(os.path.join(ROOT, "data", "assets.json"), encoding="utf-8") as fh:
        assets = json.load(fh)
    mapping = []  # (original file, svg path, kind, usedFor)
    written = []
    for img in assets["images"]:
        kind = img["kind"]
        if kind in ("cena", "fundo-menu"):
            key = img["sceneKey"]
            fname = f"cena-{key}.svg" if kind == "cena" else "menu-hero.svg"
            svg = scene_svg(key, img["alt"])
        elif kind == "emblema":
            fname = "emblema-farol.svg"
            svg = emblem_svg()
        elif kind == "retrato":
            slug = slugify(img["npc"].split(",")[0].replace("Dona ", ""))
            if img["npc"].startswith("Dona"):
                slug = "odete"
            fname = f"retrato-{slug}-{img['expression']}.svg"
            svg = portrait_svg(slug, img["npc"], img["expression"], img["visualDescription"])
        elif kind == "folha-retratos":
            slug = slugify(img["npc"].split(",")[0].replace("Dona ", ""))
            if img["npc"].startswith("Dona"):
                slug = "odete"
            fname = f"folha-retratos-{slug}.svg"
            svg = sheet_svg(slug, img["npc"], None)
        else:
            continue
        path = os.path.join(IMG_DIR, fname)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(svg)
        written.append(fname)
        mapping.append((img["file"], f"assets/img/{fname}", kind, img.get("usedFor", "")))
    # Manifesto de mídia
    lines = [
        "# Mídia — A Maré que Sussurra (versão pública)",
        "",
        "As imagens originais do jogo no Muse são WebP raster (35.574.804 bytes no total)",
        "e não podem ser transportadas pela ação de exportação. Nesta versão pública,",
        "cada imagem foi **recriada em SVG** (nanquim preto sobre papel envelhecido,",
        "traço e hachuras, sem texto nas imagens) a partir da descrição visual e do",
        "guia de recriação de `data/assets.json`, gerada por `tools/generate_media.py`.",
        "",
        "## Imagens: original → SVG",
        "",
        "| Arquivo original (WebP) | SVG nesta versão | Tipo | Uso |",
        "|---|---|---|---|",
    ]
    for orig, svg, kind, used in mapping:
        lines.append(f"| `{orig}` | `{svg}` | {kind} | {used} |")
    lines += [
        "",
        "## Sons (WebAudio, sem arquivos de áudio)",
        "",
        "Não existem arquivos de som no jogo original: tudo é sintetizado por código.",
        "A recriação está em `assets/js/soundscape.js`, seguindo as receitas de",
        "`data/assets.json`:",
        "",
        "| Camada | Receita resumida |",
        "|---|---|",
    ]
    for layer in assets["sounds"]["layers"]:
        lines.append(f"| {layer['name']} | {layer['recipe']} |")
    lines += [
        "",
        "Variações por cena: vento mais forte em farol/lente/mecanismo/capela;",
        "mar abafado (240 Hz) em cidade/casa/rua-final/caverna; sussurros sobem",
        "com o nível de privação de sono (0–3). Controles de liga/desliga, mudo e",
        "volumes (geral/ambiente/efeitos) ficam nas configurações do jogo.",
        "",
    ]
    with open(os.path.join(ROOT, "docs", "MIDIA.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))
    print(f"SVGs gerados: {len(written)}")
    for w in sorted(written):
        print(" ", w, os.path.getsize(os.path.join(IMG_DIR, w)))
    print("docs/MIDIA.md atualizado com", len(mapping), "mapeamentos")


if __name__ == "__main__":
    main()
