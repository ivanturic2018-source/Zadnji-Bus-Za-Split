# ZADNJI BUS ZA SPLIT: završna scena "Poziv iz Dublina"

Dodaj u **prvu igru** (`zadnji-bus/`) kratku cutscenu koja najavljuje nastavak "Zadnji let za Split". Ovo je jedina iznimka od pravila iz drugog prompta da se prva igra ne mijenja. Mijenjaj samo ono što ova scena traži.

---

## 1. KADA SE PRIKAZUJE [FRONTEND]

Redoslijed: završetak → bus i drugi kulen (`Obrat`) → odjavna špica (`Spica`) → **nova scena `Poziv`** → kartica "Kraj" (upis na ljestvicu ili glavni izbornik).

- Prikazuje se nakon **svakog** od šest završetaka. Priča prati drugi kulen, koji je uvijek čitav.
- Ne mijenja bodove, stanje, završetak ni ljestvicu.
- Traje oko 45 sekundi. Dalje se ide na E ili dodirom, a cijela se scena preskače na Esc ili "Preskoči", kao uvodna priča.

---

## 2. SCENARIJ [FRONTEND]

**Natpis na crnom:** "Pet mjeseci kasnije..."

### Kadar 1: mamina kuhinja u Splitu
Studeni, iza prozora bura. Na polici uokvirena slika sa svadbe. Drugi kulen visi iznad stola, pod natpisom "NE DIRATI". Mate ga gleda, Jozo gleda Matu.

- Pripovjedač: "Drugi kulen visi netaknut već pet mjeseci. To je obiteljski rekord."
- Mama: "Ne gledaj ga. Jesi jeo?"

### Kadar 2: pismo
Zvono na vratima. Kroz otvor za poštu ulijeće zelena omotnica sa zlatnim pečatom.

- Mate: "Piše: Poštovani gospodin Kulen."
- Mama: "Otkad on dobiva poštu?"
- Pismo preko cijelog ekrana:

> "Poštovani gospodine Kulen, primljeni ste na Svjetsko prvenstvo kobasica. Dublin, 22. prosinca. Karta i medalja čekaju. Pratnja nije obavezna."

- Mate: "Kako su uopće čuli za njega?"

### Kadar 3: teta Kata na mobitelu
Portret tete Kate u okviru za razgovor.

- Kata: "Ja sam ga prijavila. Za svaki slučaj."
- Mate: "Teta, u Irsku?"
- Kata: "Ti ga odvedi. I da mi ga vratiš do Badnjaka. Čitavog."
- Mate: "Ovaj put neću ništa zaboraviti."

### Kadar 4: Stipe na kavi
Stipe sjedi za stolom s vrlo debelom knjigom "Kako letjeti".

- Stipe: "Dublin? Lijepo. Ja ti mijenjam struku."
- Mate: "U koju?"
- Stipe: "Vidit ćeš. Mahat ću ti."

### Kadar 5: odlazak
Mate zatvara ruksak s kulenom. Jozo vadi putovnicu. Iza njih mama potiho puni plastičnu kutiju ručkom i vadi svoju putovnicu.

- Mate: "Mama, što radiš?"
- Mama: "Ništa. Perem suđe."

### Završni natpis
Preklopna ploča iz naslova prve igre okrene se iz "ZADNJI BUS" u "ZADNJI LET", uz zvuk aviona. Ispod piše:

> "ZADNJI LET ZA SPLIT. Nastavit će se..."

Zatim se pojavi postojeća kartica "Kraj".

---

## 3. POVEZANOST S NASTAVKOM

| Ovdje | U "Zadnji let za Split" |
|---|---|
| Kulen pozvan u Dublin | Drugi kulen je prvak svijeta, priča počinje u Dublinu |
| "Vrati ga do Badnjaka" | Teta Kata čeka prvaka u Splitu na Badnjak |
| Pismo naslovljeno na gospodina Kulena | Avionska karta glasi na "Kulen, g." |
| Stipe uči letjeti i maše | Pilot malog aviona i zadnjeg leta |
| Mama sprema ručak i putovnicu | Cijelim putem ide jedno mjesto iza Mate |
| Jozo vadi putovnicu | Jozo putuje s putovnicom |

---

## 4. TEHNIKA [FRONTEND]

- Nova scena `scene/Poziv.ts` na temelju `scene/Prica.ts`, kao `Obrat.ts`. Dodaj je u popis scena u `main.ts`.
- `scene/Spica.ts` nakon popisa zasluga pokreće `Poziv`, a kartica "Kraj" dolazi poslije scene. Spremljena igra i dalje se briše kao dosad.
- Svi tekstovi i položaji idu u novu datoteku `podaci/poziv.json`.
- Kuhinja, pismo, knjiga, putovnice i kutija crtaju se kodom, u istom pikseliziranom stilu (320x180).
- Novi zvukovi: zvono na vratima i avion. Poštuju postavke glasnoće i brzine teksta.
- Mobitel: sve radi dodirom, bez novih gumba.
- Prečac za isprobavanje u `sustavi/precac.ts`: `?scena=poziv`. Radi samo u razvoju.
- U `podaci/poziv.json` dodaj polje `nastavakAdresa`, zasad prazno. Kad se nastavak objavi, na kartici "Kraj" pokaže se gumb "Igraj nastavak". Dok je polje prazno, gumba nema.

**[BACKEND]** Nema promjena.

---

## 5. PROVJERA

- `npm.cmd test` i `npm.cmd run provjera` prolaze.
- Dodaj test: svi govornici iz `poziv.json` postoje, a tekstovi stanu u okvir.
- Isprobaj svih šest završetaka i preskakanje scene, na računalu i na mobitelu.
- Gotovu verziju na internet šalji tek kad ti to izričito dopustim.
