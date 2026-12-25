# ZADNJI BUS ZA SPLIT: cijeli prompt za izradu igre

Napravi kompletnu 2D pixel art igru "Zadnji bus za Split" prema ovom dokumentu. Svi tekstovi u igri su na hrvatskom.

**Oznake u dokumentu**
- `[FRONTEND]` = radi se u mapi `frontend/`
- `[BACKEND]` = radi se u mapi `backend/`
- `[OBOJE]` = tiče se oba dijela

**Najvažnije pravilo:** radi korak po korak prema poglavlju 14. Nakon svakog koraka stani, reci mi kako da ga isprobam i čekaj moju potvrdu.

---

## 1. TEHNOLOGIJA I PODJELA [OBOJE]

| | FRONTEND | BACKEND |
|---|---|---|
| Mapa | `frontend/` | `backend/` |
| Alati | Phaser 3, TypeScript, Vite | Node.js, Express, TypeScript, SQLite |
| Zadaća | Cijela igra: mape, likovi, razgovori, mini igre, zvuk, spremanje napretka | Samo ljestvica najboljih rezultata |
| Kad se radi | Koraci 1-10 | Korak 11 |

- Igra mora raditi i kad backend nije upaljen. Tada umjesto ljestvice piše "Ljestvica trenutno nije dostupna".
- Adresa backenda je u `.env` datoteci, ne u kodu.

```
zadnji-bus/
  PROMPT.md
  frontend/
    src/
      main.ts
      scene/       (izbornik, mjesto, vožnja, završetak, ljestvica)
      miniigre/    (svaka mini igra u svojoj datoteci)
      sustavi/     (stanje, vrijeme, razgovori, spremanje, zvuk)
      sucelje/     (traka sa stanjem, okvir za razgovor, gumbi za mobitel)
      grafika/     (crtanje likova i pozadina kodom, palete)
      podaci/      (JSON: mjesta, likovi, razgovori, vožnje, završeci)
      api/         (poziv prema backendu)
    public/        (kasnije PNG slike i zvukovi)
  backend/
    src/
      server.ts
      rute/
      baza/
      provjere/
```

---

## 2. PRIČA [FRONTEND]

Ljeto je, petak, 18:00. Mate (27) iz Splita došao je u Vukovar kod tete Kate po domaći kulen, jer je sestri Ani obećao da će ga donijeti kao svadbeni dar. Na kolodvoru se sjeti da je kulen ostao na stolu, potrči natrag i kad se vrati, zadnji bus za Split odlazi mu pred nosom.

Ana se udaje sutra u 17:00. Mate ima 20 €, mobitel koji jedva drži i kulen koji svi žele probati. Mora stopom preko cijele Hrvatske.

**Fore koje se ponavljaju kroz igru**
- **Kulen:** svatko koga Mate sretne osjeti miris i traži komad.
- **Mama Nediljka:** zove u svakom mjestu osim u Splitu i svaki put pita isto: "Di si? Jesi jeo? Jel kulen čitav?"
- **Bus:** Mate u nekoliko mjesta ugleda isti bus kako baš odlazi. Vozač Stipe mu svaki put veselo mahne.
- **Pijetao Jozo:** uskoči na traktor u Vukovaru i prati Matu do kraja. Ništa ne govori, ali ima izraz lica za sve.

**Obrat na kraju:** bus stigne u Split tek nakon svadbe. Stipe je zapravo ujak mladoženje, a u prtljažniku vozi paket od tete Kate: još jedan kulen, "za svaki slučaj".

---

## 3. PRAVILA IGRE [FRONTEND]

**Stanje igrača (uvijek vidljivo na vrhu)**
- **Vrijeme:** počinje u petak u 18:00. Rok je subota u 17:00, točno 1380 minuta kasnije.
- **Novac:** počinje na 20 €. Ne može ispod 0.
- **Energija:** 0-100, počinje na 100.
- **Kulen:** 0-100 %, počinje na 100 %.

Vrijeme teče samo kroz radnje, ne dok igrač hoda ili razmišlja.

**Kako izgleda svako mjesto**
1. Kratka uvodna scena.
2. Mate hoda po maloj mapi (pogled sa strane, širina 3-4 ekrana) i razgovara s likovima.
3. Glavni problem mjesta rješava se na jedan od tri načina: A, B ili C.
4. Mini igra.
5. Vožnja u iduće mjesto.

**Cijena radnji (ista u svim mjestima)**

| Radnja | Vrijeme | Energija | Novac | Kulen |
|---|---|---|---|---|
| Osnovni zadatak mjesta (uvijek) | 30 min | 0 | 0 | 0 |
| Način A: daš kulen | 10 min | -5 | 0 | -11 % |
| Način B: pomogneš radom | 40 min | -20 | 0 | 0 |
| Način C: platiš | 20 min | -10 | -8 € | 0 |
| Razgovor sa sporednim likom | 5 min | 0 | 0 | 0 |
| Javiš se mami | 5 min | 0 | 0 | 0 |
| Sitni posao (jednom po mjestu) | 20 min | -5 | +10 € | 0 |
| Kava ili hrana (jednom po mjestu) | 5 min | +15 | -2 € | 0 |
| Traženje suvenira | 0 | 0 | 0 | 0 |

**Rezultat mini igre**

| Rezultat | Učinak |
|---|---|
| Odlično | +10 energije |
| Prolaz | +10 min |
| Loše | +25 min, -10 energije |

Mini igra se nikad ne mora ponavljati. Igrač uvijek ide dalje, samo gubi vrijeme.

**Ostalo**
- Svaka vožnja daje +10 energije, jer Mate zadrijema.
- Kad energija padne na 0, Mate zaspe: gubi 180 minuta i budi se s 40 energije. Prvi put ga pijetao Jozo odmah probudi, pa ne gubi vrijeme.
- Prije svakog izbora igrač vidi koliko ga on košta.
- U postavkama postoji opcija "Lakše mini igre".

---

## 4. RUTA I VOŽNJE [FRONTEND]

Između mjesta prikaži pikseliziranu kartu Hrvatske s Matinom rutom, a zatim scenu vožnje: vozilo se kreće, krajolik prolazi, likovi razgovaraju i igrač bira jedan odgovor. Taj odgovor mijenja energiju, novac ili kulen za najviše 5 i nikad ne mijenja vrijeme.

| # | Od - do | Trajanje | Vozi | Fora vožnje |
|---|---|---|---|---|
| 1 | Vukovar - Osijek | 90 min | Djed Marijan, traktor | Prestiže ih bicikl, pa puž. Djed tvrdi da "leti". |
| 2 | Osijek - Slavonski Brod | 75 min | Dario, stari crveni auto | Ne prestaje govoriti. Objašnjava svoju ideju za aplikaciju koja ti kaže jesi li gladan. |
| 3 | Slavonski Brod - Zagreb | 150 min | Kamiondžija Đuro, kamion s lubenicama | Svakoj lubenici je dao ime. |
| 4 | Zagreb - Karlovac | 45 min | Folklorno društvo, kombi | Vježbaju cijelim putem. Mate mora svirati tamburicu. |
| 5 | Karlovac - Gospić | 120 min | Pčelar Joso, kombi s košnicama | "Samo se nemoj micat." |
| 6 | Gospić - Zadar | 75 min | Teta Manda, terenac preko Velebita | Puše bura, ona vozi jednom rukom, drugom jede sir. |
| 7 | Zadar - Šibenik | 60 min | Klaus i Helga, kamper | Dolaze 30 godina i govore dalmatinski bolje od Mate. |
| 8 | Šibenik - Split | 75 min | Barba Šime, ribarski brod | Zna svaku hrid po imenu i sa svakom je u svađi. |

---

## 5. SVIH 9 LEVELA [FRONTEND]

### LEVEL 1: VUKOVAR
- **Izgled:** Dunav, zlatni zalazak, žitna polja, mali kolodvor. Vodotoranj se vidi u daljini, samo kao dio krajolika.
- **Likovi:** teta Kata, djed Marijan, prodavačica karata Ljubica.
- **Uvod:** bus odlazi pred nosom. Ljubica: "Idući je u ponedjeljak."
- **Problem:** djed Marijan ide traktorom u Osijek, ali tek kad završi posao.
  - **A:** daš mu komad kulena i posao odjednom može čekati.
  - **B:** utovariš mu bale sijena.
  - **C:** platiš mu gorivo.
- **Mini igra "Traktor":** cesta se pomiče, igrač mijenja tri trake i izbjegava rupe, kokoši i bundeve. Traje 45 sekundi. Odlično: 0-1 udarac. Prolaz: 2-4. Loše: 5 i više.
- **Događaj:** pijetao Jozo uskoči na traktor.
- **Suvenir:** mala Vučedolska golubica.
- **Primjer:** Djed: "Di ćeš, sinko?" Mate: "U Split." Djed: "Ajme. Oš do Osijeka pa dalje vidi?"

### LEVEL 2: OSIJEK
- **Izgled:** Tvrđa, Drava, secesijske kuće, večernja svjetla.
- **Likovi:** baka Marica, njezin unuk Dario, konobar Zvonko.
- **Problem:** Dario može voziti, ali baka ne pušta nikoga gladnog iz kuće.
  - **A:** kulen ide u njezin čobanac.
  - **B:** opereš suđe i nacijepaš drva.
  - **C:** platiš Dariju gorivo, pa on nagovori baku.
- **Mini igra "Tri tanjura":** ritam igra. Pritisni kad žlica dođe u označeno polje, svaki tanjur je brži. Odlično: preko 85 % pogodaka. Prolaz: 55-85 %. Loše: ispod 55 %.
- **Suvenir:** mali bakreni kotlić.
- **Primjer:** Mate: "Hvala, sit sam." Baka: "Dobro. Onda samo još jedan mali." (tanjur je veći od prethodnog)

### LEVEL 3: SLAVONSKI BROD
- **Izgled:** odmorište uz cestu, neonska svjetla, duboka noć, obrisi tvrđave u daljini.
- **Likovi:** kamiondžija Đuro, noćna prodavačica Snježana, izgubljeni svadbeni orkestar.
- **Problem:** Đuri su se prosule lubenice i ne može krenuti.
  - **A:** kulen mu vrati volju za životom.
  - **B:** sakupiš lubenice po parkiralištu.
  - **C:** platiš orkestru da pomogne.
- **Mini igra "Lubenice":** slaganje na prikolicu. Lubenice različitih veličina padaju odozgo, igrač ih pomiče lijevo i desno, a hrpa se njiše. Odlično: 15 i više složenih. Prolaz: 9-14. Loše: 8 i manje.
- **Događaj:** bus stoji na pumpi i krene čim mu Mate priđe.
- **Suvenir:** stara knjiga bajki.
- **Primjer:** Đuro: "Pazi na Branku, ona je osjetljiva." (Branka je lubenica)

### LEVEL 4: ZAGREB
- **Izgled:** katedrala, Trg, plavi noćni tramvaj, sivo-plava paleta, mokri asfalt.
- **Likovi:** kontrolor Božo, studentica Petra, vođa folklornog društva Štef.
- **Problem:** kombi folklornog društva kreće s drugog kraja grada, a nedostaje im jedan svirač.
  - **A:** kulenom podmitiš gladno društvo da te pričekaju.
  - **B:** obučeš nošnju i odradiš probu s njima.
  - **C:** kupiš karte i platiš doplatu za noćnu liniju.
- **Mini igra "Noćni tramvaj":** provuci se kroz gužvu na stanici, izbjegni kontrolora i uđi u pravi tramvaj od tri koji dolaze. Vrijeme: 60 sekundi. Odlično: iz prve. Prolaz: iz druge. Loše: treći pokušaj ili istek vremena.
- **Suvenir:** licitarsko srce.
- **Primjer:** Božo: "Kaj je to u torbi?" Mate: "Kulen." Božo: "A karta za njega?"

### LEVEL 5: KARLOVAC
- **Izgled:** rijeka, vrbe, jutarnja magla, prva zora, drveni most.
- **Likovi:** pčelar Joso, ribič Ivo koji nikad ništa ne ulovi, pekarica Višnja.
- **Problem:** Josin ključ od kombija pao je u rijeku i odnijela ga je struja.
  - **A:** ribič Ivo zna gdje je ključ, ali prvo bi doručkovao kulen.
  - **B:** pomogneš Josi presložiti košnice dok ne nađe rezervni.
  - **C:** iznajmiš bolji kanu.
- **Mini igra "Kanu":** spust rijekom, izbjegavaj kamenje i grane te skupljaj znakove koji vode do ključa. Traje 50 sekundi. Odlično: 0-1 udarac. Prolaz: 2-4. Loše: 5 i više.
- **Suvenir:** privjesak u obliku zvijezde.
- **Primjer:** Mate: "Grize li što?" Ivo: "Komarci."

### LEVEL 6: GOSPIĆ
- **Izgled:** Lika, livade, Velebit u pozadini, drvene ograde, jutarnje sunce.
- **Likovi:** teta Manda, čobanin Mile, turist koji traži Teslinu rodnu kuću u krivom smjeru.
- **Problem:** ovce su zauzele cestu i nitko ne može proći.
  - **A:** kulenom pridobiješ psa ovčara i Milu.
  - **B:** popraviš ogradu.
  - **C:** kupiš od Mile cijeli kolut sira pa ti pomogne.
- **Mini igra "Ovce":** pogled odozgo. Mate tjera 12 ovaca u tor, a one bježe od njega. Vrijeme: 60 sekundi. Odlično: svih 12. Prolaz: 8-11. Loše: manje od 8.
- **Suvenir:** mala lička kapa.
- **Primjer:** Manda: "Puše li?" Mate: "Odnilo mi je kapu." Manda: "Onda ne puše."

### LEVEL 7: ZADAR
- **Izgled:** riva, kameni trgovi, prvi pogled na more. Paleta se naglo mijenja u svijetli kamen i plavo.
- **Likovi:** Klaus i Helga, ulični svirač Roko, teta Zorka s tržnice.
- **Problem:** Klaus i Helga ne kreću dok još jednom ne čuju svoju melodiju s morskih orgulja.
  - **A:** kulen im bude još draži od melodije.
  - **B:** pomogneš teti Zorki prenijeti robu, a ona ih nagovori.
  - **C:** platiš Roku da svira s tobom.
- **Mini igra "Morske orgulje":** igra pamćenja. Pet stepenica, pet tonova, ponovi melodiju koja je svaki put za jedan ton duža. Odlično: 8 tonova i više. Prolaz: 5-7. Loše: ispod 5.
- **Suvenir:** bočica soka od višnje maraske.
- **Primjer:** Klaus: "Ajme, mali, pa di ćeš po ovoj zvizdi?" Mate: (gleda u kameru)

### LEVEL 8: ŠIBENIK
- **Izgled:** strme kamene skale, tvrđava, katedrala, podnevno sunce, galebovi.
- **Likovi:** barba Šime, klapa koja se ne može dogovoriti tko fuša, nona Tonka na prozoru.
- **Problem:** Šimin brod je u luci, a on na vrhu grada i ne silazi bez svoje kape.
  - **A:** baciš galebu komad kulena da ispusti kapu.
  - **B:** odneseš noni Tonki spizu na zadnji kat, pa ti pokaže prečac.
  - **C:** kupiš Šimi novu kapu.
- **Mini igra "Skale i galeb":** platformer. Trči i skači gore po skalama, izbjegavaj galebove i mačke. Traje do 60 sekundi. Odlično: ispod 35 sekundi. Prolaz: 35-50. Loše: preko 50.
- **Događaj:** bus prolazi obalom, Stipe maše.
- **Suvenir:** šibenski botun.
- **Primjer:** Nona: "Mali, jesi za kavu?" Mate: "Žurim, nona." Nona: "Ko te pita. Sidi."

### LEVEL 9: SPLIT
- **Izgled:** riva, palme, Dioklecijanova palača, Marjan, Bačvice, zlatno popodne.
- **Likovi:** kum Toni, Ana, mama Nediljka, tri dide na klupi koji sve komentiraju.
- **Problem:** kum Toni ima prstenje, a igra picigin na Bačvicama i ne odlazi dok partija ne završi.
  - **A:** ekipi podijeliš kulen pa pristanu na zadnju lopticu.
  - **B:** odigraš cijelu partiju s njima.
  - **C:** častiš ekipu pićem.
- **Mini igra "Picigin":** loptica ne smije pasti u more. Trči lijevo i desno i udaraj u pravom trenutku, a za spektakularan bacak dobiješ bod više. Odlično: 20 udaraca i više. Prolaz: 10-19. Loše: ispod 10.
- **Kraj:** Mate i Toni trče kroz Palaču do crkve. To je kratka scena bez izazova u kojoj se usput pojave likovi iz ranijih mjesta.
- **Suvenir:** loptica za picigin.
- **Primjer:** Mate: "Toni, svadba je!" Toni: "Pomalo. Još jedna."

---

## 6. ZAVRŠECI [FRONTEND]

Provjeravaj ovim redom i uzmi prvi koji odgovara. "Na vrijeme" znači da je proteklo najviše 1380 minuta.

| # | Naziv | Uvjet | Što se dogodi |
|---|---|---|---|
| 1 | Legenda (tajni) | Na vrijeme, kulen 80 % i više, svih 9 suvenira, svih 8 maminih poziva | Mati dižu spomenik od kulena na Rivi. Svi likovi s puta dolaze na svadbu. |
| 2 | Junak svadbe | Na vrijeme, kulen 60 % i više | Mate ulazi u crkvu, svi plješću kulenu. |
| 3 | Dobar brat | Na vrijeme, kulen 20-59 % | Ana ga zagrli. Mama: "A di je ostatak?" |
| 4 | Čuvar špage | Na vrijeme, kulen ispod 20 % | Mate svečano preda špagu od kulena. Mama to nikad neće zaboraviti. |
| 5 | Ponoćni gulaš | Kasni, kulen 20 % i više | Propustio je crkvu, ali spasio večeru. |
| 6 | Pranje suđa | Kasni, kulen ispod 20 % | Mate pere suđe do jutra, a Jozo mu dodaje tanjure. |

- Ako je igrač propustio tri mamina poziva ili više, mama u završnoj sceni ima dodatnu rečenicu o tome.
- Nakon svakog završetka ide zajednička scena s busom i drugim kulenom (obrat iz poglavlja 2), pa odjavna špica s kartom puta i odlukama igrača.

---

## 7. BODOVI [OBOJE]

| Stavka | Bodovi | Najviše |
|---|---|---|
| Kulen | 10 po postotku | 1000 |
| Dolazak prije roka | 2 po minuti, najviše 300 minuta | 600 |
| Suveniri | 50 po komadu | 450 |
| Mamini pozivi | 25 po javljanju | 200 |
| Mini igre s rezultatom "Odlično" | 50 po igri | 450 |
| **Ukupno** | | **2700** |

Tko kasni, dobiva 0 bodova za vrijeme. Frontend računa bodove za prikaz, a backend ih ponovno računa sam i sprema samo svoj rezultat.

---

## 8. IZGLED I GRAFIKA [FRONTEND]

- Unutarnja rezolucija 320x180, uvećana bez zamućenja (`pixelArt: true`).
- Vesele, jake boje, tamni obrubi, crveni krovovi, bijeli oblaci.
- Palete: Slavonija zlatna i zelena, Zagreb sivo-plavi, Lika tamnozelena i kamena, Dalmacija svijetli kamen i more.
- Nebo se mijenja prema vremenu u igri: zalazak 18-21 h, noć 21-5 h, zora 5-7 h, dan 7-18 h.
- Pozadine imaju 3 sloja koja se pomiču različitom brzinom.
- Mate: 16x24 piksela, bijela košulja, ruksak iz kojeg viri kulen. Kulen se na liku smanjuje kako ga nestaje.
- Animacije: stajanje, hodanje, trčanje, spavanje, slavlje.
- Zasad sve nacrtaj kodom, tako da svaki lik i pozadinu kasnije mogu zamijeniti PNG slikom istog imena.
- Svi likovi i vozila su izmišljeni. Bez stvarnih marki i logotipa.

## 9. SUČELJE I UPRAVLJANJE [FRONTEND]

- **Kompjuter:** strelice ili WASD, E ili razmaknica za razgovor i radnju, Esc za pauzu.
- **Mobitel:** gumbi na ekranu, igra u vodoravnom položaju. Ako je mobitel uspravan, prikaži poruku da ga treba okrenuti.
- **Glavni izbornik:** Nova igra, Nastavi, Ljestvica, Suveniri i završeci, Postavke.
- **Postavke:** glasnoća glazbe, glasnoća zvukova, brzina teksta, lakše mini igre.
- **Razgovor:** okvir s portretom, imenom i tekstom koji se ispisuje slovo po slovo. Pritisak odmah prikaže cijeli tekst.
- Font mora podržavati č, ć, ž, š, đ i biti čitljiv na mobitelu.
- Prije svake mini igre prikaži kratke upute i gumb "Ajmo".

## 10. ZVUK [FRONTEND]

- Kratka originalna 8-bitna melodija za svaki kraj: tamburaška u Slavoniji, gradska u Zagrebu, mirna u Lici, vesela u Dalmaciji. Ne koristi postojeće pjesme.
- Zvukovi: korak, razgovor, novac, gubitak kulena, mobitel, uspjeh, neuspjeh, pijetao.
- Zvukove zasad generiraj kodom. Zvuk se pali tek nakon prvog pritiska igrača.

## 11. SPREMANJE [FRONTEND]

- Automatski spremi u `localStorage` pri ulasku u svako mjesto i nakon svake mini igre.
- Spremaj: mjesto, vrijeme, novac, energiju, kulen, suvenire, mamine pozive, rezultate mini igara i donesene odluke.
- Otključani završeci i skupljeni suveniri ostaju i nakon nove igre.
- Ako je spremljena igra oštećena, ponudi novu igru umjesto da se igra sruši.

---

## 12. LJESTVICA [BACKEND]

**POST /api/rezultati** sprema rezultat.

```json
{
  "nadimak": "Mate",
  "minute": 1290,
  "kulen": 78,
  "suveniri": 7,
  "mamaPozivi": 5,
  "odlicneMiniIgre": 4
}
```

Provjere prije spremanja:
- nadimak: 2-15 znakova, samo slova, brojke, razmak, crtica i podvlaka
- minute: cijeli broj, 1050-10000 (brže od 1050 nije moguće)
- kulen: cijeli broj, 0-100
- suveniri: 0-9, mamaPozivi: 0-8, odlicneMiniIgre: 0-9
- neispravni podaci vraćaju status 400 i jasnu poruku na hrvatskom

Backend sam izračuna bodove prema poglavlju 7 i vrati bodove i mjesto na ljestvici.

**GET /api/rezultati** vraća 10 najboljih, poredanih po bodovima. Kod istih bodova prvi je onaj s manje minuta.

**GET /api/zdravlje** vraća `{ "ok": true }`.

**Baza (SQLite), tablica `rezultati`:** id, nadimak, minute, kulen, suveniri, mama_pozivi, odlicne_mini_igre, bodovi, vrijeme_unosa.

**Sigurnost**
- Upiti prema bazi samo s parametrima, nikad spajanjem teksta.
- Najviše 10 slanja u minuti s iste adrese.
- CORS dopušta samo adresu frontenda iz `.env` datoteke.
- Bez registracije, lozinki i osobnih podataka.

**Na strani frontenda:** nakon završetka igrač može upisati nadimak i poslati rezultat ili to preskočiti. Nadimak prikazuj samo kao običan tekst.

---

## 13. HUMOR I KVALITETA KODA [OBOJE]

- Humor je topao i domaći, na račun situacija i navika. Bez politike, rata i vrijeđanja ljudi ili krajeva.
- Likovi govore blago svojim krajem, ali tako da ih svi razumiju.
- Svaki glavni lik ima barem 6 rečenica, sporedni barem 3.
- Svi razgovori, mjesta, likovi i brojke iz tablica su u JSON datotekama, ne u kodu.
- Kod mora proći TypeScript provjeru bez grešaka.
- Testovi za: računanje vremena, odabir završetka i bodove.
- Ako nešto nije jasno, odaberi jednostavnije rješenje i reci mi što si odabrao.

---

## 14. KORACI

**[FRONTEND]**
1. Projekt, glavni izbornik i Mate koji hoda kroz Vukovar.
2. Traka sa stanjem, sustav vremena, razgovori i izbori A, B, C.
3. Cijeli Vukovar, mini igra "Traktor" i prva vožnja.
4. Osijek i mini igra "Tri tanjura".
5. Slavonski Brod i mini igra "Lubenice".
6. Zagreb i mini igra "Noćni tramvaj".
7. Karlovac i Gospić, mini igre "Kanu" i "Ovce".
8. Zadar i Šibenik, mini igre "Morske orgulje" i "Skale i galeb".
9. Split, mini igra "Picigin", svih 6 završetaka i odjavna špica.
10. Zvuk, spremanje, suveniri, postavke, gumbi za mobitel i testovi.

**[BACKEND]**

11. Mapa `backend/`, baza, sve rute, provjere i testovi.

**[OBOJE]**

12. Spajanje ljestvice s igrom, završna provjera cijele igre od Vukovara do Splita i README s uputama kako pokrenuti frontend i backend.

Nakon svakog koraka:
- napiši što je napravljeno i koje su datoteke nove
- daj mi točne naredbe za pokretanje
- reci mi što da isprobam
- stani i čekaj da napišem "dalje"

**Kreni samo s korakom 1.**
