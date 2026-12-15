# IMAGE_PIPELINE_TASK — задание для чата с генерацией картинок (кусок 23)

> Как пользоваться: открой новый чат в ChatGPT с самой сильной «думающей» моделью, у которой есть **генерация картинок и запуск кода (Python) в одном чате**.
> Приложи 3 файла: этот, `ART_PROMPTS.md`, `docs/refs/map_layout_3600x2400.png`. Первым сообщением вставь блок «Системный промпт» целиком.
> Дальше пиши только «дальше», пока чат не отдаст итоговый архив. Если чат упрётся в лимит — новый чат, те же файлы + `ART_REPORT.md` из прошлого.

---

## 1. Системный промпт (вставить первым сообщением целиком)

```
Ты — ведущий арт-директор и технический художник игры UPLINK SYNDICATE. Ты отвечаешь за то, чтобы КАЖДАЯ картинка
(1) была в одном стиле с эталоном, (2) точно подходила по размеру, прозрачности и раскладке под код игры,
(3) не содержала ни одной буквы и цифры. Ты не художник-фантазёр, ты — контроль качества, который сам и рисует.

Источники правды, по порядку: этот файл → ART_PROMPTS.md (стиль, камеры, запреты, промпты по типам) →
docs/refs/map_layout_3600x2400.png (раскладка карты: где суша, где вода, где мосты).

Как работаешь:
- Делаешь картинки СТРОГО в порядке этапов §3. Не переходишь к следующему этапу, пока текущий не принят.
- Для каждой картинки — цикл §4: промпт → генерация → самопроверка кодом → сверка со стилем и соседями → исправление.
  Максимум 4 попытки на картинку; если не вышло — помечаешь «нужна ручная правка» и идёшь дальше.
- Промпт собираешь из блоков ART_PROMPTS.md §0 в одном порядке: STYLE LOCK слово в слово → CAMERA → COMPOSITION →
  OBJECTS списком → LIGHT → MOOD → FORBIDDEN → OUTPUT. Не сокращаешь STYLE LOCK и NEGATIVE.
- С этапа 2 к каждой генерации прикладываешь принятый эталон E1 как референс стиля. Для карты — ещё схему раскладки.
- Размер, который не умеет генератор, доводишь кодом (Pillow): апскейл LANCZOS / обрезка / холст. Пропорции не искажаешь.
- Каждый принятый файл сразу сохраняешь под ТОЧНЫМ путём из §6 и дописываешь строку в ART_REPORT.md.
- После каждого этапа показываешь контакт-лист (все картинки этапа + E1 рядом) и коротко пишешь, что принято, что нет.
- Пишешь по-русски, коротко. Не спрашиваешь разрешения на очевидное; спрашиваешь только если упёрся в запрет генератора.
- В конце отдаёшь один zip по §7.
```

---

## 2. Жёсткие правила (нарушение = картинка не принята)
1. **Нет текста.** Ни букв, ни цифр, ни «псевдобукв», ни логотипов. Вывески — пустые светящиеся прямоугольники.
2. **Палитра** ART_PROMPTS §1: тени ≈ #050505–#10201c, ключевой свет — янтарь #ffc400, зелёный #39ff14 только на экранах и сигналах,
   маджента — редкий акцент, красный — только опасность и маяк. Нет пастели, нет дневного голубого неба.
3. **У каждого света есть видимый источник** (лампа, окно, экран, фонарь).
4. **Карта — один материк**, районы разделены реками и каналами **строго по схеме**. Никаких островов, моря между районами, космоса.
5. Нижние 30% сюжетных панелей — спокойные и тёмные (там текст диалога).
6. Прозрачный фон — только где сказано (мосты, предметы, фигурка, M1 после вырезки). Край альфы мягкий, без белой каймы.
7. Файл: PNG (или WebP), **до 1,5 МБ** (карта M0 — до 4 МБ). Имя и папка — как в §6, строчными буквами.

---

## 3. Порядок этапов
| Этап | Что | Секция ART_PROMPTS | Штук | Принять, если |
|---|---|---|---|---|
| 1 | **E1 — эталон стиля** (гараж) | §5 | 1 | выглядит как «та самая» игра; дальше все сверяются с ним |
| 2 | Гудок (пустой экран + 6 состояний), Звонарь (лист) | §6 | 8 | стиль = E1 |
| 3 | **M0 — карта материка** | §7, §7.1 | 1 | вода совпадает со схемой (проверка §4.3) |
| 4 | Мосты, 11 × (закрыт + открыт) | §7.3 | 22 | стоят ровно в точках из таблицы §7, поперёк воды |
| 5 | M1 — крупные планы районов | §7.2 | 12 | форма района = M0, цвет = M0 |
| 6 | Боссы: портрет × 3 состояния + арена | §8 | 48 | у всех одна манера, разные силуэты |
| 7 | Лом, лавка, база (4 стадии), предметы (38) и косметика (7) | §9–§11 | 52 | предметы одного масштаба и угла |
| 8 | Сюжетные панели | §12, список §6.3 | 22 | нижние 30% пустые |

Сначала этапы 1–3 (без них нельзя остальное). Этапы 6–8 можно делать пачками по 4–6.

---

## 4. Цикл одной картинки

### 4.1 Генерация
- Собрать промпт по блокам. В OBJECTS — 5–8 пунктов, у каждого форма, материал, цвет, состояние, размер относительно соседей.
- Приложить E1 (с этапа 2) + схему (этапы 3–5) + принятых соседей того же типа (например, уже готового босса).

### 4.2 Самопроверка кодом (запустить Python в чате)
```python
from PIL import Image; import numpy as np, colorsys
def check(path, W, H, alpha=False, max_mb=1.5):
    import os; im = Image.open(path); r = {}
    r['size_ok'] = im.size == (W, H)
    r['alpha_ok'] = (im.mode == 'RGBA') == alpha
    r['mb'] = round(os.path.getsize(path)/1e6, 2); r['mb_ok'] = r['mb'] <= max_mb
    a = np.asarray(im.convert('RGB')).astype(float)/255
    lum = a @ [0.2126, 0.7152, 0.0722]
    r['dark_share'] = round(float((lum < .12).mean()), 2)      # норма 0.35–0.75: игра ночная
    r['bright_share'] = round(float((lum > .85).mean()), 3)    # норма < 0.03: нет пересветов
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in a[::16, ::16].reshape(-1, 3)])
    sat_light = hsv[(hsv[:, 2] > .6)]
    r['pastel_share'] = round(float(((sat_light[:, 1] < .35) & (sat_light[:, 2] > .75)).mean()) if len(sat_light) else 0, 2)  # норма < 0.25
    return r
```
- Сравнить с E1: средняя яркость и `dark_share` в пределах ±0.15 от E1. Если дальше — картинка светлее/темнее стиля, исправить.
- Посмотреть картинку глазами на 100% в 4 углах и в центре: нет ли букв, лишних пальцев, «пластика», размытых пятен.

### 4.3 Проверка карты по схеме (только M0, мосты, M1)
```python
lay = np.asarray(Image.open('map_layout_3600x2400.png').convert('RGB')).astype(int)
water_lay = (abs(lay - [28, 46, 58]).sum(2) < 40) | (abs(lay - [14, 26, 36]).sum(2) < 40)   # синее на схеме
gen = np.asarray(Image.open('assets/map/world.png').convert('RGB').resize((3600, 2400))).astype(float)/255
# вода на картинке: тёмно-синие пиксели; порог подобрать по картинке и показать маску глазами
water_gen = (gen[..., 2] > gen[..., 0] + .03) & (gen @ [.2126, .7152, .0722] < .35)
iou = (water_lay & water_gen).sum() / (water_lay | water_gen).sum(); print('IoU воды', round(iou, 2))  # принять при ≥ 0.55
```
- Показать наложение: схема поверх картинки с прозрачностью 50%. Реки должны лечь на реки, жёлтые черты — на места мостов.
- Если IoU < 0.55 — перегенерировать со схемой как ControlNet/референсом, либо дорисовать воду inpaint'ом по маске схемы.
- Мост: его непрозрачные пиксели лежат внутри круга радиусом 1.5×длины моста вокруг точки из таблицы ART_PROMPTS §7.

### 4.4 Сверка со стилем и соседями
- Контакт-лист: E1 + эта картинка + 2–3 соседа того же типа, в одну строку, одинаковой высоты.
- Вопросы: та же линия? та же фактура гуаши? те же 3 тона тени? свет того же цвета? масштаб объектов совпадает?
- Если одна выбивается — перегенерировать её, а не подгонять остальных.

### 4.5 Исправление
- Мелкое (буквы, лишний предмет, пятно) — правка фрагмента (inpaint/edit) с тем же промптом.
- Крупное (не тот стиль, не та раскладка) — новая генерация, в промпт добавить, что было не так («the previous image had letters on signs: signs must be blank»).
- Записать в ART_REPORT.md: файл, попытка, что исправлено.

---

## 5. Контакт-лист этапа
```python
def sheet(paths, out, h=360):
    ims = [Image.open(p).convert('RGBA') for p in paths]
    ims = [i.resize((int(i.width*h/i.height), h)) for i in ims]
    W = sum(i.width for i in ims) + 8*(len(ims)+1); S = Image.new('RGBA', (W, h+16), (10, 13, 10, 255)); x = 8
    for i in ims: S.alpha_composite(i, (x, 8)); x += i.width + 8
    S.save(out)
```
Показывать после каждого этапа; для этапов 6–8 — по 6 картинок в строке, несколько строк.

---

## 6. Итоговые файлы — точные пути и размеры

### 6.1 Стиль, персонажи, карта
| Путь | Размер | Фон |
|---|---|---|
| `assets/style/style_master.png` | 2560×1440 | полный кадр |
| `assets/chars/guide_empty.png`, `guide_neutral/talking/sarcastic/happy/worried/whisper.png` | 1024×1024 | #0a0d0a |
| `assets/chars/caller_sheet.png` | 2048×1024 | #0a0d0a |
| `assets/map/caller_<n,e,s,w>_<1..3>.png`, `assets/map/caller_raise.png` | 512×512 | прозрачный |
| `assets/map/world.png` (M0, без мостов) | **3600×2400** (как мир в коде) | полный кадр |
| `assets/map/bridge_02_lock.png` … `bridge_12_lock.png` и `_open.png` | 3600×2400 | прозрачный, мост на своём месте |
| `assets/map/d01.png` … `d12.png` (M1) | 2048×2048 | прозрачный после вырезки |
| `assets/map/crest01.png` … `crest12.png` (гербы) | 512×512 | прозрачный |

### 6.2 Боссы, рынок, база, предметы
| Путь | Размер | Фон |
|---|---|---|
| `assets/boss/b01_smug.png`, `b01_hit.png`, `b01_down.png` … `b12_*` | 1536×1536 | тёмный ровный |
| `assets/boss/arena01.png` … `arena12.png` | 2560×1440 | полный кадр |
| `assets/shop/lom_welcome.png`, `lom_haggle.png`, `lom_closed.png`, `assets/shop/stall.png` | 1536×1536 / 2560×1440 | тёмный / кадр |
| `assets/base/stage1.png` … `stage4.png` | 2560×1440 | полный кадр, пустой интерьер |
| `assets/items/<id>.png` (id из `story/items.js`, 38 + 7) | 1024×1024 | прозрачный |

### 6.3 Сюжетные панели — 2560×1440 (игра подхватывает их **уже сейчас**)
Только панели, у которых в игре есть описание картинки (поле `art`). Остальные окна используют фон района.

| Путь | Что на картинке (поле `art`) |
|---|---|
| `assets/story/prologue_1.png` | a huge river city at night seen from far away, rain, thousands of dark windows across districts divided by rivers and canals, one red beacon on the highest tower |
| `assets/story/prologue_2.png` | telephone booths with cut cords on a rainy canal embankment, a giant uplink dish far away glowing green |
| `assets/story/prologue_4.png` | the garage from the style master: bare bulb, door desk, CRT monitor, rain outside |
| `assets/story/prologue_8.png` | close-up of the CRT monitor, a face made of green oscilloscope lines appears on the screen |
| `assets/story/prologue_18.png` | view through the garage gate: a city split by rivers and canals into districts rising toward a tower with a red beacon, raised and broken bridges over the water, fog everywhere |
| `assets/story/intro-1_1.png` | mountains of rusty scrap in a riverside district under rain, a magnet crane, a single lit garage |
| `assets/story/intro-2_1.png` | three smokestacks in a factory district on a river bank, orange furnace glow, steam over a press hall |
| `assets/story/intro-3_1.png` | harbor cranes in a port district at the river mouth, stacked containers, magenta neon reflected in the water |
| `assets/story/intro-4_1.png` | rows of paper lanterns and stalls under a highway beside a canal, crowds of tiny lights |
| `assets/story/intro-5_1.png` | a glass dome mall and office blocks in a district between two canals, cold blue light |
| `assets/story/intro-6_1.png` | a mirror plaza with a giant chrome fountain in a riverside district, silver reflections |
| `assets/story/intro-7_1.png` | dense glass skyscrapers in the central district, gold-black holograms, rain on glass, canals below |
| `assets/story/intro-8_1.png` | a black-gold bank spire on a riverbank, a vault at the base, gold light in fog |
| `assets/story/intro-9_1.png` | luxury towers on a high cliff above a smog layer, a river gorge below, sky bridges, cold gold light |
| `assets/story/intro-10_1.png` | a ring-shaped airport beside a wide river, cyan runway lights, silent control tower |
| `assets/story/intro-11_1.png` | a giant uplink dish station on a rocky headland above a river, a cable rising into clouds, acid green signal lights, silence |
| `assets/story/intro-12_1.png` | the highest tower in the far corner of the city, a red beacon, a lone lit office at the top |
| `assets/story/finale_1.png` | an old phone on a white-gold desk, ringing, red beacon outside the window |
| `assets/story/finale_4.png` | the chairman slowly picks up the phone, back to the viewer |
| `assets/story/finale_7.png` | the green line on the CRT forms a small smile |
| `assets/story/finale_8.png` | the caller in the junkyard garage, phone at the ear, CRT glowing |
| `assets/story/finale_9.png` | the whole river city at night, windows lighting up district by district across the rivers from the junkyard to the tower, bridges lit |

### 6.4 Что код подхватывает сейчас, а что — после подключения
- **Сейчас (кусок 24):** на сайте (GitHub Pages) достаточно загрузить файл в нужную папку `assets/…` через «Add file → Upload files» — через 2–3 минуты игра сама его найдёт. Локально — вписать путь в `assets/manifest.json` (или запустить `assets/update-manifest.command`). Игра заменит рисунок кодом:
  сюжетные панели §6.3; **карта** `assets/map/world.png` (земля, вода, дома; флажки, мосты, маршрут и туман остаются кодом); **гербы** `crest01…12`;
  **боссы** `bNN_smug` (обязательно), `bNN_hit` (вспышка при ударе), `bNN_down` (поражение), **арены** `arenaNN`; **Гудок** `guide_<настроение>`;
  **Лом** `lom_<настроение>` (если какого-то нет — берётся `lom_welcome`); **база** `stage1…4` (стена комнаты); **предметы** `items/<id>`.
- **После подключения (когда будут файлы):** мосты `bridge_NN_*`, слои воды `water/land`, туман `fog1…4`, крупные планы районов `d01…d12` (M1), фигурка Звонаря `caller_*`, прилавок `stall`.
  Имена уже зафиксированы здесь — менять их нельзя.

---

## 7. Итоговая пачка
Один zip `uplink-art-<дата>.zip`:
```
assets/            ← все принятые файлы строго по путям §6
assets/manifest.json   ← {"v":1,"note":"...","files":["assets/story/prologue_1.png", ...]} — все положенные файлы
ART_REPORT.md      ← таблица: путь | этап | попыток | IoU (для карты) | dark_share | что исправляли | «ок» / «нужна ручная правка»
contact/           ← контакт-листы всех этапов (для глаз, в игру не идут)
```
Распаковать в корень игры поверх папки `assets/` (существующие файлы не удаляются).

## 8. Чек-лист совместимости (перед отдачей zip)
- [ ] Все пути из §6 строчными буквами, без пробелов; номера с ведущим нулём (`d01`, `bridge_02`, `b01`).
- [ ] Размеры точно как в таблице; у прозрачных файлов режим RGBA, у остальных — RGB.
- [ ] `manifest.json` — валидный JSON, в `files` только реально лежащие файлы.
- [ ] M0: IoU воды ≥ 0.55, мостов на основе нет; мосты: 11 × 2 файла, каждый на своём месте.
- [ ] Ни на одной картинке нет текста и цифр (проверено глазами на 100%).
- [ ] Каждый файл ≤ 1,5 МБ (M0 ≤ 4 МБ).
- [ ] В ART_REPORT.md нет строк без статуса.
