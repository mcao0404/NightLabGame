# 语言层（中文 / English）

游戏本体只有中文。英文是「显示层翻译」：`runtime.js` 在文字画到屏幕之前把中文换成英文，不改游戏逻辑。

- `strings.json`：从游戏里抽出的全部中文文字（`node extract.js <去掉base64的html> strings.json`，需要 `npm i acorn acorn-walk`）
- `en1.txt` … `en5.txt`：英文翻译，每行 `序号<TAB>译文`，序号对应 `strings.json`
- `build.js`：`node build.js <中文原版.html> <输出.html> <版本号>`，把对照表和 `runtime.js` 注入到 Phaser 之后
- `extra.json`：v1.2.0 之后新增文字的翻译（中文 → 英文），直接往里加
- `split.py`：把 22 MB 的单文件拆成「瘦身版 + 图片数据」方便改代码，改完再合回去
