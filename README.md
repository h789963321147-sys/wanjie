# 萬劫

隨機生成的修仙大世界，一個網頁就能玩。作者 紫蓮樺。

這是一個試作，作者自己玩過以後覺得不好玩，原因寫在 [檢討.md](檢討.md)。歡迎玩過以後來挑毛病。

**玩：** <https://h789963321147-sys.github.io/wanjie/>，或下載 `docs/index.html`，用瀏覽器打開。手機、電腦都可以，存檔只在你自己的瀏覽器裡。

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

## 授權

程式和文字用 MIT 授權。字型和其他人的東西見 [THIRD_PARTY.md](THIRD_PARTY.md)。
