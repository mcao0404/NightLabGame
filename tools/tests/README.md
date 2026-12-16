# 自动检查脚本

都用 Playwright 打开打包好的 index.html（`node <脚本> <index.html 的完整路径> ...`）。

- `sweep.js <html> [phone]`：第 1 到 55 层、各种房间逐层打开并清场，记录报错和每帧耗时（约 3 分钟）
- `bot.js <html> <秒数>`：机器人自己一路打下去（不会倒下），记录每层用时和画面对象数量
- `menus.js <html> [phone]`：英文下逐个打开大厅菜单，找漏翻的中文和撑出格子的字
- `inrun.js <html> [phone]`：英文下检查局内菜单（暂停、路线、背包、改装、选成果、各种房间、结算）
- `fresh.js <html> <en|zh> [phone]`：全新存档从封面走到第一局
- `final.js <新版html> <旧版html>`：通关画面是否一屏放得下；旧版存档能不能在新版接着玩
