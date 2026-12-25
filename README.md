# Zadnji bus za Split

**Igraj odmah, i na mobitelu:** <https://ivanturic2018-source.github.io/Zadnji-Bus-Za-Split/>

2D pixel art igra na hrvatskom. Mate je u Vukovaru propustio zadnji bus, a sestra mu se udaje sutra u 17:00 u Splitu. Ima 20 €, slab mobitel i domaći kulen koji svi žele probati.

- `frontend/` je cijela igra (Phaser 3, TypeScript, Vite). Radi i sama.
- `backend/` je samo ljestvica najboljih (Express, TypeScript, SQLite).

## Što treba

[Node.js](https://nodejs.org) 24 ili noviji. Baza je ugrađena u njega, pa se ništa drugo ne instalira.

U PowerShellu se piše `npm.cmd`, jer Windows često blokira samo `npm`. Na Macu i Linuxu piši `npm`, a `copy` zamijeni s `cp`.

## Prvo pokretanje

Naredbe kreću iz ove mape (`zadnji-bus`). Datoteke `.env` se namjerno ne dijele s kodom; ako ih već imaš, preskoči naredbe `copy`.

```powershell
cd frontend
npm.cmd install
copy .env.example .env
cd ../backend
npm.cmd install
copy .env.example .env
cd ..
```

## Pokretanje igre

```powershell
cd frontend
npm.cmd run dev
```

Otvori <http://localhost:5173>. Uz igru se sama pokrene i ljestvica, pa u terminalu treba pisati "Ljestvica radi na http://localhost:3001". Oboje se zaustavlja s `Ctrl+C`.

Bez ljestvice sve ostalo u igri radi, a umjesto nje piše "Ljestvica trenutno nije dostupna".

**Iz VS Codea:** otvori mapu `zadnji-bus` i pritisni `F5`. Igra i ljestvica se pokrenu, a preglednik se sam otvori. Zaustavlja se sa `Shift+F5`.

**Izravno iz `frontend/index.html`** (dvoklik ili Live Server): ako igra već radi, otvori se ona, a inače gotova verzija iz mape `dist`. Gotova verzija nema ljestvicu, ima zasebnu spremljenu igru i ne prati promjene u kodu dok se ponovno ne pokrene `npm.cmd run build`.

## Ljestvica zasebno

Treba samo za rad na backendu. Ako je pokreneš prije igre, igra će koristiti nju:

```powershell
cd backend
npm.cmd run dev
```

## Ljestvica na internetu

Objavljena igra ne može do ljestvice na tvom računalu, pa za nju postoji ista ljestvica za [Cloudflare](https://dash.cloudflare.com/sign-up) (besplatan račun). Postavlja se jednom:

```powershell
cd backend
npx.cmd wrangler login
npm.cmd run internet
npx.cmd wrangler d1 migrations apply zadnji-bus-ljestvica --remote --config cloudflare/wrangler.jsonc
```

Adresu koju ispiše druga naredba (završava na `workers.dev`) upiši kao `VITE_LJESTVICA` i ponovno izgradi igru. Stranice koje smiju do ljestvice popisane su u `backend/cloudflare/wrangler.jsonc`.

## Kako se igra

| | Računalo | Mobitel |
|---|---|---|
| Hodanje | strelice ili A i D | gumbi sa strelicama |
| Trčanje | Shift | gumb s dvostrukom strelicom |
| Razgovor i radnja | E ili razmaknica | gumb E |
| Biranje odgovora | strelice gore i dolje, pa E | gumbi gore i dolje, pa E |
| Pauza | Esc | gumb za pauzu |

Prije prve nove igre pokrene se kratka uvodna priča. Dalje se ide na E ili dodirom, a preskače se na Esc ili dodirom na "Preskoči". Poslije se može pogledati iz glavnog izbornika.

Igra se sprema sama: pri dolasku u mjesto, nakon svake dovršene radnje u njemu i nakon svake mini igre. "Nastavi" vraća tamo gdje je Mate stao.

**Puni zaslon na mobitelu:** na Androidu i iPadu otvori ga prvi dodir. Safari na iPhoneu to ne dopušta stranicama, pa tamo odaberi Podijeli, zatim Dodaj na početni zaslon, i igru otvaraj s te ikone. Igra dodana na početni zaslon ima svoju spremljenu igru, odvojenu od one u Safariju.

**Na mobitelu, s ljestvicom** (u istoj Wi-Fi mreži): pokreni `npm.cmd run dev -- --host` i na mobitelu otvori adresu ispisanu pod `Network`. Radi i ljestvica, zajednička s računalom. Dok je igra tako pokrenuta, može je otvoriti svatko u istoj mreži, zato to radi samo na mreži kojoj vjeruješ.

## Postavke

Nakon promjene ponovno pokreni taj dio.

| Datoteka | Varijabla | Značenje |
|---|---|---|
| `frontend/.env` | `VITE_LJESTVICA` | adresa backenda |
| `backend/.env` | `PORT` | port backenda |
| `backend/.env` | `FRONTEND_ADRESA` | jedina adresa s koje se smije pristupiti ljestvici |
| `backend/.env` | `BAZA` | datoteka baze |

Za praznu ljestvicu zaustavi igru i obriši `backend/ljestvica.db`.

## Gotova verzija

```powershell
cd frontend
npm.cmd run build
npm.cmd run preview
```

Datoteke su u `frontend/dist/`. Adresa ljestvice ugradi se pri izgradnji, pa nakon promjene `.env` treba ponovno izgraditi.

## Provjere

U svakoj od dviju mapa:

```powershell
npm.cmd test
npm.cmd run provjera
```

`test` pokreće testove, a `provjera` provjerava tipove. Testovi uspoređuju pravila igre i backenda, pa trebaju obje mape.

## Vlastite slike

Sva je grafika nacrtana kodom. Slika u `frontend/public/slike/` zamijeni crtež istog imena, npr. `mate.png`. Imena i dimenzije su u `frontend/src/grafika/registar.ts`.

## Ako nešto ne radi

- **`npm` nije prepoznat:** instaliraj Node.js i ponovno otvori terminal.
- **Port 5173 ili 3001 je zauzet:** igra ili ljestvica već radi u drugom terminalu.
- **Mobitel ne može otvoriti igru:** provjeri je li na istoj Wi-Fi mreži i dopušta li Windows vatrozid Node.js na privatnoj mreži.
- **"Ljestvica trenutno nije dostupna":** pogledaj što o ljestvici piše u terminalu u kojem radi igra. Na <http://localhost:3001/api/zdravlje> treba pisati `{"ok":true}`. Ako si mijenjao portove, adresa u pregledniku mora biti ona iz `FRONTEND_ADRESA`.

Puni zahtjevi su u [PROMPT.md](PROMPT.md), a odluke i ograničenja u [BILJESKE.md](BILJESKE.md).
