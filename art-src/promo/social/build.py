"""Rebuild AVEGEE social exports from saved artwork. Run with Python 3.10+."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
from scipy.ndimage import find_objects, label

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"
FONT = HERE / "font/IBMPlexSansThai-SemiBold.ttf"
LOGO = HERE.parents[2] / "img/ui/logo-eng.webp"
HERO = HERE.parents[2] / "img/hero-yama.webp"
YAMA_CROP = (2592, 748, 3056, 1412)
LANCZOS = Image.Resampling.LANCZOS
INK = "#140A0E"
GOLD = "#D4A355"
MASTER = (3840, 2160)
SAFE = (760, 763, 3080, 1397)
LINES = {"A": "Hell needs a CEO. Temporarily.", "B": "COMING TO STEAM"}
EXPORTS = {
    "banner-master": ((0, 0, *MASTER), MASTER, "png"),
    "fb-cover": ((0, 0, *MASTER), (1640, 924), "png"),
    "yt-banner": ((0, 0, *MASTER), (2560, 1440), "jpg"),
    "x-header": ((0, 440, 3840, 1720), (1500, 500), "png"),
    "discord-banner": ((0, 312, 3840, 1848), (1200, 480), "png"),
}


def monogram(logo):
    pixels = np.array(logo)
    areas, _ = label(pixels[:, :, 3] > 8)
    # Find the leftmost connected component, including its own shadow.
    index, box = min(enumerate(find_objects(areas), 1), key=lambda item: item[1][1].start)
    letter = pixels[box].copy()
    letter[areas[box] != index] = 0
    a = Image.fromarray(letter)
    a = a.resize((round(a.width * 540 / a.height), 540), LANCZOS)

    y, x = np.ogrid[-512:512, -512:512]
    radius = np.minimum(np.hypot(x, y) / 512, 1)[:, :, None]
    ground = (1 - radius) * [74, 31, 61] + radius * [20, 10, 14]
    glow = .25 * np.maximum(0, 1 - np.hypot(x, y - 512) / 740)[:, :, None]
    base = Image.fromarray(np.uint8(ground * (1 - glow) + [194, 56, 31] * glow))
    base.paste(a, ((1024 - a.width) // 2, 246), a)
    return base


def profiles(logo):
    yama = Image.open(RAW / "profile-yama-ingame-2x.png").convert("RGB")
    assert yama.size == (1024, 1024)
    ring = Image.new("L", (4096, 4096))
    ImageDraw.Draw(ring).ellipse((64, 64, 4031, 4031), outline=255, width=48)
    ring = ring.resize(yama.size, LANCZOS)
    proof = Image.new("RGB", (330, 110), "#22202B")
    mask = Image.new("L", (440, 440))
    ImageDraw.Draw(mask).ellipse((0, 0, 439, 439), fill=255)
    for i, (name, avatar) in enumerate([("yama", yama), ("mono", monogram(logo))]):
        avatar.paste(GOLD, (0, 0, 1024, 1024), ring)
        avatar.save(HERE / f"avegee-profile-{name}-1024.png")
        small = avatar.resize((400, 400), LANCZOS)
        small.save(HERE / f"avegee-profile-{name}-400.png")
        if name == "yama":
            small.save(HERE / "avegee-profile-yama-400.jpg", quality=92, subsampling=0, optimize=True)
        proof.paste(avatar.resize((110, 110), LANCZOS), (220*i, 0), mask.resize((110, 110), LANCZOS))
    proof.save(HERE / "proof-circle-110.png")
    return ring


def tagline(master, version):
    line = LINES[version]
    # Match actual ink heights across mixed case (with descenders) and caps.
    size = 60 if version == "A" else 79
    font = ImageFont.truetype(FONT, size)
    mask = Image.new("L", (1400, 140))
    draw = ImageDraw.Draw(mask)
    for i, char in enumerate(line):
        x = font.getlength(line[:i+1]) - font.getlength(char) + .02 * size * i
        draw.text((round(x) + 8, 0), char, fill=255, font=font)
    mask = mask.crop(mask.getbbox())
    w, h = mask.size
    assert w <= 1100 and 56 <= h <= 60
    x, y = 1350 - w // 2, 1318
    master.paste("#231F20", (x+4, y+5, x+w+4, y+h+5), mask)
    fill = ImageOps.colorize(Image.linear_gradient("L").resize(mask.size), "#F3D08A", "#C9923F")
    master.paste(fill, (x, y), mask)
    print(version, line, "ink", (x, y, x+w, y+h), "X height", h*1500/3840)


def filename(channel, version):
    _, (w, h), ext = EXPORTS[channel]
    return f"avegee-{channel}-{version}-{w}x{h}.{ext}"


def banners(logo, bg):
    mark = logo.resize((1100, round(1100 * logo.height / logo.width)), LANCZOS)
    bg = bg.convert("RGBA")
    bg.alpha_composite(mark, (800, 790))
    for version in LINES:
        master = bg.convert("RGB")
        tagline(master, version)
        for channel, (crop, size, ext) in EXPORTS.items():
            output = HERE / filename(channel, version)
            im = master if size == MASTER else master.crop(crop).resize(size, LANCZOS)
            if ext == "jpg":
                im.save(output, quality=90, optimize=True, subsampling=0)
                assert output.stat().st_size <= 6_000_000
            else:
                im.save(output)
                if channel == "x-header":
                    assert output.stat().st_size <= 5_000_000


def cast(image):
    # Put back the higher-detail foreground from before outpainting.
    original = Image.open(RAW / "banner-source.png").convert("RGB")
    # Widen the sliver of smoke between Yama and his crew.
    strip = original.crop((1251, 160, 1275, 687))
    focus = Image.new("RGB", (1672-840+48, 527))
    focus.paste(original.crop((840, 160, 1251, 687)))
    focus.paste(strip.resize((72, 527), LANCZOS), (411, 0))
    focus.paste(original.crop((1275, 160, 1672, 687)), (483, 0))
    focus = focus.resize((1303, 780), LANCZOS)
    mask = Image.new("L", focus.size)
    ImageDraw.Draw(mask).polygon([
        (77, 343), (331, 182), (490, 62), (616, 74), (736, 189), (965, 149),
        (1270, 257), (1281, 712), (1130, 733), (842, 712), (648, 714),
        (570, 720), (210, 747), (96, 714),
    ], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(19))
    image.paste(focus, (2378,668), mask)
    return image


def background():
    image = Image.open(RAW / "banner-outpaint.png").convert("RGB")
    image = cast(ImageOps.fit(image, MASTER, LANCZOS))
    image = image.filter(ImageFilter.UnsharpMask(radius=1.5, percent=55, threshold=3))
    # One reproducible monochrome grain layer shared by both versions.
    grain = np.random.default_rng(18).normal(0, .85, image.size[::-1])
    pixels = np.asarray(image, dtype=np.int16) + np.rint(grain).astype(np.int16)[:, :, None]
    image = Image.fromarray(pixels.clip(0, 255).astype(np.uint8))
    image.save(RAW / "banner-bg-3840x2160.png")
    return image


def overlay():
    image = Image.open(HERE / filename("banner-master", "A")).convert("RGB")
    draw = ImageDraw.Draw(image, "RGBA")
    font = ImageFont.truetype(FONT, 36)
    yt, fb, x, discord = "#62FFB4", "#66CCFF", "#FFE367", "#D3B0FF"

    def caption(left, top, text, color):
        draw.rectangle((left, top, left + font.getlength(text)+36, top+59), fill=INK)
        draw.text((left+18, top+30), text, font=font, anchor="lm", fill=color)

    draw.rectangle((2, 2, 3837, 2157), outline=fb, width=5)
    caption(44, 45, "Facebook mobile   /   YouTube TV      3840 × 2160", fb)
    for start, color, name in [(312, discord, "Discord"), (351, fb, "Facebook desktop"), (440, x, "X")]:
        for y in (start, 2160-start):
            draw.line((0, y, 3840, y), fill=color, width=5)
        caption({312: 70, 351: 650, 440: 1260}[start], start-61,
                f"{name}      y {start} – {2160-start}", color)
    draw.rectangle(SAFE, outline=yt, width=5)
    caption(760, 697, "YouTube mobile      1546 × 423      /      safe area", yt)
    for y in (763, 1397):
        for left in range(0, 3840, 32):
            if left < 760 or left >= 3080:
                draw.line((left, y, left+15, y), fill=yt, width=3)
    caption(3150, 698, "YouTube desktop", yt)
    draw.rectangle((0, 1400, 1000, 2160), outline="#FF847F", fill=(90, 12, 20, 96), width=6)
    caption(460, 1470, "R    /    Keep clear", "#FF847F")
    for name, diameter, bottom, color in [("X", 134*3840/1500, 1720, x),
                                           ("FB", 170*3840/820, 1809, fb)]:
        draw.ellipse((0, bottom-diameter, diameter, bottom), outline=color, width=6)
        caption(45, 1510 if name == "X" else 1140, name, color)
    image.save(HERE / "proof-overlay.png")


def contact_sheet():
    sheet = Image.new("RGB", (2400, 5400), "#161118")
    draw = ImageDraw.Draw(sheet)

    def text(x, y, string, size=30, color="#F2E6DD", anchor="lm"):
        draw.text((x, y), string, font=ImageFont.truetype(FONT, size), fill=color, anchor=anchor)

    def tile(path, x, y, width, height, title):
        with Image.open(HERE / path) as original:
            thumb = ImageOps.contain(original, (width, height), LANCZOS)
        sheet.paste(thumb, (x + (width-thumb.width)//2, y + (height-thumb.height)//2))
        text(x+width//2, y+height+34, title, 28, anchor="mm")

    text(60, 81, "AVEGEE", 76, "#F3D08A")
    text(2340, 81, "SOCIAL ART     /     PROFILE & BANNER SELECTION", 34, GOLD, "rm")
    draw.line((60, 152, 2340, 152), GOLD, 2)
    for i, (name, size, ext) in enumerate([
        ("yama", 1024, "png"), ("yama", 400, "png"), ("yama", 400, "jpg"),
        ("mono", 1024, "png"), ("mono", 400, "png"),
    ]):
        tile(f"avegee-profile-{name}-{size}.{ext}", 60+385*i, 198, 355, 355,
             f"{name.title()}   /   {size} {ext.upper()}")
    tile("proof-circle-110.png", 1985, 198, 355, 355, "Circle proof   /   110 px")
    for i, (version, line) in enumerate(LINES.items()):
        x = 60+1160*i
        text(x, 704, f"{version}     /     {line}", 44, "#F3D08A")
        y = 760
        for channel, (_, (w, h), ext) in EXPORTS.items():
            height = round(1120*h/w)
            title = {"banner-master": "Master", "fb-cover": "Facebook", "yt-banner": "YouTube",
                     "x-header": "X", "discord-banner": "Discord"}[channel]
            tile(filename(channel, version), x, y, 1120, height,
                 f"{title}   /   {version}      {w} × {h}   {ext.upper()}")
            y += height+100
    text(60, y+40, "SOURCE ART     /     CROPPING GUIDES", 34, GOLD)
    y += 98
    for i, (path, name) in enumerate([
        ("raw/banner-source.png", "SB3 source"), ("raw/banner-outpaint.png", "SB1 outpaint"),
        ("raw/banner-bg-3840x2160.png", "Background    /    3840 × 2160"),
        ("proof-overlay.png", "Crop overlay"),
    ]):
        tile(path, 60+580*i, y, 540, 304, name)
    y += 413
    for i, (path, name) in enumerate([
        ("profile-yama-ingame-2x", "PF1b   /   Zone 1"), ("profile-yama-raw", "SB1 smirk   /   1024"),
        ("tall-source", "Tall crown   /   Original"), ("profile-yama-tall", "Tall crown   /   1024"),
        ("grin-source", "Grin   /   Original"), ("profile-yama-grin", "Grin    /    1024"),
    ]):
        tile(f"raw/{path}.png", 60+385*i, y, 355, 400, name)
    sheet.crop((0, 0, 2400, y+510)).save(HERE / "contact-sheet.jpg", quality=92, optimize=True, subsampling=0)


def comparison(ring):
    sheet = Image.new("RGB", (2368, 1904), "#161118")
    draw = ImageDraw.Draw(sheet)
    heading = ImageFont.truetype(FONT, 54)
    caption = ImageFont.truetype(FONT, 32)
    for x, title in [(416, "IN GAME"), (1184, "SB2"), (1952, "SB3")]:
        draw.text((x, 76), title, font=heading, fill="#F3D08A", anchor="mm")
        draw.line((x-352, 136, x+352, 136), GOLD, 2)

    hero = Image.open(HERO).convert("RGBA")
    hero = hero.crop(hero.getbbox())
    hero = hero.resize((hero.width*3, hero.height*3), Image.Resampling.NEAREST)
    sheet.paste(hero, (416-hero.width//2, 996-hero.height//2), hero)
    draw.text((416, 188), "hero-yama.webp    /    3×", font=caption, fill=GOLD, anchor="mm")

    old = Image.open(RAW / "profile-yama-sb2.png").convert("RGB")
    old.paste(GOLD, (0, 0, 1024, 1024), ring)
    current = Image.open(HERE / "avegee-profile-yama-1024.png")
    with Image.open(HERE / filename("banner-master", "A")) as master:
        crops = [Image.open(RAW / "banner-yama-sb2.png"), master.crop(YAMA_CROP)]
    for x, profile, crop in zip((1184, 1952), (old, current), crops):
        draw.text((x, 188), "PROFILE", font=caption, fill=GOLD, anchor="mm")
        sheet.paste(profile.resize((704, 704), LANCZOS), (x-352, 232))
        draw.text((x, 988), "BANNER A    /    1.25×", font=caption, fill=GOLD, anchor="mm")
        sheet.paste(crop.resize((580, 830), LANCZOS), (x-290, 1026))
    sheet.save(HERE / "compare-sb3.jpg", quality=95, optimize=True, subsampling=0)


if __name__ == "__main__":
    source_logo = Image.open(LOGO)
    assert source_logo.mode == "RGBA" and source_logo.size == (1574, 719)
    ring = profiles(source_logo)
    banners(source_logo, background())
    overlay()
    contact_sheet()
    comparison(ring)
