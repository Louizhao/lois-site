# Nano Banana 出图提示词包 — 10 套女装（衣架白底）

## 用法（每件 3 步）
1. 先生成 front 正面图，直到满意（衣架/光线/留白定型）
2. 把正面图作为参考图输入，发 side 指令 → 得到同一件衣服的 45° 侧视图
3. 再发 detail 指令 → 面料细节特写
4. 导出比例统一 3:4 竖图，命名放入 assets/raw/piece-XX/

## 通用规则（每条提示词末尾都带上）
> hanging on a simple light wooden hanger against a pure white seamless studio background, no person, no props, no text, soft diffused daylight, subtle contact shadow, realistic fabric texture, high-end fashion e-commerce catalog photography, vertical 3:4 composition

## 10 件单品 · front 提示词

01 Halo — Sculptural Wool Dress
A cocoon-shaped wool dress in oatmeal beige with rounded shoulders and hidden seams, [通用规则]

02 Meridian — Tailored Trench
A sand-colored cotton trench coat with dropped shoulders and a minimal storm flap, belt loosely tied, [通用规则]

03 Undone — Draped Knit Top
A taupe merino wool knit top with a twisted draped front falling off one shoulder, [通用规则]

04 Vessel — Structured Midi Skirt
A charcoal grey flannel midi skirt with a wide cylindrical hem and exposed waistband, hanging on the hanger clips, [通用规则]

05 Whisper — Silk Slip Dress
A champagne sandwashed satin slip dress with bias cut and thin adjustable straps, liquid drape, [通用规则]

06 Anchor — Oversized Blazer
A graphite grey wool flannel oversized blazer with block shoulders and a single low button, [通用规则]

07 Dune — Cashmere Cardigan
A camel cashmere cardigan, buttonless, with hidden welt pockets, deep drape, [通用规则]

08 Ridge — Leather Trench
A brown nappa lamb leather trench coat with a high belt line and felled seams, soft matte finish, [通用规则]

09 Fold — Asymmetric Blouse
A white compact poplin blouse with one placket folded diagonally across the body and a curved hem, [通用规则]

10 Nocturne — Column Gown
An ink-black heavy crepe column gown with an open V back and floor-brushing hem, [通用规则]

## side / detail 追加指令（配合参考图使用）
- side:  Using this exact garment, same hanger, same lighting and white background: now show it rotated to a 45-degree side profile view. Keep fabric, color and details identical. Vertical 3:4.
- detail: Using this exact garment: an extreme close-up macro shot of its fabric weave, stitching and hardware detail, same lighting, white background, shallow depth of field. Vertical 3:4.

## 一致性检查清单（10 件并排挂上横杆后逐条核对）
- [ ] 衣架完全相同（浅色原木、同款金属钩）
- [ ] 白底纯净度一致（无灰度差异）
- [ ] 光位一致（左上柔光，投影方向相同）
- [ ] 服装在画面中的占比一致（约 70% 高度）
- [ ] 无模特、无文字水印、无场景元素

## 交付命名（放进 assets/raw/piece-XX/）
front.png / side.png / detail.png
（JPG 也可以，我来做抠图、统一裁切、调色、压缩 WebP）
