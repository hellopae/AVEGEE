"""Pack and verify trimmed WebP poses without moving their anchors."""

from PIL import Image, ImageChops

PADDING = 3


def pack_pose_atlas(poses, output, page_name):
    width = 1350
    x = y = PADDING
    row_height = 0
    regions = {}
    for name, (cell, bounds, _, _) in poses.items():
        part = cell.crop(bounds)
        if x + part.width + PADDING > width:
            x = PADDING
            y += row_height + PADDING
            row_height = 0
        regions[name] = (x, y, part)
        x += part.width + PADDING
        row_height = max(row_height, part.height)
    page = Image.new('RGBA', (width, y + row_height + PADDING))
    lines = [page_name, f'size: {page.width}, {page.height}',
             'filter: Linear, Linear', 'repeat: none']
    for name, (x, y, part) in regions.items():
        page.paste(part, (x, y))
        lines.extend([name, f'bounds: {x}, {y}, {part.width}, {part.height}'])
    atlas_path = output / page_name
    page.save(atlas_path, lossless=True, method=6)

    attachments = {}
    with Image.open(atlas_path) as decoded:
        for name, (cell, bounds, anchor, scale) in poses.items():
            x, y, part = regions[name]
            left, top, right, bottom = bounds
            image = decoded.crop((x, y, x + part.width, y + part.height))
            restored = Image.new('RGBA', cell.size)
            restored.paste(image, (left, top))
            diff = ImageChops.difference(restored.convert('RGBa'), cell.convert('RGBa'))
            assert all(maximum == 0 for _, maximum in diff.getextrema()), name
            attachments[name] = {
                'x': round(((left + right) / 2 - anchor[0]) * scale, 9),
                'y': round((anchor[1] - (top + bottom) / 2) * scale, 9),
                'width': part.width, 'height': part.height,
                'scaleX': round(scale, 9), 'scaleY': round(scale, 9),
            }
    return '\n'.join(lines) + '\n', attachments
