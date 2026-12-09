# MISE MOZEK: Ztracený svět vědomostí

Offline vzdělávací hra pro žáky 3.–9. ročníku.

## Spuštění

```bash
npm start
```

Otevři `http://localhost:4173`.

## Offline sestavení

```bash
npm run build
```

Výsledek je v `dist/index.html`. Tento soubor lze otevřít přímo v prohlížeči bez internetu.

## Testy

```bash
npm test
```

## Učitelský režim

Na úvodní obrazovce lze otevřít „Učitelský režim“. Lze filtrovat otázky, zobrazit náhled,
vytvářet a upravovat otázky, měnit možnosti odpovědí a klíče, mazat otázky,
kontrolovat datovou validaci a exportovat/importovat JSON otázek.
Po volbě „Uložit změny“ se vlastní sada ukládá do LocalStorage tohoto prohlížeče
a používá se při hraní místo výchozí sady. Otázky se automaticky připravují zvlášť
pro ročníky 3–9 a učitelský editor může vlastní sadou zaměřit konkrétní ročník.
Při nedostupném úložišti zůstanou změny
aktivní jen do zavření aplikace; editor zobrazí toto upozornění.

Učitelský režim není autentizace ani zabezpečená administrace.

## Aktuálně hratelné místnosti

Mise „Útok na školní síť“ začíná simulovaným incidentem. Hráč postupně rozpozná čtyři
varovné prvky v ukázkovém e-mailu a rozhodne o bezpečném ověření přes oficiální kontakt.
Pokusy, nápovědy, body a rozehraný stav místnosti se ukládají lokálně. Po dokončení
se udělí klíč DŮVĚRA.

Mise „Tajemný přístup“ zahrnuje posouzení tří fiktivních ukázek hesel, sestavení
modelové fráze z nabídnutých slov a reakci na nevyžádaný požadavek druhého faktoru.
Má pět bodovaných kroků; rozehraný postup a zvolená slova se ukládají lokálně.
Hra nikdy nepožaduje skutečné heslo. Po dokončení se udělí klíč IDENTITA a odemkne
se mise „Síťové centrum“.

Síťové centrum je hratelná pětkroková analýza časové osy, podezřelých událostí,
souvislostí a bezpečné reakce. Po dokončení uděluje klíč ANALÝZA.

Datový archiv vede hráče výběrem zálohy, kritérii obnovy, testovacím postupem
a schválením odpovědnou osobou. Po dokončení uděluje klíč OBNOVA.

Bezpečnostní velín je rozhodovací scénář pro dokumentaci incidentu, izolaci zařízení,
prověřování rozsahu a schválenou obnovu. Po dokončení uděluje klíč ODPOVĚDNOST.

Závěrečná mise „Aktivace Digitální pevnosti“ zpřístupní komplexní incident až po
získání pěti předchozích klíčů. Jako odměnu uděluje odznak STRÁŽCE DIGITÁLNÍ PEVNOSTI.

## Grafika a zvuk

Sci-fi motiv prostupuje úvodním nastavením, mapou světů, výběrem misí, terminály
s otázkami, výsledkovou obrazovkou i učitelským editorem. Výukové otázky používají
scény podle mise; asistentka NORA se objevuje v herních a výsledkových obrazovkách.
Poštovní centrum navíc zobrazuje holografický ukazatel zabezpečení, který se mění
při odhalování varovných signálů a při dokončení rozhodnutí. Tlačítko zvuku v úvodu
i místnosti vypíná nebo zapíná krátké zvukové efekty; volba se ukládá lokálně
v nastavení hry. Zvuk je generován přímo v prohlížeči a nevyžaduje internet ani
externí zvukové soubory.
