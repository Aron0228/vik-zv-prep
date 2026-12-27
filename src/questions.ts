import { sources, type Subject } from './catalog'
import { lessons } from './lessons'
export type Kind = 'single'|'multi'|'boolean'|'relation'|'numeric'|'code'|'diagram'|'match'|'order'
export type Origin = 'original'|'sample'|'past'
export type Question = {id:string; topic:string; subject:Subject; text:string; kind:Kind; options:string[]; answer:string[]; explanation:string; hint:string; points:number; difficulty:1|2|3; source:string; origin:Origin; code?:string; figure?:string}
export const kindLabels: Record<Kind,string> = {single:'Feleletválasztás',multi:'Több helyes válasz',boolean:'Igaz vagy hamis',relation:'Relációanalízis',numeric:'Számolás',code:'Kódértelmezés',diagram:'Diagramértelmezés',match:'Párosítás',order:'Sorrend'}
export const origins: Record<Origin,string> = {original:'Saját gyakorlófeladat',sample:'Hivatalos mintafeladat',past:'Korábbi vizsgafeladat'}
const reference = {alg:5,bsz:5,tech:7,soft:6,db:8}
const questions: Question[] = []
function add(topic:string, raw:string) {
  raw.trim().split('\n').forEach((line,index)=>{
    const [format,text,items,explanation,extra] = line.split('|')
    const formats: Record<string, Kind> = {s:'single',m:'multi',b:'boolean',r:'relation',n:'numeric',c:'code',d:'diagram',p:'match',o:'order'}
    const kind = formats[format]
    const cells = items.split(';')
    let options = cells.map(x=>x.replace(/^\*/, ''))
    let answer = cells.filter(x=>x.startsWith('*')).map(x=>x.slice(1))
    if(kind==='numeric'){answer=cells; options=[]}
    if(kind==='order'){answer=options; options=[...options.slice(1).reverse(),options[0]]}
    if(kind==='match'){answer=options; options=options.map(x=>x.split(' → ')[0]).concat([ ...options.map(x=>x.split(' → ')[1]).reverse()])}
    if(kind==='boolean'){answer=[items==='I'?'Igaz':'Hamis']; options=['Igaz','Hamis']}
    if(kind==='relation'){
      options=['Mindkettő igaz, a magyarázat helyes','Mindkettő igaz, az indoklás nem magyarázza az állítást','Csak az első igaz','Csak a második igaz','Mindkettő hamis']
      answer=[options[Number(items)-1]]
    }
    const difficulty = (['multi','numeric','match','order','relation'].includes(kind)?2:1) as 1|2
    const subject = lessons[topic].subject
    questions.push({id:`${topic}-${index+1}`,topic,subject,text,kind,options,answer,explanation,points:difficulty,difficulty,source:sources[reference[subject]][1],origin:'original',hint:lessons[topic].summary,code:kind==='code'?extra?.replaceAll('~','\n'):undefined,figure:kind==='diagram'?extra:undefined})
  })
}
add('asym', `
s|Melyik a 4n³ + 7n log n szoros növekedési rendje?|Θ(n²);*Θ(n³);Θ(n³ log n);Θ(log n)|Az alacsonyabb rendű n log n elhanyagolható n³ mellett.
m|Melyik felső korlát igaz a 6n² függvényre?|*O(n²);*O(n³);O(n);O(n log n)|Az n² saját felső korlátja, és minden nagyobb rendű polinom is az.
b|Ha f ∈ Ω(n), akkor f szükségképpen Θ(n).|H|Az Ω csak alsó korlátot ad. Például n² ∈ Ω(n), de nem Θ(n).
n|Hány műveletet végez összesen egy háromszögciklus, ha a külső index 1-től 12-ig, a belső 1-től i-ig fut?|78|Az első 12 pozitív egész összege 12·13/2=78.
c|Milyen rendű a belső művelet végrehajtásszáma n függvényében?|Θ(log n);*Θ(n log n);Θ(n²);Θ(n)|A külső ciklus n-szer, a belső Θ(log n)-szer fut.|for i in 1..n:~  j = 1~  while j < n:~    step()~    j = j * 2
r|n ∈ O(3ⁿ), mert exponenciális függvény gyorsabban nő a lineárisnál.|1|n/3ⁿ nullához tart, ezért az indok közvetlenül alátámasztja a korlátot.
n|n=81 esetén hányszor fut a művelet, ha i=1-ről indul, i<n mellett futtatja, majd megháromszorozza i-t?|4|i az 1, 3, 9 és 27 értékeket veszi fel.
`)
add('search', `
s|Mikor használható bináris keresés az itt tanult logaritmikus eléréssel?|A sorrendtől függetlenül láncolt listán;*Rendezett tömbön;Bármilyen tömbön;Csak különböző kulcsokon|A döntéshez rendezett értékek, a logaritmikus időhöz gyors indexelés szükséges.
n|Hány összehasonlítással zárulhat legrosszabb esetben egy 31 elemű tömb szokásos bináris keresése, ha vizsgált középső elemeket számolunk?|5|A vizsgált tartományok 31, 15, 7, 3, 1 méretűek.
s|Mit ad a lower_bound egy [1,2,2,2,7] tömbben x=2 esetén, nullától indexelve?|0;*1;3;4|Az első olyan index kell, amelyen a kulcs legalább 2.
b|A lineáris keresés megtalálhatja az elemet az első összehasonlításból.|I|Ha a keresett kulcs az első pozíción van, elég az első vizsgálat.
s|Hány elemet kell vizsgálni sikertelen lineáris keresésnél egy rendezetlen, 24 elemű tömbben?|12;23;*24;25|Rendezetlenség és további információ hiányában bármelyik ki nem próbált elem lehet a kulcs.
`)
add('sort', `
s|Melyik eljárás oszt pivot szerint két vagy három tartományra?|Összefésülés;Buborék;*Gyorsrendezés;Számlálórendezés|A gyorsrendezés partíciói a pivothoz képest rendeződnek.
s|Melyik összehasonlításos rendezés rekurzív egyesítése kerül Θ(n) időbe?|*Összefésüléses rendezés;Beszúrásos;Buborék;LSD radix|Összefésüléskor mindkét felet egyszer járjuk végig.
m|Mi őrzi meg az egyenlő kulcsok sorrendjét a szokásos megvalósításban?|*Beszúrás szigorúan nagyobb elemek eltolásával;*Merge, ha egyezésnél a bal oldalt választjuk;A szokásos helyben particionáló quicksort;Buborék, ha egyenlőket is cserél|A stabilitás feltétele, hogy az egyező elemek ne előzzék meg egymást.
n|Hány inverzió van a [4,1,3,2] tömbben?|4|A négy pár: (4,1), (4,3), (4,2) és (3,2).
n|Hány csere történik az első teljes balról jobbra futó buborékos körben [5,1,4,2,3] esetén?|4|Az 5 rendre megelőzi az 1, 4, 2 és 3 elemet, mindegyikkel cserél.
s|Melyik bemenet okoz szélsőséges partíciókat, ha a quicksort mindig az első elemet választja és az elemek különbözők?|Váltakozó középértékek;*Növekvő sorrend;Véletlen permutáció biztosan;Csak a két elemű tömb|A rendezett sorozat első eleme mindig a legkisebb.
r|Az összehasonlításos rendezés legrosszabb esetben Ω(n log n), mert n! lehetséges bemeneti sorrendet kell megkülönböztetni.|1|Bináris döntési fa legalább n! levéllel legalább log₂(n!) magasságú.
`)
add('linear', `
s|Mi a kulcsok megengedett tartományának szerepe a számlálórendezésben?|Meghatározza a rekurzió mélységét;*Meghatározza a számláló tömb hosszát;Csak a stabilitást befolyásolja;Nincs szerepe|Minden lehetséges kulcsértékhez egy rekesz használható.
s|Miért szükséges a stabil belső rendezés az LSD radix sortnál?|Hogy a legtöbbször előforduló jegy legyen első;*Hogy a már feldolgozott kisebb helyiértékek szerinti sorrend megmaradjon;Hogy ne legyen memóriaigény;Az algoritmus fordított sorrendben fut|Azonos aktuális számjegynél a korábbi sorrend dönti el a kisebb helyiértékeket.
o|Rendezd növekvően a 21, 05 és 12 elemeket az első LSD menet után!|21;12;05|Az utolsó számjegyek sorrendben 1, 2 és 5.
b|A ládarendezés minden eloszlás esetén lineáris.|H|Ha minden elem egy ládába esik, a ládán belüli rendezés dominálhat.
`)
add('hash', `
n|m=11, h(k)=k mod 11 és lineáris próba mellett 7 és 18 már be van szúrva egy üres táblába. Hova kerül 29?|9|Mindhárom otthona 7. A 7. és a 8. foglalt, így 9.
n|m=13, h(k)=k mod 13 és h+i² próba mellett hol a következő próbapont, ha a 4. és 5. hely foglalt és a kulcs 17?|8|h=4, i=0,1 foglalt; i=2-re (4+4) mod 13=8.
s|Miért kell sírkő lineáris próba után törléskor?|Hogy növelje az elemszámot;*Hogy a későbbi keresés ne álljon meg túl korán;Hogy a hash érték megváltozzon;Hogy láncoljon minden elemet|A valóban üres rekesz megszakítaná a próbasorozatot.
s|Melyik megoldásnál lehet n/m nagyobb egynél?|Csak kvadratikus próbánál;Csak lineáris próbánál;*Láncolásnál;Egyiknél sem|Egy rekeszben több elem is tárolható.
m|Mi javíthatja a láncolás keresési költségét általános egyenletes modellben?|*Több rekesz azonos elemszám mellett;*Az egyenletesebb eloszlás a túlterhelt rekeszek elkerülésére;Minden kulcs ugyanabba a rekeszbe;A teljes tábla egyetlen listába másolása|A kisebb lánchossz gyorsabb keresést eredményez.
b|Egy nyílt címzéses táblában a sikertelen keresés leállhat az első sosem foglalt rekesznél.|I|Korábbi beszúrás ugyanazt a próbasorozatot követve nem juthatott túl ezen a rekeszen.
`)
add('trees', `
s|A BST melyik bejárása ad növekvő sorrendet különböző kulcsoknál?|Preorder;Postorder;Szintenkénti;*Inorder|Bal részfa, gyökér, jobb részfa sorrend adja a rendezést.
n|Üres BST-be növekvő sorrendben 9 különböző kulcs kerül, forgatás nélkül. Hány él a legmélyebb út?|8|A fa jobbra dőlő lánccá válik, 9 csúcs között 8 éllel.
s|Melyik kulcs kerül fel a 2–3 fa szülőjébe a [3,6,8] túlcsordulásakor?|3;*6;8;Mindhárom|A két szélső szétválik, a medián felkerül.
m|Mely állítások igazak a B-fára?|*Minden levél azonos mélységű;*Egy belső csomópont több kulcsot tarthat;A csúcsoknak mindig pontosan két gyerekük van;Beszúráskor nem lehet gyökérszétválás|A több ág csökkenti a magasságot, a szétválások fenntartják az invariánsokat.
s|Mit választhatunk a kétgyermekes BST-csúcs törléséhez helyettesítőnek?|Tetszőleges jobb oldali kulcsot;Bal részfa minimumát;*Jobb részfa minimumát;Bármely levelet|A jobb részfa minimuma a közvetlen inorder utód.
d|Az ábrán látható keresőfába beszúrjuk a 6-os kulcsot. Hová kerül?|8 jobb gyerekének;12 bal gyerekének;*4 jobb gyerekének;4 bal gyerekének|6 kisebb 8-nál, de nagyobb 4-nél.|tree
`)
add('traversal', `
s|Milyen adatszerkezet ad természetes BFS megvalósítást?|Prioritási sor;*FIFO sor;Rendezett halmaz;LIFO verem|A felfedezés sorrendjében dolgozzuk fel a csúcsokat.
s|Irányított DFS-ben mit bizonyít egy szürke ősbe futó él?|Hogy a gráf teljes;*Irányított kört;Negatív élsúlyt;A gráf páros voltát|Az ős már elérte a jelenlegi csúcsot a DFS aktív ágán.
o|Add meg az A→C, B→A, C→D éleknek megfelelő topologikus sorrendet!|B;A;C;D|Mindhárom él megkövetel egy egyértelmű egymásutániságot.
n|Hány komponenst talál egy teljes DFS erdő az {A,B,C,D,E} gráfon, ha csak AB és BC élek vannak?|3|Az ABC komponens mellé D és E különálló komponens.
d|Az ábrán A-ból induló BFS-ben mekkora D távolsága, élekben?|1;*2;3;4|A–B–D két él, és nincs A–D közvetlen él.|graph
`)
add('paths', `
s|Melyik eset teszi érvénytelenné a Dijkstra általános helyességi garanciáját?|Egy 0 súlyú él;Irányított él;*Elérhető negatív súlyú él;Két azonos távolság|A negatív él később javíthat egy véglegesített távolságon.
n|Irányítatlan gráf AB=6, AC=2, CB=1, BD=4, CD=8. Mennyi a legrövidebb A–D út súlya?|7|A–C–B–D hossza 2+1+4=7.
s|Mit jelez a Bellman–Ford további relaxációja a V−1 teljes kör után?|Csak azt, hogy van negatív él;*A kezdőpontból elérhető negatív kört;Pozitív kört;Kruskal hibáját|Kör nélküli optimális utak legfeljebb V−1 élűek.
n|Kruskal minimális feszítőfájának súlya AB=4, BC=1, CD=3, DA=2, AC=5 mellett?|6|BC, DA és CD egyesíti a négy csúcsot kör nélkül.
s|Floyd–Warshallban mit jelöl az outer k ciklus?|A sor hosszát;*Az utakon engedélyezett új köztes csúcsot;A forrás kiválasztását;Az élsúly korlátját|A korábban engedélyezett köztesekhez k-t adjuk hozzá.
b|Egy összefüggő n csúcsú gráf minimális feszítőfája n−1 élű.|I|Minden feszítőfa összefüggő és körmentes, ezért n−1 éle van.
`)
add('matching', `
s|Milyen élek váltakoznak javítóúton?|Csak kiválasztott élek;*Párosításbeli és azon kívüli élek;Negatív és pozitív súlyok;Irányított és irányítatlan élek|Az út két szabad végpont közé illeszthető, a megfordítás eggyel bővíti M-et.
n|A, B és C bal oldali csúcsok szomszédhalmazai rendre {1,2}, {1}, {2}. Mekkora a maximum párosítás?|2|Kettő létezik B–1, C–2 alakban, háromhoz nincs harmadik jobb oldali csúcs.
s|Melyik halmaz tanúsít Hall-sértést, ha A→{1}, B→{1}, C→{2,3}?|{C};{B,C};*{A,B};{A,B,C}|Az {A,B} halmaz szomszédsága egyetlen csúcs, ami kisebb a halmaznál.
b|A már nem bővíthető párosítás garantáltan maximális méretű fejlett keresés nélkül is.|H|Egy él hozzáadásának lehetetlensége nem zárja ki a javítóutat.
`)
add('complexity', `
s|Mit kell megmutatni az NP-tagsághoz?|Az optimum kiszámítását;*Igen-tanú hatékony ellenőrizhetőségét;A nem példányok formális bizonyítását;Az összes tanú bejárását|Az NP definíciója az igen példányok polinomhosszú tanúinak hatékony ellenőrzésére épül.
m|Mi szükséges ahhoz, hogy B NP-teljes legyen?|*B ∈ NP;*Valamely ismert NP-teljes A ≤p B;B ≤p 2-SAT;B determinisztikus megoldása ismerten exponenciális|NP-tagság és NP-nehézség szükséges. Egy ismert NP-teljes probléma elegendő redukciós kiindulás.
r|Ha A ≤p B és B ∈ P, akkor A ∈ P, mert az átalakítás és a B algoritmusa egyaránt polinom idejű.|1|A kompozíció polinom időben fut, és megőrzi a választ.
s|Mi Clique megfelelője komplementer gráfban?|Minimális feszítőfa;*Azonos méretű független csúcshalmaz;Azonos méretű párosítás;Legrövidebb út|Az eredeti gráf összes belső éle a komplementerben hiányzik.
b|Az NP-nehéz kifejezés önmagában NP-tagságot jelent.|H|Az NP-nehézség csak a visszavezethetőség követelménye.
`)
add('count', `
n|Hányféleképp választható ki 3 különböző csapat 8-ból, ha nincs sorrend?|56|A kombináció 8·7·6/(3·2·1)=56.
n|Öt jelből hány 3 karakteres sorozat készülhet ismétléssel?|125|Minden helyre öt választás jut, 5³=125.
n|Hány 6 hosszú bitvektorban van legalább egy 0?|63|A 64 lehetőségből csak az összes egyes kizárt.
n|1 és 60 között hány egész osztható 4-gyel vagy 6-tal?|20|15+10−5=20, a közös többszörös a 12 többszöröse.
`)
add('design', `
s|Melyik feltétel indokolja a DP táblázat újrahasználatát?|Minden részprobléma egyszer fordul elő;*A részproblémák ismétlődnek és összerakható belőlük a megoldás;Nincs alapeset;Mindig a lokális optimum nyer|Az átfedő részproblémák eltárolhatók, az optimum pedig megfelelő részállapotokból épül.
n|T(n)=2T(n/2)+n, T(1)=1 és n=8 esetén mennyi T(8)?|32|Minden szinten 8 az összköltség, a levelekkel együtt négy szint van.
s|Maximalizálásnál az eddigi eredmény 12, egy részfa felső korlátja 11. Mi tehető?|Az egész algoritmus leáll;*Az ág eldobható;Az ág biztosan jobb;Az alsó korlátot kell 11-re állítani|A részfában sem lehet 12-nél jobb megoldás.
s|0/1 részhalmazösszeg DP egydimenziós táblájában miért célszerű az összegeket csökkenően bejárni?|Így minden állapot hamis marad;*Így egy elem nem használható fel egy körben többször;A tábla rendezett lesz;A módszer csak növekvő sorrendben helyes|A kisebb hivatkozott állapot az aktuális elem előttit jelenti.
`)
add('approx', `
s|Minimalizálásnál OPT=20 és eredmény=28. Az adott példány költségaránya mennyi?|0,71;1,2;*1,4;8|A hányados 28/20=1,4.
s|Mi indokolja a metrikus TSP túra rövidítését?|Egyszerű irányítottság;*Háromszög-egyenlőtlenség;A gráf párossága;Egyedi élsúlyok|Köztes csúcs kihagyása nem növeli a közvetlen élhez vezető költséget.
s|Mekkora alsó korlátot ad egy 7 élből álló párosítás a minimális csúcsfedésre?|3;*7;14;49|Minden diszjunkt élre legalább egy külön fedőcsúcs kell.
`)
add('dotnet', `
s|Mi a JIT fő feladata futás közben?|SQL fordítás;Metaadat törlése;*Köztes kód natív kóddá fordítása;Objektumok mentése|A JIT a futtató platformnak megfelelő natív utasításokat hoz létre.
s|Mit tárol a szerelvény manifesztje?|Csak a stack tartalmát;*Azonosító és függőségi metaadatokat;Csak forrásfájlokat;Csak környezeti változókat|A manifeszt az assembly identitását és referenciáit is leírja.
b|Két egymásra hivatkozó objektum felszabadítható, ha egyik sem érhető el GC gyökérből.|I|A követő GC az elérhetőséget vizsgálja, nem a referencia-számot.
s|Melyik szerkezet gondoskodik determinisztikus IDisposable felszabadításról?|volatile;GC.Collect;*using;partial|A using konstrukció garantálja a Dispose hívását a hatókör elhagyásakor.
m|Mi része lehet a CLR futtatási szolgáltatásainak?|*Metódusok betöltése;*Kivételkezelés;Az SQL indexterv kézi megírása;A hálózati topológia felrajzolása|A CLR többek között betöltést és kivételkezelést biztosít.
s|Mi a klasszikus DLL hell egyik tipikus oka?|Túl sok lokális változó;*Különböző programok inkompatibilis könyvtárverziót várnak azonos helyen;A GC generációszáma;Minden DLL forráskód|A megosztott függőség lecserélése megtörheti a másik program elvárásait.
`)
add('csharp', `
s|Külső kód mit tehet nyilvános C# eseménnyel általában?|Invoke;Az összes kezelőt lenullázza;*Fel- és leiratkozik;Átírja az event deklarációját|Kívülről a publikus add/remove accessorok érhetők el.
c|Mi az x értéke az utolsó sor után?|1;2;*3;4|Az első lambda 1-et, a második 2-t ad hozzá, feliratkozási sorrendben.|int x = 0;~Action f = () => x++;~f += () => x += 2;~f();
s|Hol célszerű ellenőrizni egy mutálható ár property negatív értékeit?|Mindig a getterben;*A setterben, értékadás előtt;Az assembly nevében;Esemény leválasztásakor|A setter így megakadályozza, hogy hibás állapot kerüljön a mezőbe.
s|Mire szolgál tipikusan egy attribute?|Szál ütemezésére közvetlenül;*Deklaratív metaadat elhelyezésére;Fa rendezésére;GC gyökér eltávolítására|Kód és eszközök a metaadat alapján dönthetnek a viselkedésről.
c|Külső kód értéket adhat-e közvetlenül az X propertynek a konstruktor lezárása után?|Igen, mert public;*Nem, mert a setter private;Csak 0-t adhat;Csak int helyett stringgel|A getter publikus, a setter elérése a deklaráló típusra korlátozott.|public int X { get; private set; }
p|Párosítsd a fogalmakat a szerepükkel!|Delegate → típusos hivatkozás hívható műveletre;Property → szabályozott attribútumelérés;Attribute → leíró metaadat|A három nyelvi elem eltérő célt szolgál.
`)
add('behavior', `
s|Melyik minta illik futás közben cserélhető számlázási szabályhoz?|Proxy;Singleton;*Strategy;Composite|A kontextus változtatása nélkül cserélhető az algoritmus.
s|Melyik mintánál problémás, ha egy rövid életű figyelő bent marad egy hosszú életű objektum feliratkozói között?|Adapter;*Observer;Factory Method;Composite|A kiadó a delegate-en át elérhetővé teheti és életben tarthatja az előfizetőt.
s|Ki állítja vissza Memento esetén a belső állapotot?|A gondnok módosítja a mezőket;*Az originator a pillanatképből;A feliratkozó;A komponensgyár|A gondnok csak tárolja a mementót, így az enkapszuláció megmarad.
r|A Strategy csökkentheti a feltételes elágazást a kontextusban, mert az algoritmus implementációját külön objektumokba emeli.|1|A kontextus ugyanazt az interfészt hívja minden változathoz.
b|Az Undo pillanatkép mindig megőrződik, ha ugyanarra a módosítható listára mutat, mint az aktuális dokumentum.|H|A módosítás a pillanatképben is látszódna, ezért másolat vagy immutabilitás kell.
`)
add('creation', `
s|Mikor indokolt absztrakt gyár?|Egy állapot elmentésekor;*Kompatibilis gomb, menü és ablak csomagjának létrehozásakor;Eseményjelzéshez;Régi interfész átalakításához|Az Abstract Factory egymáshoz illeszkedő terméktípusok családját gyártja.
s|Factory Method esetén mi a változási pont a klasszikus példában?|A kliens minden hívása;*Az alosztály felülírható létrehozó metódusa;A megfigyelőlista;A szerelvény manifesztje|A feldolgozás a base osztályban maradhat, csak a gyártás változik.
b|Egy Singleton példány belső List mezője automatikusan szálbiztos.|H|A példányosítás és az objektum műveleteinek szálbiztossága külön feladat.
c|Mi jellemzi ezt a C# példányosítási módszert?|A konstruktor nyilvános;*Az inicializálás a statikus típusinicializálásra van bízva;Minden hozzáférés új példányt készít;Nincs példány|A statikus mező egyszer inicializálódik az adott betöltött típushoz.|sealed class Registry {~  private Registry() {}~  public static readonly Registry Instance = new();~}
s|Mi teszi kellemetlenné az egyszerű globális Singleton használatát tesztekben?|Túl sok konstruktorparaméter;*Az állapot tesztek között megmaradhat, és a függőség nehezen cserélhető;Minden teszt külön GC-t indít;A singleton nem tárolhat adatot|A globális hozzáférés elrejtheti a függőséget és megnehezítheti az izolációt.
`)
add('structure', `
s|Melyik minta illik olyan képtárhoz, ahol a könyvtár és a kép egyaránt méretet ad vissza?|Strategy;*Composite;Memento;Singleton|A fájl levele és a könyvtár összetett csomópontja ugyanazt az interfészt használja.
s|Melyik minta illeszti az IClock elvárt felülethez egy örökölt GetTicks műveletet?|Observer;Proxy;*Adapter;Abstract Factory|Interfészátalakítás történik.
s|Azonos IFetch felület mögött gyorsítótárazást és késleltetett letöltést szeretnénk. Melyik minta illik?|*Proxy;Adapter;Memento;Observer|A Proxy ugyanazt a felületet kínálva irányítja a tényleges erőforrás elérését.
p|Párosítsd a változtatásokat a mintákkal!|Eltérő interfész → Adapter;Elérés ellenőrzése → Proxy;Egységes rész–egész művelet → Composite|A szerepet a változtatás célja határozza meg.
n|Egy mappa 3 és 8 bájtos fájlt, illetve egy almappát tartalmaz 5 és 13 bájtos fájlokkal. Mire értékelődik a kompozit méret?|29|A gyerekek mérete összeadódik: 3+8+5+13.
`)
add('threads', `
s|Mit osztanak meg ugyanazon folyamat szálai?|Hívási vermet;Programszámlálót;*A folyamat heapjét;Minden helyi változót|A heap közös, miközben a hívási verem és regiszterállapot különálló.
s|Mi a ThreadPool gyakorlati előnye?|A deadlockot kizárja;*A munkaszálak újrahasznosíthatók;A tartósságot garantálja;A Task mindig egyedi szálat kap|Kevesebb szálindítási költséggel sok rövid munka futtatható.
n|x=5. Két szál beolvassa x-et, majd mindkettő a saját olvasott értékét növelve írja vissza. Mennyi lesz x?|6|Mindkét olvasás 5-öt látott, ezért mindkét írás 6.
b|Az await kulcsszó szükségképpen új operációs rendszer-szálat indít.|H|Az await aszinkron folytatást állít be; művelettől függően nem kell új szál.
c|A két különböző szál azonos metódust hív. Mi garantálja a két sikeres növelés elvesztésmentességét?|A ++ kifejezés;A static mező;*Interlocked.Increment;A void visszatérési típus|Az Interlocked.Increment atomikus olvasás-módosítás-írás művelet.|static int visits;~static void Visit() => visits++;
s|Mi lehet a szálkészlet telítődésének egyik oka?|Várakozás nélküli rövid munkák;*Sok munkaszál hosszan blokkol szinkron I/O-ra;Két folyamat külön címtérrel;Egyetlen atomi művelet|A blokkolt munkaszálak nem tudnak új munkát felvenni.
`)
add('sync', `
s|A volatile int mezőn az x++ miért nem atomikus?|Az int mindig két szó;*Összetett olvasás, számítás és írás;A volatile törli az értéket;A fordító nem ismeri a ++ jelet|Az egyes hozzáférések sorrendi szabályai nem zárják ki a szálak köztes lépéseit.
s|Mit tesz a Monitor.Wait az átadott zárral várakozáskor?|Örökre megtartja;*Elengedi, majd visszatérés előtt újra megszerzi;Másik zárral helyettesíti;Új folyamatot indít|Ez teszi lehetővé, hogy a feltételt egy másik szál változtassa meg.
m|Mi segíthet két erőforrás közötti holtpont ellen?|*Globális zárolási sorrend;*Második erőforrás sikertelen próbafoglalása után az első elengedése;Mindkét szál örökké tartsa az első zárat;Fordított sorrend szálanként|Az első a ciklust zárja ki, a második feloldja a birtoklás melletti várakozást.
b|Két külön lock ugyanazt a globális számlálót kölcsönösen kizárja.|H|Kizárás csak közös zárobjektum esetén áll fenn.
s|Miért jobb a feltételt while ciklusban ellenőrizni Wait után?|A Pulse minden feldolgozást befejez;*Másik szál megváltoztathatja a feltételt az újrafoglalás előtt;A Wait soha nem vár;A lock objektum eltűnik|Ébredés után a korábbi jelzés már elévülhet az állapot változása miatt.
c|Miért célszerű a lock objektumot private readonly mezőként tartani?|A példány több processzt vezérel;*Külső kód kevésbé foglalja le, és a referencia nem cserélődik le;Egyben volatile lesz minden adat;Így soha nincs kivétel|Stabil közös és kapszulázott zár szükséges a protokollhoz.|private readonly object gate = new();~lock (gate) { Work(); }
`)
add('events', `
s|Három váró áll ManualResetEventen. Mi történik Set és Reset hiánya esetén?|Pontosan egy folytatódik;*Mindhárom feltétele teljesül;Mindhárom vár;Csak a legutolsó folytatódik|A jelzett állapot visszaállításig nyitva marad.
s|Melyik primitív alkalmas több jelzés megszámlálására, felső korlát megadásával?|AutoResetEvent;ManualResetEvent;*Semaphore;volatile bool|A szemafor telítettségi határig növeli a rendelkezésre álló engedélyek számát.
b|AutoResetEvent egy Set hívása tipikusan egy már váró szálat enged át.|I|A sikeres átengedés után az esemény automatikusan nem jelzetté válik.
s|ManualResetEvent Reset hívása milyen állapotba teszi az eseményt?|Jelzett;*Nem jelzett;Törölt;Zárat tartó|A későbbi várakozások a következő Set-ig blokkolhatnak.
s|Mi történhet AutoResetEvent Set hívásakor, ha még senki nem vár, és nincs Reset?|A jel mindig elvész;*A következő WaitOne átmehet;Minden jövőbeli WaitOne átmegy;Az esemény megszűnik|Az állapot megmarad, de egy váró felhasználhatja.
`)
add('architecture', `
s|Document–View esetén két megjelenítés ugyanazt a szöveget mutatja. Hol érdemes a tartalmat tárolni?|Mindkét nézetben függetlenül;*A dokumentumban;Csak a vezérlő veremben;A cső két végén|A dokumentum központi állapota közös a nézetek számára.
s|Melyik architektúra illik beolvasás, transzformálás és export egymásra fűzésére?|Singleton;Document–View;*Pipes and Filters;Memento|Minden szűrő szabványos adatformátumot fogad és továbbít.
s|Melyik felelősség illik üzleti rétegbe?|A gomb rajzolása;Az SQL kapcsolat fizikai nyitása;*Kedvezmények szabályának alkalmazása;A külső CSS betöltése|A kedvezmény üzleti döntés, nem felületi vagy tárolási kérdés.
b|Három logikai rétegnek kötelező három külön szerveren futnia.|H|A logikai elkülönítés és a fizikai telepítési egység külön fogalom.
o|Sorrend: egy rétegzett alkalmazás kérésének útja a felülettől a tárolásig.|Felhasználói felület;Üzleti szolgáltatás;Adatelérési réteg|A felület az üzleti szolgáltatást hívja, az adatelérést a külön réteg végzi.
s|Mi segíti egy feldolgozócső tetszőleges szakaszának önálló tesztelését?|A globális mutálható állapot;*Meghatározott bemeneti és kimeneti szerződés;A szomszéd szűrő belső állapotának megosztása;A rajzolási nézetek összevonása|Így a szűrő izolálható ismert tesztadatokkal.
`)
add('uml', `
d|Hol található a kompozíciót jelző rombusz az ábrán?|A Tételnél;*A Rendelésnél;Mindkét oldalon;Nincs rombusz|A kitöltött rombusz a kompozit egész oldalán szerepel.|uml
d|Az ábrán hány rendeléshez tartozik egy sor?|Nullához is tartozhat;Legalább egyhez;*Pontosan egyhez;Akárhányhoz|A Rendelés oldalon látható 1 az egy tételhez tartozó rendelések száma.|uml
s|Merre mutat az általánosítás üres háromszöge?|Az altípus felé;*Az ős felé;A legkisebb multiplicitás felé;A kompozíció része felé|Az általánosabb osztály a nyíl célja.
s|Mit jelöl a + láthatósági jel?|Védett;Csomagszintű;*Publikus;Privát|A + publikus, a − privát, a # védett láthatóság.
s|Melyik viszony legalkalmasabb könyv és kölcsönző között, ha mindkettő külön is létezik?|Kompozíció;Öröklés;*Asszociáció;Realizáció|A kölcsönzés összekapcsolhat független életciklusú példányokat.
r|A kompozíció egész–rész viszony, mert UML-ben a multiplicitás darabszámkorlátot jelöl.|2|A két állítás önállóan igaz. A multiplicitás nem mondja meg, hogy a kapcsolat kompozíció-e.
s|Melyik kapcsolat jelöli interfész megvalósítását?|Folytonos vonal kitöltött rombusszal;*Szaggatott vonal üres háromszöggel az interfész felé;Folytonos vonal nyíl nélkül;Szaggatott vonal kitöltött rombusszal|A realizációt az interfészre mutató szaggatott háromszög jelöli.
`)
add('interaction', `
s|Ki lehet aktor egy fizetési use-case-nél?|Csak a fejlesztő;*A külső fizetési szolgáltatás;Bármely lokális privát metódus;Csak egy konkrét személy|A rendszeren kívül álló szolgáltatás is résztvevő szerepet játszhat.
s|Mi illik feltételes kuponkezelés ábrázolására egy önállóan működő fizetési use-case mellett?|Általánosítás minden esetben;*extend;include, amely mindig fut;Kompozíció|Az extend feltételesen ad viselkedést az alap use-case-hez.
s|Mit ábrázol egy életvonal a szekvenciadiagramon?|Adatbázis táblakulcsot;*Résztvevő időbeli jelenlétét;Minden szerver IP-címét;A projektterv időtartamát napokban|A résztvevőnek küldött és általa küldött üzenetek az életvonal mentén helyezkednek el.
s|Melyik kombinált fragmentum jelöl feltételes alternatív ágakat?|loop;par;*alt;ref|Az alt őrfeltételekkel választ az ágai közül.
s|Hogyan jelenhet meg a hívási sorrend kommunikációs diagramon?|A rombusz árnyalatával;*Számozott üzenetekkel;Adatbázis elsődleges kulccsal;Az aktor nevének hosszával|A számozás hordozza a sorrendet és a beágyazást.
b|Az include kapcsolattal kötelezően felhasznált részviselkedés emelhető ki.|I|Az include az alap use-case működésébe illeszti a másik use-case viselkedését.
`)
add('flow', `
s|Melyik elem gyűjti össze a párhuzamos feldolgozási ágakat az aktivitásdiagramon?|Merge;Döntés;*Join;Include|A join szinkronizálja a beérkező ágakat.
p|Párosítsd az aktivitásdiagram elemeit a szerepükkel!|Fork → párhuzamosítás;Merge → alternatív utak összevezetése;Decision → őrfeltételes választás|A fork több tokent indít, a decision választ, a merge továbbítja a befutó tokent.
s|Egy állapotátmenetben mit ad az őrfeltétel?|Az új osztály nevét;*Azt, hogy az esemény engedi-e az átmenetet;Az ábra koordinátáját;A párhuzamos ágak számát|Megfelelő trigger mellett az őrnek is igaznak kell lennie.
s|Mit jelöl az entry viselkedés?|Egy számláló normálformáját;*Az állapotba lépéskor futó műveletet;Csak az exit után futó kezelőt;Az aktivitásdiagram végpontját|Az entry minden releváns állapotba belépéskor fut.
b|Döntés után két kizáró alternatív ág automatikus összevezetésére a join az alapértelmezett elem.|H|A join mindkét ágat várná. Az alternatívák merge elemmel vezethetők össze.
s|Melyik diagram ad jobb képet egy rendelés állapotváltozásairól?|Osztálydiagram;Use-case;*Állapotdiagram;Telepítési diagram|Az állapotdiagram az eseményhez kötött állapotátmeneteket mutatja.
`)
add('process', `
s|Melyik modell központi döntési szempontja a kockázat iterációnkénti csökkentése?|Vízesés;*Spirál;Csak inkrementális;V modell|A spirálmodell minden körben az aktuális kockázatokat vizsgálja.
o|Rendezd sorrendbe a RUP fázisokat!|Előkészítés;Kidolgozás;Konstrukció;Átadás|A cél és hatókör után a fontos kockázatok, a megvalósítás, végül az átadás következik.
s|Melyik az inkrementális fejlesztés példája?|A teljes rendszer csak a végén használható;*A keresés után egy új export funkció szállítása;Egy meglévő gomb háromszori finomítása;A követelmények egyszeri lezárása|Az export az addigi rendszerhez új működő funkciót ad.
s|Melyik a mérhető nemfunkcionális követelmény?|A rendszer küldjön e-mailt;*A keresések 95%-a 500 ms-on belül térjen vissza megadott terhelésnél;A rendszer legyen szuper;A fejlesztő ismerje a C#-ot|A teljesítményhez számszerű küszöb és mérési környezet társul.
b|Egy fejlesztés egyszerre lehet iteratív és inkrementális.|I|Új funkciókat adhatunk, miközben a meglévőket iterációnként javítjuk.
s|Mely helyzet kedvez a merevebb vízeséses tervezésnek?|Hetente átírt igények;*Stabil követelmények és szerződéses fáziskapuk;Kísérleti termékpiac;Napi több funkcióteszt üzleti szereplőkön|Stabil környezetben megtervezhetők az egymásra épülő fázisok.
`)
add('testing', `
s|Melyik teszt a szolgáltatás és az adatbázis-illesztő közti szerződést vizsgálja valódi DB-vel?|Egységteszt izolált mockkal;*Integrációs teszt;Statikus elemzés;Használhatósági interjú|A komponensek valós együttműködése integrációs teszt tárgya.
m|Melyik tesztadat közvetlenül a 10–20 zárt tartomány határán vagy közvetlenül mellette található?|*9;*20;*21;15|A határok és közvetlen szomszédaik: 9,10,11,19,20,21.
s|Mi a regressziós teszt szerepe?|Csak sebességet mér;*A már működő viselkedés nem kívánt változását észleli;Előírja az architektúrát;Generálja a biztonsági mentést|A változtatás után ellenőrzi a korábban elfogadott viselkedést.
s|Melyik kérdés a validációé?|Megfelel-e a leírt függvény fejléce;*Megoldja-e a termék a felhasználó valós problémáját;Lefordult-e a projekt;Minden branch lefutott-e|A validáció az igényre, a verifikáció a specifikációra kérdez.
b|Utasításfedés lehet teljes akkor is, ha egy if hamis ága nem futott.|I|Ha a hamis ág nem tartalmaz külön utasítást, a teljes utasításfedés nem követeli meg.
s|Mi tipikus feketedobozos technika?|Minden branch számozása;*Ekvivalenciaosztályok kialakítása;Hívási verem instrumentációja;Ciklomatikus komplexitás kiszámítása|A technika a bemeneti tartomány és kimeneti viselkedés alapján tervez eseteket.
s|Ki számára ad közvetlen bizonyítékot az elfogadási teszt?|Csak a nyelvi fordítónak;*A megrendelőnek vagy az üzleti elfogadónak;Csak az operációs rendszernek;Csak a csomagkezelőnek|Azt vizsgálja, hogy a megoldás teljesíti-e az elfogadás feltételeit.
`)
add('management', `
s|Mi a baseline a konfigurációmenedzsmentben?|A projektötlet becslése;*Jóváhagyott, hivatkozható konfigurációállapot;A nulladik Git commit kötelező neve;Egyetlen hibajegy|A baseline adott állapotból építkezésre és összehasonlításra használható.
s|Melyik CMMI szinten szabványosítottak szervezeti szinten a folyamatok a klasszikus lépcsős modellben?|1 Kezdeti;2 Menedzselt;*3 Definiált;5 Optimalizáló az első ilyen szint|A 3. szint vezeti be a szervezeti szinten definiált folyamatokat.
n|Két párhuzamos feladatút hossza 3+7 és 4+2+5 nap. Mennyi a projekt minimális hossza?|11|A párhuzamos utak hosszának maximuma 11.
s|Melyik a minőségbiztosítás példája?|Egy kész adatfájl manuális ellenőrzése;*Kódreview szabály rendszeres felülvizsgálata;Egyetlen kimenet összehasonlítása;Kiosztott hibák archiválása|A minőségbiztosítás a folyamatot javítja és szabályozza.
s|Mi célszerű egy nagy hatású kockázathoz a kockázatlistában?|Csak egy név;*Felelős, válaszlépés és kiváltó feltétel;Csak végdátum;Csak a rendszer jelszava|Ezek a kockázat követését és kezelését teszik végrehajthatóvá.
p|Párosítsd a tevékenységeket!|Változás jóváhagyása kiadáshoz → konfigurációmenedzsment;Kritikus út számítása → projektmenedzsment;Folyamat auditálása → minőségmenedzsment|Az első a verziózott konfigurációt, a második az ütemezést, a harmadik a minőség folyamatát kezeli.
s|Mire jó a követelmény és teszt közötti nyomonkövethetőségi kapcsolat?|Növeli a CPU órajelet;*Megmutatja, mely követelményhez van elfogadási bizonyíték;Helyettesíti a tesztet;Kizárja a változtatásokat|A kapcsolatból látható a lefedettség és a változás érintett köre.
s|Melyik az optimalizáló érettségi szint jellemzője?|Ad hoc működés;Csak alapvető követés;*Mért eredményekből kiinduló folyamatos javítás;A verziókezelés tiltása|A legmagasabb klasszikus szint a kvantitatív alapokon álló fejlesztést használja.
`)
add('sql', `
s|Melyik kifejezés vizsgálja helyesen a NULL hiányértéket SQL-ben?|= NULL;<> NULL;*IS NULL;LIKE NULL|Az egyenlőség NULL esetén UNKNOWN, az IS NULL külön predikátum.
s|Mit távolít el a SELECT DISTINCT?|Minden NULL értéket;*Az azonos eredménysorok ismétlődéseit;A táblakulcsokat;Az ORDER BY műveletet|A DISTINCT a teljes kiválasztott sor alapján szünteti meg a többszöröződést.
n|Mennyit ad COUNT(v), ha a négy sor értéke 4, NULL, 4, 9?|3|A COUNT(v) a három nem NULL sort számolja, a duplikációt megtartja.
s|Melyik művelet választ sorokat a relációalgebrában?|Projekció;*Szelekció;Unió;Átnevezés|A szelekció predikátuma sorokat szűr.
s|Mi kell az osztályonként kettőnél több dolgozót tartalmazó csoportok szűréséhez?|WHERE COUNT(*) > 2;*HAVING COUNT(*) > 2;ORDER BY COUNT(*) > 2;DISTINCT COUNT(*) > 2|A csoportképzés utáni aggregátumot HAVING vizsgálja.
n|Két bal oldali sorból az elsőhöz három jobb oldali sor illeszkedik, a másodikhoz egyik sem. Hány eredménysor a LEFT JOIN?|4|Az elsőhöz három sor, a másodikhoz egy NULL-lal kiegészített sor készül.
s|Melyik SQL művelet teszi lehetővé tábla lekérdezési jogának kiosztását?|SELECT;*GRANT SELECT;COMMIT;UPDATE SELECT|A GRANT rendeli a megadott jogot felhasználóhoz vagy szerephez.
s|A UNION ALL mit tesz az eredménysorok duplikációival?|Mindig eltávolítja;*Megőrzi;NULL-ra cseréli;Egyetlen táblába írja|Az ALL halmaz helyett zsák jelleggel egyesít.
s|Mi garantálja az SQL lekérdezés sorrendjét?|A tábla fizikai sorrendje;*ORDER BY;Az elsődleges kulcs puszta megléte;A DISTINCT önmagában|Az ORDER BY határozza meg a szerződés szerinti sorrendet.
`)
add('er', `
s|Hova kerül az idegen kulcs az Osztály 1:N Dolgozó leképezésénél?|Az Osztály táblába a dolgozónév;*A Dolgozó táblába az Osztály kulcsa;Mindkét táblába kötelező;Minden dolgozó külön táblát kap|A több oldali sor tud az egy oldal sorára hivatkozni.
s|Mi legyen egy N:M kapcsolótábla alapja ismétlés nélküli kapcsolat esetén?|Egyetlen szöveges mező;*A két egyed kulcsa, amelyek együtt kulcsot adnak;Az egyik egyed neve;Az egyik tábla beolvasása tömbbe|A kulcspár határozza meg az összekapcsolt példányokat.
s|Mely mezők azonosíthatják a szoba sorszámát épületenként?|Csak a szobaszám;Csak az épület;*Épületazonosító és szobaszám;A szoba leírása|A részleges kulcs az épület kulcsával lesz egyedi.
b|NULL idegen kulccsal kifejezhető az opcionális részvétel az N oldalon.|I|NULL engedélyezésekor a sor tartozhat egyik kapcsolati célhoz sem.
s|Mi tárolandó egy Hallgató–Tárgy kapcsolatban kapott jegy esetén?|A Hallgató ugyanazt a jegyet minden tárgyra;*A kapcsolati sor attribútumaként a jegy;A Tárgy minden hallgató átlagát tárolja;A jegy mindig idegen kulcs|A jegy a konkrét hallgató–tárgy párhoz tartozik.
m|Altípusonkénti tábláknál mi gyakori?|*Az altípus kulcsa az őstípusra hivatkozik;*Az ős közös mezői külön táblában vannak;Minden altípusnak szükségképpen új, független kulcsa van;Az altípus nem tárolhat saját mezőt|Az örökölt azonosságot kulcsazonosság, a saját adatokat altípustábla fejezi ki.
s|Mi a DBMS külső szintjének szerepe a háromsémás modellben?|A lemezblokkok kiosztása;*Különböző felhasználói nézetek megadása;A külső kulcsok kötelező használata;Az alkalmazás UI tesztfuttatása|A külső szint a felhasználói megjelenéseket, a belső a fizikai szerkezetet írja le.
`)
add('normal', `
s|Mi A⁺ az R(ABCD) és A→B, B→D, CD→A mellett?|ABCD;*ABD;AD;A|A-ból B, majd D következik. C-t semmi nem állítja elő.
s|Mi az AB→C függés alanya?|C;*AB;ABC;Az összes attribútum neve|A bal oldali attribútumhalmaz határozza meg a jobb oldalt.
s|R(ABCD), AB a kulcs, A→D és D nem elsődleges. Mi sérül biztosan?|1NF atomi érték követelménye;*2NF;Csak a BCNF;Az idegen kulcs kötelező megléte|D a jelölt kulcs saját részhalmazától függ.
s|Miben engedékenyebb a 3NF a BCNF-nél?|A bal oldal lehet üres mindig;*Nem szuperkulcs bal oldal mellett megenged kulcsattribútum jobb oldalt;A redundanciát nem vizsgálja;Minden tranzitív függést elfogad|A 3NF kivétele az elsődleges attribútum a jobb oldalon.
s|R(ABC) és A→B, B→C esetén melyik jelölt kulcs?|AB;BC;*A;C|Az A lezárása ABC, és a másik kettőből A nem vezethető le.
b|Egy jelölt kulcsnak egy relációban feltétlen a legkevesebb attribútumból kell állnia az összes kulcs közül.|H|Minimalitás részhalmaz szerint értendő, ezért különböző hosszúságú jelölt kulcsok létezhetnek.
m|R(ABC), AB→C és C→B. Mi jelölt kulcs?|*AB;*AC;C;BC|AB és AC minden attribútumot meghatároz. A önmagában nem elég, és a kapott kulcsok minimálisak.
s|Bináris dekompozíció R₁,R₂ mikor veszteségmentes a szokásos FD feltétel szerint?|A metszet mindkét sémában üres;*A metszet funkcionálisan meghatározza valamelyik komponenst;Legalább egy kapcsoló oszlop van mindig;A táblanevek azonosak|A közös attribútumok valamelyik oldalt egyértelműen azonosítják.
s|Mi sérti tipikusan az 1NF-et hagyományos skalár modellben?|Két elsődleges attribútum;*Egy oszlopban változó hosszú telefonlista tárolása lekérdezendő egyedi elemek helyett;Egy külső kulcs;Egy numerikus oszlop|Az érték egyedi elemeinek külön kezelése 1NF-ben külön sorokra vagy skalár attribútumokra vezet.
`)
add('storage', `
n|Hány 180 bájtos, nem törhető rekord fér 4096 hasznos bájtba?|22|4096/180 egészrésze 22.
n|23 rekord fér egy blokkba. Hány blokk kell 1100 rekordhoz?|48|47·23=1081 kevés, ezért 48 blokk kell.
n|299 adatblokkhoz ritka index épül. Egy 1000 bájtos indexblokkba 24 bájtos rekordok kerülnek. Hány indexblokk szükséges?|8|floor(1000/24)=41 bejegyzés fér, ceil(299/41)=8.
s|Melyik index alkalmas természetesen rendezett széles intervallum bejárására?|Hash index;*B+ fa;Egyelemű heap;GC gyökér|A megfelelő levéltől kezdve a levelek lánca sorrendben járható.
s|Melyik tárolásnál nincs a rekordoknak kulcs szerinti fizikai sorrendjük a beszúrási elv alapján?|Rendezett indexelt állomány;*Heap;Szekvenciális rendezett állomány;Klaszterezett B+ fa|Heapben az új rekord alkalmas szabad helyre kerül.
s|Miért tartozik a mutatóméret az indexrekord hosszához?|Mert az index csak mutató;*Az indexbejegyzés kulcsot és hivatkozást egyaránt tárol;A rekord soha nem fér blokkba;Minden mutató elhagyható|A tárkapacitást a teljes bejegyzés mérete határozza meg.
s|Melyik helyzetben indokolt egy hashelésre épülő hozzáférés?|Tartományon rendezett lista előállításához;*Sok egyenlőségi megkereséshez;Minimum gyors kereséséhez rendezés nélkül;Az összes rekord kulcs szerinti bejárásához|A hash közvetlenül egy kulcs rekeszét jelöli ki, kulcssorrend nélkül.
s|Mit jelent az invertált index dokumentumszavak esetén?|Dokumentumról visszaadja a szöveget;*A szóból megadja az előfordulási dokumentumokat;Mindig fordítva rendezi a betűket;Minden szót azonos rekeszbe tesz|A terminushoz találatlistát rendelő szerkezet fordított irányú hozzáférést biztosít.
`)
add('transactions', `
s|Melyik ACID-tulajdonság védi a már sikeresen commitált adatot újraindítás után?|Izoláció;*Tartósság;Atomikusság;Sorosíthatóság önmagában|A tartósság a véglegesítés utáni megmaradást jelenti.
s|Melyik műveletpár konfliktus azonos X-en?|R1(X), R2(X);R1(X), R1(X);*R1(X), W2(X);W1(X), R2(Y)|Külön tranzakciók, azonos objektum és legalább egy írás kell.
s|W2(X) majd R1(X) sorrendben mi az irány a precedenciagráfban?|T1→T2;*T2→T1;Mindkettő;Nincs él|Az él a korábbi művelet tranzakciójától a későbbi felé mutat.
s|Mi az elveszett frissítés tipikus esete?|Két olvasás ugyanarról;*Két tranzakció azonos régi értékből számol, a későbbi felülírja az első eredményt;Rollback után nincs módosítás;Külön táblákat írnak|A második írás nem használja fel az első módosítását.
b|Szigorú 2PL-ben az exkluzív zárakat commitig vagy abortig tartjuk.|I|Ez megakadályozza, hogy másik tranzakció nem végleges módosítást olvasson vagy felülírjon.
s|Mi sérti a kétfázisú zárprotokollt?|Zár kérése a tranzakció elején;Az összes zár egyszerre elengedése;*Új zár kérése egy korábban tartott zár elengedése után;Több zár tartása|Az elengedéssel kezdődő csökkenő fázisban nem történhet új zárfoglalás.
s|Mikor beszélünk fantomról?|Ugyanazt a rekordot kétszer olvassuk változatlanul;*Ismételt tartomány-lekérdezés közben más tranzakció új illeszkedő sort szúr be;A tábla több indexet kap;A sor mentésekor atomikusság érvényesül|A találati halmaz tagjai változnak, nem csupán egy már olvasott sor értéke.
m|Mi segíthet adatbázis-helyreállításnál?|*Redo végleges tranzakciók hiányzó írásaihoz;*Undo nem végleges tranzakciók hatásához;A log teljes mellőzése;A commit sorrend találgatása|A napló elegendő információt ad a szükséges ismétléshez vagy visszavonáshoz.
s|Példányverziókon alapuló olvasáskor mi az egyik általános lehetőség?|Soha nem lehet több verzió;*Az olvasó a saját pillanatképéhez megfelelő korábbi verziót látja;A sor minden olvasáskor törlődik;Minden író és olvasó azonos új értéket lát|Az MVCC több verziót tarthat, hogy az olvasó az izoláció szerinti állapotot lássa.
`)
add('optimization', `
s|Mikor hasznos a hash join tipikusan?|Egyenlőtlenségi illesztésnél bármikor;*Egyenlőségi illesztésnél;Csak szöveges rendezésnél;Csak nulla sort adó lekérdezésnél|A hash a megegyező kapcsolókulcsokat egy rekeszhez rendeli.
n|Belső illesztésben azonos k kulcsból 3 sor van R-ben és 4 sor S-ben. Hány k kulcsú eredménysor keletkezik?|12|Az egyenlő kulcsú csoportok minden párja illeszkedik, 3·4=12.
n|R=18 blokk, S=50 blokk és 8 elérhető puffer. Szokásos block nested loop esetén R a külső. Hány bemeneti blokk-I/O történik az output nélkül?|168|R-csoport mérete 6, háromszor olvassuk S-t. 18+3·50=168.
s|Miért lehet jó az előzetes projekció optimalizáláskor?|Megszüntet minden join feltételt;*Kisebb sorok kerülhetnek a köztes eredménybe;Minden NULL-t eltüntet;Fizikai táblát hoz létre mindig|A felesleges attribútumok elhagyása csökkentheti a köztes I/O-t.
s|Mi kell a rendezett bemeneti merge joinhoz előrendezés nélkül?|Két eltérő hash függvény;*Mindkét bemenet rendezett az illesztő kulcson;Mindkét reláció egyelemű;Külső kulcs nélküli tábla|A rendezett bejárás csak egyező kulcssorrend mellett haladhat összehangoltan.
s|Miért előnyös költségbecslésnél az oszlophisztogram?|Garantálja a normálformát;*Jobb szelektivitásbecslést adhat egyenetlen eloszlásnál;Törli a túlcsordulást;Az optimális memóriát lefoglalja|A gyakori és ritka értékek külön kezelhetők.
s|Melyik átalakítás helyes egy belső join esetén, ha a feltétel csak R oszlopait érinti?|A szűrés törlése;*Az R szűrése a join előtt;S tetszőleges szűrése;LEFT JOIN-ra váltás feltétel nélkül|Az eredmény ugyanazokból az R sorokból képezhető, kisebb bemenettel.
n|Egy 400 soros táblán az első predikátum szelektivitása 0,25, a másodiké 0,4. Függetlenség feltételezésével hány sor felel meg egyszerre?|40|A becsült közös szelektivitás 0,1, ezt szorozzuk 400-zal.
`)
export const bank = questions
