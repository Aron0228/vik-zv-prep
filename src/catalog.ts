export const subjects = {
  alg: { name: 'Algoritmuselmélet', color: '#7651d5', initial: 1 },
  bsz: { name: 'BSz 2', color: '#4b78d1', initial: 2 },
  tech: { name: 'Szoftvertechnikák', color: '#cd6b31', initial: 1 },
  soft: { name: 'Szoftvertechnológia', color: '#a34c9b', initial: 1 },
  db: { name: 'Adatbázisok', color: '#14846f', initial: 4 },
}
export type Subject = keyof typeof subjects
export const sources = [
  ['VIK Wiki · Záróvizsga', 'https://vik.wiki/index.php?mobileaction=toggle_view_desktop&title=M%C3%A9rn%C3%B6k_informatikus_BSc_z%C3%A1r%C3%B3vizsga', 'Közösségi gyűjtemény, tárgyi kvízek, jegyzetek és javítási megjegyzések.'],
  ['BME VIK · Tematika és ajánlott irodalom', 'https://www.vik.bme.hu/kepzes/mesterképzés/jelentkezés/354.html', 'A négy vizsgablokk tartalmi viszonyítási alapja.'],
  ['BME VIK · Szakmai felvételi', 'https://www.vik.bme.hu/kepzes/mesterkepzes/jelentkezes/361.html', 'Háttér az írásbeli vizsga szervezéséhez és az MSc pontozásához.'],
  ['BME VIK · Korábbi feladatsorok', 'https://www.vik.bme.hu/kepzes/mesterkepzes/jelentkezes/360.html', 'A kari archívum külön feladat- és megoldáslapokkal.'],
  ['VIK HK · Feladatgyűjtemény', 'https://vik.hk/dokumentumok/mernokinformatikus-zarovizsga-feladatsorok/', 'További történeti feladatsorok és megoldások.'],
  ['Algoritmusok · hivatalos minta', 'https://www.vik.bme.hu/document/1715/original/alg-minta.pdf', 'Keresés, növekedési rend, adatszerkezetek és gráfok.'],
  ['Szoftvertechnológia · hivatalos minta', 'https://www.vik.bme.hu/document/1719/original/technologia-minta.pdf', 'UML, modellezés és relációanalízis.'],
  ['Szoftvertechnikák · hivatalos minta', 'https://www.vik.bme.hu/document/1720/original/technikak-minta.pdf', 'C#, párhuzamosság és tervezési minták.'],
  ['Adatbázisok · hivatalos minta', 'https://www.vik.bme.hu/document/1716/original/adatb-minta.pdf', 'Fizikai tárolás, függőségek és tranzakciók.'],
  ['BME VIK · Záróvizsga-szabályzat', 'https://www.vik.bme.hu/document/4523/original/bsc-zv-msc-felv-210323.pdf', 'Az elkülönített záróvizsga osztályzathatárai.'],
  ['BME VIK · 2027. január 4-i írásbeli', 'https://vik.bme.hu/hir/3755-bsc-bprof-zarovizsga-msc-felvetel-informaciok', 'Az írásbeli kari eseményoldala.'],
] as const
const pdf = (id: number, name: string) => `https://vik.bme.hu/document/${id}/original/${name}.pdf`
export const archives = [
  ['2024', 'Őszi félév · január', 'https://vik.wiki/images/e/e3/Info_zv_2024jan_stripped.pdf', 'https://vik.wiki/images/8/81/Info_zv_2024jan_mo.pdf', 'VIK Wiki · 45 pontos vizsga'],
  ['2021', 'Őszi félév · január', sources[0][1], 'https://vik.wiki/F%C3%A1jl%3A2021.01.04._BSc_z%C3%A1r%C3%B3vizsga_megold%C3%A1s.pdf', 'VIK Wiki · közösségi archívum'],
  ['2020', 'Őszi félév · január', pdf(7638,'2020-jan-info'), pdf(7639,'2020-jan-info-m'), 'BME VIK'],
  ['2019', 'Tavaszi félév · június', pdf(7636,'2019-jun-info'), pdf(7637,'2019-jun-info-m'), 'BME VIK'],
  ['2019', 'Őszi félév · január', pdf(7640,'2019-jan-info'), pdf(7635,'2019-jan-info-m'), 'BME VIK'],
  ['2018', 'Tavaszi félév · június', pdf(7632,'2018-jun-info'), pdf(7634,'2018-jun-info-m'), 'BME VIK'],
  ['2018', 'Őszi félév · január', pdf(7630,'2018-jan-info'), pdf(7631,'2018-jan-info-m'), 'BME VIK'],
  ['2017', 'Tavaszi félév · június', pdf(7629,'2017-jun-info'), pdf(7633,'2017-jun-info-m'), 'BME VIK · eltérő tematika'],
  ['2017', 'Őszi félév · január', pdf(7626,'2017-jan-info'), pdf(7628,'2017-jan-info-m'), 'BME VIK · eltérő tematika'],
  ['2016', 'Tavaszi félév · június', pdf(7621,'2016_jun_info'), pdf(7623,'2016_jun_info_m'), 'BME VIK · eltérő tematika'],
]
export type Task = { id: string; title: string; minutes: number; kind: 'lesson'|'practice'|'quiz'|'exam'|'errors'|'break'; topic?: string; done: boolean }
export const days = [
  { title: 'Algoritmuselmélet alapjai', description: 'Keresés, rendezés és alapvető adatszerkezetek', topics: ['asym','search','sort','linear','hash','trees'] },
  { title: 'Gráfalgoritmusok és BSz 2', description: 'Gráfbejárás, optimalizálás és bonyolultságelmélet', topics: ['traversal','paths','matching','complexity','count','design','approx'] },
  { title: 'Szoftvertechnikák I.', description: '.NET, C# és objektumorientált tervezési minták', topics: ['dotnet','csharp','behavior','creation','structure'] },
  { title: 'Szoftvertechnikák II.', description: 'Párhuzamosság, szinkronizáció és architektúrák', topics: ['threads','sync','events','architecture'] },
  { title: 'Szoftvertechnológia', description: 'UML, fejlesztési folyamatok, tesztelés és menedzsment', topics: ['uml','interaction','flow','process','testing','management'] },
  { title: 'Adatbázisok és próbavizsga', description: 'Lekérdezések, sématervezés, tranzakciók és vizsgaszimuláció', topics: ['sql','er','normal','storage','transactions','optimization'] },
  { title: 'Ismétlés és felkészültség', description: 'Próbavizsga, hibajavítás és célzott átismétlés', topics: ['asym','behavior','uml','normal','transactions'] },
]
export const previous = [{ title: 'Big O gyakorlóteszt', correct: 4, total: 5 }, { title: 'Keresési és rendezési algoritmusok', correct: 6, total: 6 }]
export const presetNames = ['Vizsgarutin','Fogalmak és alkalmazás','Modellek és adatszerkezetek','Megoldási stratégiák','Elemzés és hibakeresés','Tervezési döntések','Rendszerek és határesetek','Záró felmérés']
