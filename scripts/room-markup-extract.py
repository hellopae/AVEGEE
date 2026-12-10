#!/usr/bin/env python3
"""Convert registered room screenshots into normalized walk points and WebP layers."""

import argparse
import json
from pathlib import Path

import cv2 as cv
import numpy as np
from PIL import Image, ImageOps


def load(path):
    with Image.open(path) as image:
        return np.asarray(ImageOps.exif_transpose(image).convert("RGB"))


def register(source, target):
    """Find the uniform scale and offset of the painted room in the screenshot."""
    sift = cv.SIFT_create(nfeatures=4000)
    src_keys, src_desc = sift.detectAndCompute(cv.cvtColor(source, cv.COLOR_RGB2GRAY), None)
    dst_keys, dst_desc = sift.detectAndCompute(cv.cvtColor(target, cv.COLOR_RGB2GRAY), None)
    if src_desc is None or dst_desc is None or len(dst_desc) < 2:
        raise ValueError("Not enough image features to register the room.")
    pairs = cv.BFMatcher().knnMatch(src_desc, dst_desc, k=2)
    good = [a for a, b in pairs if a.distance < 0.73 * b.distance]
    if len(good) < 20:
        raise ValueError("Too few matching features. Check the room art and screenshots.")
    src = np.float32([src_keys[m.queryIdx].pt for m in good])
    dst = np.float32([dst_keys[m.trainIdx].pt for m in good])
    fit, inliers = cv.estimateAffinePartial2D(src, dst, ransacReprojThreshold=2.0)
    if fit is None or inliers.sum() < 20 or abs(fit[1, 0]) > 0.01 * fit[0, 0]:
        raise ValueError("Could not register the room as an upright, uniformly scaled image.")
    # A room draw in room.js has no rotation or shear. Refit that model to the inliers.
    src, dst = src[inliers.ravel() != 0], dst[inliers.ravel() != 0]
    centered = src - src.mean(axis=0)
    scale = np.sum(centered * (dst - dst.mean(axis=0))) / np.sum(centered ** 2)
    x, y = dst.mean(axis=0) - scale * src.mean(axis=0)
    return np.array([[scale, 0.0, x], [0.0, scale, y]])


def rectangle(value):
    try:
        x1, y1, x2, y2 = map(int, value.split(","))
        if 0 <= x1 < x2 and 0 <= y1 < y2:
            return np.s_[y1:y2, x1:x2]
    except ValueError:
        pass
    raise argparse.ArgumentTypeError("expected x1,y1,x2,y2 with increasing pixel coordinates")


def contours(mask):
    return cv.findContours(mask, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0]


def extract(args):
    art, walk, layer = map(load, (args.room, args.walk, args.layer))
    if walk.shape != layer.shape:
        raise ValueError("The marked screenshots must have the same size and framing.")
    height, width = layer.shape[:2]
    art_h, art_w = art.shape[:2]
    left, top, right, bottom = args.crop or (0, 0, art_w, art_h)
    if not (0 <= left < right <= art_w and 0 <= top < bottom <= art_h):
        raise ValueError("Crop must fit inside the source art.")
    crop = art[top:bottom, left:right]
    match_art = crop[:, ::-1] if args.mirror else crop
    transform = register(match_art, layer)
    if args.mirror:
        transform[0, 2] += transform[0, 0] * (crop.shape[1] - 1)
        transform[0, 0] *= -1
    transform[:, 2] -= transform[:, :2] @ [left, top]
    to_art = cv.invertAffineTransform(transform)
    baseline = cv.warpAffine(art, transform, (width, height))
    source_crop = np.zeros((art_h, art_w), np.uint8)
    source_crop[top:bottom, left:right] = 1
    visible = cv.warpAffine(source_crop, transform, (width, height), flags=cv.INTER_NEAREST).astype(bool)
    if args.reference:
        reference = load(args.reference)
        baseline = cv.warpAffine(reference, register(reference, layer), (width, height))

    red = layer[:, :, 0].astype(np.float32) - baseline[:, :, 0]
    other = (layer[:, :, 1:].astype(np.float32) - baseline[:, :, 1:]).mean(axis=2)
    painted = (red > 8) & (red - other > args.red_threshold) & visible
    # Outside the red paint the companion JPEG supplies the exact screenshot
    # luminance, including vignette/shadows shared by both annotated images.
    gray = lambda image: cv.cvtColor(image, cv.COLOR_RGB2GRAY).astype(np.float32)
    clean = np.where(painted, gray(baseline), gray(layer))
    # Near-black JPEG pixels do not carry a reliable darkening ratio.
    bright = (clean >= 8) & (gray(walk) > args.walk_ratio * clean) & visible
    for region in args.ignore:
        painted[region] = False
        bright[region] = False
    for mask in (painted, bright):
        mask[:4] = mask[-4:] = False
        mask[:, :4] = mask[:, -4:] = False

    walk_mask = cv.morphologyEx(bright.astype(np.uint8), cv.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    outlines, hierarchy = cv.findContours(walk_mask, cv.RETR_CCOMP, cv.CHAIN_APPROX_SIMPLE)
    parents = hierarchy[0, :, 3] if hierarchy is not None else []
    floor_index = max((i for i, parent in enumerate(parents) if parent == -1),
                      key=lambda i: cv.contourArea(outlines[i]), default=None)
    floor = outlines[floor_index] if floor_index is not None else None
    if floor is None or cv.contourArea(floor) < width * height * 0.01:
        raise ValueError("Could not find a walkable region. Check the masks and --walk-ratio.")
    def normalized_ring(outline):
        epsilon = max(width, height) * 0.001
        while len(poly := cv.approxPolyDP(outline, epsilon, True)) > 40:
            epsilon *= 1.2
        points = cv.transform(poly.astype(np.float32), to_art).reshape(-1, 2)
        uv = (points - [left, top]) / [crop.shape[1], crop.shape[0]]
        return np.clip(uv, 0, 1).round(4).tolist()

    walk_area = {"poly": normalized_ring(floor)}
    if args.walk_holes:
        min_area = width * height * 0.0002
        holes = [normalized_ring(outlines[i]) for i, parent in enumerate(parents)
                 if parent == floor_index and cv.contourArea(outlines[i]) >= min_area]
        walk_area["holes"] = [ring for ring in holes if len(ring) >= 3]

    red_mask = cv.morphologyEx(painted.astype(np.uint8), cv.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    filled = np.zeros_like(red_mask)
    min_area = width * height * 0.000015
    for outline in contours(red_mask):
        if cv.contourArea(outline) >= min_area:
            cv.drawContours(filled, [outline], -1, 255, cv.FILLED)
    for region in args.ignore:
        filled[region] = 0
    layers = {"front": filled}
    if args.depth_region:
        depth = np.zeros_like(filled)
        depth[args.depth_region] = filled[args.depth_region]
        filled[args.depth_region] = 0
        layers["depth"] = depth
    return art, to_art, walk_area, layers


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("room", type=Path, help="original room artwork")
    parser.add_argument("walk", type=Path, help="screenshot with non-walkable areas darkened")
    parser.add_argument("layer", type=Path, help="same screenshot with foreground painted red")
    parser.add_argument("--reference", type=Path, help="clean game screenshot at the same crop and scale")
    parser.add_argument("--out", type=Path, default=Path("output/Toby/room-markup"))
    parser.add_argument("--crop", type=int, nargs=4, metavar=("LEFT", "TOP", "RIGHT", "BOTTOM"),
                        help="source pixel rectangle corresponding to room.crop")
    parser.add_argument("--mirror", action="store_true", help="game screenshot mirrors the source room")
    parser.add_argument("--ignore", type=rectangle, action="append", default=[],
                        help="ignore a HUD rectangle in screenshot pixels, repeat as needed")
    parser.add_argument("--depth-region", type=rectangle, help="split out the objects in this screenshot rectangle")
    parser.add_argument("--walk-holes", action="store_true",
                        help="keep marked obstacle footprints enclosed by the walk polygon")
    parser.add_argument("--walk-ratio", type=float, default=0.62)
    parser.add_argument("--red-threshold", type=float, default=25.0)
    args = parser.parse_args()
    cv.setNumThreads(2)
    try:
        art, to_art, walk_area, layers = extract(args)
    except (OSError, ValueError, cv.error) as error:
        parser.error(str(error))

    args.out.mkdir(parents=True, exist_ok=True)
    height, width = art.shape[:2]
    (args.out / "walk.json").write_text(json.dumps(walk_area) + "\n")
    for name, mask in layers.items():
        alpha = cv.warpAffine(mask, to_art, (width, height), flags=cv.INTER_NEAREST)
        alpha = cv.GaussianBlur(alpha, (5, 5), 0.8)
        rgba = Image.fromarray(np.dstack((art, alpha)))
        rgba.save(args.out / f"{name}.webp", lossless=True, method=6)


if __name__ == "__main__":
    main()
