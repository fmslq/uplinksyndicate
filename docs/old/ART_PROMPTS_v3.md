# ART_PROMPTS v3 — единый стиль для всех картинок UPLINK SYNDICATE

**Зачем v3.** То, что сейчас в игре, нарисовано кодом: это каркас и заглушки, а не финальный вид. Финальную картинку дадут изображения из генератора (Midjourney, GPT-image, Flux, Ideogram и т.п.), код встраивает их по id и рисует поверх всё живое: туман, маркеры, фигурку, проценты, текст, анимации.
Главная проблема генераторов: 200 картинок из 200 запросов выходят в 200 разных стилях. Поэтому v3 устроен так:
1. **STYLE LOCK** — один и тот же блок стиля, слово в слово, в начале **каждого** промпта. В нём только стиль: палитра, линия, рендер, свет, фактура. Никакого содержания.
2. **Камера** — одна строка из 6 фиксированных вариантов, по типу картинки.
3. **Содержание** — меняется от картинки к картинке.
4. **NEGATIVE** — один и тот же список запретов.
5. **Эталон стиля** — сначала делается одна картинка-эталон, и все остальные генерируются **с ней как референсом стиля**.

Старые версии: `docs/old/ART_PROMPTS_v2.md` (острова, до перехода на город).

---

## 1. STYLE LOCK (копировать в начало каждого промпта без изменений)
```
UPLINK SYNDICATE house style: hand-painted 2D game illustration, cassette-futurism noir, 1980s analog technology in a rain-soaked corporate megacity. Confident dark ink linework, medium weight, slightly broken at the light side. Soft cel shading in 3 value steps, painterly gouache texture inside shapes, visible but fine brush grain. Limited palette: near-black teal shadows (#050505, #0a0d0a, #10201c), warm amber key light (#ffc400) from lamps and windows, acid green (#39ff14) only for screens and signals, magenta neon (#ff2bd6) as rare secondary accent, warning red (#ff1f3d) only for danger, rusty metal (#a4471f, #8a7a66), old paper (#d8ccb0). Every light has a visible source. Thin cyan-green rim light on silhouettes, light volumetric haze, subtle film grain, strong readable silhouettes, high contrast between light pools and shadow.
```
**Что держит стиль (не менять между картинками):** палитра с hex, «3 value steps», «gouache texture», тип линии, «every light has a visible source», плёночное зерно. Если хочется «сделать район теплее», меняется **содержание** (больше фонарей), а не блок стиля.

## 2. NEGATIVE (в конец каждого промпта; в Midjourney — после `--no`)
```
no text, no letters, no numbers, no logos, no watermark, no UI, no frame, no photorealism, no 3D render look, no glossy plastic, no anime big eyes, no chibi (except caller sprite), no pastel colors, no daylight blue sky, no lens flare spam, no blur, no space, no planets, no stars field
```
«no space, no planets» обязательно: игра про город, не про космос (DECISIONS §24).

## 3. Камеры (одна строка на картинку)
| Код | Для чего | Строка |
|---|---|---|
| CAM-MAP | карта города, районы сверху | `orthographic top-down view tilted 50 degrees, no perspective distortion, even detail across the whole image` |
| CAM-DIST | район вблизи, деталь района | `high 3/4 aerial view, 35 degrees, slight perspective, foreground props at bottom edge` |
| CAM-SCENE | панели сюжета, арены боссов, база | `cinematic wide shot, eye level, 35mm lens, rule of thirds, deep background` |
| CAM-PORT | портреты боссов, продавца, Звонаря | `waist-up portrait, 3/4 view, 85mm lens, character centered, plain dark background with soft amber rim` |
| CAM-ITEM | предметы базы и магазина, косметика | `single object, 3/4 product view from slightly above, centered, isolated on flat #0a0d0a background, soft contact shadow` |
| CAM-ICON | гербы, иконки | `flat frontal view, perfectly centered, symmetric, isolated on transparent background` |

## 4. Процесс (по шагам, это важнее самих промптов)
1. **Эталон стиля.** Сгенерировать промпт `E1` (гараж Звонаря, §5). Делать вариации, пока картинка не станет «той самой». Сохранить как `assets/style/style_master.png`. Это главный файл всего арта.
2. **Проверка эталона по чек-листу (§12).** Если палитра уехала, поправить картинку руками (кривые, цвет), а не промпт.
3. **Все остальные картинки — с эталоном как референсом стиля:**
   - **Midjourney v6/v7:** `--sref <url эталона> --sw 250 --style raw --stylize 100`. Персонажам дополнительно `--cref <url листа персонажа> --cw 80`. Можно зафиксировать `--seed`.
   - **GPT-image / ChatGPT:** приложить эталон и написать первой строкой: `Match the art style of the attached image exactly: same linework, palette, shading and texture. Only the content changes.`
   - **Nano Banana (Gemini):** приложить эталон и первой строкой написать: `Keep the exact art style of the reference image: same linework, palette, shading and texture.` Для правки куска карты — `Redraw this fragment larger and more detailed, keep composition and colors.`
   - **Flux / Stable Diffusion:** IP-Adapter (style) с весом 0.6–0.8 на эталон, тот же seed, тот же sampler.
   - **Ideogram / Leonardo:** Style Reference на эталон, сила максимальная.
4. **Листы персонажей до сцен.** Сначала лист Звонаря (§6.1), Гудка (§6.2) и продавца Лома (§9). Потом все сцены с ними — с этими листами как референсом персонажа.
5. **Пакетами по 4–6 картинок одного типа** за один заход, не вперемешку. Пакет сравнивать рядом с эталоном.
6. **Чужие картинки, гербы и надписи не копируем.** Референсы из `docs/refs/` — только принципы (композиция, свет), не стиль конкретного художника.
7. **Текста на картинках нет никогда.** Названия, цифры, подписи рисует игра.

---

## 5. Эталон стиля
**E1 — гараж Звонаря (база стадии 1), 2560×1440:**
`<STYLE LOCK> <CAM-SCENE> interior of a tiny garage on the edge of a junkyard at night, rain on a small window, one bare light bulb on a wire, a desk made of an old door on two barrels, an old CRT monitor glowing acid green with a simple oscilloscope line on the screen, a rotary telephone and a coiled cord, cassette tapes, a rusty diesel generator in the corner, piles of scrap outside the open gate, puddles reflecting amber light <NEGATIVE>`
Почему гараж: в нём есть всё, что встретится потом (ржавчина, ЭЛТ-зелень, янтарная лампа, дождь, тёмная бирюза). Если стиль держится здесь, он удержится везде.

---

## 6. Персонажи

### 6.1 Холодный Звонарь (игрок) — лист персонажа, 2048×1024
`<STYLE LOCK> character turnaround sheet, the same character shown front, 3/4, side and back, full body, neutral pose, plain #0a0d0a background: a lean courier in a long dark coat with rolled sleeves, an old telephone handset on a coiled cord slung over the shoulder like a weapon, small green-glowing visor over the eyes, worn sneakers, utility belt with cassette pouches, gloves with cut fingers <NEGATIVE>`
Потом с `--cref` на этот лист:
- `caller` на карте, 512×512, прозрачный фон, 4 направления × 3 кадра (стоит, шаг левой, шаг правой) + 1 кадр «поднимает трубку над головой» (захват района). Тут единственное место, где разрешён `small stylized proportions, 3 heads tall` (и убрать `no chibi` из NEGATIVE).
- Портрет для сцен (CAM-PORT), 3 состояния: спокойный, звонит (трубка у уха), победа.

### 6.2 Гудок (проводник, живёт в ЭЛТ) — 1024×1024, 6 состояний
`<STYLE LOCK> <CAM-ITEM> an old beige CRT monitor with a curved glass screen, on the screen a face drawn only by glowing acid-green oscilloscope lines: two short horizontal lines for eyes and one waveform line for a mouth, scanlines, slight screen curvature glow, a sticker and a crack on the plastic case, expression: <состояние> <NEGATIVE>`
Состояния: `neutral, calm flat waveform` · `talking, waveform mouth open` · `sarcastic, one eye-line raised` · `happy, waveform smiling arc` · `worried, eye-lines tilted, jittery wave` · `whisper, very dim screen, thin quiet line` (база обесточена, Nobody).
*Код может рисовать лицо сам поверх пустого экрана* — тогда нужен один кадр `screen empty, only scanlines glow` (оптимально: корпус картинкой, лицо кодом, так оно анимируется).

---

## 7. Карта города КОНГЛОМЕРАТ (R2)
Слои и размеры — ART_BIBLE «Карта мира R2». Положения районов — `NODES` в `core/mapstate.js`, контуры — `cellD(n)` в `art/world.js`. Проще подогнать `NODES` под удачную картинку, чем перегенерировать картинку.

**M1 — весь город (`world-bg`), 3600×2400:**
`<STYLE LOCK> <CAM-MAP> one huge dense cyberpunk city-state seen from above, a single continuous territory without empty gaps, districts packed edge to edge and divided only by avenues, walls and a river. Bottom-left: a junkyard and rusty factories on low ground, separated from the city by a dark river flowing from a bay at the bottom. Middle: container port, a lantern night market, office blocks, a chrome plaza, glass downtown towers, one black-gold bank spire. Upper right: a raised plateau above a layer of smog with luxury towers, an airport-shipyard ring, a giant ground uplink antenna station, and on the highest point a single tower with a red beacon. One winding main road climbs from the junkyard to the tower. Thousands of tiny lit windows, wet streets, smog in the lowlands <NEGATIVE>`
Что важно: «single continuous territory», «no space». Высота растёт от левого низа к правому верху. Если генератор упрямо рисует острова, добавить `aerial city map, like a city plan painted by hand`.

**M2 — районы по одному (`dist-1…12`), 1600×1600, затем вырезать по контуру.** Шаблон:
`<STYLE LOCK> <CAM-MAP> one district of a dense cyberpunk city seen from above, the district fills the whole image edge to edge with streets continuing beyond the borders, a small empty square in the center for a marker, the landmark: <достопримечательность>, district mood: <настроение> <NEGATIVE>`
| # | Район | Достопримечательность (EN) | Настроение (EN) |
|---|---|---|---|
| 1 | Scrapyard | mountains of rusty scrap and a giant magnet crane, a single lit garage | rust, puddles, one warm window |
| 2 | Industrial Zone | three smokestacks and a hydraulic press hall | orange furnace glow, steam |
| 3 | Neon Docks | harbor cranes and stacked shipping containers lit by magenta neon | wet magenta reflections, canals |
| 4 | Night Market | rows of paper lanterns and tent stalls under a highway | amber lanterns, crowds of tiny lights |
| 5 | Commercial Hub | a mall with a glass dome and office blocks | cold blue office light |
| 6 | Chrome Plaza | a mirror plaza with a giant chrome fountain sculpture | silver, reflections |
| 7 | Cyber-Downtown | dense glass skyscrapers with holographic billboards (no text) | gold and black, holograms |
| 8 | Financial Spire | one black and gold bank spire with a vault at its base | gold, heavy shadows |
| 9 | Sky District | luxury towers on a plateau above a smog layer, sky bridges | clouds below, cold gold |
| 10 | Airport Ring | a ring-shaped airport and shipyard with hangars and runways | cyan runway lights |
| 11 | The Station | a giant ground uplink dish station with a cable rising into the clouds | acid green signal lights, silence |
| 12 | The Summit | the highest tower of the city with a red beacon, a lone office on top | white gold, red beacon |

**M3 — деталь района (уровень 3), 12 штук, 2560×1440:** `<STYLE LOCK> <CAM-DIST> a street of <район>, <достопримечательность> in the back, a road from left to right with 3 empty spots for flags, props: <настроение> <NEGATIVE>`.

**M4 — гербы `crest-1…12`, 1024×1024:** `<STYLE LOCK> <CAM-ICON> heraldic emblem of a city district, cut metal shield with a riveted rim, one bold symbol: <символ>, colors: <цвета> <NEGATIVE>`. Символы и цвета — те же, что в v2 §4 (шестерня в цепи, молот и труба, неоновый якорь, фонарь, купол с монетой, зеркальный ромб, катана на микросхеме, шпиль с ключом, облако с колонной, кольцо с самолётом, тарелка-антенна, корона над башней). *Изменено:* 10 — самолёт вместо ракеты, 11 — тарелка вместо «глаза-антенны» (город, не космос).

**M5 — карта на столе базы, 2560×1440:** `<STYLE LOCK> <CAM-SCENE> top of a dark wooden table under a single lamp, an unfolded blank paper city map (no drawings), old phone, coffee mug, ashtray at the edges <NEGATIVE>`.

---

## 8. Боссы (R3), 12 × (портрет 3 состояния + арена)
Портрет: `<STYLE LOCK> <CAM-PORT> <внешность>, expression: <состояние> <NEGATIVE>`, состояния `smug` · `angry, hit` · `defeated`. 1536×1536.
Арена: `<STYLE LOCK> <CAM-SCENE> boss arena: <арена>, empty center stage for the fight, dramatic top light <NEGATIVE>`. 2560×1440.
| # | Босс | Внешность (EN) | Арена (EN) |
|---|---|---|---|
| 1 | Король Свалки | huge man in armor made of old fridge doors, crown of bent forks, scrap cape | throne of scrap under a magnet crane |
| 2 | Начальник Смены Ржавый | foreman with hydraulic pistons instead of arms, hard hat, clipboard welded to his wrist | press hall with a red shift-plan board |
| 3 | Контрабандист | slim smuggler in a glowing magenta mask that changes faces, long raincoat | container maze on a wet pier |
| 4 | Хозяин Ночного Рынка | merchant with many mechanical arms each holding a phone on hold, lantern hat | crossroad of lantern stalls |
| 5 | Менеджер по Продажам Всего | salesman with an impossibly wide smile of 40 teeth, shiny suit, headset | glass meeting room with a pitch screen (no text) |
| 6 | Хромированный Лоббист | man made of polished chrome reflecting everything, pocket watch, calendar in hand | chrome fountain plaza |
| 7 | Киберсамурай-Аудитор | samurai in black-gold armor with a katana made of a paper audit trail and a monocle scanner | top floor of a glass tower, holograms |
| 8 | Банкир-призрак | translucent ghost banker in a bowler hat, chains of paper receipts, vault key | inside a giant round vault door |
| 9 | Барон Облаков | aristocrat standing on a cloud platform, weather vane cane, looks down at the viewer | sky bridge above the smog |
| 10 | Адмирал Эфира | admiral in an air traffic control coat, headset, silent radar screens on epaulettes | control tower at night over runways |
| 11 | ARCHON | faceless AI made of cables and dishes, one green eye-dish, hanging from the uplink cable | uplink station hall with giant dish |
| 12 | Председатель Совета | old chairman in a white-gold suit, back turned, an unplugged phone on the desk | lone office at the top of the tower, red beacon outside |

## 9. Чёрный Рынок и продавец (R4)
**Лом** (продавец): `<STYLE LOCK> <CAM-PORT> a stocky one-eyed junk dealer with a welding mask pushed up, apron full of tools, a parrot made of scrap on the shoulder, half-smile, expression: <welcoming / haggling / closed> <NEGATIVE>`.
Лавка: `<STYLE LOCK> <CAM-SCENE> a hidden black market stall in a tunnel under the city, shelves with odd tech, one amber lamp, magenta neon sign without letters, empty counter in front <NEGATIVE>`.

## 10. База (R4), 4 стадии × пустой интерьер
Интерьеры рисуются **пустыми**: предметы игра ставит в слоты сверху (36 + 7 слотов `BASE_SLOTS`). Поэтому на стадиях только пол, стены, окна и свет.
`<STYLE LOCK> <CAM-SCENE> empty interior of <стадия>, no furniture, clear floor and walls, window with the city at night <NEGATIVE>`:
1 Гараж — `a junkyard garage` (см. E1, но пустой) · 2 Лофт — `a loft inside stacked shipping containers in the docks` · 3 Офис — `a corporate office floor in downtown with panoramic windows` · 4 Башня — `a penthouse at the top of a tower above the clouds`.

## 11. Предметы базы (36) и косметика (7), 1024×1024
Шаблон: `<STYLE LOCK> <CAM-ITEM> <предмет EN> <NEGATIVE>`. Лор и русские названия — `story/items.js`, строки EN — там же в поле `art`. Карточку (рамку, название, цену, эффект) рисует код в стиле Inscryption/Hearthstone, картинка только в окне карточки.

## 12. Сюжетные панели (R5)
Шаблон: `<STYLE LOCK> <CAM-SCENE> <содержание панели> <NEGATIVE>`, 2560×1440. Содержание каждой панели — поле `art` в `story/scenes.js` (пролог, заход каждого района, захват, финал).

## 13. Чек-лист приёмки картинки
- Положить рядом с эталоном: та же линия, та же фактура, те же 3 тона тени?
- Цвета: пипеткой самые тёмные места ≈ #050505–#10201c, свет ≈ янтарь. Нет пастели и голубого дневного неба.
- У каждого источника света есть видимый источник.
- Нет текста, букв, цифр, логотипов (даже «псевдобукв»). Если есть — замазать или перегенерировать.
- Для карты: нет пустоты и «космоса» между районами.
- Размер и прозрачность как в таблице, формат WebP или PNG до 1,5 МБ.

## 14. Куда класть (код подхватит по имени)
`assets/style/style_master.png` · `assets/map/world.png` · `assets/map/d01…d12.png` · `assets/map/x01…x12.png` · `assets/map/crest01…12.png` · `assets/map/caller_<dir>_<frame>.png` · `assets/map/table.png` · `assets/chars/guide_<state>.png` · `assets/chars/caller_<state>.png` · `assets/boss/b01_<state>.png`, `assets/boss/arena01.png` … · `assets/shop/lom_<state>.png`, `assets/shop/stall.png` · `assets/base/stage1…4.png` · `assets/items/<id>.png` (id из `SHOP_ITEMS`/`COSMETICS`) · `assets/story/<scene>_<n>.png`.
