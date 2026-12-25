import { nacrtajJozu, nacrtajKulen, nacrtajMatu, nacrtajPortretJoze } from './likovi';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
/** Stara slika: tamnoplava noć, krem pročelja i zlato. */
const V = {
  noc: '#1c2b66',
  nocTamna: '#141d49',
  brdo: '#26357a',
  bijela: '#e8e4f0',
  bijelaSjena: '#b3b2d6',
  krem: '#f6e8c4',
  kremSjena: '#cdb98f',
  zlato: '#e9b84a',
  zlatoSvijetlo: '#ffe29a',
  krov: '#8a3f4a',
  krovTamni: '#632f45',
  svjetlo: '#ffd76a',
  kamen: '#7f7fa8',
  kamenTamni: '#66668f',
  kamenSjaj: '#a5a4c8',
};
const FASADE = [V.krem, '#e6c3a0', '#cfd0e6', '#e8d28c', '#d9b3ae'];

/* ---------- Slojevi pozadine ---------- */

/** Stari grad: bijele kule, zidine i jarak u kojem se sve zrcali. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(100 + 4 * Math.sin(x / 44) + 2 * Math.sin(x / 13));
    p.r(x, y, 1, 180 - y, V.brdo);
  }
  const kula = (x: number, w: number, vrh: number) => {
    p.okvir(x, vrh, w, 118 - vrh, V.bijela, O).r(x + w - 5, vrh + 1, 4, 116 - vrh, V.bijelaSjena);
    p.trapez(x + w / 2, 1, x - 3, w + 6, vrh - 20, 21, O).trapez(x + w / 2, 1, x - 1, w + 2, vrh - 17, 17, V.krov);
    p.r(x + w / 2, vrh - 25, 1, 6, O).krug(x + w / 2, vrh - 25, 1, V.zlato);
    for (let y = vrh + 6; y < 108; y += 14) p.okvir(x + w / 2 - 2, y, 5, 7, V.svjetlo, O);
  };
  p.okvir(96, 84, 130, 34, V.bijela, O).r(97, 110, 128, 7, V.bijelaSjena);
  p.trapez(100, 122, 94, 134, 75, 10, O).trapez(101, 120, 95, 132, 76, 8, V.krovTamni);
  for (let x = 124; x < 200; x += 15) p.okvir(x, 91, 6, 9, V.svjetlo, O);
  kula(84, 24, 66);
  kula(150, 22, 58);
  kula(214, 24, 68);
  // Jarak
  p.r(40, 118, 240, 9, '#31468f').r(40, 118, 240, 1, V.bijelaSjena);
  const rnd = sijac(301);
  for (let i = 0; i < 26; i++) p.r(44 + rnd() * 220, 120 + rnd() * 6, 4 + rnd() * 8, 1, rnd() < 0.4 ? V.svjetlo : '#4a62b0');
}

/** Mali anđeo na pročelju. */
function andeo(p: Platno, x: number, y: number): void {
  p.r(x - 3, y + 2, 9, 3, V.zlatoSvijetlo).r(x, y, 3, 3, V.krem).r(x, y + 3, 3, 4, V.krem).r(x, y - 1, 3, 1, V.zlato);
}

/** Barokna pročelja s volutama, a iz svakog drugog netko drži svijeću. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(302);
  for (let x = -6, i = 0; x < sirina; i++) {
    const w = 44 + Math.floor(rnd() * 14);
    const h = 36 + Math.floor(rnd() * 12);
    const y = 141 - h;
    const m = x + Math.floor(w / 2);
    const zid = FASADE[i % FASADE.length]!;
    p.trapez(x + 6, w - 12, x - 1, w + 2, y - 11, 12, O).trapez(x + 7, w - 14, x, w, y - 10, 10, V.krov);
    p.okvir(x, y, w, h + 2, zid, O).r(x + w - 5, y + 1, 4, h, '#1c2b6633').r(x + 1, y + 1, w - 2, 2, V.bijela);
    // Zabat s volutama
    p.r(m - 11, y - 8, 23, 9, O).krug(m - 11, y - 1, 3, O).krug(m + 11, y - 1, 3, O).krug(m, y - 10, 8, O);
    p.r(m - 10, y - 8, 21, 9, zid).krug(m - 11, y - 1, 2, zid).krug(m + 11, y - 1, 2, zid).krug(m, y - 10, 7, zid);
    andeo(p, m - 1, y - 9);
    for (let px = x + 6; px < x + w - 7; px += 12) {
      p.okvir(px, y + 7, 7, 10, rnd() < 0.6 ? V.svjetlo : V.noc, O).r(px - 1, y + 5, 9, 1, V.zlato).r(px - 1, y + 17, 9, 1, V.bijela);
      p.okvir(px, y + 23, 7, 9, rnd() < 0.4 ? V.svjetlo : V.noc, O);
    }
    x += w + 2;
  }
  p.r(0, 141, sirina, 39, V.kamenTamni);
}

/** Kaldrma; na njoj se vidi svaki kotač od 1700. naovamo. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(303);
  p.r(0, 140, sirina, 40, V.kamen).r(0, 140, sirina, 1, V.kamenSjaj);
  for (let y = 142; y < 180; y += 4) {
    for (let x = (y / 2) % 4 ? 0 : 4; x < sirina; x += 8) {
      const boja = rnd() < 0.2 ? V.kamenSjaj : rnd() < 0.5 ? V.kamenTamni : V.kamen;
      p.r(x, y, 6, 3, boja).r(x + 6, y, 2, 3, '#565680');
    }
    p.r(0, y + 3, sirina, 1, '#565680');
  }
}

/* ---------- Predmeti u gradu ---------- */

/** Gradska vrata, i na njima grb koji Kapetan svako jutro obriše rukavom. */
export function nacrtajVrata(p: Platno): void {
  for (const x of [0, 66]) {
    p.okvir(x, 26, 24, 74, V.bijela, O).r(x + 18, 27, 5, 72, V.bijelaSjena);
    p.trapez(x + 11, 2, x - 2, 28, 4, 23, O).trapez(x + 11, 2, x, 24, 8, 18, V.krov).krug(x + 12, 4, 1, V.zlato);
    p.okvir(x + 9, 40, 6, 11, V.svjetlo, O).r(x + 11, 62, 2, 9, O).r(x + 11, 80, 2, 9, O);
  }
  p.okvir(23, 36, 44, 64, V.krem, O).r(23, 34, 44, 4, O).r(24, 35, 42, 2, V.zlato);
  p.krug(45, 68, 16, O).r(29, 68, 33, 32, O).krug(45, 68, 14, V.nocTamna).r(31, 68, 29, 32, V.nocTamna);
  for (const x of [35, 43, 51]) p.r(x, 53, 2, 12, '#5e4a5a');
  p.r(39, 40, 13, 11, O).r(40, 41, 11, 9, V.krov).r(40, 45, 11, 2, V.bijela).r(44, 41, 3, 9, V.zlato);
}

/** Bačve za gašenje, sve prazne osim jedne, a i u njoj je vino. */
export function nacrtajBacve(p: Platno): void {
  for (const [x, y] of [[0, 9], [15, 9], [30, 9], [8, 0]] as const) {
    p.r(x + 1, y, 11, 14, O).r(x, y + 2, 13, 10, O).r(x + 2, y + 1, 9, 12, '#a5623f').r(x + 1, y + 3, 11, 8, '#a5623f');
    p.r(x + 3, y + 1, 2, 12, '#d98a5b').r(x + 1, y + 4, 11, 1, V.zlato).r(x + 1, y + 9, 11, 1, V.zlato);
  }
}

export function nacrtajBunar(p: Platno): void {
  p.trapez(17, 2, 2, 32, 0, 11, O).trapez(17, 2, 4, 28, 2, 8, V.krov).r(6, 10, 3, 18, O).r(27, 10, 3, 18, O);
  p.r(8, 13, 20, 2, O).r(17, 14, 1, 8, O).okvir(14, 20, 7, 6, '#a5623f', O);
  p.okvir(3, 26, 30, 14, V.bijela, O).r(4, 27, 28, 2, '#5f8fd8');
  for (let i = 0; i < 6; i++) p.r(5 + (i % 3) * 10, 31 + Math.floor(i / 3) * 4, 7, 3, V.bijelaSjena);
}

export function nacrtajLampion(p: Platno): void {
  p.krug(7, 9, 7, '#ffd76a44').r(6, 14, 3, 32, O).r(7, 14, 1, 32, V.zlato).r(3, 44, 9, 3, O);
  p.trapez(6, 3, 2, 11, 0, 5, O).okvir(3, 4, 9, 11, V.svjetlo, O).r(7, 5, 1, 9, O).r(5, 7, 2, 4, '#fffbe0');
}

/** Kočija grofice Eleonore. */
export function nacrtajKociju(p: Platno): void {
  p.krug(18, 34, 11, O).krug(18, 34, 9, V.nocTamna).krug(62, 36, 9, O).krug(62, 36, 7, V.nocTamna);
  for (const [x, y, r] of [[18, 34, 9], [62, 36, 7]] as const) {
    p.r(x - r, y, r * 2 + 1, 1, V.zlato).r(x, y - r, 1, r * 2 + 1, V.zlato).krug(x, y, 2, V.zlato);
  }
  p.trapez(18, 42, 12, 54, 4, 6, O).r(14, 9, 50, 21, O).trapez(20, 38, 14, 50, 5, 4, V.zlato);
  p.r(15, 10, 48, 19, V.krov).r(15, 25, 48, 1, V.zlato).r(15, 10, 48, 1, V.zlatoSvijetlo);
  p.okvir(20, 12, 12, 11, V.svjetlo, O).okvir(47, 12, 12, 11, V.svjetlo, O).okvir(34, 11, 11, 18, V.krovTamni, O).r(42, 20, 2, 2, V.zlato);
  p.krug(39, 2, 2, V.zlato).okvir(66, 16, 14, 5, V.krovTamni, O).r(76, 20, 3, 12, O).linija(70, 34, 83, 36, O);
}

/** Štafelaj slikara Ignaca: kadar 0 je prazan, a na kadru 1 netko je predugo stajao mirno. */
export function nacrtajStafelaj(p: Platno, kadar: number): void {
  p.linija(4, 34, 11, 0, O).linija(19, 34, 12, 0, O).r(2, 22, 20, 2, O).okvir(3, 4, 18, 19, V.krem, O);
  if (kadar !== 1) return;
  p.r(4, 5, 16, 17, '#3c4f8f').r(4, 17, 16, 5, '#7d5a43').r(9, 7, 6, 3, '#5e3423').r(9, 10, 6, 4, '#f6bf8f').r(7, 14, 10, 5, '#fffaf0');
  p.r(13, 11, 1, 1, O).r(11, 11, 1, 1, O).r(16, 8, 2, 7, '#a82a2f');
}

/** Sijeno na trgu: kadar 0 mirno, kadar 1 je dočekalo Francovu lulu. */
export function nacrtajSijeno(p: Platno, kadar: number): void {
  for (const [x, y, r] of [[12, 26, 11], [32, 26, 11], [22, 18, 12]] as const) p.krug(x, y, r, O);
  for (const [x, y, r] of [[12, 26, 10], [32, 26, 10], [22, 18, 11]] as const) p.krug(x, y, r, '#c9a04a');
  const rnd = sijac(304);
  for (let i = 0; i < 50; i++) p.r(4 + rnd() * 34, 12 + rnd() * 22, 3 + rnd() * 3, 1, rnd() < 0.5 ? '#e8c878' : '#a07a35');
  if (!kadar) return;
  for (const [x, h] of [[10, 12], [18, 18], [26, 15], [34, 10]] as const) {
    p.trapez(x, 1, x - 4, 9, 22 - h, h, '#e8612f').trapez(x, 1, x - 2, 5, 25 - h, h - 3, '#ffc247').r(x, 20, 1, 3, '#fff6c9');
  }
}

/** Gradski toranj; zazvoni kad je vrijeme za natrag. */
export function nacrtajToranj(p: Platno): void {
  p.okvir(8, 62, 46, 66, V.krem, O).r(46, 63, 7, 64, V.kremSjena).r(8, 88, 46, 2, O).r(9, 87, 44, 1, V.zlato);
  for (const x of [15, 39]) p.okvir(x, 70, 8, 12, V.svjetlo, O).okvir(x, 96, 8, 11, V.svjetlo, O);
  p.krug(31, 110, 7, O).r(24, 110, 15, 18, O).krug(31, 110, 5, '#5e4a5a').r(26, 110, 11, 18, '#5e4a5a');
  p.okvir(16, 34, 30, 29, V.krem, O).r(40, 35, 5, 27, V.kremSjena).krug(31, 48, 9, O).krug(31, 48, 7, '#fffaf0');
  p.r(31, 43, 1, 6, O).r(31, 48, 4, 1, O);
  p.r(13, 31, 36, 4, O).r(14, 32, 34, 2, V.zlato);
  p.krug(31, 24, 11, O).krug(31, 24, 10, V.krov).krug(27, 21, 4, '#b05a60').r(20, 31, 23, 1, O).okvir(27, 7, 9, 8, V.krem, O).r(30, 9, 3, 5, V.zlato);
  p.trapez(31, 1, 27, 9, 0, 7, O).r(31, 0, 1, 3, V.zlato);
}

/** Krmača Barbara u punom trku. */
export function nacrtajKrmacu(p: Platno, kadar: number): void {
  const [koza, sjena] = ['#f0a3a0', '#cf7a80'];
  for (const x of kadar ? [5, 9, 18, 22] : [3, 11, 16, 24]) p.r(x, 13, 3, 5, O).r(x + 1, 13, 1, 4, sjena);
  p.r(3, 4, 22, 11, O).r(2, 6, 25, 7, O).r(4, 5, 20, 9, koza).r(3, 7, 23, 5, koza).r(4, 12, 19, 2, sjena).r(8, 6, 9, 1, '#ffc9c4');
  p.r(23, 3, 7, 10, O).r(24, 4, 5, 8, koza).r(28, 7, 4, 5, O).r(29, 8, 2, 3, sjena).r(26, 6, 1, 1, O).r(22, 1, 4, 4, O).r(23, 2, 2, 3, sjena);
  p.linija(2, 6, 0, 3, O).r(1, 2, 2, 1, O);
}

/** Tanak ukrasni rub preko cijelog ekrana, kao na staroj slici. */
export const OKVIR_BAROK = { sirina: 320, visina: 165 };
export function nacrtajOkvir(p: Platno): void {
  const { sirina: w, visina: h } = OKVIR_BAROK;
  const rub = (d: number, boja: string) =>
    p.r(d, d, w - 2 * d, 1, boja).r(d, h - 1 - d, w - 2 * d, 1, boja).r(d, d, 1, h - 2 * d, boja).r(w - 1 - d, d, 1, h - 2 * d, boja);
  rub(0, O);
  rub(1, V.zlato);
  rub(2, V.zlatoSvijetlo);
  rub(3, '#a8762a');
  rub(4, O);
  for (const [x, y, dx, dy] of [[0, 0, 1, 1], [w - 1, 0, -1, 1], [0, h - 1, 1, -1], [w - 1, h - 1, -1, -1]] as const) {
    p.krug(x + dx * 5, y + dy * 5, 6, O).krug(x + dx * 5, y + dy * 5, 5, V.zlato).krug(x + dx * 5, y + dy * 5, 2, '#a8762a');
    p.krug(x + dx * 15, y + dy * 4, 3, O).krug(x + dx * 15, y + dy * 4, 2, V.zlatoSvijetlo);
    p.krug(x + dx * 4, y + dy * 15, 3, O).krug(x + dx * 4, y + dy * 15, 2, V.zlatoSvijetlo);
  }
}

/* ---------- Jozo ---------- */

/** Jozo s baroknom perikom. Nitko to ne komentira. */
export function nacrtajJozuSPerikom(p: Platno, kadar: number): void {
  nacrtajJozu(p, kadar);
  p.r(8, 0, 8, 3, O).r(7, 1, 3, 8, O).r(9, 0, 6, 2, V.bijela).r(8, 2, 2, 6, V.bijela).r(8, 4, 2, 1, V.bijelaSjena).r(8, 7, 2, 1, V.bijelaSjena).r(12, 1, 1, 1, V.bijelaSjena);
}

/** Jozo u prikolici none Nevije, s malim naočalama za letenje. */
export function nacrtajJozuSNaocalama(p: Platno): void {
  nacrtajJozu(p, 0);
  p.r(8, 3, 7, 1, '#7d432f').r(11, 2, 4, 3, O).r(12, 3, 2, 1, '#8fd4e8');
}

export function nacrtajPortretJozeSPerikom(p: Platno): void {
  nacrtajPortretJoze(p);
  p.krug(9, 9, 5, O).krug(16, 4, 6, O).krug(23, 6, 4, O).krug(7, 16, 4, O).krug(7, 23, 4, O);
  p.krug(9, 9, 4, V.bijela).krug(16, 4, 5, V.bijela).krug(23, 6, 3, V.bijela).krug(7, 16, 3, V.bijela).krug(7, 23, 3, V.bijela);
  for (const [x, y] of [[9, 9], [16, 4], [7, 16], [7, 23]] as const) p.krug(x, y, 1, V.bijelaSjena);
  p.r(4, 26, 5, 2, '#27407a').r(17, 9, 8, 2, O);
}

/** Krznena kapa na Kapetanovoj glavi; toliko je visoka da je zaseban predmet. */
export function nacrtajKapu(p: Platno): void {
  p.r(1, 0, 8, 11, O).r(0, 2, 10, 9, O).r(2, 1, 6, 9, '#3b2338').r(1, 3, 8, 7, '#3b2338');
  for (const [x, y] of [[2, 3], [5, 2], [7, 5], [3, 7], [6, 8]] as const) p.r(x, y, 1, 1, '#5e4a5a');
  p.r(4, 5, 3, 3, V.zlato).r(8, 0, 2, 5, '#e8392f');
}

/* ---------- Suvenir i slika ---------- */

/** Anđeosko pero. */
export function nacrtajPero(p: Platno): void {
  p.r(0, 0, 32, 32, '#2c3f86').r(0, 25, 32, 7, V.noc).krug(16, 15, 12, '#4a62b0').krug(16, 15, 8, '#6f86cc');
  for (let i = 0; i < 20; i++) {
    const [x, y] = [23 - i * 0.7, 4 + i];
    const w = Math.round(3.4 * Math.sin((Math.PI * (i + 3)) / 24));
    p.r(x - w - 1, y, w * 2 + 3, 1, O);
  }
  for (let i = 1; i < 19; i++) {
    const [x, y] = [23 - i * 0.7, 4 + i];
    const w = Math.round(3.4 * Math.sin((Math.PI * (i + 3)) / 24));
    p.r(x - w, y, w * 2 + 1, 1, '#ffffff').r(x, y, 1, 1, V.zlato).r(x + 1, y, w, 1, '#dfe6f8');
  }
  p.linija(10, 23, 7, 29, O).linija(11, 23, 8, 29, V.zlato);
  for (const [x, y] of [[6, 7], [27, 20], [5, 17]] as const) p.r(x - 1, y, 3, 1, V.zlatoSvijetlo).r(x, y - 1, 1, 3, V.zlatoSvijetlo);
}

/** "Nepoznati veleposlanik s pijetlom, 1776." */
export const SLIKA_1776 = { sirina: 128, visina: 100 };
export function nacrtajSliku(p: Platno): void {
  const { sirina: w, visina: h } = SLIKA_1776;
  p.r(0, 0, w, h, O).r(1, 1, w - 2, h - 2, V.zlato).r(3, 3, w - 6, h - 6, '#a8762a').r(5, 5, w - 10, h - 10, V.zlatoSvijetlo).r(7, 7, w - 14, h - 14, O);
  for (const [x, y] of [[6, 6], [w - 7, 6], [6, h - 7], [w - 7, h - 7]] as const) p.krug(x, y, 6, O).krug(x, y, 5, V.zlato).krug(x, y, 2, '#a8762a');
  p.prijelaz(8, 8, w - 16, h - 16, ['#3a2a30', '#5e4438', '#7d5a43', '#4a3432']);
  // Zavjesa i stup, bez kojih se nitko nije dao slikati
  p.trapez(8, 34, 8, 14, 8, 60, V.krov).r(14, 8, 2, 50, V.krovTamni).r(24, 8, 2, 34, V.krovTamni).r(12, 62, 12, 3, V.zlato);
  p.r(100, 14, 12, 64, '#b9a58a').r(108, 14, 4, 64, '#8d7a66').r(97, 12, 18, 4, '#d9c6a6');
  p.r(8, 76, w - 16, 16, '#3a2a30').r(8, 76, w - 16, 1, '#7d5a43');
  // Mate, jednom rukom na kulenu, na stoliću s baršunom
  p.r(76, 60, 32, 3, O).r(77, 60, 30, 2, V.krov).r(78, 63, 28, 22, V.krovTamni).r(76, 84, 32, 1, V.zlato);
  p.uvecano(80, 49, 2, nacrtajKulen);
  p.uvecano(46, 38, 2, (q) => nacrtajMatu(q, 0));
  p.uvecano(12, 56, 2, (q) => nacrtajJozuSPerikom(q, 0));
}

/* ---------- Zlatni tramvaj ---------- */

export const TRAMVAJ_ZLATNI = { sirina: 172, visina: 74 };
/** Sredine vrata, od lijevog ruba. */
export const VRATA_ZLATNOG = [55, 117];

/** Broj 0; kadar 0 zatvorena vrata, kadar 1 otvorena. */
export function nacrtajTramvaj(p: Platno, kadar: number): void {
  const [g, s, t] = [V.zlato, V.zlatoSvijetlo, '#b07d2a'];
  p.r(3, 23, 166, 44, O).r(0, 28, 172, 36, O).r(4, 24, 164, 42, g).r(1, 29, 170, 34, g).r(4, 24, 164, 3, s);
  p.r(1, 56, 170, 3, V.krem).r(4, 63, 164, 3, t);
  // Volute na krovu i natpis koji nitko drugi u Zagrebu ne vidi
  for (const x of [14, 158]) p.krug(x, 20, 5, O).krug(x, 20, 4, g).krug(x, 20, 1, t);
  p.okvir(18, 3, 136, 15, V.noc, O).r(19, 4, 134, 1, V.zlato).r(19, 16, 134, 1, V.zlato).tekst('VARAŽDIN, GLAVNI GRAD', 28, 4, s).r(20, 18, 132, 5, O);
  for (const x of [8, 26, 72, 90, 134]) p.okvir(x, 36, 15, 16, '#fff6c9', O).r(x + 1, 37, 13, 3, V.krov).r(x + 6, 41, 3, 6, V.zlato);
  p.okvir(152, 34, 18, 19, '#fff6c9', O).okvir(154, 24, 12, 12, V.noc, O).tekst('0', 158, 23, s).r(168, 57, 3, 4, '#ffffff');
  for (const x of VRATA_ZLATNOG) {
    p.okvir(x - 8, 34, 16, 32, kadar ? '#fffbe0' : t, O);
    if (kadar) p.r(x - 7, 35, 3, 30, t).r(x + 4, 35, 3, 30, t);
    else p.r(x, 34, 1, 32, O).r(x - 5, 38, 4, 12, '#fff6c9').r(x + 2, 38, 4, 12, '#fff6c9');
  }
  for (const x of [22, 40, 134, 152]) p.krug(x, 68, 5, O).krug(x, 68, 3, V.zlato).krug(x, 68, 1, O);
}

/** Sat na Trgu bana Jelačića; kazaljke crta Prizor. */
export function nacrtajSatNaTrgu(p: Platno): void {
  p.r(9, 18, 4, 40, O).r(10, 18, 2, 40, '#6f82a8').r(5, 56, 12, 4, O).r(6, 57, 10, 2, '#9fb0cc').r(7, 30, 8, 3, O).r(8, 31, 6, 1, '#c3d0e4');
  p.krug(11, 10, 10, O).krug(11, 10, 9, '#27407a').krug(11, 10, 7, '#fffaf0');
  for (const [x, y] of [[11, 4], [11, 16], [5, 10], [17, 10]] as const) p.r(x, y, 1, 1, O);
}

/* ---------- Mini igra "Kante" ---------- */

export const KUCA = { sirina: 42, visina: 76 };
/** Sredine šest kuća; u sredini trga je bunar. */
export const KUCE_X = [24, 68, 112, 208, 252, 296];

/** Trg noću, viđen sa strane. */
export function nacrtajTrg(p: Platno): void {
  const rnd = sijac(305);
  p.prijelaz(0, 0, 320, 120, [V.nocTamna, V.noc, '#2c3f86', '#4a4a94', '#8a4f6a']);
  for (let i = 0; i < 46; i++) p.r(rnd() * 320, 16 + rnd() * 50, 1, 1, rnd() < 0.3 ? '#fff6c9' : '#8f9ad8');
  p.pomaknuto(129, 12, nacrtajToranj);
  p.pomaknuto(0, 0, (q) => {
    for (let x = 0; x < 320; x += 32) q.trapez(x + 4, 24, x - 2, 36, 96, 14, '#1a2458').r(x, 109, 32, 30, '#1a2458');
  });
  nacrtajTlo(p, 320);
}

/** Kuća po stupnjevima: 0 hladna, 1 se dimi, 2 gori, 3 je izgubljen krov. Ljudi su već na sigurnom. */
export function nacrtajKucu(p: Platno, stupanj: number): void {
  const zid = stupanj === 3 ? '#a89a94' : V.krem;
  p.okvir(1, 36, 40, 40, zid, O).r(35, 37, 5, 38, '#1c2b6633').r(2, 37, 38, 2, V.bijela);
  for (const x of [6, 28]) p.okvir(x, 44, 8, 11, stupanj === 3 ? V.nocTamna : V.svjetlo, O).r(x - 1, 42, 10, 1, V.zlato);
  p.krug(21, 62, 5, O).r(16, 62, 11, 14, O).krug(21, 62, 4, '#7d432f').r(17, 62, 9, 14, '#7d432f');
  if (stupanj === 3) {
    // Od krova je ostalo nekoliko greda
    p.linija(1, 36, 12, 18, O).linija(41, 36, 30, 18, O).linija(12, 18, 30, 18, O).linija(12, 18, 21, 36, O).r(1, 33, 40, 3, O).r(2, 34, 38, 1, '#5e4a5a');
    return;
  }
  const krov = [V.krov, '#b8493f', '#e0532f'][stupanj]!;
  p.trapez(10, 22, 0, 42, 14, 23, O).trapez(11, 20, 1, 40, 15, 21, krov);
  for (let y = 19; y < 35; y += 4) for (let x = 10 - (y - 14) * 0.4; x < 32 + (y - 14) * 0.4; x += 6) p.r(x, y, 3, 1, stupanj === 2 ? '#ffb347' : V.krovTamni);
  if (stupanj === 2) {
    for (const [x, h] of [[8, 9], [16, 15], [24, 12], [33, 8]] as const) p.trapez(x, 1, x - 3, 7, 21 - h, h, '#ff8a3a').trapez(x, 1, x - 1, 3, 24 - h, h - 4, '#ffe27a');
  } else if (stupanj === 1) {
    for (const [x, y] of [[13, 9], [22, 6], [30, 10]] as const) p.krug(x, y, 2, '#8d83a3').krug(x + 1, y - 4, 1, '#b9b0c9');
    p.r(12, 22, 3, 2, '#ffb347').r(24, 27, 3, 2, '#ffb347');
  }
}

/** Kanta: kadar 0 prazna, kadar 1 puna. */
export function nacrtajKantu(p: Platno, kadar: number): void {
  p.r(1, 0, 7, 1, O).trapez(0, 9, 1, 7, 2, 7, O).trapez(1, 7, 2, 5, 3, 5, '#a5623f').r(1, 5, 7, 1, V.zlato);
  p.r(1, 3, 7, 1, kadar ? '#6fb9ff' : '#5e3423');
}

export function nacrtajIskru(p: Platno): void {
  p.r(2, 0, 1, 7, '#ff8a3a').r(0, 3, 5, 1, '#ff8a3a').r(1, 2, 3, 3, '#ffc247').r(2, 3, 1, 1, '#ffffff');
}

/** Mlaz vode koji leti na krov. */
export function nacrtajMlaz(p: Platno): void {
  p.krug(5, 5, 4, '#6fb9ff').krug(5, 4, 2, '#c4ecff').r(0, 8, 2, 2, '#6fb9ff').r(9, 9, 2, 2, '#6fb9ff').r(4, 11, 2, 2, '#c4ecff');
}
