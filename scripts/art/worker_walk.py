"""Pose and bake the Thai worker's separate near and far legs for the game atlas."""
from math import atan2, cos, hypot, radians, sin
from PIL import Image, ImageChops, ImageDraw, ImageEnhance

CELL = (320, 320)
# (ankle x, ankle y, toe rotation). The first four poses support weight,
# then the foot pushes off, passes the standing leg, and reaches forward.
STEP = (
    (44, 299, -5),
    (22, 300, 0),
    (0, 300, 0),
    (-24, 298, 6),
    (-45, 289, 24),
    (-29, 279, 19),
    (8, 269, -8),
    (37, 283, -12),
)
BODY_BOB = (0, 3, 1, -2)


def cut(source, outline):
    mask = Image.new('L', CELL)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    piece = source.copy()
    piece.putalpha(ImageChops.multiply(source.getchannel('A'), mask))
    return piece


def place(piece, pivot, target, angle, length_ratio=1):
    c, s = cos(angle) / length_ratio, sin(angle) / length_ratio
    x, y = target
    return piece.transform(CELL, Image.Transform.AFFINE,
                           (c, s, pivot[0] - c*x - s*y,
                            -s, c, pivot[1] + s*x - c*y),
                           Image.Resampling.BICUBIC)


def pose_leg(shin, foot, hip, ankle, toe_degrees):
    source_hip = (140, 227)
    source_ankle = (154, 294)
    dx, dy = ankle[0] - hip[0], ankle[1] - hip[1]
    direction = atan2(dy, dx)
    angle = direction - atan2(67, 14)
    source_length = hypot(14, 67)
    # Rotate the cuff with the trousers and turn the foot at the ankle.
    # Suppress extreme squashing when the foot is at the top of its swing.
    length = max(.84, min(1.27, hypot(dx, dy) / source_length))
    layer = place(foot, source_ankle, ankle, radians(toe_degrees))
    # Pin the rotated cuff to the ankle, with a small overlap at the joint.
    cuff = place(shin, source_ankle, ankle, angle, length)
    layer.alpha_composite(cuff)
    return layer


def walk_poses(upper_source, leg_source):
    # The cut follows the lower belt, hanging sash, pouch and rope. The
    # trouser and foot pieces come from a single consistent source pose.
    upper = cut(upper_source, [(0,0),(319,0),(319,283),(187,283),(187,264),
                              (176,247),(166,255),(148,255),(142,245),
                              (119,247),(114,254),(73,257),(61,239),(0,246)])
    shin = cut(leg_source, [(125,225),(146,224),(146,240),(153,256),
                            (173,257),(186,271),(185,285),(154,299),(136,291),
                            (133,276),(123,259),(118,247)])
    foot = cut(leg_source, [(138,290),(178,283),(214,289),(222,319),(136,319)])
    shaded_shin = ImageEnhance.Brightness(shin).enhance(.79)
    shaded_foot = ImageEnhance.Brightness(foot).enhance(.79)
    for index in range(len(STEP)):
        bob = BODY_BOB[index % len(BODY_BOB)]
        pose = Image.new('RGBA', CELL)
        for offset, hip_x, shin_art, foot_art in (
            (4, 112, shaded_shin, shaded_foot), (0, 137, shin, foot),
        ):
            stride_x, ankle_y, toe = STEP[(index + offset) % len(STEP)]
            depth = 3 if offset else 0
            ankle = (hip_x + stride_x, ankle_y - depth)
            pose.alpha_composite(pose_leg(shin_art, foot_art, (hip_x, 226 + bob), ankle, toe))
        pose.alpha_composite(upper, (0, bob))
        bbox = pose.getbbox()
        yield pose.crop(bbox), bbox[0], bbox[1]
