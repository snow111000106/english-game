export type MathTopic =
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'spatial-direction'
  | 'spatial-mirror'
  | 'spatial-shape'
  | 'spatial-position'
  | 'spatial-path'
  | 'logic-pattern'
  | 'logic-compare'
  | 'logic-classify'
  | 'logic-order'
  | 'logic-reasoning'

export interface MathQuestion {
  id: string
  topic: MathTopic
  prompt: string
  answer: string
  choices: string[]
  explanation: string
  difficulty: 1 | 2 | 3
  ageRange: [number, number]
  tags: string[]
  emoji: string
}

export type SpatialVisualKind = 'direction' | 'mirror' | 'shape' | 'position' | 'path'

export interface SpatialVisual {
  kind: SpatialVisualKind
  promptLabel?: string
  promptSvg?: string
  choiceSvgs?: Record<string, string>
}

const createQuestion = (
  id: string,
  topic: MathTopic,
  prompt: string,
  answer: string,
  choices: string[],
  explanation: string,
  difficulty: 1 | 2 | 3,
  emoji: string,
  tags: string[],
): MathQuestion => ({
  id,
  topic,
  prompt,
  answer,
  choices,
  explanation,
  difficulty,
  ageRange: [5, 7],
  tags,
  emoji,
})

export const mathQuestions: MathQuestion[] = [
  createQuestion('math-add-001', 'addition', '24 + 13 = ?', '37', ['35', '37', '38', '41'], '先算 20 + 10 = 30，再算 4 + 3 = 7，所以答案是 37。', 1, '🍓', ['two-digit', 'addition']),
  createQuestion('math-add-002', 'addition', '31 + 26 = ?', '57', ['47', '55', '57', '67'], '十位 30 + 20 = 50，个位 1 + 6 = 7，所以是 57。', 1, '🧺', ['two-digit', 'addition']),
  createQuestion('math-add-003', 'addition', '45 + 12 = ?', '57', ['55', '56', '57', '58'], '45 加 10 是 55，再加 2 是 57。', 1, '🍎', ['two-digit', 'addition']),
  createQuestion('math-add-004', 'addition', '36 + 21 = ?', '57', ['47', '57', '58', '67'], '30 + 20 = 50，6 + 1 = 7，所以是 57。', 1, '🚂', ['two-digit', 'addition']),
  createQuestion('math-add-005', 'addition', '52 + 17 = ?', '69', ['59', '67', '68', '69'], '52 加 10 是 62，再加 7 是 69。', 2, '🧋', ['two-digit', 'addition', 'carry']),
  createQuestion('math-add-006', 'addition', '28 + 34 = ?', '62', ['52', '60', '62', '64'], '20 + 30 = 50，8 + 4 = 12，合起来是 62。', 2, '🍌', ['two-digit', 'addition', 'carry']),
  createQuestion('math-add-007', 'addition', '46 + 18 = ?', '64', ['62', '63', '64', '65'], '46 加 10 是 56，再加 8 是 64。', 2, '🐰', ['two-digit', 'addition', 'carry']),
  createQuestion('math-add-008', 'addition', '37 + 25 = ?', '62', ['52', '60', '62', '72'], '30 + 20 = 50，7 + 5 = 12，所以是 62。', 2, '🧁', ['two-digit', 'addition', 'carry']),
  createQuestion('math-add-009', 'addition', '小兔有 26 根胡萝卜，又找到 12 根，一共有多少根？', '38', ['28', '36', '38', '40'], '26 + 12 = 38，所以一共有 38 根。', 1, '🐇', ['word-problem', 'addition']),
  createQuestion('math-add-010', 'addition', '篮子里有 33 个苹果，又放进 24 个，现在有多少个？', '57', ['47', '55', '57', '67'], '33 + 24 = 57。', 2, '🧺', ['word-problem', 'addition']),

  createQuestion('math-sub-001', 'subtraction', '56 - 24 = ?', '32', ['22', '30', '32', '34'], '50 - 20 = 30，6 - 4 = 2，所以是 32。', 1, '🍪', ['two-digit', 'subtraction']),
  createQuestion('math-sub-002', 'subtraction', '68 - 15 = ?', '53', ['43', '52', '53', '63'], '68 先减 10 得 58，再减 5 得 53。', 1, '🦊', ['two-digit', 'subtraction']),
  createQuestion('math-sub-003', 'subtraction', '73 - 21 = ?', '52', ['42', '51', '52', '62'], '70 - 20 = 50，3 - 1 = 2，所以是 52。', 1, '🌟', ['two-digit', 'subtraction']),
  createQuestion('math-sub-004', 'subtraction', '44 - 13 = ?', '31', ['29', '30', '31', '33'], '44 减 10 是 34，再减 3 是 31。', 1, '🍓', ['two-digit', 'subtraction']),
  createQuestion('math-sub-005', 'subtraction', '52 - 8 = ?', '44', ['42', '43', '44', '45'], '52 先借一位，12 - 8 = 4，十位剩 4，所以是 44。', 2, '🎈', ['two-digit', 'subtraction', 'borrow']),
  createQuestion('math-sub-006', 'subtraction', '61 - 27 = ?', '34', ['24', '33', '34', '44'], '61 减 20 是 41，再减 7 是 34。', 2, '🎁', ['two-digit', 'subtraction', 'borrow']),
  createQuestion('math-sub-007', 'subtraction', '70 - 18 = ?', '52', ['50', '51', '52', '62'], '70 减 10 得 60，再减 8 得 52。', 2, '🚲', ['two-digit', 'subtraction', 'borrow']),
  createQuestion('math-sub-008', 'subtraction', '63 - 29 = ?', '34', ['24', '32', '34', '44'], '63 减 20 得 43，再减 9 得 34。', 2, '🧸', ['two-digit', 'subtraction', 'borrow']),
  createQuestion('math-sub-009', 'subtraction', '小熊有 48 颗糖，吃掉 13 颗，还剩多少颗？', '35', ['25', '35', '36', '45'], '48 - 13 = 35。', 1, '🐻', ['word-problem', 'subtraction']),
  createQuestion('math-sub-010', 'subtraction', '树上有 65 个苹果，掉下来 21 个，还剩多少个？', '44', ['34', '43', '44', '54'], '65 - 21 = 44。', 1, '🌳', ['word-problem', 'subtraction']),

  createQuestion('math-mul-001', 'multiplication', '3 × 4 = ?', '12', ['7', '10', '12', '14'], '3 个 4 相加：4 + 4 + 4 = 12。', 1, '⭐', ['single-digit', 'multiplication']),
  createQuestion('math-mul-002', 'multiplication', '2 × 6 = ?', '12', ['8', '10', '12', '14'], '2 个 6 是 12。', 1, '🍬', ['single-digit', 'multiplication']),
  createQuestion('math-mul-003', 'multiplication', '5 × 3 = ?', '15', ['10', '12', '15', '18'], '5 + 5 + 5 = 15。', 1, '🍓', ['single-digit', 'multiplication']),
  createQuestion('math-mul-004', 'multiplication', '4 × 4 = ?', '16', ['8', '12', '16', '20'], '4 个 4 就是 16。', 1, '🧱', ['single-digit', 'multiplication']),
  createQuestion('math-mul-005', 'multiplication', '6 × 5 = ?', '30', ['25', '30', '35', '40'], '6 个 5 是 30。', 2, '🧋', ['single-digit', 'multiplication']),
  createQuestion('math-mul-006', 'multiplication', '7 × 2 = ?', '14', ['12', '14', '16', '17'], '7 + 7 = 14。', 1, '🚂', ['single-digit', 'multiplication']),
  createQuestion('math-mul-007', 'multiplication', '8 × 3 = ?', '24', ['21', '22', '24', '28'], '8 + 8 + 8 = 24。', 2, '🎨', ['single-digit', 'multiplication']),
  createQuestion('math-mul-008', 'multiplication', '9 × 2 = ?', '18', ['16', '18', '19', '20'], '9 个 2 是 18。', 2, '🎈', ['single-digit', 'multiplication']),
  createQuestion('math-mul-009', 'multiplication', '每盘有 4 个草莓，3 盘一共有多少个？', '12', ['7', '10', '12', '16'], '3 盘，每盘 4 个，就是 3 × 4 = 12。', 1, '🍓', ['word-problem', 'multiplication']),
  createQuestion('math-mul-010', 'multiplication', '每盒彩笔有 5 支，4 盒一共有多少支？', '20', ['15', '20', '25', '30'], '4 个 5 是 20。', 2, '🖍️', ['word-problem', 'multiplication']),

  createQuestion('math-div-001', 'division', '12 ÷ 3 = ?', '4', ['3', '4', '5', '6'], '12 平均分成 3 份，每份 4。', 1, '🍰', ['single-digit', 'division']),
  createQuestion('math-div-002', 'division', '18 ÷ 6 = ?', '3', ['2', '3', '4', '6'], '18 平均分成 6 份，每份 3。', 1, '🎈', ['single-digit', 'division']),
  createQuestion('math-div-003', 'division', '20 ÷ 5 = ?', '4', ['3', '4', '5', '6'], '20 每 5 个一组，可以分成 4 组。', 1, '🎁', ['single-digit', 'division']),
  createQuestion('math-div-004', 'division', '16 ÷ 4 = ?', '4', ['2', '3', '4', '5'], '16 平均分成 4 份，每份 4。', 1, '🍎', ['single-digit', 'division']),
  createQuestion('math-div-005', 'division', '24 ÷ 6 = ?', '4', ['3', '4', '5', '6'], '24 每 6 个一组，能分 4 组。', 2, '🧺', ['single-digit', 'division']),
  createQuestion('math-div-006', 'division', '21 ÷ 3 = ?', '7', ['6', '7', '8', '9'], '21 平均分成 3 份，每份 7。', 2, '🐵', ['single-digit', 'division']),
  createQuestion('math-div-007', 'division', '32 ÷ 8 = ?', '4', ['2', '3', '4', '5'], '32 每 8 个一组，能分 4 组。', 2, '🚗', ['single-digit', 'division']),
  createQuestion('math-div-008', 'division', '27 ÷ 9 = ?', '3', ['2', '3', '4', '9'], '27 平均分成 9 份，每份 3。', 2, '🍌', ['single-digit', 'division']),
  createQuestion('math-div-009', 'division', '有 18 个苹果，平均分给 3 个小朋友，每人几个？', '6', ['5', '6', '7', '9'], '18 ÷ 3 = 6，所以每人 6 个。', 1, '🍎', ['word-problem', 'division']),
  createQuestion('math-div-010', 'division', '20 个糖果，每 5 个装一袋，可以装几袋？', '4', ['3', '4', '5', '6'], '20 ÷ 5 = 4，可以装 4 袋。', 1, '🍬', ['word-problem', 'division']),

  createQuestion('spatial-001', 'spatial-direction', '观察示例箭头，下面哪个方向和它相同？', '➡️', ['⬅️', '⬆️', '➡️', '⬇️'], '示例箭头朝右，所以要选朝右的一项。', 1, '🧭', ['spatial', 'direction']),
  createQuestion('spatial-002', 'spatial-direction', '一个箭头原来朝上，顺时针转一下后会朝哪里？', '➡️', ['⬅️', '➡️', '⬇️', '↕️'], '向上的箭头顺时针转一下，就会朝右。', 1, '🧭', ['spatial', 'direction', 'rotation']),
  createQuestion('spatial-003', 'spatial-direction', '下面哪一个箭头和示例图的前进方向一致？', '➡️', ['⬅️', '⬆️', '➡️', '↩️'], '示例图向右前进，所以要选朝右的箭头。', 1, '🧭', ['spatial', 'direction']),

  createQuestion('spatial-004', 'spatial-mirror', '观察左边半个对称图形，镜子右边应该是什么样？', '另一半也向外展开', ['翅膀往里收', '另一半也向外展开', '上下颠倒', '变成圆形'], '左右对称时，两边会向外展开并保持一样。', 2, '🪞', ['spatial', 'mirror', 'symmetry']),
  createQuestion('spatial-005', 'spatial-mirror', '一个左右对称的图形对折后，哪种说法对？', '左右两边一样', ['左边更大', '右边更大', '左右两边一样', '会变成三角形'], '左右对称图形的两边应当一样。', 1, '🪞', ['spatial', 'mirror', 'symmetry']),
  createQuestion('spatial-006', 'spatial-mirror', '镜子里的图形把手在右边，真正的把手应该在哪边？', '左边', ['上边', '下边', '左边', '右边'], '镜像会把左右反过来，所以真实位置在左边。', 2, '🪞', ['spatial', 'mirror']),

  createQuestion('spatial-007', 'spatial-shape', '观察缺口，选出能补成完整正方形的一块。', '⬜', ['🔺', '⬜', '⚪', '➖'], '右下角也要是一个小方块，才能拼成完整的 2×2 正方形。', 1, '🧩', ['spatial', 'shape', 'complete']),
  createQuestion('spatial-008', 'spatial-shape', '两个小三角形拼在一起，最容易组成什么图形？', '菱形', ['圆形', '菱形', '长方形', '星星'], '两个方向相反的小三角形可以拼成一个菱形。', 2, '🧩', ['spatial', 'shape', 'combine']),
  createQuestion('spatial-009', 'spatial-shape', '观察中间缺口，哪一块最适合补进去？', '小方块', ['小圆点', '小方块', '小三角', '长条'], '中间空出一个小方块的位置，所以补小方块最合适。', 1, '🧩', ['spatial', 'shape', 'complete']),

  createQuestion('spatial-010', 'spatial-position', '一个物体在箱子的左边。哪个说法正确？', '兔子在箱子左边', ['箱子在兔子左边', '兔子在箱子左边', '兔子在箱子上面', '兔子在箱子里面'], '题目已经说明物体在箱子左边。', 1, '📍', ['spatial', 'position']),
  createQuestion('spatial-011', 'spatial-position', '一个物体在桌子上面，另一个在桌子下面。谁在下面？', '🎁', ['🎈', '桌子', '🎁', '一样高'], '在桌子下面的那个物体就是正确答案。', 1, '📍', ['spatial', 'position']),
  createQuestion('spatial-012', 'spatial-position', '小球在盒子里面，盒子在架子上面。小球在哪里？', '在盒子里，也在椅子上面', ['在地上', '在椅子下面', '在盒子里，也在椅子上面', '在盒子外面'], '小球在盒子里，而盒子在上方，所以小球也在上方。', 2, '📍', ['spatial', 'position', 'reasoning']),

  createQuestion('spatial-013', 'spatial-path', '从起点出发，先向右，再向上，最后更靠近哪里？', '右上角', ['左下角', '右上角', '正下方', '原地不动'], '先往右，再往上，最后会到右上方向。', 1, '🗺️', ['spatial', 'path']),
  createQuestion('spatial-014', 'spatial-path', '从起点开始，按路线右、右、上行走，最后停在哪里？', '右边再上面的位置', ['左边的位置', '右边再上面的位置', '下面的位置', '原来的位置'], '走两步到右边，再走一步到上面，所以在右边再上面的位置。', 2, '🗺️', ['spatial', 'path', 'route']),
  createQuestion('spatial-015', 'spatial-path', '路线是先上，再右。最后应该到哪个方向？', '右上', ['左上', '右下', '右上', '左下'], '先上一步，再向右一步，所以最后在右上方。', 1, '🗺️', ['spatial', 'path', 'route']),
  createQuestion('spatial-016', 'spatial-direction', '箭头先朝上，顺时针转一下后会朝哪里？', '➡️', ['⬅️', '⬆️', '➡️', '⬇️'], '顺时针转一格，方向会从上变成右。', 1, '🧭', ['spatial', 'direction', 'rotation']),
  createQuestion('spatial-017', 'spatial-direction', '一个箭头先朝左，如果掉头转身，会朝哪边？', '右边', ['上边', '下边', '左边', '右边'], '掉头就是转到相反方向，所以会朝右。', 1, '🧭', ['spatial', 'direction']),
  createQuestion('spatial-018', 'spatial-direction', '箭头先朝右，再顺时针转一下，会变成哪个方向？', '⬇️', ['⬅️', '⬆️', '➡️', '⬇️'], '从右边继续顺时针转，就会朝下。', 1, '🧭', ['spatial', 'direction', 'rotation']),

  createQuestion('spatial-019', 'spatial-mirror', '镜子里的小朋友看起来像举起哪只手？', '右手', ['左手', '右手', '双手', '脚'], '镜子会把左右交换，所以看起来像举右手。', 2, '🪞', ['spatial', 'mirror']),
  createQuestion('spatial-020', 'spatial-mirror', '图形 ◖ | 的镜像更像哪边？', '◗', ['◗', '◣', '△', '○'], '左右镜像后，开口方向会反过来。', 2, '🪞', ['spatial', 'mirror', 'symmetry']),
  createQuestion('spatial-021', 'spatial-mirror', '图形左边有一颗星。照镜子后，星星会跑到哪边？', '右边', ['左边', '右边', '上边', '下面'], '镜像会交换左右位置，所以星星会到右边。', 1, '🪞', ['spatial', 'mirror']),

  createQuestion('spatial-022', 'spatial-shape', '再补一块，最容易拼成什么图形？', '长方形', ['三角形', '长方形', '圆形', '星形'], '再补一块到下一行，可以拼成 2×2 的小长方形。', 2, '🧩', ['spatial', 'shape', 'combine']),
  createQuestion('spatial-023', 'spatial-shape', '图案前面两块一样，缺的这一块应该是什么？', '🔺', ['⚪', '🔺', '⬜', '➖'], '前面两个都是三角形，补一个三角形才能保持一致。', 1, '🧩', ['spatial', 'shape', 'complete']),
  createQuestion('spatial-024', 'spatial-shape', '观察门框形状，中间最适合放什么？', '⬜', ['🔺', '⬜', '⚪', '➖'], '左右都是方块，中间补方块，图案最完整。', 1, '🧩', ['spatial', 'shape', 'complete']),

  createQuestion('spatial-025', 'spatial-position', '一个物体在上方，另一个在下方。谁离天空更近？', '小鸟', ['小鸟', '小猫', '树', '一样近'], '在上面的更靠近天空，所以是上方那个物体。', 1, '📍', ['spatial', 'position']),
  createQuestion('spatial-026', 'spatial-position', '一个物体在椅子后面，椅子在桌子前面。它更靠近哪边？', '后面', ['前面', '后面', '左边', '上面'], '题目说物体在椅子后面，所以它更靠后。', 2, '📍', ['spatial', 'position', 'reasoning']),
  createQuestion('spatial-027', 'spatial-position', '积木在盒子里，盒子在架子上。哪句话正确？', '积木在柜子上方', ['积木在地上', '积木在柜子上方', '积木在盒子外面', '积木在柜子下面'], '积木跟着盒子一起在上方，所以在架子上面。', 2, '📍', ['spatial', 'position', 'reasoning']),

  createQuestion('spatial-028', 'spatial-path', '按路线上、上、右行走，最后在哪个方向？', '右上方', ['左上方', '右上方', '右下方', '原地'], '先向上两步，再向右一步，所以会到右上方。', 2, '🗺️', ['spatial', 'path', 'route']),
  createQuestion('spatial-029', 'spatial-path', '按路线右、右、下行走，最后更靠近哪里？', '右下角', ['左上角', '右下角', '左下角', '中间'], '走两步向右，再下一步，所以位置在右下方向。', 2, '🗺️', ['spatial', 'path', 'route']),
  createQuestion('spatial-030', 'spatial-path', '按路线左、左、上行走，最后停在哪边？', '左上', ['右上', '左上', '右下', '正下'], '先到左边，再往上，所以最后在左上方。', 2, '🗺️', ['spatial', 'path', 'route']),

  createQuestion('logic-001', 'logic-pattern', '2, 4, 6, 8, ?', '10', ['9', '10', '11', '12'], '每次加 2，所以下一个是 10。', 1, '🔢', ['logic', 'pattern']),
  createQuestion('logic-002', 'logic-pattern', '1, 3, 5, 7, ?', '9', ['8', '9', '10', '11'], '每次加 2，所以下一个是 9。', 1, '🧩', ['logic', 'pattern']),
  createQuestion('logic-003', 'logic-pattern', '🍓 🍌 🍓 🍌 🍓 ?', '🍌', ['🍎', '🍌', '🍇', '🍉'], '草莓和香蕉轮流出现，所以下一个是香蕉。', 1, '🍓', ['logic', 'pattern']),
  createQuestion('logic-004', 'logic-pattern', '🔴 🔵 🔴 🔵 ?', '🔴', ['🟢', '🟡', '🔴', '⚫'], '红蓝重复出现，所以下一个是红色。', 1, '🔴', ['logic', 'pattern']),
  createQuestion('logic-005', 'logic-compare', '35 和 53，哪个更大？', '53', ['35', '53', '一样大', '不能比较'], '先看十位，5 个十比 3 个十大，所以 53 更大。', 1, '🏆', ['logic', 'compare']),
  createQuestion('logic-006', 'logic-compare', '18 + 5 和 20，哪个更大？', '18 + 5', ['18 + 5', '20', '一样大', '都不对'], '18 + 5 = 23，23 比 20 大。', 2, '📈', ['logic', 'compare']),
  createQuestion('logic-007', 'logic-classify', '苹果、香蕉、汽车，哪个不一样？', '汽车', ['苹果', '香蕉', '汽车', '都一样'], '苹果和香蕉是水果，汽车不是。', 1, '🚗', ['logic', 'classify']),
  createQuestion('logic-008', 'logic-classify', '猫、狗、兔子、书包，哪个不一样？', '书包', ['猫', '狗', '兔子', '书包'], '前三个是动物，书包不是动物。', 1, '🎒', ['logic', 'classify']),
  createQuestion('logic-009', 'logic-order', '从小到大排：12、8、25、19。第一个应该是？', '8', ['8', '12', '19', '25'], '从小到大先找最小的数，8 最小。', 1, '🥇', ['logic', 'order']),
  createQuestion('logic-010', 'logic-order', '小猫有 3 个苹果，小熊有 9 个苹果，小兔有 5 个苹果。谁最多？', '小熊', ['小猫', '小熊', '小兔', '一样多'], '9 最大，所以小熊最多。', 1, '🐻', ['logic', 'order']),
  createQuestion('logic-011', 'logic-reasoning', '小红比小明高，小明比小刚高，谁最高？', '小红', ['小红', '小明', '小刚', '一样高'], '比一比顺序，小红 > 小明 > 小刚，所以小红最高。', 2, '📏', ['logic', 'reasoning']),
  createQuestion('logic-012', 'logic-reasoning', '小猫在小狗左边，小兔在小狗右边，谁在中间？', '小狗', ['小猫', '小狗', '小兔', '不知道'], '小狗左边是小猫，右边是小兔，所以小狗在中间。', 2, '🐶', ['logic', 'reasoning']),
]

export const mathTopicLabels: Record<MathTopic, string> = {
  addition: '两位数加法',
  subtraction: '两位数减法',
  multiplication: '个位数乘法',
  division: '个位数除法',
  'spatial-direction': '方向判断',
  'spatial-mirror': '镜像对称',
  'spatial-shape': '图形补全',
  'spatial-position': '空间位置',
  'spatial-path': '路线规划',
  'logic-pattern': '找规律',
  'logic-compare': '比大小',
  'logic-classify': '分类题',
  'logic-order': '排序题',
  'logic-reasoning': '推理题',
}

export const getMathQuestionsByTopic = (topic: MathTopic) => mathQuestions.filter((question) => question.topic === topic)

export const spatialQuestionVisuals: Record<string, SpatialVisual> = {
  'spatial-001': {
    kind: 'direction',
    promptLabel: '选出和示例箭头方向相同的一项。',
    promptSvg: '<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="16" width="188" height="88" rx="24" fill="#eef7ff" stroke="#9fc8ff" stroke-width="4"/><path d="M52 60h88" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M126 38l36 22-36 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    choiceSvgs: {
      '⬅️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M86 60H34" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M54 38L24 60l30 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '⬆️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 86V34" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M38 54l22-30 22 30" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '➡️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M34 60h52" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M66 38l30 22-30 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '⬇️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 34v52" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M38 66l22 30 22-30" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
  },
  'spatial-004': {
    kind: 'mirror',
    promptLabel: '观察左边图形，选出镜子右边应该出现的半边。',
    promptSvg: '<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="18" width="180" height="104" rx="24" fill="#fff7fb" stroke="#f2b5d4" stroke-width="4"/><path d="M110 26v88" stroke="#82b6ff" stroke-width="8" stroke-dasharray="10 10"/><path d="M78 70c-24-24-34-8-34 10 0 18 14 28 34 18" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/><path d="M78 70c-20 22-30 34-16 42 14 8 30 0 34-18" fill="#ffc1de" stroke="#d95c97" stroke-width="5"/><circle cx="88" cy="70" r="6" fill="#7a4660"/></svg>',
    choiceSvgs: {
      '翅膀往里收': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M44 60c22-22 30-8 30 8 0 16-10 24-30 18" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/><path d="M44 60c18 18 24 30 12 38-12 8-24 0-28-16" fill="#ffc1de" stroke="#d95c97" stroke-width="5"/></svg>',
      '另一半也向外展开': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M42 60c24-24 34-8 34 10 0 18-14 28-34 18" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/><path d="M42 60c-20 22-30 34-16 42 14 8 30 0 34-18" fill="#ffc1de" stroke="#d95c97" stroke-width="5"/></svg>',
      '上下颠倒': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M42 82c24-24 34-8 34 10 0 18-14 28-34 18" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/><path d="M42 82c-20-22-30-34-16-42 14-8 30 0 34 18" fill="#ffc1de" stroke="#d95c97" stroke-width="5"/></svg>',
      '变成圆形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="26" fill="#ffb8d6" stroke="#d95c97" stroke-width="5"/></svg>',
    },
  },
  'spatial-005': {
    kind: 'mirror',
    promptLabel: '观察对称轴两边，判断左右是否一样。',
    promptSvg: '<svg viewBox="0 0 220 130" xmlns="http://www.w3.org/2000/svg"><path d="M110 18v94" stroke="#82b6ff" stroke-width="8" stroke-dasharray="10 10"/><path d="M110 88c-28-10-42-34-42-54 0-8 8-14 18-14 10 0 18 8 24 18 6-10 14-18 24-18 10 0 18 6 18 14 0 20-14 44-42 54z" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/></svg>',
    choiceSvgs: {
      '左边更大': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M64 86c-24-10-34-28-34-44 0-10 10-18 20-18 10 0 18 8 24 18 2 4 4 8 6 12-6 10-10 20-16 32z" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/><path d="M66 84c10-6 18-16 18-28 0-8-8-12-14-12-6 0-10 4-14 10" fill="#ffb7d7" stroke="#d95c97" stroke-width="5"/></svg>',
      '右边更大': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M54 84c-10-6-18-16-18-28 0-8 8-12 14-12 6 0 10 4 14 10" fill="#ffb7d7" stroke="#d95c97" stroke-width="5"/><path d="M56 86c24-10 34-28 34-44 0-10-10-18-20-18-10 0-18 8-24 18-2 4-4 8-6 12 6 10 10 20 16 32z" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/></svg>',
      '左右两边一样': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 88c-22-8-34-28-34-46 0-8 8-14 18-14 10 0 16 8 16 16 0-8 6-16 16-16 10 0 18 6 18 14 0 18-12 38-34 46z" fill="#ff8dc2" stroke="#d95c97" stroke-width="5"/></svg>',
      '会变成三角形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 24l34 60H26z" fill="#ffd77b" stroke="#d79d32" stroke-width="5"/></svg>',
    },
  },
  'spatial-006': {
    kind: 'mirror',
    promptLabel: '看镜像前后的把手位置，判断真实方向。',
    promptSvg: '<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg"><path d="M120 18v100" stroke="#82b6ff" stroke-width="8" stroke-dasharray="10 10"/><rect x="138" y="40" width="54" height="46" rx="12" fill="#ffd89a" stroke="#d6a256" stroke-width="5"/><path d="M192 52h14c8 0 14 6 14 14s-6 14-14 14h-14" fill="none" stroke="#d6a256" stroke-width="5" stroke-linecap="round"/></svg>',
  },
  'spatial-007': {
    kind: 'shape',
    promptLabel: '看缺口，选出能补全图形的一块。',
    promptSvg: '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="24" width="60" height="60" rx="12" fill="#8fc4ff"/><rect x="92" y="24" width="60" height="60" rx="12" fill="#8fc4ff"/><rect x="24" y="92" width="60" height="60" rx="12" fill="#8fc4ff"/><rect x="92" y="92" width="60" height="60" rx="12" fill="#fff" stroke="#8fc4ff" stroke-width="6" stroke-dasharray="8 8"/><text x="122" y="130" text-anchor="middle" font-size="34" fill="#6a97d8">?</text></svg>',
    choiceSvgs: {
      '🔺': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 26l32 56H28z" fill="#ff9b7b" stroke="#e26b48" stroke-width="5"/></svg>',
      '⬜': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="26" y="26" width="68" height="68" rx="14" fill="#8fc4ff"/></svg>',
      '⚪': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="30" fill="#ffd77b"/></svg>',
      '➖': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="52" width="72" height="16" rx="8" fill="#b39ddb"/></svg>',
    },
  },
  'spatial-008': {
    kind: 'shape',
    promptLabel: '看两块小图形组合后，判断会拼成什么。',
    promptSvg: '<svg viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg"><path d="M48 82L88 38l40 44z" fill="#ffb07c" stroke="#de7c48" stroke-width="5"/><path d="M128 38l40 44-80 0z" fill="#ffd77b" stroke="#d79d32" stroke-width="5"/></svg>',
    choiceSvgs: {
      '圆形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="28" fill="#8fc4ff"/></svg>',
      '菱形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 22l30 38-30 38-30-38z" fill="#ffb07c" stroke="#de7c48" stroke-width="5"/></svg>',
      '长方形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="28" y="38" width="64" height="44" rx="8" fill="#8fc4ff"/></svg>',
      '星星': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 24l10 22 24 4-18 16 4 24-20-12-20 12 4-24-18-16 24-4z" fill="#ffd77b" stroke="#d79d32" stroke-width="4"/></svg>',
    },
  },
  'spatial-009': {
    kind: 'shape',
    promptLabel: '选出最适合放进中间缺口的图形。',
    promptSvg: '<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg"><g fill="#8fc4ff"><rect x="20" y="20" width="50" height="50" rx="10"/><rect x="85" y="20" width="50" height="50" rx="10"/><rect x="150" y="20" width="50" height="50" rx="10"/><rect x="20" y="85" width="50" height="50" rx="10"/><rect x="150" y="85" width="50" height="50" rx="10"/><rect x="20" y="150" width="50" height="50" rx="10"/><rect x="85" y="150" width="50" height="50" rx="10"/><rect x="150" y="150" width="50" height="50" rx="10"/></g><rect x="85" y="85" width="50" height="50" rx="10" fill="#fff" stroke="#8fc4ff" stroke-width="5" stroke-dasharray="7 7"/><text x="110" y="118" text-anchor="middle" font-size="28" fill="#6a97d8">?</text></svg>',
    choiceSvgs: {
      '小圆点': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="18" fill="#ffd77b"/></svg>',
      '小方块': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="34" width="52" height="52" rx="10" fill="#8fc4ff"/></svg>',
      '小三角': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 34l28 46H32z" fill="#ff9b7b"/></svg>',
      '长条': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="26" y="50" width="68" height="20" rx="10" fill="#b39ddb"/></svg>',
    },
  },
  'spatial-012': {
    kind: 'position',
    promptLabel: '根据图里物体的位置关系，选出正确说法。',
    promptSvg: '<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg"><rect x="78" y="44" width="84" height="58" rx="12" fill="#ffd89a" stroke="#d6a256" stroke-width="5"/><circle cx="120" cy="72" r="18" fill="#7fc8ff" stroke="#4b95d1" stroke-width="5"/><rect x="60" y="110" width="120" height="18" rx="9" fill="#d6b48a"/><rect x="82" y="128" width="14" height="20" rx="6" fill="#b5835a"/><rect x="144" y="128" width="14" height="20" rx="6" fill="#b5835a"/></svg>',
  },
  'spatial-010': {
    kind: 'position',
    promptLabel: '根据左右位置关系，选出说法正确的一项。',
    promptSvg: '<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg"><circle cx="76" cy="74" r="22" fill="#7fc8ff" stroke="#4b95d1" stroke-width="5"/><rect x="126" y="46" width="54" height="54" rx="12" fill="#ffd89a" stroke="#d6a256" stroke-width="5"/></svg>',
  },
  'spatial-011': {
    kind: 'position',
    promptLabel: '观察上下位置，判断哪个物体在下面。',
    promptSvg: '<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg"><rect x="58" y="76" width="124" height="14" rx="7" fill="#d6b48a"/><rect x="78" y="88" width="12" height="40" rx="6" fill="#b5835a"/><rect x="150" y="88" width="12" height="40" rx="6" fill="#b5835a"/><circle cx="92" cy="46" r="18" fill="#8fc4ff"/><rect x="132" y="106" width="34" height="28" rx="8" fill="#ffb7d7" stroke="#d95c97" stroke-width="4"/></svg>',
  },
  'spatial-013': {
    kind: 'path',
    promptLabel: '看路线：向右一步，再向上一步。',
    promptSvg: '<svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#cfe2ff" stroke-width="4"><path d="M40 30v120M90 30v120M140 30v120M190 30v120M40 30h150M40 80h150M40 130h150M40 150h150"/></g><circle cx="65" cy="105" r="12" fill="#ffd77b"/><path d="M65 105H115V55" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  'spatial-014': {
    kind: 'path',
    promptLabel: '看路线图，判断最后停在哪个格子。',
    promptSvg: '<svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#cfe2ff" stroke-width="4"><path d="M40 30v120M90 30v120M140 30v120M190 30v120M40 30h150M40 80h150M40 130h150M40 150h150"/></g><circle cx="65" cy="105" r="12" fill="#ffd77b"/><path d="M65 105H115V55" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M101 55l14-14 14 14" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  'spatial-015': {
    kind: 'path',
    promptLabel: '看路线：先上，再右。',
    promptSvg: '<svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#cfe2ff" stroke-width="4"><path d="M40 30v120M90 30v120M140 30v120M190 30v120M40 30h150M40 80h150M40 130h150M40 150h150"/></g><circle cx="65" cy="105" r="12" fill="#ffd77b"/><path d="M65 105V55H115" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  'spatial-016': {
    kind: 'direction',
    promptLabel: '顺时针转一格后，箭头会朝哪里？',
    promptSvg: '<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><circle cx="84" cy="70" r="26" fill="#eef7ff" stroke="#9fc8ff" stroke-width="4"/><path d="M84 92V42" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M62 62l22-22 22 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M146 54a32 32 0 1 1-1 32" fill="none" stroke="#ffb07c" stroke-width="8" stroke-linecap="round"/><path d="M150 42l14 20-24 2" fill="#ffb07c"/></svg>',
    choiceSvgs: {
      '⬅️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M86 60H34" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M54 38L24 60l30 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '⬆️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 86V34" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M38 54l22-30 22 30" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '➡️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M34 60h52" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M66 38l30 22-30 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '⬇️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 34v52" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M38 66l22 30 22-30" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
  },
  'spatial-017': {
    kind: 'direction',
    promptLabel: '转到相反方向后，箭头会朝哪里？',
    promptSvg: '<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="16" width="188" height="88" rx="24" fill="#eef7ff" stroke="#9fc8ff" stroke-width="4"/><path d="M168 60H80" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M100 38L64 60l36 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  'spatial-018': {
    kind: 'direction',
    promptLabel: '箭头继续顺时针转，会变成什么方向？',
    promptSvg: '<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><circle cx="84" cy="70" r="26" fill="#eef7ff" stroke="#9fc8ff" stroke-width="4"/><path d="M56 70h56" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M92 48l30 22-30 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M146 54a32 32 0 1 1-1 32" fill="none" stroke="#ffb07c" stroke-width="8" stroke-linecap="round"/><path d="M150 42l14 20-24 2" fill="#ffb07c"/></svg>',
    choiceSvgs: {
      '⬅️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M86 60H34" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M54 38L24 60l30 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '⬆️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 86V34" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M38 54l22-30 22 30" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '➡️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M34 60h52" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M66 38l30 22-30 22" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '⬇️': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 34v52" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/><path d="M38 66l22 30 22-30" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
  },
  'spatial-019': {
    kind: 'mirror',
    promptLabel: '看镜子里的手势，判断看起来举起的是哪只手。',
    promptSvg: '<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><path d="M110 18v100" stroke="#82b6ff" stroke-width="8" stroke-dasharray="10 10"/><circle cx="156" cy="48" r="16" fill="#ffd7b1"/><path d="M156 68v38M156 78l-16 18M156 78l18-28" fill="none" stroke="#7a8bb8" stroke-width="8" stroke-linecap="round"/></svg>',
  },
  'spatial-020': {
    kind: 'mirror',
    promptLabel: '选出左边图形照镜子后的样子。',
    promptSvg: '<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="20" width="70" height="90" rx="18" fill="#8fc4ff"/><path d="M110 18v98" stroke="#82b6ff" stroke-width="8" stroke-dasharray="10 10"/><path d="M58 38c-18 8-28 22-28 40s10 32 28 40" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/></svg>',
    choiceSvgs: {
      '◗': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M62 24c18 8 28 22 28 40s-10 32-28 40" fill="none" stroke="#4d78c9" stroke-width="12" stroke-linecap="round"/></svg>',
      '◣': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M28 26L92 94H28z" fill="#8fc4ff" stroke="#4d78c9" stroke-width="5"/></svg>',
      '△': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 28l30 52H30z" fill="#ffcf73" stroke="#d79d32" stroke-width="5"/></svg>',
      '○': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="30" fill="none" stroke="#4d78c9" stroke-width="10"/></svg>',
    },
  },
  'spatial-024': {
    kind: 'shape',
    promptLabel: '看门框图，选出最适合补在中间的一块。',
    promptSvg: '<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="24" width="48" height="72" rx="12" fill="#8fc4ff"/><rect x="142" y="24" width="48" height="72" rx="12" fill="#8fc4ff"/><rect x="88" y="24" width="44" height="72" rx="12" fill="#fff" stroke="#8fc4ff" stroke-width="5" stroke-dasharray="7 7"/><text x="110" y="70" text-anchor="middle" font-size="28" fill="#6a97d8">?</text></svg>',
    choiceSvgs: {
      '🔺': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 32l28 48H32z" fill="#ff9b7b"/></svg>',
      '⬜': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="26" width="52" height="68" rx="12" fill="#8fc4ff"/></svg>',
      '⚪': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="24" fill="#ffd77b"/></svg>',
      '➖': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="52" width="72" height="16" rx="8" fill="#b39ddb"/></svg>',
    },
  },
  'spatial-021': {
    kind: 'mirror',
    promptLabel: '照镜子后，左边的小星星会跑到哪一边？',
    promptSvg: '<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><path d="M110 18v100" stroke="#82b6ff" stroke-width="8" stroke-dasharray="10 10"/><path d="M70 44l8 16 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2z" fill="#ffd77b" stroke="#d79d32" stroke-width="4"/><path d="M152 98V54" stroke="#78b06f" stroke-width="8" stroke-linecap="round"/><circle cx="152" cy="48" r="18" fill="#9edb90"/></svg>',
  },
  'spatial-022': {
    kind: 'shape',
    promptLabel: '再补一块，看看最像哪种图形。',
    promptSvg: '<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="34" width="38" height="38" rx="8" fill="#8fc4ff"/><rect x="82" y="34" width="38" height="38" rx="8" fill="#8fc4ff"/><rect x="134" y="34" width="38" height="38" rx="8" fill="#8fc4ff"/><rect x="82" y="78" width="38" height="28" rx="8" fill="#fff" stroke="#8fc4ff" stroke-width="5" stroke-dasharray="7 7"/></svg>',
    choiceSvgs: {
      '三角形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 28l30 52H30z" fill="#ffb07c"/></svg>',
      '长方形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="36" width="72" height="48" rx="10" fill="#8fc4ff"/></svg>',
      '圆形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="28" fill="#ffd77b"/></svg>',
      '星形': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 24l10 22 24 4-18 16 4 24-20-12-20 12 4-24-18-16 24-4z" fill="#ffd77b" stroke="#d79d32" stroke-width="4"/></svg>',
    },
  },
  'spatial-023': {
    kind: 'shape',
    promptLabel: '保持图案一致，选出缺失的图形。',
    promptSvg: '<svg viewBox="0 0 220 100" xmlns="http://www.w3.org/2000/svg"><path d="M42 72l24-40 24 40z" fill="#ffb07c" stroke="#de7c48" stroke-width="5"/><path d="M96 72l24-40 24 40z" fill="#ffb07c" stroke="#de7c48" stroke-width="5"/><rect x="152" y="26" width="44" height="50" rx="10" fill="#fff" stroke="#8fc4ff" stroke-width="5" stroke-dasharray="7 7"/><text x="174" y="60" text-anchor="middle" font-size="26" fill="#6a97d8">?</text></svg>',
    choiceSvgs: {
      '⚪': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="24" fill="#ffd77b"/></svg>',
      '🔺': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M60 30l28 50H32z" fill="#ffb07c" stroke="#de7c48" stroke-width="5"/></svg>',
      '⬜': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="34" width="52" height="52" rx="10" fill="#8fc4ff"/></svg>',
      '➖': '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="24" y="52" width="72" height="16" rx="8" fill="#b39ddb"/></svg>',
    },
  },
  'spatial-025': {
    kind: 'position',
    promptLabel: '观察上下关系，判断谁更靠近上方。',
    promptSvg: '<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg"><path d="M120 118V70" stroke="#78b06f" stroke-width="10" stroke-linecap="round"/><circle cx="120" cy="56" r="22" fill="#9edb90"/><circle cx="88" cy="34" r="14" fill="#8fc4ff"/><circle cx="152" cy="122" r="16" fill="#ffb7d7"/></svg>',
  },
  'spatial-026': {
    kind: 'position',
    promptLabel: '观察前后关系，判断物体更靠哪边。',
    promptSvg: '<svg viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg"><rect x="70" y="44" width="98" height="54" rx="14" fill="#d6b48a"/><rect x="86" y="98" width="14" height="26" rx="6" fill="#b5835a"/><rect x="138" y="98" width="14" height="26" rx="6" fill="#b5835a"/><rect x="42" y="62" width="32" height="26" rx="8" fill="#7fc8ff"/></svg>',
  },
  'spatial-027': {
    kind: 'position',
    promptLabel: '看容器和架子的关系，判断正确位置。',
    promptSvg: '<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg"><rect x="84" y="40" width="72" height="54" rx="12" fill="#ffd89a" stroke="#d6a256" stroke-width="5"/><rect x="110" y="58" width="22" height="22" rx="6" fill="#8fc4ff"/><rect x="54" y="110" width="132" height="16" rx="8" fill="#d6b48a"/></svg>',
  },
  'spatial-028': {
    kind: 'path',
    promptLabel: '观察路线：上、上、右。最后在起点的哪个方向？',
    promptSvg: '<svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#cfe2ff" stroke-width="4"><path d="M40 30v120M90 30v120M140 30v120M190 30v120M40 30h150M40 80h150M40 130h150M40 150h150"/></g><circle cx="65" cy="135" r="12" fill="#ffd77b"/><path d="M65 135V85V35H115" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M101 21l14 14-14 14" transform="translate(0 0) rotate(0 115 35)" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  'spatial-029': {
    kind: 'path',
    promptLabel: '看路线：右、右、下。',
    promptSvg: '<svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#cfe2ff" stroke-width="4"><path d="M40 30v120M90 30v120M140 30v120M190 30v120M40 30h150M40 80h150M40 130h150M40 150h150"/></g><circle cx="65" cy="55" r="12" fill="#ffd77b"/><path d="M65 55H165V105" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  'spatial-030': {
    kind: 'path',
    promptLabel: '看路线：左、左、上。',
    promptSvg: '<svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#cfe2ff" stroke-width="4"><path d="M40 30v120M90 30v120M140 30v120M190 30v120M40 30h150M40 80h150M40 130h150M40 150h150"/></g><circle cx="165" cy="105" r="12" fill="#ffd77b"/><path d="M165 105H65V55" fill="none" stroke="#4d78c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
}