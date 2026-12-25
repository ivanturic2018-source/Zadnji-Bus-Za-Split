import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';
import { jablan, kucica } from './vukovar';

const O = OSNOVNE.obrub;

/** Širina krajolika koji se ponavlja; svi valovi u njemu stanu cijeli broj puta. */
export const KRUG = 480;
const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/* ---------- Krajolik koji prolazi pokraj ceste ---------- */

export function nacrtajSlavonijuDaleko(p: Platno): void {
  for (let x = 0; x < KRUG; x++) {
    const y = Math.round(101 + 3 * val(x, 2) + 2 * val(x, 7, 1) + (x % 5 < 2 ? 1 : 0));
    p.r(x, y, 1, 180 - y, S.sumaDaleka);
    const blize = Math.round(113 + 3 * val(x, 3, 2) + 2 * val(x, 11) + (x % 4 < 2 ? 1 : 0));
    p.r(x, blize, 1, 180 - blize, S.sumaSrednja);
  }
}

export function nacrtajSlavonijuSredinu(p: Platno): void {
  const rnd = sijac(17);
  const brijeg = (x: number) => Math.round(124 + 3 * val(x, 2) + 2 * val(x, 5, 1));
  for (const x of [28, 40, 52, 214, 330, 342, 446]) jablan(p, x, brijeg(x) + 2, 20 + rnd() * 9);
  const zidovi = ['#fff1d0', '#ffd98c', '#f7b7a0', '#cfe3d2'];
  [84, 122, 262, 376].forEach((x, i) => kucica(p, x, brijeg(x + 10) + 3, 20 + (i % 3) * 4, zidovi[i]!));
  for (let x = 0; x < KRUG; x++) {
    const y = brijeg(x);
    const zito = val(x, 3, 0.6) > -0.4;
    p.r(x, y, 1, 180 - y, zito ? S.zito : S.trava).r(x, y, 1, 1, zito ? S.zitoSvijetlo : S.travaSvijetla);
    if (x % 3 === 0) p.r(x, y + 3, 1, 16, zito ? S.zitoTamno : S.travaTamna);
  }
  for (let i = 0; i < KRUG / 2; i++) {
    const x = Math.floor(rnd() * KRUG);
    p.r(x, brijeg(x) + 2 + rnd() * 16, 1, 2, S.zitoSvijetlo);
  }
}

function asfalt(p: Platno, y: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(0, y, KRUG, h, S.asfalt).r(0, y, KRUG, 1, O).r(0, y + 1, KRUG, 1, S.asfaltTamni);
  for (let i = 0; i < (KRUG * h) / 90; i++) {
    p.r(rnd() * (KRUG - 3), y + 2 + rnd() * (h - 3), 1 + rnd() * 2, 1, rnd() < 0.5 ? S.asfaltTamni : S.asfaltSvijetli);
  }
}

function travnjak(p: Platno, y: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(0, y, KRUG, h, S.trava).r(0, y, KRUG, 1, S.travaSvijetla);
  for (let i = 0; i < KRUG / 3; i++) {
    p.r(rnd() * KRUG, y + rnd() * (h - 2), 1, 2, rnd() < 0.5 ? S.travaTamna : S.travaSvijetla);
    if (i % 13 === 0) p.r(rnd() * (KRUG - 2), y + 1 + rnd() * (h - 3), 2, 2, i % 2 ? '#fff1d0' : '#e8392f');
  }
}

/** Obična cesta za scenu vožnje. */
export function nacrtajCestu(p: Platno): void {
  travnjak(p, 139, 9, 23);
  asfalt(p, 148, 32, 29);
  for (let x = 6; x < KRUG; x += 40) p.r(x, 173, 20, 2, '#f3e4d3');
}

/** Donji rub triju traka u mini igri. */
export const TRAKE = [127, 150, 173];

export function nacrtajTriTrake(p: Platno): void {
  travnjak(p, 98, 10, 31);
  asfalt(p, 107, 71, 37);
  for (const y of [130, 153]) for (let x = 4; x < KRUG; x += 24) p.r(x, y, 12, 1, '#f3e4d3');
  p.r(0, 178, KRUG, 2, S.travaTamna);
}

/* ---------- Prepreke i prolaznici ---------- */

export function nacrtajRupu(p: Platno): void {
  p.r(4, 0, 18, 9, O).r(1, 2, 24, 5, O).r(4, 1, 17, 1, S.asfaltTamni).r(5, 2, 16, 5, '#1c1129').r(7, 7, 13, 1, S.asfaltSvijetli);
  p.r(9, 4, 8, 2, '#5f8fc9').r(10, 4, 3, 1, '#a8d4f2');
}

export function nacrtajBundevu(p: Platno, kadar: number): void {
  if (kadar === 1) {
    for (const [x, y, w] of [[0, 9, 6], [5, 11, 7], [10, 8, 5], [3, 6, 3], [9, 4, 3]] as const) {
      p.okvir(x, y, w, 4, '#f08a2b', O);
    }
    return;
  }
  p.r(6, 0, 4, 4, O).r(7, 1, 2, 3, S.travaTamna);
  p.r(3, 3, 10, 11, O).r(1, 4, 14, 9, O).r(0, 6, 16, 5, O);
  p.r(2, 5, 12, 7, '#f08a2b').r(1, 7, 14, 3, '#f08a2b').r(4, 4, 8, 9, '#f08a2b');
  p.r(5, 4, 1, 9, '#c9621f').r(10, 4, 1, 9, '#c9621f').r(2, 6, 2, 3, '#ffb35c').r(7, 5, 1, 7, '#ffb35c');
}

/** Baka na biciklu, brža od svakog traktora. */
export function nacrtajBicikl(p: Platno, kadar: number): void {
  const kotac = (x: number) => {
    p.krug(x, 27, 6, O).krug(x, 27, 5, '#d9cfe0').krug(x, 27, 3, '#8d83a3');
    if (kadar) p.r(x - 4, 27, 9, 1, O);
    else p.r(x, 23, 1, 9, O);
  };
  kotac(7);
  kotac(29);
  p.linija(7, 27, 14, 19, '#e8392f').linija(14, 19, 26, 18, '#e8392f').linija(18, 27, 14, 19, '#e8392f');
  p.linija(18, 27, 26, 18, '#e8392f').linija(29, 27, 26, 15, '#e8392f').r(24, 14, 5, 2, O).r(11, 17, 7, 2, O);
  // Košara s porilukom
  p.okvir(27, 16, 8, 6, '#d98a5b', O).r(29, 11, 1, 5, '#74b345').r(32, 12, 1, 4, '#74b345');
  // Suknja, trup, ruke
  p.trapez(12, 7, 11, 11, 13, 8, O).trapez(13, 5, 12, 9, 13, 7, '#6b4a8a');
  p.r(kadar ? 17 : 19, 21, 3, kadar ? 6 : 4, O).r(12, 8, 8, 7, O).r(13, 9, 6, 5, '#3f9a72');
  p.linija(18, 11, 24, 14, O).linija(18, 10, 24, 13, '#f3b98a');
  p.linija(14, 10, 9, kadar ? 3 : 5, O).r(8, kadar ? 2 : 4, 2, 2, '#f3b98a');
  // Marama i lice
  p.r(13, 0, 8, 9, O).r(12, 1, 10, 7, O).r(13, 1, 7, 6, '#e8392f').r(16, 3, 5, 4, '#f3b98a').r(19, 4, 1, 1, O).r(15, 2, 1, 1, '#fff1d0');
}

export function nacrtajPuza(p: Platno, kadar: number): void {
  const d = kadar ? 1 : 0;
  p.r(1 - d, 9, 16 + d, 3, O).r(2 - d, 9, 15, 2, '#ffd98c').r(13, 4, 4, 7, O).r(14, 5, 2, 5, '#ffd98c');
  p.r(13, 1, 1, 4, O).r(16, 1, 1, 4, O).r(15, 6, 1, 1, O);
  p.krug(7, 5, 5, O).krug(7, 5, 4, '#c9669f').krug(7, 5, 2, '#8a3f7a').krug(7, 5, 1, '#ffb3d0');
}

/** Dim iz ispušne cijevi. */
export function nacrtajDim(p: Platno): void {
  p.krug(3, 3, 3, '#8d83a3').krug(3, 3, 2, '#b9b0c9');
}
