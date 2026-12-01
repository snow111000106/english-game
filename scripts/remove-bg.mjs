// 去除图片背景：从四边泛洪填充，将与边缘连通的浅色背景变透明
// 用法: node scripts/remove-bg.mjs <file1> [file2 ...]
// 依赖: Pillow (python3)，通过子进程调用
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const files = process.argv.slice(2)
if (files.length === 0) {
  console.error('用法: node scripts/remove-bg.mjs <png文件...>')
  process.exit(1)
}

const py = `
import sys
from PIL import Image

def remove_bg(path, tolerance=32):
    img = Image.open(path).convert('RGBA')
    w, h = img.size
    px = img.load()

    def is_bg(r, g, b):
        # 浅色背景判定：接近白色
        return r > 255 - tolerance and g > 255 - tolerance and b > 255 - tolerance

    from collections import deque
    seen = [[False] * w for _ in range(h)]
    q = deque()
    # 从四条边上的浅色像素作为种子
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if a > 0 and is_bg(r, g, b):
                q.append((x, y)); seen[y][x] = True
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and is_bg(r, g, b) and not seen[y][x]:
                q.append((x, y)); seen[y][x] = True

    while q:
        x, y = q.popleft()
        px[x, y] = (px[x, y][0], px[x, y][1], px[x, y][2], 0)
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx]:
                r, g, b, a = px[nx, ny]
                if a > 0 and is_bg(r, g, b):
                    seen[ny][nx] = True
                    q.append((nx, ny))

    img.save(path)
    print(f'OK {path}')

for p in sys.argv[1:]:
    remove_bg(p)
`

for (const f of files) {
  const abs = resolve(f)
  execFileSync('python3', ['-c', py, abs], { stdio: 'inherit' })
}
console.log('完成')
