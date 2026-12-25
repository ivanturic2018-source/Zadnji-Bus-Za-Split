import likovi from '../podaci/likovi.json';
import { D, kuca, nacrtajKucu, valovi } from './dalmacija';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
/** Kamen Palače u popodnevnom suncu. */
const Z = { kamen: '#f0d6a0', svijetli: '#fff0c8', sjena: '#d3ae74', tamni: '#a9804f', mrak: '#4a3444' };
const M = { plicak: '#74dcd6', plicakTamni: '#4fc3c8', pjena: '#f2fffb', pijesak: '#f6dfa6', pijesakTamni: '#dcbd80' };
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', spaga: '#f3dba8' };

/** Otvor sa zaobljenim vrhom i tamnim obrubom. */
function luk(p: Platno, x: number, y: number, w: number, h: number, boja: string): void {
  const r = Math.floor(w / 2);
  p.krug(x + r, y + r, r + 1, O).r(x - 1, y + r, r * 2 + 3, h - r, O);
  p.krug(x + r, y + r, r, boja).r(x, y + r, r * 2 + 1, h - r, boja);
}

/** Nepravilni kameni blokovi preko već obojane plohe. */
function blokovi(p: Platno, x: number, y: number, w: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  for (let i = 0; i < (w * h) / 70; i++) {
    p.r(x + rnd() * (w - 9), y + rnd() * (h - 1), 4 + rnd() * 5, 1, rnd() < 0.6 ? Z.sjena : Z.svijetli);
  }
}

/* ---------- Mjesto ---------- */

/** Marjan sa zastavom, krovovi grada pa uvala s borovima. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(201);
  const brdo = (x: number) =>
    Math.round(
      116 - 48 * Math.exp(-(((x - 130) / 105) ** 2)) - 24 * Math.exp(-(((x - 285) / 60) ** 2)) + Math.max(0, x - 400) * 0.6,
    );
  for (let x = 0; x < 442; x++) p.r(x, brdo(x), 1, 180 - brdo(x), '#4f8a52').r(x, brdo(x), 1, 2, '#86b862');
  for (let i = 0; i < 420; i++) {
    const x = Math.round(rnd() * 405);
    const y = Math.round(brdo(x) + 1 + (i / 420) * 46);
    p.krug(x, y, 3, i % 3 ? '#2f6a4a' : '#3a7a50').r(x - 1, y - 2, 2, 1, '#5fa05a');
  }
  p.r(130, 42, 1, 28, O).r(131, 43, 14, 3, '#e8392f').r(131, 46, 14, 3, '#ffffff').r(131, 49, 14, 3, '#27407a');
  for (const [dno, od, doX] of [[122, 190, 400], [139, 160, 430]] as const) {
    for (let x = od; x < doX; x += 27) kuca(p, x + Math.floor(rnd() * 5), dno, 25, 13 + Math.floor(rnd() * 12), rnd);
  }
  // Uvala Bačvice
  const obala = (x: number) => Math.round(136 - 17 * Math.exp(-(((x - 668) / 62) ** 2)));
  for (let x = 540; x < sirina; x++) p.r(x, obala(x), 1, 180 - obala(x), Z.sjena).r(x, obala(x), 1, 2, Z.svijetli);
  for (const x of [622, 640, 662, 684, 704]) {
    const y = obala(x);
    p.r(x, y - 14, 2, 15, '#7d5a43').krug(x + 1, y - 17, 8, O).krug(x + 1, y - 17, 7, '#3f8a52').krug(x - 1, y - 19, 4, '#74b362');
  }
}

/** Gdje Riva prelazi u plažu. */
const RUB_RIVE = 776;

/** Riva iznad mora, a desno plićak i pijesak. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(202);
  // Riva
  p.r(0, 140, RUB_RIVE, 1, O).r(0, 141, RUB_RIVE, 16, Z.kamen).r(0, 141, RUB_RIVE, 1, Z.svijetli);
  for (const [y, pomak] of [[145, 0], [151, 14]] as const) {
    p.r(0, y, RUB_RIVE, 1, Z.sjena);
    for (let x = pomak; x < RUB_RIVE; x += 28) p.r(x, y, 1, 6, Z.sjena);
  }
  p.r(0, 157, RUB_RIVE, 5, Z.sjena).r(0, 157, RUB_RIVE, 1, Z.svijetli).r(0, 162, RUB_RIVE, 1, O);
  p.r(0, 163, RUB_RIVE, 17, D.more).r(0, 163, RUB_RIVE, 1, D.tamno);
  valovi(p, RUB_RIVE, 165, 179, 203);
  for (let x = 60; x < RUB_RIVE; x += 150) p.okvir(x, 154, 9, 6, '#6b5f86', O).r(x + 2, 155, 5, 1, '#a9a0c0');

  // Plaža: plićak iza, pijesak ispod nogu
  p.r(RUB_RIVE, 124, sirina - RUB_RIVE, 29, M.plicak).r(RUB_RIVE, 124, sirina - RUB_RIVE, 2, D.sjaj);
  for (let i = 0; i < 130; i++) {
    p.r(RUB_RIVE + rnd() * (sirina - RUB_RIVE - 14), 127 + rnd() * 20, 4 + rnd() * 9, 1, rnd() < 0.55 ? M.plicakTamni : M.pjena);
  }
  for (let x = RUB_RIVE; x < sirina; x++) {
    const y = Math.round(149 + 1.6 * Math.sin(x / 17));
    p.r(x, y, 1, 180 - y, M.pijesak).r(x, y, 1, 1, M.pjena).r(x, y + 1, 1, 1, M.pijesakTamni);
  }
  for (let i = 0; i < 230; i++) {
    p.r(RUB_RIVE + rnd() * (sirina - RUB_RIVE), 153 + rnd() * 26, 1 + rnd() * 2, 1, rnd() < 0.6 ? M.pijesakTamni : '#fff3cf');
  }
  // Zid na kraju Rive i dvije stube prema plaži
  p.okvir(RUB_RIVE - 10, 120, 12, 22, Z.sjena, O).r(RUB_RIVE - 12, 118, 16, 4, O).r(RUB_RIVE - 11, 119, 14, 2, Z.svijetli);
  p.r(RUB_RIVE, 151, 8, 7, Z.kamen).r(RUB_RIVE + 8, 154, 6, 5, Z.sjena).r(RUB_RIVE, 158, 1, 22, O);
  // Šugaman i sunčobran
  p.r(1040, 162, 34, 9, O).r(1041, 163, 32, 7, '#ff8a62');
  for (let x = 1045; x < 1072; x += 8) p.r(x, 163, 3, 7, '#fffaf0');
}

/** Zvonik iznad krovova Palače. */
export function nacrtajZvonik(p: Platno): void {
  p.r(17, 0, 2, 6, O).trapez(16, 4, 3, 30, 4, 22, O).trapez(17, 2, 5, 26, 6, 19, '#d8704a');
  for (let i = 0; i < 5; i++) {
    const y = 26 + i * 21;
    p.okvir(4, y, 28, 22, Z.kamen, O).r(2, y, 32, 3, O).r(3, y + 1, 30, 1, Z.svijetli).r(27, y + 3, 4, 18, Z.sjena);
    luk(p, 9, y + 6, 6, 13, Z.mrak);
    luk(p, 20, y + 6, 6, 13, Z.mrak);
  }
}

/** Južno pročelje Palače: gore lukovi i Anin prozor, dolje dućani i vrata u podrume. */
export function nacrtajPalacu(p: Platno): void {
  p.okvir(0, 14, 236, 86, Z.kamen, O);
  blokovi(p, 3, 58, 230, 40, 204);
  p.r(0, 11, 236, 5, O).r(1, 12, 234, 3, Z.svijetli).r(1, 53, 234, 1, O).r(1, 54, 234, 2, Z.svijetli).r(1, 56, 234, 1, Z.sjena);
  for (let x = 8; x < 226; x += 18) {
    if (x > 50 && x < 92) continue;
    luk(p, x, 23, 10, 28, '#7a93b4');
    p.r(x + 13, 20, 3, 33, Z.svijetli).r(x + 16, 20, 1, 33, Z.tamni);
  }
  // Anin prozor, sa zavjesama
  p.okvir(59, 21, 28, 28, '#5a3a4a', O).r(60, 22, 5, 26, '#f7b7c8').r(81, 22, 5, 26, '#f7b7c8').r(60, 22, 26, 3, '#ff9ab0');
  p.r(56, 48, 34, 3, O).r(57, 49, 32, 1, Z.svijetli);
  // Dućani s tendama
  for (const [x, boja] of [[8, '#e8705f'], [46, '#2ba7b8'], [150, '#74b345'], [190, '#ffc247']] as const) {
    p.okvir(x + 2, 70, 30, 30, '#5a3f4a', O).okvir(x + 5, 76, 14, 15, '#ffe9b0', O).r(x + 22, 76, 7, 23, '#7d5a43');
    for (let i = 0; i < 6; i++) p.r(x + i * 6, 64, 6, 8, i % 2 ? '#fffaf0' : boja).r(x + i * 6 + 1, 72, 4, 2, i % 2 ? '#fffaf0' : boja);
    p.r(x, 63, 36, 1, O);
  }
  luk(p, 104, 62, 26, 38, Z.mrak);
  p.r(100, 60, 4, 40, Z.svijetli).r(132, 60, 4, 40, Z.svijetli).r(110, 88, 15, 12, '#6b5060').r(113, 80, 9, 8, '#5c4656');
}

/** Stolić na Rivi pod bijelim jedrom. */
export function nacrtajKavu(p: Platno): void {
  p.trapez(20, 8, 0, 48, 0, 13, O).trapez(21, 6, 2, 44, 1, 11, '#ffffff').trapez(24, 2, 25, 20, 1, 11, '#dfe6f4').r(23, 12, 2, 36, O);
  p.r(8, 32, 26, 3, O).r(9, 32, 24, 1, '#ffffff').r(20, 35, 3, 13, O);
  p.r(12, 27, 6, 5, O).r(13, 28, 4, 3, '#fffaf0').r(13, 28, 4, 1, '#7d432f').r(18, 29, 2, 1, O).r(26, 26, 3, 6, O).r(27, 27, 1, 4, D.sjaj);
  p.okvir(36, 24, 3, 22, '#d9a870', O).okvir(36, 34, 12, 3, '#d9a870', O).r(45, 36, 2, 10, O);
}

/** Složene bijele stolice za svadbu, s mašnama. */
export function nacrtajStolice(p: Platno): void {
  for (const x of [0, 14]) {
    for (let i = 0; i < 4; i++) p.okvir(x, 8 + i * 4, 12, 4, '#ffffff', O);
    p.okvir(x, 0, 3, 10, '#ffffff', O).r(x + 1, 23, 2, 4, O).r(x + 9, 23, 2, 4, O).r(x, 3, 4, 3, '#ff9ab0');
  }
}

const lik = (ime: 'luka' | 'frane') => likovi[ime].izgled as Izgled;

/** Klupa s dvojicom dida; treći, Pave, sjedi u sredini kao lik s kojim se razgovara. */
export function nacrtajKlupuDida(p: Platno): void {
  for (const y of [8, 13]) p.okvir(0, y, 66, 4, '#c98a4a', O);
  for (const x of [4, 58]) p.r(x, 8, 3, 22, O);
  p.pomaknuto(2, 0, (q) => nacrtajOsobu(q, lik('luka'), 0));
  p.pomaknuto(48, 0, (q) => nacrtajOsobu(q, lik('frane'), 0));
  // Sjede: preko nogu ide klupa, a ispod nje vire koljena i postole
  p.r(0, 18, 66, 4, O).r(1, 19, 64, 2, '#dba05a');
  for (const [x, boja] of [[6, lik('luka').dolje], [29, '#5c5578'], [52, lik('frane').dolje]] as const) {
    for (const dx of [0, 5]) p.r(x + dx, 18, 5, 12, O).r(x + dx + 1, 19, 3, 8, boja).r(x + dx + 1, 27, 3, 2, '#8a5232');
  }
}

/** Ostatak ekipe za picigin. */
export const EKIPA: Izgled[] = [
  { koza: '#c9825a', kosa: '#5e3423', frizura: 'kratka', gore: '#c9825a', dolje: '#2f63c4', kratke: true, pozadina: '#74dcd6' },
  { koza: '#d98f63', kosa: '#8d83a3', frizura: 'celav', brkovi: true, gore: '#d98f63', dolje: '#ffc247', kratke: true, pozadina: '#74dcd6' },
];

/** Krug u vodi oko nogu. */
function krugovi(p: Platno, x: number, y: number): void {
  p.r(x, y, 18, 1, M.pjena).r(x + 3, y + 2, 12, 1, M.pjena).r(x - 2, y + 1, 4, 1, M.plicakTamni).r(x + 15, y + 1, 5, 1, M.plicakTamni);
}

/** Dvojica u plićaku; treći krug na vodi je za Tonija. */
export function nacrtajEkipu(p: Platno): void {
  EKIPA.forEach((izgled, i) => {
    p.pomaknuto(4 + i * 30, 0, (q) => nacrtajOsobu(q, izgled, 0));
    p.r(4 + i * 30, 19, 16, 5, M.plicak);
    krugovi(p, 3 + i * 30, 19);
  });
  krugovi(p, 73, 19);
}

export function nacrtajSuvenir(p: Platno): void {
  p.r(0, 0, 32, 32, '#a4ece6').r(0, 23, 32, 9, M.pijesak).r(0, 22, 32, 1, M.pjena);
  p.krug(16, 17, 10, O).krug(16, 17, 9, '#f2d84a').krug(13, 14, 4, '#fff08a');
  p.linija(8, 13, 15, 19, '#fffaf0').linija(15, 19, 24, 17, '#fffaf0').r(19, 22, 3, 1, '#c9a52f').r(11, 21, 2, 1, '#c9a52f').r(20, 11, 2, 1, '#c9a52f');
}

/* ---------- Mini igra ---------- */

export function nacrtajLopticu(p: Platno): void {
  p.krug(3, 3, 3, O).krug(3, 3, 2, '#fff36b').r(2, 2, 1, 1, '#ffffff');
}

/** Plićak gledan s plaže; pijesak je pri dnu ekrana. */
export function nacrtajPlicak(p: Platno): void {
  const rnd = sijac(205);
  p.r(0, 0, 320, 62, M.plicak).r(0, 0, 320, 1, D.sjaj);
  for (let i = 0; i < 90; i++) p.r(rnd() * 306, 2 + rnd() * 46, 4 + rnd() * (4 + i / 9), 1, rnd() < 0.55 ? M.plicakTamni : M.pjena);
  for (let x = 0; x < 320; x++) {
    const y = Math.round(51 + 1.6 * Math.sin(x / 19));
    p.r(x, y, 1, 62 - y, M.pijesak).r(x, y, 1, 1, M.pjena).r(x, y + 1, 1, 1, M.pijesakTamni);
  }
  p.r(276, 53, 40, 8, O).r(277, 54, 38, 6, '#ff8a62');
  for (let x = 281; x < 314; x += 8) p.r(x, 54, 3, 6, '#fffaf0');
}

/** Prsten na vodi: gdje će loptica pasti. */
export function nacrtajPrsten(p: Platno): void {
  p.r(6, 0, 16, 1, '#ffffff').r(6, 6, 16, 1, '#ffffff').r(2, 1, 5, 1, '#ffffff').r(21, 1, 5, 1, '#ffffff');
  p.r(2, 5, 5, 1, '#ffffff').r(21, 5, 5, 1, '#ffffff').r(0, 2, 2, 3, '#ffffff').r(26, 2, 2, 3, '#ffffff');
}

/** Pljusak kad netko ili nešto padne u more. */
export function nacrtajPljusak(p: Platno, kadar: number): void {
  const h = [8, 14, 6][kadar]!;
  for (const [x, dio] of [[3, 0.5], [8, 0.9], [13, 1], [18, 0.8], [23, 0.45]] as const) {
    const y = Math.round(16 - h * dio);
    p.r(x, y, 3, 16 - y, kadar === 2 ? M.plicakTamni : M.pjena).r(x, y, 1, 2, '#ffffff');
  }
}

/* ---------- Trk kroz Palaču ---------- */

export const PUT = { sirina: 1640, vrata: 1512 };

function podrumi(p: Platno): void {
  p.r(0, 0, 430, 141, '#7a6048');
  const rnd = sijac(206);
  for (let i = 0; i < 520; i++) p.r(rnd() * 420, rnd() * 140, 5 + rnd() * 6, 1, rnd() < 0.6 ? '#665040' : '#937659');
  for (let x = 14; x < 400; x += 82) {
    luk(p, x, 48, 56, 93, Z.mrak);
    luk(p, x + 11, 66, 34, 75, '#5a4250');
    // Svjetiljka između lukova
    p.krug(x + 68, 74, 8, '#a8804a').krug(x + 68, 74, 5, '#ffc968').okvir(x + 65, 76, 7, 5, '#3a2a3a', O).r(x + 67, 71, 3, 4, '#fff0b0');
  }
  p.r(420, 0, 14, 141, O).r(422, 0, 10, 141, Z.sjena);
}

function peristil(p: Platno): void {
  p.pomaknuto(690, 13, nacrtajZvonik);
  // Mauzolej i stube
  p.okvir(740, 60, 118, 81, Z.kamen, O).trapez(770, 60, 736, 126, 44, 18, O).trapez(771, 58, 738, 122, 45, 16, '#d8704a');
  blokovi(p, 744, 64, 108, 74, 207);
  luk(p, 786, 92, 22, 49, Z.mrak);
  for (let i = 0; i < 4; i++) p.okvir(690 - i * 6, 121 + i * 5, 60 + i * 12, 6, i % 2 ? Z.kamen : Z.svijetli, O);
  // Stupovi s lukovima i zabatom
  for (let x = 446; x < 670; x += 38) {
    p.krug(x + 21, 74, 19, O).krug(x + 21, 74, 17, Z.svijetli).krug(x + 21, 76, 14, '#8fc7dc').r(x + 5, 77, 33, 64, '#8fc7dc');
    p.r(x + 6, 118, 31, 23, Z.sjena).r(x + 6, 118, 31, 1, O);
  }
  for (let x = 446; x < 700; x += 38) {
    p.okvir(x, 76, 8, 65, '#c98a7a', O).r(x + 2, 77, 2, 63, '#e6b0a0').okvir(x - 2, 70, 12, 7, Z.svijetli, O).okvir(x - 2, 136, 12, 5, Z.svijetli, O);
  }
  p.okvir(440, 48, 250, 9, Z.svijetli, O).r(441, 54, 248, 2, Z.sjena).okvir(440, 56, 250, 4, Z.kamen, O);
  p.trapez(560, 4, 520, 84, 28, 21, O).trapez(561, 2, 524, 76, 31, 17, Z.kamen);
}

function ulice(p: Platno): void {
  const rnd = sijac(208);
  p.r(884, 60, 400, 81, Z.sjena);
  for (let x = 884, i = 0; x < 1280; x += 96, i++) {
    p.pomaknuto(x, 45, (q) => nacrtajKucu(q));
    if (i > 3) continue;
    // Roba između kuća
    p.r(x + 60, 56, 70, 1, O);
    for (let k = 0; k < 4; k++) p.r(x + 64 + k * 16, 56, 11, 12, O).r(x + 65 + k * 16, 57, 9, 10, ['#ffffff', '#ff8a62', '#6fb9cf', '#ffe27a'][(k + i) % 4]!);
  }
  for (const x of [980, 1172]) {
    p.okvir(x - 6, 126, 14, 15, '#c4633f', O);
    for (let k = 0; k < 9; k++) p.krug(x + Math.round(rnd() * 14) - 6, 112 + Math.round(rnd() * 14), 3, k % 3 ? '#3f8f5a' : '#ff6f8f');
  }
}

function crkva(p: Platno): void {
  // Pročelje sa zvonikom na preslicu i rozetom
  p.trapez(PUT.vrata - 2, 4, PUT.vrata - 66, 132, 42, 34, O).trapez(PUT.vrata - 1, 2, PUT.vrata - 62, 124, 45, 30, Z.svijetli);
  p.okvir(PUT.vrata - 60, 74, 120, 67, Z.kamen, O);
  blokovi(p, PUT.vrata - 56, 78, 112, 60, 209);
  p.okvir(PUT.vrata - 14, 20, 28, 27, Z.kamen, O).trapez(PUT.vrata - 2, 4, PUT.vrata - 18, 36, 11, 10, O).r(PUT.vrata - 1, 2, 2, 10, O).r(PUT.vrata - 4, 5, 8, 2, O);
  luk(p, PUT.vrata - 7, 26, 14, 19, '#8fc7dc');
  p.krug(PUT.vrata, 36, 4, O).krug(PUT.vrata, 36, 3, '#ffc247').r(PUT.vrata, 40, 1, 3, O);
  p.krug(PUT.vrata, 76, 13, O).krug(PUT.vrata, 76, 12, '#6fa8d8').krug(PUT.vrata, 76, 3, Z.svijetli);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    p.linija(PUT.vrata, 76, PUT.vrata + Math.round(11 * Math.cos(a)), 76 + Math.round(11 * Math.sin(a)), Z.svijetli);
  }
  luk(p, PUT.vrata - 12, 98, 24, 43, '#5e3f34');
  p.r(PUT.vrata, 99, 1, 42, O).r(PUT.vrata - 4, 122, 2, 3, '#ffc247').r(PUT.vrata + 3, 122, 2, 3, '#ffc247');
  // Cvijeće za svadbu
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI;
    p.krug(PUT.vrata + Math.round(18 * Math.cos(a)), 111 + Math.round(18 * Math.sin(a)), 3, i % 2 ? '#ffffff' : '#ff9ab0');
  }
  for (const x of [PUT.vrata - 46, PUT.vrata + 38]) {
    p.okvir(x, 128, 10, 13, '#c4633f', O).krug(x + 5, 122, 7, O).krug(x + 5, 122, 6, '#3f8f5a').krug(x + 2, 120, 1, '#ffffff').krug(x + 8, 124, 1, '#ffffff');
  }
}

/** Cijeli put od podruma Palače do crkve. Iznad Peristila i trga vidi se nebo. */
export function nacrtajPut(p: Platno): void {
  peristil(p);
  ulice(p);
  p.r(1364, 96, 276, 45, '#c9b48c');
  for (let x = 1366; x < 1640; x += 30) if (Math.abs(x + 12 - PUT.vrata) > 66) kuca(p, x, 141, 28, 38 + ((x * 7) % 15), sijac(x));
  crkva(p);
  podrumi(p);
  const w = PUT.sirina;
  p.r(0, 140, w, 1, O).r(0, 141, w, 39, Z.kamen).r(0, 141, w, 1, Z.svijetli);
  for (const [y, pomak] of [[145, 0], [151, 16]] as const) {
    p.r(0, y, w, 1, Z.sjena);
    for (let x = pomak; x < w; x += 32) p.r(x, y, 1, 6, Z.sjena);
  }
}

/* ---------- Završeci ---------- */

/** Unutrašnjost crkve; gornji dio skriva ploča s razgovorom. */
export function nacrtajCrkvu(p: Platno): void {
  p.r(0, 0, 320, 180, '#ead7b4');
  blokovi(p, 0, 0, 320, 136, 210);
  p.r(0, 62, 320, 2, Z.tamni);
  // Apsida s oltarom
  luk(p, 116, 58, 88, 84, '#8a6a7a');
  luk(p, 126, 68, 68, 74, '#a98496');
  for (const [x, boja] of [[136, '#6fb9cf'], [153, '#ffc247'], [170, '#ff8a9a']] as const) {
    luk(p, x, 78, 14, 34, boja);
    p.r(x, 94, 15, 1, O).r(x + 7, 78, 1, 34, O).r(x + 2, 88, 3, 3, '#ffffff');
  }
  p.okvir(134, 122, 52, 18, '#ffffff', O).r(135, 126, 50, 2, '#ffc247');
  for (const x of [139, 177]) p.r(x, 112, 4, 10, O).r(x + 1, 113, 2, 9, '#fff6dc').r(x + 1, 109, 2, 3, '#ffb63d');
  // Prozori i stupovi sa strane
  for (const [x, boja] of [[20, '#ff8a62'], [68, '#6fb9cf'], [234, '#74b345'], [282, '#b98af0']] as const) {
    luk(p, x, 74, 18, 40, boja);
    p.r(x, 92, 19, 1, O).r(x + 9, 74, 1, 40, O).r(x + 3, 80, 4, 4, '#fff6dc');
  }
  for (const x of [50, 98, 212, 260]) p.okvir(x, 56, 10, 86, Z.svijetli, O).r(x + 7, 57, 2, 84, Z.sjena).okvir(x - 3, 136, 16, 6, Z.svijetli, O);
  // Pod i crveni tepih
  p.r(0, 141, 320, 39, '#d9b98c').r(0, 141, 320, 1, O);
  for (let x = -40; x < 360; x += 40) p.linija(160 + (x - 160) * 0.7, 142, x, 179, '#c4a274');
  p.trapez(128, 64, 104, 112, 142, 38, O).trapez(130, 60, 107, 106, 142, 38, '#c4303a').trapez(134, 2, 112, 3, 142, 38, '#ffc247').trapez(184, 2, 205, 3, 142, 38, '#ffc247');
}

/** Klupe s gostima, viđene s leđa; stoje ispred likova. */
export function nacrtajGoste(p: Platno): void {
  const rnd = sijac(211);
  const kose = ['#5e3423', '#33233f', '#f2dc8a', '#8d83a3', '#c4502e', '#f4eee6', '#7d432f'];
  const odjeca = ['#3f6cb8', '#c2447a', '#74b345', '#ffc247', '#2ba7b8', '#8a5bb0', '#33334f'];
  for (const [od, doX] of [[0, 104], [216, 320]] as const) {
    for (let x = od + 3; x < doX - 14; x += 17) {
      p.r(x, 12, 14, 14, O).r(x + 1, 13, 12, 13, odjeca[Math.floor(rnd() * odjeca.length)]!);
      p.krug(x + 7, 7, 6, O).krug(x + 7, 7, 5, kose[Math.floor(rnd() * kose.length)]!);
    }
    p.okvir(od, 21, doX - od, 13, '#9a6240', O).r(od + 1, 22, doX - od - 2, 2, '#c98a5a');
  }
}

/** Svadbena sala noću: lampice, dugi stol i veliki lonac. */
export function nacrtajSalu(p: Platno): void {
  p.r(0, 0, 320, 141, '#6a4a7a').r(0, 112, 320, 29, '#543a68').r(0, 111, 320, 2, O);
  for (const x of [22, 88, 206, 272]) {
    luk(p, x, 70, 26, 36, '#1c1a4c');
    p.r(x + 6, 80, 1, 1, '#ffffff').r(x + 18, 88, 1, 1, '#ffffff').r(x + 13, 70, 1, 36, O);
  }
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i <= 20; i++) {
      const x = k * 80 + i * 4;
      const y = 66 + Math.round(9 * Math.sin((i / 20) * Math.PI));
      p.r(x, y, 4, 1, O);
      if (i % 4 === 2) p.krug(x + 1, y + 3, 3, '#a8783f').krug(x + 1, y + 3, 1, ['#ffe58a', '#ff9ab0', '#8fe0dc'][(k + i) % 3]!);
    }
  }
  p.r(0, 141, 320, 39, '#b07a50').r(0, 141, 320, 1, O);
  for (let y = 148; y < 180; y += 8) p.r(0, y, 320, 1, '#97633f');
}

/** Dugi stol s loncem gulaša; stoji ispred likova. */
export function nacrtajStolSale(p: Platno): void {
  p.r(0, 14, 264, 28, O).r(1, 15, 262, 26, '#fffaf0').r(1, 15, 262, 2, '#ffffff');
  for (let x = 8; x < 260; x += 22) p.r(x, 20, 2, 20, '#dfd6e6');
  for (const x of [14, 46, 78, 166, 198, 230]) p.r(x, 11, 20, 4, O).r(x + 1, 11, 18, 2, '#ffffff').r(x + 4, 9, 12, 3, '#b9502f').r(x + 7, 9, 3, 1, '#ffb63d');
  p.r(112, 0, 42, 5, O).r(113, 1, 40, 3, '#8d83a3').r(110, 5, 46, 13, O).r(111, 5, 44, 12, '#6b5f86').r(114, 6, 4, 10, '#a9a0c0');
  p.r(116, 1, 34, 2, '#b9502f').r(122, 1, 4, 1, '#ffb63d').r(138, 2, 5, 1, '#dc5642').r(106, 8, 4, 4, O).r(156, 8, 4, 4, O);
}

/** Kuhinja sale: sudoper i tornjevi tanjura. */
export function nacrtajSudopernicu(p: Platno): void {
  p.r(0, 0, 320, 141, '#8fb4c4');
  for (let y = 0; y < 141; y += 12) {
    p.r(0, y, 320, 1, '#7fa2b4');
    for (let x = (y / 12) % 2 ? 6 : 0; x < 320; x += 12) p.r(x, y, 1, 12, '#7fa2b4');
  }
  p.okvir(134, 72, 52, 34, '#1c1a4c', O).r(159, 73, 2, 32, O).r(135, 88, 50, 1, O).krug(174, 80, 4, '#fff6c9').r(145, 78, 1, 1, '#ffffff').r(150, 97, 1, 1, '#ffffff');
  p.r(0, 141, 320, 39, '#c9b8a4').r(0, 141, 320, 1, O);
  for (let x = 0; x < 320; x += 32) for (let y = 142; y < 180; y += 13) if ((x / 32 + (y - 142) / 13) % 2) p.r(x, y, 32, 13, '#b5a28c');
}

function toranj(p: Platno, x: number, dno: number, komada: number): void {
  for (let i = 0; i < komada; i++) {
    const pomak = Math.round(2 * Math.sin(i * 0.8 + x));
    p.r(x + pomak, dno - 3 - i * 3, 24, 4, O).r(x + pomak + 1, dno - 2 - i * 3, 22, 2, i % 5 === 3 ? '#e6c9b0' : '#ffffff');
  }
}

/** Pult sa sudoperom i suđem; stoji ispred likova. */
export function nacrtajPult(p: Platno): void {
  toranj(p, 6, 76, 23);
  toranj(p, 36, 76, 15);
  toranj(p, 196, 76, 18);
  toranj(p, 228, 76, 24);
  p.okvir(0, 76, 260, 9, '#e8e2ee', O).okvir(4, 84, 252, 30, '#7d93a8', O);
  for (const x of [66, 130, 194]) p.r(x, 85, 1, 28, O).r(x - 9, 94, 5, 2, '#d9cfe0').r(x + 5, 94, 5, 2, '#d9cfe0');
  // Pjena prelazi rub sudopera
  p.r(84, 74, 74, 4, O).r(85, 75, 72, 3, '#a9b7c8');
  for (const [x, y, r] of [[92, 73, 5], [102, 70, 6], [113, 73, 5], [124, 71, 6], [136, 73, 5], [147, 72, 5], [108, 77, 4], [131, 78, 4]] as const) p.krug(x, y, r, '#d9f0f8').krug(x - 1, y - 1, r - 2, '#ffffff');
}

/** Spomenik kulenu na Rivi. */
export function nacrtajSpomenik(p: Platno): void {
  p.krug(24, 14, 11, O).r(12, 14, 25, 30, O).krug(24, 42, 12, O);
  p.krug(24, 14, 10, KULEN.osnovna).r(14, 14, 21, 28, KULEN.osnovna).krug(24, 42, 11, KULEN.osnovna).r(16, 12, 4, 30, KULEN.svijetla).krug(19, 11, 3, KULEN.svijetla);
  for (const y of [14, 24, 34, 44]) p.r(13, y, 23, 1, KULEN.spaga).r(13, y + 1, 23, 1, '#c9a870');
  p.r(23, 0, 3, 5, O).r(24, 0, 1, 5, KULEN.spaga).krug(29, 3, 3, KULEN.spaga).krug(29, 3, 1, O);
  p.trapez(8, 33, 4, 41, 52, 6, O).trapez(9, 31, 5, 39, 53, 4, Z.svijetli).okvir(6, 57, 37, 21, Z.kamen, O).okvir(1, 77, 47, 7, Z.svijetli, O);
  p.okvir(9, 60, 31, 14, '#ffc247', O).tekst('KULEN', 12, 60, O);
}

/** Svečani jastuk, s kulenom ili samo sa špagom. */
export function nacrtajJastuk(p: Platno, spaga: boolean): void {
  p.r(1, 9, 28, 8, O).r(0, 11, 30, 4, O).r(2, 10, 26, 6, '#8a5bb0').r(3, 10, 24, 1, '#b98ad8').r(0, 15, 2, 3, '#ffc247').r(28, 15, 2, 3, '#ffc247');
  if (spaga) {
    p.krug(12, 7, 3, O).krug(12, 7, 2, KULEN.spaga).r(12, 7, 1, 1, O).r(15, 7, 8, 1, KULEN.spaga).r(22, 8, 1, 3, KULEN.spaga).r(8, 9, 4, 1, KULEN.spaga);
  } else {
    p.r(5, 2, 19, 8, O).r(4, 4, 21, 4, O).r(6, 3, 17, 6, KULEN.osnovna).r(7, 3, 12, 2, KULEN.svijetla).r(11, 3, 1, 6, KULEN.spaga).r(17, 3, 1, 6, KULEN.spaga).r(24, 5, 4, 1, KULEN.spaga);
  }
}

/** Paket tete Kate, s kulenom koji viri. */
export function nacrtajPaket(p: Platno): void {
  p.r(0, 0, 32, 32, '#8fc7dc').r(0, 25, 32, 7, '#6fa8c4');
  p.r(9, 2, 14, 14, O).r(10, 3, 12, 13, KULEN.osnovna).r(11, 3, 3, 12, KULEN.svijetla).r(10, 7, 12, 1, KULEN.spaga).r(10, 12, 12, 1, KULEN.spaga).r(15, 0, 2, 3, KULEN.spaga);
  p.okvir(3, 14, 26, 16, '#d9a870', O).r(4, 15, 24, 2, '#f0c98f').r(15, 15, 2, 14, KULEN.osnovna).r(4, 21, 24, 2, KULEN.osnovna);
  p.r(19, 17, 9, 8, O).r(20, 18, 7, 6, '#fffaf0').r(21, 20, 5, 1, '#8d83a3').r(21, 22, 3, 1, '#8d83a3');
}
