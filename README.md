# 萬劫

隨機生成的修仙大世界，一個網頁就能玩。作者 紫蓮樺。

A browser game set in a randomly generated xianxia world, where every life starts under a different sky. In Chinese (Traditional and Simplified).

[![直接玩](https://img.shields.io/badge/%E7%9B%B4%E6%8E%A5%E7%8E%A9-%E6%89%93%E9%96%8B%E7%B6%B2%E9%A0%81%E5%B0%B1%E5%A5%BD-9e2a1c?style=flat-square)](https://h789963321147-sys.github.io/wanjie/)
[![Python 3.12+](https://img.shields.io/badge/python-3.12%2B-3776ab?style=flat-square&logo=python&logoColor=white)](requirements.txt)
![JavaScript](https://img.shields.io/badge/javascript-%E6%B2%92%E6%9C%89%E7%94%A8%E6%A1%86%E6%9E%B6-f7df1e?style=flat-square&logo=javascript&logoColor=black)
[![程式 MIT](https://img.shields.io/badge/%E7%A8%8B%E5%BC%8F%E5%92%8C%E6%96%87%E5%AD%97-MIT-green?style=flat-square)](LICENSE)
[![頭像 CC BY-NC-SA 4.0](https://img.shields.io/badge/%E9%A0%AD%E5%83%8F-CC%20BY--NC--SA%204.0-lightgrey?style=flat-square)](THIRD_PARTY.md)
![最近更新](https://img.shields.io/github/last-commit/h789963321147-sys/wanjie?style=flat-square&label=%E6%9C%80%E8%BF%91%E6%9B%B4%E6%96%B0)

[![首頁](.github/images/cover.jpg)](https://h789963321147-sys.github.io/wanjie/)

這是一個試作，作者自己玩過以後覺得不好玩，原因寫在 [檢討.md](檢討.md)。歡迎玩過以後來挑毛病。

**玩：** <https://h789963321147-sys.github.io/wanjie/>，或下載 `docs/index.html`，用瀏覽器打開。手機、電腦都可以，存檔只在你自己的瀏覽器裡。

| 投胎：選身世和長相 | 遇到事情，自己選怎麼做 |
| --- | --- |
| ![投胎](.github/images/birth.jpg) | ![選擇](.github/images/story.jpg) |

## 裡面有什麼

- 東西兩方的天下，八種勢力，每次開局都不一樣
- 主線十四章，三十六個有名有姓的人
- 會動的大戰
- 死了可以在同一個天下再投一次胎

注意：BIBLE.md、PLAN.md 和 new/ 裡有全部的劇情底牌。

## 自己改

```
new/       文字內容
src/       規則、地圖、戰場、畫面
v1/        第一版
python3 build.py            # 組成 docs/index.html
python3 tests/play.py 5     # 自動玩五輩子抓錯（需要 playwright 和 Chrome）
```

只跑 `build.py` 用 Python 3.8 以上就行，不用裝套件。測試和 `tools/` 需要 **Python 3.12 以上**（用 3.13 測試過）：

```
pip install -r requirements.txt     # 安裝套件
playwright install chromium         # 測試用的瀏覽器，已經有 Chrome 就不用
```

## 授權

程式和文字用 MIT 授權。圖不在內：頭像是 CC BY-NC-SA 4.0，不能商用。圖、字型和其他人的東西見 [THIRD_PARTY.md](THIRD_PARTY.md)。
