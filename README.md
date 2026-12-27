# VIK ZV Prep

Magyar nyelvű, helyben futó felkészítő a BME VIK mérnökinformatikus BSc írásbeli záróvizsgájához. Az alapbeállítás a 2026. december 28. és 2027. január 3. közötti hét napot, a január 4-i 11:00 órás vizsgát és a 24/45 pontos célt használja.

## Futtatás

Node.js 22 ajánlott.

```bash
npm ci
npm run dev -- --host 127.0.0.1
```

A fejlesztői változat címe alapértelmezésben http://127.0.0.1:5173.

```bash
npm run typecheck
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

A produkciós változat címe alapértelmezésben http://127.0.0.1:4173. A produkciós buildhez tartozó service worker az első sikeres megnyitás után eltárolja a tanuláshoz szükséges fájlokat. A külső forráslinkek online nyithatók. A `dist` mappa statikus tárhelyről is kiszolgálható. A service worker futtatásához localhost vagy HTTPS kell.

## Használat

- A felkészülési napok szabadon bejárhatók. A feladatok neve, becsült ideje és teljesítése szerkeszthető. A napi bontás a vizsga dátumától függetlenül a kezdődátumtól számított hét egymást követő napot mutatja.
- A napi kvíz 25 feladatot választ. A második naptól 15 aznapi és 10 korábbi feladat szerepel benne. A korábbi hibák, bizonytalan válaszok és a régebben ismételt témák befolyásolják a sorrendet.
- A nyolc előre összeállított és a generált próbavizsgák pontkerete 15+10+10+10, a határidő 120 perc. A többválaszos, párosító és sorrendi feladat teljes helyes megoldásra ad pontot. Lejárat után a következő megnyitáskor is automatikusan megtörténik a beadás.
- A mért idő másodpercekben tárolódik. Az időmérő szüneteltethető, háttérbe tett oldalnál nem ír jóvá időt, és öt perc felhasználói inaktivitás után leáll. A korábbi 4/5 és 6/6 eredmény összesítve jelenik meg, történeti időadat nélkül.
- A beállítások, eredmények, feladattervek és folyamatban lévő vizsgák verziózott böngészőmentésben tárolódnak. Az importált kérdések és PDF-ek az IndexedDB könyvtárba kerülnek. A JSON-mentés a kérdéseket is tartalmazza. A PDF-ek külön helyi dokumentumok, és a kérdésbank JSON-nal bővíthető.
- A mentés böngészőprofilhoz és címhez kötött. Másik böngészőre, portra vagy profilra a Beállítások alatti JSON exporttal és importtal vihető át.

## Felépítés

- `src/catalog.ts` – a napi tematikák, tárgyak, személyes kiinduló adatok és forrásjegyzék.
- `src/lessons.ts` – 31 lecke magyarázatokkal, képletekkel és kidolgozott példákkal.
- `src/questions.ts` – 206 saját feladat. 66 algoritmuselméleti és BSz 2, 50 szoftvertechnikák, 40 szoftvertechnológia, 50 adatbázis.
- `src/model.ts` – pontozás, ütemezés, próbavizsga-összeállítás, mentésvalidálás és budapesti dátumok.
- `src/Visual.tsx` – a böngészőben számolt és rajzolt lépésenkénti szemléltetések.
- `src/library.ts` – a felhasználó által importált tananyag tárolása.
- `src/model.test.ts` – üzleti logika és az összes számszerű megoldókulcs újraszámolása.

A felület React, TypeScript, Vite, Tailwind CSS, Lucide és Recharts használatával készült. A képleteket a KaTeX, a kódszínezést a Prism jeleníti meg helyben.

## Források és eredet

A nyilvános kari tematikában algoritmusok, szoftvertechnikák, szoftvertechnológia és adatbázisok szerepelnek. A régebbi forrássorokban más tárgyak is előfordulhatnak. [Kari tematika és irodalom](https://www.vik.bme.hu/kepzes/mesterképzés/jelentkezés/354.html) · [Kari szakmai tájékoztató](https://www.vik.bme.hu/kepzes/mesterkepzes/jelentkezes/361.html)

A [kari archívum](https://www.vik.bme.hu/kepzes/mesterkepzes/jelentkezes/360.html), a [VIK HK gyűjteménye](https://vik.hk/dokumentumok/mernokinformatikus-zarovizsga-feladatsorok/) és a [VIK Wiki vizsgaoldala](https://vik.wiki/index.php?mobileaction=toggle_view_desktop&title=M%C3%A9rn%C3%B6k_informatikus_BSc_z%C3%A1r%C3%B3vizsga) a feladatlapokhoz és javításokhoz vezet. A Wiki javítási megjegyzései közösségi anyagok. Az eredeti vizsgalapok és minták forráslinkekkel szerepelnek, az alkalmazásbank kérdései önálló szövegek és ábrák. A kari [szabályzat](https://www.vik.bme.hu/document/4523/original/bsc-zv-msc-felv-210323.pdf) adja az elkülönített záróvizsga százalékos osztályzathatárait. A [félévi tájékoztató](https://vik.bme.hu/hir/3755-bsc-bprof-zarovizsga-msc-felvetel-informaciok) erősíti meg a vizsga időpontját.

## Kérdésbank bővítése

A Beállításokban a **JSON-minta** letöltése után szerkeszthető a fájl, majd beolvasható a **Kérdésbank JSON** gombbal. A gyökérelem tömb, minden elem mezői a következők.

| Mező | Jelentés |
| --- | --- |
| `id` | Egyedi azonosító ASCII betűvel, számjeggyel, kötőjellel vagy aláhúzással |
| `topic`, `subject` | Létező leckekulcs, illetve a leckéhez tartozó tárgykód |
| `text`, `hint`, `explanation` | Kérdés, segítség és megoldásmagyarázat |
| `kind` | `single`, `multi`, `boolean`, `relation`, `numeric`, `code`, `diagram`, `match` vagy `order` |
| `options`, `answer` | Sztringtömbök. Számolásnál az opciótömb üres. Sorrendi feladatnál az answer helyes sorrendű. Párosításnál az options első fele a bal oldal, a második a jobb oldal, az answer alakja `bal → jobb`. |
| `points`, `difficulty` | 1–15 pontos egész és 1–3 nehézség |
| `source`, `origin` | Ellenőrzött forrás URL és `original`, `sample` vagy `past` |
| `code`, `figure` | Kódkérdésnél a kódrészlet, diagramkérdésnél a diagram kulcsa (`uml`, `tree`, `graph`) |

Egy elutasított kérdés esetén az alkalmazás a teljes importot megállítja és jelzi a hibás elem sorszámát.
