import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const VODA = { osnovna: '#5fa8c4', tamna: '#4a8fb0', sjaj: '#c4ecf5' };
const MAGLA = '#ffffff44';

/* ---------- Slojevi pozadine ---------- */

/** Brežuljci sa starim gradom na vrhu, u jutarnjoj magli. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(94 + 7 * Math.sin(x / 52 + 4) + 3 * Math.sin(x / 19));
    p.r(x, y, 1, 180 - y, '#7f9aa8');
    const blize = Math.round(106 + 4 * Math.sin(x / 31));
    p.r(x, blize, 1, 180 - blize, '#6f9a86');
  }
  // Stari grad: kula i zidine
  p.trapez(256, 40, 240, 72, 78, 22, '#7f9aa8');
  p.okvir(250, 66, 46, 18, '#d9cfc0', O).okvir(262, 46, 18, 38, '#e8dfd0', O).trapez(270, 2, 259, 24, 34, 13, O).trapez(270, 2, 261, 20, 36, 10, OSNOVNE.krov);
  for (let x = 252; x < 294; x += 6) p.r(x - 1, 62, 5, 5, O).r(x, 63, 3, 4, '#d9cfc0');
  for (const y of [52, 62]) p.r(269, y, 3, 5, O);
  for (const y of [92, 100, 108]) p.r(0, y, sirina, 3, MAGLA);
}

/** Druga obala s kućama i rijeka u kojoj se zrcale. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(81);
  for (let x = 0; x < sirina; x += 6) p.krug(x, 116 - rnd() * 3, 4 + rnd() * 3, S.travaTamna);
  for (const x of [60, 130, 290, 330, 430, 560, 640]) {
    const zid = ['#fff1d0', '#f7b7a0', '#cfe3d2'][Math.floor(rnd() * 3)]!;
    p.trapez(x + 4, 18, x - 2, 30, 96, 9, O).trapez(x + 5, 16, x, 26, 97, 8, OSNOVNE.krov).okvir(x, 104, 26, 14, zid, O);
    p.okvir(x + 5, 108, 5, 5, '#ffe58a', O).okvir(x + 15, 108, 5, 5, '#8fc7dc', O);
  }
  p.r(0, 117, sirina, 63, VODA.osnovna).r(0, 117, sirina, 2, S.travaTamna).r(0, 119, sirina, 1, VODA.sjaj);
  for (let i = 0; i < sirina / 2; i++) {
    p.r(rnd() * sirina, 121 + rnd() * 26, 4 + rnd() * 12, 1, rnd() < 0.6 ? VODA.tamna : VODA.sjaj);
  }
  for (const y of [112, 120, 129]) p.r(0, y, sirina, 3, MAGLA);
}

export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(82);
  // Trska uz vodu
  for (let x = 2; x < sirina; x += 5) {
    if (Math.sin(x / 60) < 0.1) continue;
    const h = 6 + rnd() * 8;
    p.r(x, 142 - h, 1, h, S.travaTamna).r(x, 141 - h, 1, 3, '#a5623f');
  }
  p.r(0, 140, sirina, 7, S.trava).r(0, 140, sirina, 1, S.travaSvijetla);
  for (let i = 0; i < sirina / 4; i++) {
    p.r(rnd() * sirina, 141 + rnd() * 5, 1, 2, rnd() < 0.5 ? S.travaTamna : S.travaSvijetla);
    if (i % 11 === 0) p.r(rnd() * sirina, 141 + rnd() * 3, 2, 2, i % 2 ? '#fffaf0' : '#c9a0e8');
  }
  p.r(0, 146, sirina, 9, S.staza).r(0, 146, sirina, 1, S.stazaTamna);
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 148 + rnd() * 6, 2 + rnd() * 2, 1, S.stazaTamna);
  p.r(0, 155, sirina, 2, '#f3e4d3').r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, S.asfalt).r(0, 158, sirina, 1, S.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 160 + rnd() * 19, 1 + rnd() * 2, 1, rnd() < 0.5 ? S.asfaltTamni : S.asfaltSvijetli);
}

/* ---------- Predmeti na obali ---------- */

/** Žalosna vrba; grane vise do trave. */
export function nacrtajVrbu(p: Platno): void {
  p.r(33, 30, 9, 44, O).r(34, 30, 7, 44, '#7d5a43').r(34, 30, 2, 44, '#a07a5a');
  p.krug(37, 22, 21, O).krug(37, 22, 20, S.travaTamna).krug(33, 18, 14, S.trava).krug(29, 13, 6, S.travaSvijetla);
  const rnd = sijac(83);
  for (let x = 4; x < 72; x += 3) {
    const vrh = 22 + Math.abs(x - 37) * 0.25;
    const h = 26 + rnd() * 16;
    p.r(x, vrh, 2, h, x % 2 ? S.travaTamna : S.trava).r(x, vrh + h, 1, 2, S.travaSvijetla);
  }
}

/** Drveni most preko rijeke. */
export function nacrtajMost(p: Platno): void {
  for (let x = 0; x < 150; x++) {
    const y = Math.round(22 - 14 * Math.sin((x / 149) * Math.PI));
    p.r(x, y, 1, 9, O).r(x, y + 1, 1, 6, x % 6 ? '#a5623f' : '#7d432f').r(x, y + 1, 1, 1, '#d98a5b');
    p.r(x, y - 11, 1, 3, O).r(x, y - 10, 1, 1, '#d98a5b');
    if (x % 18 === 6) p.r(x, y - 12, 3, 13, O).r(x + 1, y - 11, 1, 12, '#d98a5b');
  }
  for (const [x, y] of [[26, 20], [72, 16], [118, 20]] as const) p.r(x, y, 6, 42 - y, O).r(x + 1, y, 4, 41 - y, '#7d432f');
}

export function nacrtajVrece(p: Platno): void {
  for (const [x, y] of [[0, 9], [11, 9], [6, 0]] as const) {
    p.r(x + 1, y, 11, 11, O).r(x, y + 2, 13, 8, O).r(x + 2, y + 1, 9, 9, '#f3e4c8').r(x + 1, y + 3, 11, 6, '#f3e4c8').r(x + 4, y + 4, 5, 1, '#c4946a').r(x + 5, y, 3, 1, '#c4946a');
  }
}

/** Ivin štap, stolac i kanta u kojoj nikad nema ribe. */
export function nacrtajPecanje(p: Platno): void {
  p.linija(2, 22, 30, 1, O).linija(3, 22, 31, 1, '#a5623f').linija(31, 1, 31, 12, '#ffffff').r(30, 12, 3, 3, '#e8392f');
  p.trapez(12, 11, 13, 9, 17, 9, O).trapez(13, 9, 14, 7, 18, 7, '#8d83a3').r(12, 16, 11, 1, O);
}

function kosnica(p: Platno, x: number, y: number, boja: string): void {
  p.r(x - 1, y, 18, 4, O).r(x, y + 1, 16, 2, '#d9cfe0').okvir(x, y + 3, 16, 9, boja, O).okvir(x, y + 11, 16, 9, boja, O).r(x + 4, y + 17, 8, 2, O);
}

const pcele = (p: Platno, mjesta: readonly (readonly [number, number])[]) => {
  for (const [x, y] of mjesta) p.r(x, y, 2, 1, '#ffe03d').r(x + 1, y, 1, 1, O);
};

export function nacrtajKosnice(p: Platno): void {
  const boje = ['#ffc247', '#6fb9cf', '#fff1d0', '#e8705f'];
  boje.forEach((boja, i) => kosnica(p, 2 + i * 20, 10, boja));
  for (let i = 0; i < 4; i++) p.r(4 + i * 20, 30, 3, 3, O).r(13 + i * 20, 30, 3, 3, O);
  pcele(p, [[8, 3], [22, 7], [35, 1], [50, 6], [63, 3], [74, 8]]);
}

export const KANU = { sirina: 50, visina: 16 };

/** Kanu; na obali je prazan, a u mini igri Mate sjedi u njemu. */
export function nacrtajKanu(p: Platno): void {
  p.trapez(0, 50, 7, 36, 3, 11, O).trapez(1, 48, 8, 34, 4, 9, '#d8432f').r(3, 5, 44, 1, '#ff8a62');
  p.r(0, 1, 3, 4, O).r(47, 1, 3, 4, O).r(1, 2, 1, 3, '#d8432f').r(48, 2, 1, 3, '#d8432f').r(9, 9, 32, 1, '#fff1d0');
}

/** Privjesak: zvijezda sa šest krakova. */
export function nacrtajZvijezdu(p: Platno): void {
  p.r(0, 0, 32, 32, '#c4e6f0').r(0, 25, 32, 7, '#8fc7dc');
  p.krug(16, 5, 4, O).krug(16, 5, 3, '#d9cfe0').krug(16, 5, 1, '#c4e6f0').r(15, 8, 2, 3, O);
  p.trapez(16, 1, 6, 21, 8, 16, O).trapez(6, 21, 16, 1, 14, 16, O);
  p.trapez(16, 1, 8, 17, 11, 12, '#ffc247').trapez(8, 17, 16, 1, 15, 12, '#ffc247').krug(16, 19, 3, '#ffe9a8');
}

/* ---------- Mini igra Kanu ---------- */

/** Rubovi rijeke u mini igri. */
export const RIJEKA = { gore: 62, dolje: 172 };

export function nacrtajRijeku(p: Platno): void {
  const rnd = sijac(84);
  const { gore, dolje } = RIJEKA;
  p.r(0, 46, KRUG, 134, S.trava).r(0, 46, KRUG, 2, S.travaSvijetla).r(0, gore - 4, KRUG, dolje - gore + 8, S.stazaTamna);
  p.r(0, gore - 2, KRUG, dolje - gore + 4, VODA.osnovna);
  for (let i = 0; i < 260; i++) {
    p.r(rnd() * (KRUG - 14), gore + rnd() * (dolje - gore), 4 + rnd() * 10, 1, rnd() < 0.6 ? VODA.tamna : VODA.sjaj);
  }
  for (let i = 0; i < 40; i++) p.krug(8 + rnd() * (KRUG - 16), 46 + rnd() * 6, 3 + rnd() * 4, S.travaTamna);
  for (let i = 0; i < 70; i++) {
    const h = 5 + rnd() * 6;
    p.r(rnd() * KRUG, 178 - h, 1, h, S.travaTamna);
  }
}

export function nacrtajKamen(p: Platno): void {
  p.r(1, 14, 24, 4, VODA.sjaj).krug(9, 10, 7, O).krug(17, 9, 8, O).r(3, 10, 21, 7, O);
  p.krug(9, 10, 6, '#8d9aa8').krug(17, 9, 7, '#a7b4c0').r(4, 11, 19, 5, '#8d9aa8').r(13, 4, 5, 2, '#d5dee6').r(4, 15, 19, 1, '#6b7a8c');
}

export function nacrtajGranu(p: Platno): void {
  p.r(2, 14, 34, 2, VODA.sjaj).r(1, 8, 36, 6, O).r(2, 9, 34, 4, '#7d5a43').r(2, 9, 34, 1, '#a07a5a').krug(35, 11, 3, O).krug(35, 11, 2, '#d9b89a');
  p.linija(12, 8, 7, 1, O).linija(24, 8, 29, 2, O).krug(7, 3, 3, S.travaTamna).krug(29, 3, 3, S.trava).krug(18, 5, 3, S.travaTamna);
}

/** Bova sa strelicom prema sigurnom putu. */
export function nacrtajBovu(p: Platno): void {
  p.r(1, 14, 14, 2, VODA.sjaj).okvir(0, 0, 16, 11, '#ffc247', O).r(3, 5, 7, 1, O).trapez(9, 1, 9, 4, 2, 4, O).trapez(9, 4, 9, 1, 5, 4, O);
  p.r(6, 11, 4, 5, O).r(7, 11, 2, 4, '#e8392f');
}

export function nacrtajKljuc(p: Platno): void {
  p.krug(5, 5, 5, O).krug(5, 5, 4, '#ffc247').krug(5, 5, 1, O).r(9, 3, 13, 5, O).r(9, 4, 12, 3, '#ffc247').r(16, 7, 2, 4, O).r(20, 7, 2, 4, O).r(2, 2, 2, 1, '#fff6c9');
}

/* ---------- Josin kombi ---------- */

export const KOMBI_PCELAR = { sirina: 112, visina: 52 };

/** Otvoreni kombi s košnicama; prozor kabine je proziran. */
export function nacrtajKombiPcelar(p: Platno): void {
  const bijela = '#fffaf0';
  ['#ffc247', '#6fb9cf', '#e8705f'].forEach((boja, i) => kosnica(p, 6 + i * 19, 12, boja));
  pcele(p, [[14, 6], [34, 3], [50, 8]]);
  p.r(0, 31, 66, 13, O).r(1, 32, 64, 11, '#8fa98f').r(1, 32, 64, 1, '#c4d9c0');
  p.r(66, 4, 32, 6, O).r(67, 5, 30, 4, bijela).r(66, 8, 4, 18, O).r(67, 8, 2, 18, bijela).r(82, 9, 2, 16, O);
  p.linija(97, 9, 105, 25, O).linija(96, 9, 104, 25, bijela).linija(95, 9, 103, 25, O);
  p.r(66, 25, 44, 19, O).r(67, 26, 42, 17, bijela).r(67, 36, 42, 4, '#ffc247').r(83, 26, 1, 17, '#cdd2ea').r(87, 30, 4, 1, O);
  p.okvir(106, 33, 4, 5, '#ffe58a', O).r(103, 43, 9, 3, '#d9cfe0').r(0, 43, 104, 3, O);
  for (const x of [18, 88]) p.krug(x, 44, 7, O).krug(x, 44, 3, '#d9cfe0').krug(x, 44, 1, O);
}

/** Pčela u letu, izbliza. */
export function nacrtajPcelu(p: Platno, kadar: number): void {
  p.r(2, 5, 10, 6, O).r(1, 6, 12, 4, O).r(2, 6, 10, 4, '#ffc92e').r(5, 6, 2, 4, O).r(9, 6, 1, 4, O).r(11, 7, 1, 1, O);
  if (kadar) p.r(4, 0, 3, 5, '#e9fbff').r(8, 1, 3, 4, '#e9fbff');
  else p.r(3, 3, 4, 2, '#e9fbff').r(8, 3, 4, 2, '#e9fbff');
}
