# Bilješke: Zadnji bus za Split

Stanje na 25. 12. 2026., nakon svih 12 koraka i dva dodatna levela (Rijeka i tajni Varaždin 1776). Upute za pokretanje su u [README.md](../README.md), a puni zahtjevi u [PROMPT.md](PROMPT.md) i [Ostali_Leveli_Prompt.md](Ostali_Leveli_Prompt.md).

## Što je igra

2D pixel art avantura na hrvatskom. Mate (27) propustio je u Vukovaru zadnji bus za Split, a sestra Ana udaje se sutra u 17:00. Ima 20 €, slab mobitel i domaći kulen koji svi žele probati, pa stopom ide preko Hrvatske.

- **Stanje igrača:** vrijeme (petak 18:00, rok 1380 minuta, a od Anine poruke u Rijeci 1500), novac, energija i kulen. Vrijeme teče samo kroz radnje.
- **Svako mjesto:** uvod, hodanje po mapi i razgovori, glavni problem na jedan od tri načina (A kulen, B rad, C novac), mini igra, vožnja.
- **Kraj:** šest završetaka, a zatim obrat s busom i drugim kulenom.
- **Fore koje se ponavljaju:** mama Nediljka, bus i vozač Stipe, pijetao Jozo.

Tehnologija: Phaser 3, TypeScript i Vite u `frontend/`; Express, TypeScript i SQLite u `backend/`.

## Pokretanje

Iz mape `Zadnji_Bus_Za_Split`:

```powershell
cd zadnji-bus/frontend
```
```powershell
npm.cmd run dev
```

- U VS Codeu isto radi `F5` (postavke su u `.vscode/launch.json`, i u mapi `zadnji-bus` i u mapi `Zadnji_Bus_Za_Split`, pa može biti otvorena bilo koja).
- `frontend/index.html` otvoren izravno (Live Server ili dvoklik) prebaci na pokrenutu igru, a ako ne radi, na gotovu verziju u `dist/`. Zato nakon promjena treba pokrenuti `npm.cmd run build`. Ta verzija nema ljestvicu.
- `npm.cmd test` pokreće testove, `npm.cmd run provjera` provjerava tipove, a `npm.cmd run build` radi gotovu verziju u `dist/`.
- **Igra na internetu, i za mobitel:** <https://ivanturic2018-source.github.io/Zadnji-Bus-Za-Split/>. Radi i kad je računalo ugašeno, zajedno s ljestvicom. Stranica prikazuje granu `gh-pages`, u kojoj je sadržaj mape `frontend/dist`; nakon promjena treba je ponovno izgraditi i poslati, ne osvježava se sama.
- Za isprobavanje promjena na mobitelu prije objave: `npm.cmd run dev -- --host`, pa na mobitelu u istoj Wi-Fi mreži otvori adresu koju ispiše pod `Network`. Ako se ne otvori, Windows vatrozid treba dopustiti Node.js na privatnoj mreži.
- Koristi se `npm.cmd`, jer PowerShell često blokira `npm`.
- Node.js 26.15.1 instaliran je wingetom u koraku 1. Ako terminal ne nalazi `npm`, ponovno otvori VS Code.

**Ljestvica** je na internetu, na Cloudflareu, i zajednička je svima: `https://zadnji-bus-ljestvica.zadnji-bus-backend.workers.dev`. Tu adresu igra čita iz `frontend/.env`. Kod za Cloudflare je u `backend/cloudflare/`, a nakon promjene se šalje s `npm.cmd run internet` u mapi `backend`. Naredbe za pregled i brisanje pojedinog rezultata su u README-u.

**Ljestvica na računalu (Express backend)** služi za razvoj. Ako u `frontend/.env` piše `http://localhost:3001`, pokreće se i gasi sama uz igru, i uz `dev` i uz `preview`. To radi dodatak `pokreniLjestvicu` u `frontend/vite.config.js`. Zasebno se pokreće s `npm.cmd run dev` u mapi `backend`; ako već radi, igra koristi nju.

- Radi na `http://localhost:3001`. Port, adresa igre i datoteka baze su u `backend/.env` (predložak je `.env.example`).
- I ovdje `npm.cmd test` pokreće testove, a `npm.cmd run provjera` provjerava tipove.
- Rezultati su u `backend/ljestvica.db`; za praznu ljestvicu zaustavi igru i obriši tu datoteku.

**Prečaci za isprobavanje** (rade samo uz `npm.cmd run dev`):

- `http://localhost:5173/?mjesto=split` kreće od zadanog mjesta. Može i `&kulen=30` ili `&minute=1400`.
- `http://localhost:5173/?zavrsetak=legenda` otvara završetak: `legenda`, `junak`, `brat`, `spaga`, `gulas` ili `sudje`.
- `http://localhost:5173/?scena=poziv` otvara završnu scenu "Poziv iz Dublina".
- `http://localhost:5173/?tajna=tramvaj` otvara Varaždin: `tramvaj`, `grad`, `trg` ili `povratak`.
- Uz prečac se ništa trajno ne sprema, pa prava spremljena igra i vitrina ostaju netaknute.

## Što je napravljeno (koraci 1-12)

| Mjesto | Mini igra | Vožnja dalje |
|---|---|---|
| Vukovar | Traktor | Djed Marijan, traktor |
| Osijek | Tri tanjura | Dario, stari auto |
| Slavonski Brod | Lubenice | Đuro, kamion |
| Zagreb | Noćni tramvaj | Folklorno društvo, kombi |
| Karlovac | Kanu | Pčelar Joso |
| Rijeka | Dizalica | Nona Nevija, motor s prikolicom |
| Gospić | Ovce | Teta Manda, terenac |
| Zadar | Morske orgulje | Klaus i Helga, kamper |
| Šibenik | Skale i galeb | Barba Šime, brod |
| Split | Picigin | trk kroz Palaču do crkve |

Nakon Splita idu jedan od šest završetaka, scena s busom i drugim kulenom te odjavna špica s kartom puta i odlukama igrača. Na kraju je scena "Poziv iz Dublina", koja najavljuje nastavak "Zadnji let za Split", pa kartica "Kraj".

Uz to rade:

- uvodna priča od pet kadrova: što se dogodilo prije 18:00 i koji je cilj igre
- glavni izbornik, pauza, traka sa stanjem i karta Hrvatske
- razgovori s portretima i izbori s unaprijed prikazanom cijenom
- sitni posao, hrana i suvenir u svakom mjestu, a mamin poziv u svakom osim u Splitu
- spavanje kad energija padne na 0
- nebo i svjetlo prema dobu dana
- sva grafika i font nacrtani kodom; PNG istog imena u `public/slike/` zamjenjuje crtež
- napeta melodija s bubnjevima za svaki zadatak (mini igru), osim za "Morske orgulje"
- melodija za svaki kraj i dvanaest zvukova, sve generirano kodom, tek nakon prvog pritiska
- automatsko spremanje pri dolasku u mjesto, nakon svake radnje u njemu i nakon mini igre, i stavka Nastavi; oštećena igra nudi novu
- vitrina sa suvenirima i završecima, koja ostaje i nakon nove igre
- postavke (glazba, zvukovi, brzina teksta, lakše mini igre), iz izbornika i iz pauze
- gumbi na ekranu mobitela i poruka da ga treba okrenuti; uspravan mobitel zaustavlja igru
- puni zaslon na mobitelu: otvara ga prvi dodir i polaže igru vodoravno; za iPhone uputa i ikona za početni zaslon
- bodovi prema poglavlju 7, prikazani u odjavnoj špici
- backend ljestvice: slanje rezultata, deset najboljih, provjere, ograničenje slanja i baza
- ljestvica u igri i upis nadimka nakon špice, uz mogućnost preskakanja; bez backenda piše da nije dostupna
- gumbi gore, dolje i E za sve izbore na mobitelu
- ljestvica s cijelim popisom (do 100 putnika) i pojedinostima svakog puta: kako je riješeno svako mjesto, ocjena mini igre, suvenir i mama
- Rijeka: kišni level s lukom, novim rokom, busom koji ode unatrag i vožnjom u kojoj kiša stane po crti
- tajni Varaždin 1776: otključavanje na Trgu, zlatni tramvaj, grad, mini igra "Kante", anđeosko pero i posljedice do kraja igre
- pomoć za tajni level u izborniku, zaključana do prve prijeđene igre
- komentar na igru nakon upisa na ljestvicu i mapa `feedback/` u koju se komentari preuzimaju
- Matina odjeća: sedam kompleta, šest ih se otključava završecima, a bira se u glavnom izborniku
- sitni posao u svakom mjestu je kratka igra (do 15 sekundi), svaka s drugim načinom igranja
- 175 automatskih testova u `frontend/testovi/` i 96 u `backend/testovi/`

## Usporedba s dokumentom (PROMPT.md)

**Napravljeno, po poglavljima**

| Poglavlje | Stanje |
|---|---|
| 1. Tehnologija i podjela | gotovo: `frontend/` i `backend/`, adrese u `.env`, igra radi i bez backenda |
| 2. Priča i fore | gotovo: kulen, mama, bus i Stipe, Jozo, obrat s drugim kulenom |
| 3. Pravila | gotovo: vrijeme, novac, energija, kulen, cijene radnji, spavanje, lakše mini igre |
| 4. Vožnje | gotovo: karta i sve vožnje s odgovorima (sada 9) |
| 5. Mjesta | gotovo: svih 9 mjesta, 9 mini igara i 9 suvenira |
| 6. Završeci | gotovo: svih 6, mamina dodatna rečenica, zajednička scena i špica |
| 7. Bodovi | gotovo: u igri i ponovno na backendu |
| 8. Izgled | gotovo: sve nacrtano kodom, slike se mogu zamijeniti PNG-om |
| 9. Sučelje | gotovo |
| 10. Zvuk | gotovo: 4 melodije i 8 zvukova |
| 11. Spremanje | gotovo |
| 12. Ljestvica | gotovo: rute, provjere, baza, sigurnost, upis nadimka |
| 13. Kvaliteta koda | gotovo: tekstovi i brojke su u JSON-u, a test pada ako se tekst vrati u kod |
| 14. Koraci | svih 12 napravljeno |

**Traži se u dokumentu, a još nije do kraja**

- [x] Svi tekstovi i brojke u JSON-u. U kodu su ostali samo raspored na ekranu, sitnice u kretanju i natpisi nacrtani na slikama (npr. "Odmorište").
- [x] Gumbi na mobitelu: imaju ih i "Noćni tramvaj" i "Ovce". "Morske orgulje" se sviraju dodirom stepenica, pa im gumbi ne trebaju.
- [ ] Legenda, "svi likovi s puta dolaze na svadbu": nema tete Kate ni Stipe. Namjerno, zbog obrata s drugim kulenom.
- [x] Split u "zlatno popodne": od 12 do 18 h u Splitu su nebo i svjetlo zlatni, i u piciginu, trku i Legendi.

**Treba doraditi u igri**

- [ ] Odigrati Rijeku i Varaždin. Provjereni su automatski, a nije ih prošao čovjek.
- [ ] Odigrati cijelu igru i javiti je li težina dobra. Izmjerena je automatskim igračima koji sve vide s 0,2 s zakašnjenja: "Kanu" je bio pretežak (0 od 20 prolaza), pa je olakšan. "Picigin" im je bio lak (12 od 12 odlično).
- [ ] Poslušati melodije i zvukove, i nove melodije zadataka. Glasnoća je ujednačena mjerenjem, a ne uhom.
- [x] Isprobati na pravom mobitelu: igra radi.
- [ ] Isprobati puni zaslon na pravom mobitelu. Provjeren je u Chromeu na računalu, simuliranim dodirom.
- [x] Omogućiti ljestvicu na mobitelu u istoj mreži.
- [x] Spremati i usred mjesta: "Nastavi" vraća Matu tamo gdje je bio nakon zadnje dovršene radnje.
- [x] Pustiti ljestvicu na internet, da radi i na objavljenoj igri.
- [x] Napraviti git repozitorij, da postoji povijest promjena. Korijen mu je mapa `zadnji-bus`; `.env`, baza ljestvice, `node_modules` i `dist` ne spremaju se u njega.

**Poznato ograničenje:** backend sam računa bodove, ali ne zna je li igra stvarno odigrana, pa se može poslati izmišljen rezultat unutar dopuštenih granica.

## Odluke koje smo donijeli

**Općenito**

- Radi se korak po korak; nakon svakog se čeka potvrda.
- Kod izbora na mobitelu gumbi gore i dolje biraju, a E potvrđuje. Dodir retka prvo ga samo istakne, a idući ga potvrdi, da slučajan dodir ne potroši kulen. U izbornicima jedan dodir i dalje odmah otvara stavku.
- Shift je trčanje, a jednostavna pauza dodana je već u koraku 1.
- Na računalu se igra uvećava samo cijelim pikselima, pa oko slike može ostati rub. Na mobitelu slika uvijek ispuni visinu; rub ostaje samo lijevo i desno, jer su mobiteli duži od omjera 16:9, i u njemu su gumbi.
- Ako igrač na mobitelu izađe iz punog zaslona, vraća ga sljedeći dodir. Preglednik puni zaslon dopušta samo na dodir, pa se ne može otvoriti sam.

**Pravila i tijek**

- Osnovnih 30 minuta piše iznad izbora i naplati se zajedno s njim.
- Razgovor s glavnim likom mjesta ne košta vrijeme. Sporedni lik košta 5 minuta samo prvi put.
- Kad Jozo probudi Matu, energija se vraća na 40.
- Mama zove kad Mate prvi put prođe određenu točku; propušten poziv ne može se nadoknaditi.
- Karta se sama zatvori nakon par sekundi ili na E.
- Sitni poslovi: uspjeh donosi 10 €, a neuspjeh 5 €; vrijeme i energija su isti. "Ne sad" ne košta ništa. Ne ulaze u bodove ni na ljestvicu. Igra se odvija usred mjesta (`frontend/src/poslovi/`), a brojke i tekstovi su u `podaci/poslovi.json`.
- Odjeća se otključava iz već skupljenih završetaka, pa vrijede i oni od prije: Legenda daje Zlatnog Matu, Junak svadbe odijelo, Dobar brat kockasti dres, Čuvar špage Matu od špage, Ponoćni gulaš kuhara, a Pranje suđa Kralja suđa. Mijenja samo izgled. Opis je u `podaci/odjeca.json`, a crteži u `grafika/odjeca.ts`.
- Koraci se čuju samo dok se Mate vidi, pa u tramvaju utihnu, a na kraju mini igre stane.
- Uvodna priča pokrene se prije svake nove igre. U izborniku više nema svoju stavku. Preskače se na Esc ili dodirom na "Preskoči".
- "Secret Level" je u izborniku od početka, ali zaključan do prvog završetka (bilo kojeg). Otključan pokazuje tri koraka do Varaždina, a zvjezdice pokazuju što je u spremljenoj igri već obavljeno. Tekst je u `frontend/src/podaci/tajna.json`, a pravila u `sustavi/trag.ts`.
- U uvodu vrijeme pokazuje preklopna ploča iz naslova igre. Zadnji kadar završi u 17:59, pa se igra nastavi točno kad bus ode u 18:00. Kadrovi i tekst su u `frontend/src/podaci/uvod.json`, a kuhinja tete Kate u `grafika/uvod.ts`.
- Nova igra pita za potvrdu ako već postoji spremljena. Spremljena igra briše se tek na kraju špice.
- "Lakše mini igre" mijenjaju brzine i broj prepreka, a pragovi za ocjenu ostaju isti. "Ovce" tada traju 90 sekundi, a orgulje opraštaju dvije pogreške.
- U "Noćnom tramvaju" i "Ovcama" gumbi su prozirniji, da se ispod njih vidi Mate. I dalje može ići i prema prstu na polju.

**Podešavanje težine**

- "Dizalica": automatski igrač s ljudskim zakašnjenjem prenese sva četiri tereta za oko 35 od 60 sekundi. "Kante": odlično u trećini pokušaja, inače prolaz; uz lakše mini igre uvijek odlično.
- "Ovce" i na mobitelu traju 60 sekundi (90 uz lakše mini igre), ali su lakše nego na računalu: ovca izbliza ne jurne u stranu i malo sama vuče prema vratima. Brojke su u `miniigre.json`, u odjeljku `prstima`. Automatski igrač s gumbima prije je utjerao prosječno 1 ovcu od 12, a sada svih 12 za oko 37 sekundi. Pragovi za ocjenu su isti.
- Melodije zadataka su u `podaci/melodije-zadataka.json`. Sviraju od "Ajmo" do ocjene, a inače svira glazba kraja. "Morske orgulje" ostaju bez glazbe, jer se ondje melodija pamti po sluhu.
- Brojke mini igara su u `frontend/src/podaci/miniigre.json`, u odjeljku svake igre; `lakse` sadrži samo ono što je u lakšoj inačici drukčije.
- Upute u toj datoteci same preuzmu brojke, npr. `{trajanje}` u "Ovcama" i "Skalama".
- Cijene radnji i brzina hodanja su u `pravila.json`, a natpisi karte, izbora i trake sa stanjem u `sucelje.json`.

- Sitni poslovi, automatski igrač s ljudskim zakašnjenjem: pladanj i staklo uspiju u oko tri četvrtine pokušaja, a ostali gotovo uvijek. Čovjek ih još nije sve odigrao.

**Po mjestima**

- Vukovar: u mini igri vozi Mate, a u vožnji djed.
- Osijek: glavni izbor je kod bake, Dario je sporedni lik. Bus vas pretekne u vožnji.
- Slavonski Brod: pada 20 lubenica, a broje se one koje ostanu na prikolici.
- Zagreb: prvi tramvaj nikad nije pravi; hvatanje kod Bože troši pokušaj; način A, B ili C ne mijenja mini igru.
- Karlovac: bove pokazuju put, ali ne utječu na ocjenu.
- Rijeka: glavni izbor je kod none Nevije, a Berto, Silvano i zvončari su sporedni. Po danu ondje uvijek pada kiša. Vožnja do Gospića traje 75 min; dokument to ne navodi, a s tim brojem novo mjesto troši otprilike dva sata, koliko je i rok duži.
- Rijeka: spremljene igre koje su već bile iza nje automatski dobiju rok 19:00.
- Varaždin: sve se pamti među obavljenim stvarima pod "tajna/..." (`sustavi/tajna.ts`), pa ne ulazi u brojače, bodove ni ljestvicu. Igra se ondje sprema kao da je Mate u Zagrebu, a nastavi se na pravom mjestu.
- Varaždin: knjigu bajki treba naći u istoj igri. Tko odbije tramvaj, u toj ga igri više ne vidi. Datum Mate pita kod kočijaša Franca ili kad prođe pokraj njega.
- Varaždin: anđeosko pero nudi se samo nakon "Prolaz" i "Loše", i troši se čim se igra ponovi.
- Gospić: glavni izbor vodi Mile; "Ovce" završavaju čim je svih 12 u toru.
- Zadar: melodija počinje s dva tona; glazba tada utihne, da ne smeta pamćenju.
- Šibenik: skale se slažu nasumično; pad u rupu vraća na zadnju skalu.
- Split: glavni izbor je kod Tonija. Ana je na prozoru, pa kulen vidi tek u crkvi. Umjesto poziva mama stoji na Rivi.
- Split je zlatan tek od podneva; tko stigne ranije, vidi običan dan. Sat i popis mjesta su u `pravila.json` (`zlatnoPopodne`).
- Picigin: igra se s tri loptice, a broje se samo Matini udarci. Bacak vrijedi dva boda umjesto jednog. Partija završava kod 25 bodova.

**Kraj igre**

- "Poziv iz Dublina" dolazi nakon svakog završetka i traje oko 45 sekundi. Preskače se na Esc ili "Preskoči", a tada odmah dođe kartica "Kraj". Ne mijenja stanje, bodove ni ljestvicu, a spremljena igra briše se prije nje, na kraju popisa zasluga. Dokument je `Zavrsna_Scena.md`, tekstovi i položaji su u `podaci/poziv.json`, a crteži u `grafika/poziv.ts`.
- Knjiga na Stipinu stolu, koju dokument traži, namjerno je izbačena, da ne oda kraj nastavka. Njegove su rečenice ostale iste.
- Kad se nastavak objavi, njegovu adresu (https) treba upisati u `nastavakAdresa` u `podaci/poziv.json`; tada se na kartici "Kraj" pojavi gumb "Igraj nastavak". Dok je prazno, gumba nema.
- U završnoj sceni gore umjesto stanja piše mjesto i mjesec, jer se radnja događa pet mjeseci kasnije.
- Trk kroz Palaču ne troši vrijeme i može se preskočiti na E. Završetak se bira prema stanju nakon Picigina.
- U završetku Legenda na svadbi nema tete Kate ni Stipe, jer oni tek šalju i voze drugi kulen.
- Dodan je mladoženja Duje, jer dokument spominje samo da je Stipe njegov ujak.
- Uvjeti i tekstovi završetaka su u `podaci/zavrseci.json`.

**Ljestvica**

- S Rijekom su se promijenila pravila: najviše je 2825 bodova, najbrži mogući put 1130 minuta, a za vrijeme se dobivaju bodovi prema roku 19:00. Rezultati upisani prije toga zadržali su stare bodove.
- Kod upisa i na ljestvici na mobitelu nema gumba E, jer se bira dodirom. Gumbi gore i dolje pojave se tek kad je igrača više od deset.
- S pojedinosti jednog igrača može se odmah na prethodnog i idućeg.
- Za internet je odabran Cloudflare: besplatan je, radi i kad je računalo ugašeno, a baza D1 je također SQLite. Provjere, bodovi i upiti isti su kao u Express backendu (`backend/src/`), a različit je samo ulaz, `backend/cloudflare/ljestvica.ts`.
- Uz rezultat se šalje i put po mjestima. Dokument ga ne traži, pa nije obavezan, ali se mora slagati s brojem suvenira, poziva i odličnih igara.
- Na ljestvicu dolazi samo tko dovrši igru i upiše nadimak; nedovršeni putovi se ne bilježe.
- Komentar može ostaviti samo tko se upisao na ljestvicu: do 200 znakova, uz njegov nadimak. Slanje dijeli ograničenje od 10 u minuti s rezultatima.
- Komentari se spremaju u istu bazu na internetu, jer stranica ne može pisati u mapu na računalu. Skripta `feedback/preuzmi.mts` ih preuzme u `feedback/komentari.txt`: dvoklikom na `preuzmi-komentare.cmd` i sama pri svakom pokretanju igre na računalu.
- Komentare vidi samo tko ima pristup Cloudflare računu: server ih prima, ali ih ne pokazuje, a `komentari.txt` se ne šalje u javni repozitorij.
- Na internetu ljestvici smiju pristupiti dvije adrese: objavljena igra i igra na računalu.

- Koristi se SQLite koji je ugrađen u Node.js, a TypeScript se pokreće izravno, bez prevođenja. Zato treba Node.js 24 ili noviji.
- Slovo kojeg nema u fontu igre u tuđem nadimku prikaže se kao upitnik.
- Backend na računalu sluša samo to računalo. Mobitel ljestvicu zove preko adrese igre, a Vite upit proslijedi backendu; radi uz `dev` i `preview`.
- Zato svi mobiteli i računalo dijele isto ograničenje od 10 slanja u minuti.
- Uz iste bodove i iste minute prvi je onaj tko je rezultat poslao prije.
- Isti nadimak smije se pojaviti više puta, jer nema registracije.
- U ograničenje od 10 slanja u minuti broje se i neispravna. Adrese se pamte samo u memoriji i ne zapisuju se u bazu.
- Pravila bodovanja postoje i u igri i u backendu; test pada ako se razlikuju.
