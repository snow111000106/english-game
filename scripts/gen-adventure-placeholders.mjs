// 生成冰雪世界探险的占位图片（纯色 PNG），避免战斗界面图片 404。
// 用法：node scripts/gen-adventure-placeholders.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '..', 'public', 'adventures', 'ice')
mkdirSync(outDir, { recursive: true })

// CRC32 表
const crcTable = (() => {
  const table = new Int32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  return table
})()

const crc32 = (buf) => {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i += 1) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

/** 生成一张纯色 PNG */
const makePng = (width, height, [r, g, b]) => {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // color type: truecolor
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  // 每行前加 filter byte 0
  const raw = Buffer.alloc(height * (1 + width * 3))
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (1 + width * 3)
    raw[rowStart] = 0
    for (let x = 0; x < width; x += 1) {
      const px = rowStart + 1 + x * 3
      raw[px] = r
      raw[px + 1] = g
      raw[px + 2] = b
    }
  }

  const idat = deflateSync(raw)
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

const targets = [
  // 战斗背景：浅冰蓝
  { file: 'battle-bg.png', width: 960, height: 640, color: [184, 224, 245] },
  // Boss 占位：偏深的蓝灰
  { file: 'boss-snow-wolf.png', width: 240, height: 240, color: [120, 150, 190] },
  { file: 'boss-snow-wolf-attack.png', width: 240, height: 240, color: [150, 120, 190] },
  { file: 'boss-snow-wolf-hit.png', width: 240, height: 240, color: [190, 150, 120] },
]

for (const { file, width, height, color } of targets) {
  const png = makePng(width, height, color)
  writeFileSync(join(outDir, file), png)
  console.log(`✓ ${file} (${width}x${height})`)
}

console.log(`\n占位图片已生成到 ${outDir}`)
