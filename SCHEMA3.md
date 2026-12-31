# 流年事件、小劫、口氣 三類的格式（段落、s、bg、c、fx 的規矩同 SPEC.md、SCHEMA.md；口氣與長度照 NOVEL.md，NOVEL.md 最大）

## 辛、流年事件 `const EV_A=[…]`（B、C、D 同）
每年搖籤筒會掉出三支籤，一支就是一件事。第一版的 src/event.js 有 166 件，玩家說「講話很AI，很解很累」，句句是冷笑話，要全部換掉。可以拿舊事件的點子來改，但要重寫成一件**看得懂、有來有往、選了真的會怎樣**的事，舊的句子一句都不要留。
{id:'a01', k:'cult', t:'標題（6 字內）', tease:'籤面上那句，14 字內，一看就知道是什麼事', civ:'e|w|any', bg, r:[最低境界, 最高境界] 0..9, who:'friend|lover|mate|foe|master|disciple|child|strong|weak|stranger'（沒有對象就不要寫）, once:1（只會遇到一次的才寫）, p:[四到八段，130–220 字，有對象的話要有對話，s 用 'who'], c:[二到四個選項]}
- 要有大有小：三分之一是日常的事，三分之一會改變你跟一個人的關係，三分之一會牽動 {國}、天下、或你的一生（fx 用 merit、army、mo、kalpa、grudge、save、life…）。
- 境界要分散：0–2（小人物，什麼都怕）、3–5（一方人物，別人怕你）、6–8（大能，一動就是幾萬人的事），各佔三分之一左右。
- civ 大部分 any；寫明 e 或 w 的，氣味要對（東：宗門、丹藥、妖、陰差、皇帝；西：教團、領主、女巫、騎士、鍊金）。
- 用到 {人}{其}{派} 就一定要有 who。對象是成年人；child 是自己的孩子或撿到的孩子，只寫親情。
- 類別：cult 修練、luck 奇遇、acc 意外、lazy 偷懶、bless 有人罩你、love 情、feast 酒肉應酬、duel 比武、foe 仇家、world 世事。

## 壬、小劫與零散的話 new/trial.js
const TRIALS=[24 個 {id, n:'劫名', q:'引文（真的）', src:'出處', lv:[0..3, 0..4], need:選填 'master|mate|lover|friend', civ:'any', bg, p:[三到六段，100–200 字], c:[三個檢定選項]}]  前三次突破（練氣→築基→金丹→元嬰）用的小劫。src/event.js 裡的 TRIALS 有 28 個，九難十魔的 n、q、src 已經核對過，可以沿用；內文全部照 NOVEL.md 重寫，失敗的 no.fx 要有 qi 負數，可以有 inj、risk。
const YEARS=[十組，依序是 比肩 劫財 食神 傷官 偏財 正財 七殺 正官 偏印 正印，每組 4 句]  年初的一句話，白話講今年容易遇到什麼事、要小心什麼。
const DAYM=[甲乙丙丁戊己庚辛壬癸 十句]  你這個日主是什麼樣的人，白話，準一點。
const FALL={cult:[6],lazy:[4],acc:[6],luck:[6],bless:[4],love:[6],feast:[4],duel:[6],foe:[6],world:[6]}  沒抽的籤落到別人頭上，每條是 [句子, 結果]，句子裡用 {人}，結果 'up'|'hurt'|'dead'|''。一看就懂誰怎麼了。
const DRIVE={qi:[4],war:[4],love:[4],fame:[4],stone:[4],book:[4],revenge:[4],peace:[4],care:[4],fun:[4]}  認識的人今年在幹嘛，用 {人}。
const SIT=[[練氣築基時閉關 6 條],[金丹到化神 6 條],[更高 6 條]]  一條就是一段。
const MSG={walk,join,nojoin,buy,beg,nobeg,steal,nosteal,dig,nodig,bow,unite,nounite,chat,gift,disc,vow,novow,found,own,noown,swap}  每種 4 條，用 {派}{人}{其}，意思看 src/text.js 同名的那一組，全部重寫。注意現在是「同一部經、不同派的講法」，不是「同一句經」。
const PERK_T={more,nap,skin,grudge,face,calm,bone,nose,eye,shake,kin,root,long,coin,storm,thread}  每個 {n:'名字', d:'白話講有什麼用'}，用處照 src/text.js 的 PERK，不要改效果。
const LAW_T={long,calm,kin,lot,mild,rich,wild}  每個 {n, d, t:'你寫下這條規矩時的一段'}，效果照 src/text.js 的 LAW。

## 癸、路人的口氣 new/folk.js
const VOICE=[東 14 種, 西 10 種]，每種 {n:'一句話形容這種人', cv:'e|w', hi:[4], warm:[4], cold:[4], win:[3], lose:[3], love:[4], part:[3], die:[3], busy:[5], war:[3]}  天下幾百個路人各有一種口氣。要像真的會遇到的人：碎嘴的、兇的、客氣過頭的、講話很衝的、愛哭窮的、好為人師的、老江湖、書呆子、膽小鬼、軍人……一句話就聽得出是哪一種，但都講得懂。不要用「每句都打同一種比方」這種把戲。
const QUIRK=[70 條]  這個人的一個習慣或特點，白話一句，可以用 {其}。要讓人對他有印象，不要硬可愛。
const OBSESS=[48 個 {t:'他這輩子想做的事（短）', d:'為什麼，兩句話講清楚', drive:'qi|war|love|fame|stone|book|revenge|peace|care|fun'}]
const SPLITS=[40 條]  一個流派為什麼會分家，一句話講清楚（爭講法、爭掌門、爭錢、爭人、救不救人……）。
const BEAST=[20 種 {n:'狐', d:'這種妖的特點，白話', fx:{bone|life|charm|luck|heart 其中一兩項 -1..2（life 可到 4）}}]  出生選妖獸時挑的。
const DEVA={n:'天人', d:'一句', p:[3 段]}  隱藏出身：從上面掉下來的，記得一點點上面的事。
