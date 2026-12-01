#!/usr/bin/env python3
"""用代码生成战斗界面冰蓝边框（真透明底）。

用法:
    python3 scripts/gen-battle-frame.py [--band 30] [--inset 3] [--radius 42]

输出: public/adventures/ice/battle-frame.png
原理: 圆角矩形 SDF 求环带 -> 冰蓝渐变 -> 高光/雪花/星点装饰 -> 2x 超采样抗锯齿。
"""
import argparse
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1376, 768          # 画布尺寸（与现有资源一致）
SS = 2                    # 超采样倍率，保证边缘平滑


def rounded_rect_sdf(xs, ys, cx, cy, hw, hh, r):
    """圆角矩形有向距离场：内部为负，外部为正。"""
    qx = np.abs(xs - cx) - (hw - r)
    qy = np.abs(ys - cy) - (hh - r)
    dx = np.maximum(qx, 0.0)
    dy = np.maximum(qy, 0.0)
    outside = np.sqrt(dx * dx + dy * dy)
    inside = np.minimum(np.maximum(qx, qy), 0.0)
    return outside + inside - r


def lerp(a, b, t):
    return a + (b - a) * t


def gradient_color(t):
    """t: 0=外缘 -> 1=内缘，返回冰蓝渐变 RGB。"""
    # 外缘亮 -> 中段 -> 内缘略深，制造冰的厚度感
    stops = [
        (0.00, (238, 253, 255)),
        (0.35, (196, 242, 253)),
        (0.70, (150, 220, 248)),
        (1.00, (116, 198, 240)),
    ]
    for i in range(len(stops) - 1):
        t0, c0 = stops[i]
        t1, c1 = stops[i + 1]
        if t <= t1:
            f = (t - t0) / (t1 - t0)
            return tuple(int(lerp(c0[k], c1[k], f)) for k in range(3))
    return stops[-1][1]


def draw_snowflake(draw, cx, cy, r, color, width=3):
    """画一个六角雪花。"""
    for i in range(6):
        ang = math.radians(i * 60)
        x2 = cx + r * math.cos(ang)
        y2 = cy + r * math.sin(ang)
        draw.line([(cx, cy), (x2, y2)], fill=color, width=width)
        # 每根枝加两个小分叉
        for side in (-1, 1):
            ba = ang + side * math.radians(45)
            bx = cx + r * 0.55 * math.cos(ang)
            by = cy + r * 0.55 * math.sin(ang)
            ex = bx + r * 0.3 * math.cos(ba)
            ey = by + r * 0.3 * math.sin(ba)
            draw.line([(bx, by), (ex, ey)], fill=color, width=max(1, width - 1))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--band', type=int, default=30, help='边框条带宽度(px)')
    ap.add_argument('--inset', type=int, default=3, help='距画布边缘内缩(px)')
    ap.add_argument('--radius', type=int, default=42, help='圆角半径(px)')
    ap.add_argument('--out', default='public/adventures/ice/battle-frame.png')
    args = ap.parse_args()

    band = args.band * SS
    inset = args.inset * SS
    radius = args.radius * SS
    W2, H2 = W * SS, H * SS

    cx, cy = W2 / 2, H2 / 2
    hw = W2 / 2 - inset
    hh = H2 / 2 - inset

    ys, xs = np.mgrid[0:H2, 0:W2].astype(np.float64)
    sdf = rounded_rect_sdf(xs, ys, cx, cy, hw, hh, radius)

    # 环带：sdf 在 [-band, 0]
    t = np.clip(-sdf / band, 0.0, 1.0)          # 0 外缘 -> 1 内缘
    aa = 1.2 * SS                                 # 抗锯齿过渡宽度
    a_outer = np.clip(-sdf / aa + 0.5, 0, 1)    # 外缘淡出
    a_inner = np.clip((sdf + band) / aa + 0.5, 0, 1)  # 内缘淡出
    alpha = a_outer * a_inner

    # 渐变填色
    rgb = np.zeros((H2, W2, 3), np.float64)
    flat_t = t.ravel()
    cols = np.array([gradient_color(v) for v in flat_t], np.float64)
    rgb = cols.reshape(H2, W2, 3)

    img = np.zeros((H2, W2, 4), np.uint8)
    img[..., :3] = rgb.round().astype(np.uint8)
    img[..., 3] = (alpha * 255).round().astype(np.uint8)
    frame = Image.fromarray(img)

    # ---- 装饰层（只落在环带内）----
    deco = Image.new('RGBA', (W2, H2), (0, 0, 0, 0))
    d = ImageDraw.Draw(deco)

    # 外缘高光线：沿外缘画一圈亮白
    hl_r = radius
    d.rounded_rectangle(
        [inset + 1, inset + 1, W2 - inset - 1, H2 - inset - 1],
        radius=hl_r, outline=(255, 255, 255, 200), width=max(2, 2 * SS))
    # 内缘暗线：增加厚度感
    d.rounded_rectangle(
        [inset + band - 2 * SS, inset + band - 2 * SS,
         W2 - inset - band + 2 * SS, H2 - inset - band + 2 * SS],
        radius=max(4, radius - band), outline=(90, 165, 220, 120), width=max(1, SS))

    # 四角雪花（稍微收小，更含蓄）
    flake_r = int(band * 0.5)
    corner_off = inset + band * 0.5
    for (fx, fy) in [(corner_off, corner_off),
                     (W2 - corner_off, corner_off),
                     (corner_off, H2 - corner_off),
                     (W2 - corner_off, H2 - corner_off)]:
        draw_snowflake(d, fx, fy, flake_r, (255, 255, 255, 215), width=max(2, 2 * SS))

    # 星点闪光：沿上下边散布小亮点（数量减少，更克制）
    rng = np.random.default_rng(7)
    for _ in range(30):
        sx = int(rng.uniform(inset + band, W2 - inset - band))
        top = rng.random() < 0.5
        sy = int(rng.uniform(inset + band * 0.2, inset + band * 0.8))
        if not top:
            sy = H2 - sy
        sr = int(rng.uniform(1, 3)) * SS // 2 + 1
        d.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(255, 255, 255, 170))

    # 把装饰限制在环带 alpha 内
    deco_arr = np.array(deco).astype(np.float64)
    deco_arr[..., 3] *= alpha
    deco = Image.fromarray(deco_arr.astype(np.uint8))

    frame = Image.alpha_composite(frame, deco)

    # ---- 外发光：柔和的淡蓝光晕（更淡） ----
    glow_alpha = (alpha * 55).astype(np.uint8)
    glow = Image.new('RGBA', (W2, H2), (150, 220, 250, 0))
    glow.putalpha(Image.fromarray(glow_alpha).filter(ImageFilter.GaussianBlur(6 * SS)))
    result = Image.alpha_composite(glow, frame)

    # 降采样回目标尺寸
    result = result.resize((W, H), Image.LANCZOS)
    result.save(args.out)

    a = np.array(result)[..., 3]
    print(f'已生成 {args.out}  尺寸 {W}x{H}')
    print(f'  条带={args.band}px 内缩={args.inset}px 圆角={args.radius}px')
    print(f'  透明 {(a == 0).mean()*100:.1f}%  不透明 {(a == 255).mean()*100:.1f}%  半透明 {((a > 0) & (a < 255)).mean()*100:.1f}%')


if __name__ == '__main__':
    main()
