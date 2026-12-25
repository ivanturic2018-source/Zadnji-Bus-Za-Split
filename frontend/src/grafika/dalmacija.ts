import likovi from '../podaci/likovi.json';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
/** Dalmacija: svijetli kamen i more. */
export const D = { kamen: '#f3e6cc', svijetli: '#fff8e6', sjena: '#d3bf9c', tamni: '#b09a78', more: '#2f8fd0', tamno: '#2274b4', sjaj: '#a8e4f8', skura: '#3f8f6a', cempres: '#2f6a4a', maslina: '#7a9a5a' };
const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/* ---------- Pozadine ---------- */

export function valovi(p: Platno, sirina: number, od: number, doY: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  for (let i = 0; i < (sirina * (doY - od)) / 60; i++) {
    p.r(rnd() * (sirina - 12), od + rnd() * (doY - od), 3 + rnd() * 9, 1, rnd() < 0.6 ? D.tamno : D.sjaj);
  }
}

/** Pučina s otocima i jedrima; ponavlja se i u vožnji. */
export function nacrtajMore(p: Platno): void {
  for (let x = 0; x < KRUG; x++) {
    const h = Math.max(0, 9 * val(x, 1, 2) + 5 * val(x, 4) - 1);
    if (h > 0) p.r(x, 104 - h, 1, h + 1, '#7fa8c4');
    const blizi = Math.max(0, 8 * val(x, 2, 0.5) + 3 * val(x, 7) - 4);
    if (blizi > 0) p.r(x, 105 - blizi, 1, blizi + 1, '#6f9a8a').r(x, 105, 1, 1, D.svijetli);
  }
  p.r(0, 105, KRUG, 75, D.more).r(0, 105, KRUG, 1, D.sjaj);
  valovi(p, KRUG, 107, 150, 101);
  for (const [x, y, v] of [[90, 112, 1], [250, 109, 0], [400, 116, 1]] as const) {
    p.r(x, y, 14, 3, O).r(x + 1, y, 12, 1, D.svijetli).r(x + 6, y - 14, 1, 14, O);
    p.trapez(x + 8, 1, x + 8, 7, y - 13, 11, '#ffffff').trapez(x + 5, 1, x + 1, 5, y - 11, 9, v ? '#ff8a62' : '#ffffff');
  }
}

export function kuca(p: Platno, x: number, dno: number, w: number, h: number, rnd: () => number): void {
  const y = dno - h;
  p.trapez(x + 5, w - 10, x - 1, w + 2, y - 7, 8, O).trapez(x + 6, w - 12, x, w, y - 6, 6, '#e0704a');
  p.okvir(x, y, w, h + 3, rnd() < 0.5 ? D.kamen : D.svijetli, O);
  for (let py = y + 5; py < dno - 5; py += 10) {
    for (let px = x + 5; px < x + w - 6; px += 9) p.okvir(px, py, 5, 6, rnd() < 0.6 ? D.skura : '#6fb9cf', O);
  }
}

/** Zadar: stari grad na vodi, krovovi i zvonik. */
export function nacrtajZadar(p: Platno, sirina: number): void {
  const rnd = sijac(102);
  for (let x = 236; x < 560; x += 30) kuca(p, x, 134, 28, 20 + Math.floor(rnd() * 16), rnd);
  p.okvir(392, 58, 20, 78, D.kamen, O).trapez(401, 2, 389, 26, 36, 23, O).trapez(401, 2, 391, 22, 39, 19, '#e0704a').r(402, 30, 1, 7, O);
  for (const y of [68, 86, 104]) p.okvir(396, y, 5, 10, O, O).okvir(403, y, 5, 10, O, O);
  p.r(200, 132, 380, 48, O).r(201, 133, 379, 47, D.sjena).r(201, 133, 379, 2, D.svijetli);
  // Lijevo i desno ostaje otvoreno more
  p.r(0, 134, 200, 46, D.more).r(580, 134, sirina - 580, 46, D.more);
  valovi(p, 196, 134, 148, 103);
}

/** Šibenik: kuće na kućama, kupola i tvrđava na vrhu. */
export function nacrtajSibenik(p: Platno, sirina: number): void {
  const rnd = sijac(104);
  const brdo = (x: number) => Math.round(128 - 58 * Math.exp(-(((x - 400) / 170) ** 2)) - 10 * Math.exp(-(((x - 640) / 60) ** 2)));
  for (let x = 0; x < sirina; x++) p.r(x, brdo(x), 1, 180 - brdo(x), D.maslina).r(x, brdo(x), 1, 2, '#94b070');
  // Tvrđava
  p.okvir(352, 48, 96, 28, D.kamen, O).r(353, 60, 94, 1, D.sjena).okvir(340, 42, 24, 36, D.svijetli, O).okvir(436, 42, 24, 36, D.svijetli, O);
  for (let x = 354; x < 446; x += 8) p.okvir(x, 44, 5, 5, D.kamen, O);
  p.r(400, 26, 1, 18, O).r(401, 27, 13, 3, '#e8392f').r(401, 30, 13, 3, '#ffffff').r(401, 33, 13, 3, '#27407a');
  for (const [i, dno] of [98, 114, 130, 144].entries()) {
    for (let x = 180 - i * 34; x < 610 + i * 24; x += 27) {
      if (brdo(x + 12) < dno - 8) kuca(p, x + ((i * 13) % 20), dno, 25, 13 + Math.floor(rnd() * 9), rnd);
    }
  }
}

/** Kamene ploče rive i cesta uz more. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(105);
  p.r(0, 141, sirina, 14, D.kamen).r(0, 141, sirina, 1, D.svijetli).r(0, 140, sirina, 1, O);
  for (const [y, pomak] of [[145, 0], [150, 11]] as const) {
    p.r(0, y, sirina, 1, D.sjena);
    for (let x = pomak; x < sirina; x += 22) p.r(x, y, 1, 5, D.sjena);
  }
  for (let i = 0; i < sirina / 9; i++) p.r(rnd() * sirina, 142 + rnd() * 12, 4, 1, D.svijetli);
  p.r(0, 155, sirina, 2, D.svijetli).r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, '#8a8aa0').r(0, 158, sirina, 1, '#6f6f8a');
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 160 + rnd() * 19, 1 + rnd() * 2, 1, rnd() < 0.5 ? '#78788f' : '#a0a0b4');
}

/** Kamenjar, čempresi i masline uz jadransku cestu. */
export function nacrtajObalu(p: Platno): void {
  const rnd = sijac(106);
  const y = (x: number) => Math.round(126 + 5 * val(x, 2) + 3 * val(x, 5, 1));
  for (let x = 0; x < KRUG; x++) p.r(x, y(x), 1, 180 - y(x), D.sjena).r(x, y(x), 1, 2, D.svijetli);
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(rnd() * (KRUG - 12));
    p.r(x, y(x) + 3 + rnd() * 14, 4 + rnd() * 7, 2, rnd() < 0.5 ? D.kamen : D.tamni);
  }
  for (const x of [40, 52, 200, 320, 334, 346]) {
    const dno = y(x) + 3;
    p.trapez(x + 2, 3, x - 1, 9, dno - 34, 16, O).r(x - 1, dno - 19, 9, 18, O).trapez(x + 3, 1, x, 7, dno - 32, 14, D.cempres).r(x, dno - 19, 7, 17, D.cempres);
  }
  for (const x of [110, 260, 420]) {
    const dno = y(x) + 3;
    p.r(x, dno - 10, 3, 11, '#7d5a43').krug(x + 1, dno - 14, 8, O).krug(x + 1, dno - 14, 7, D.maslina).krug(x - 1, dno - 16, 4, '#9ab87a');
  }
}

/** Površina mora ispred broda. */
export function nacrtajValove(p: Platno): void {
  p.r(0, 146, KRUG, 34, D.tamno);
  for (let x = 0; x < KRUG; x++) p.r(x, 146 + Math.round(2 * val(x, 20)), 1, 34, '#2a82c4').r(x, 146 + Math.round(2 * val(x, 20)), 1, 1, D.sjaj);
  valovi(p, KRUG, 152, 178, 107);
}

/** Otočići uz put brodom. */
export function nacrtajOtocice(p: Platno): void {
  p.r(0, 134, KRUG, 46, D.more);
  valovi(p, KRUG, 135, 148, 108);
  for (const [x, w] of [[30, 90], [210, 60], [330, 120]] as const) {
    for (let i = 0; i < w; i++) {
      const h = Math.round(18 * Math.sin((i / w) * Math.PI) ** 0.7);
      p.r(x + i, 134 - h, 1, h + 1, D.maslina).r(x + i, 132, 1, 3, D.svijetli).r(x + i, 134 - h, 1, 1, '#94b070');
    }
  }
}

/* ---------- Predmeti ---------- */

export function nacrtajPalmu(p: Platno): void {
  for (let i = 0; i < 52; i++) p.r(23 + Math.round(3 * Math.sin(i / 20)), 22 + i, 6, 1, O).r(24 + Math.round(3 * Math.sin(i / 20)), 22 + i, 4, 1, i % 4 ? '#a07a50' : '#7d5a3a');
  for (const [x, y] of [[2, 22], [0, 10], [14, 2], [36, 2], [50, 10], [48, 22]] as const) {
    p.linija(25, 16, x, y, O).linija(25, 17, x, y + 1, '#4b9a55').linija(25, 18, x, y + 3, '#74b345').linija(25, 19, x + (x < 25 ? 3 : -3), y + 6, '#4b9a55');
  }
  p.krug(26, 18, 3, O).krug(26, 18, 2, '#c9883f');
}

/** Kamena kuća sa zelenim škurama. */
export function nacrtajKucu(p: Platno, prozora = 3): void {
  p.trapez(12, 68, 0, 92, 0, 13, O).trapez(13, 66, 2, 88, 1, 11, '#e0704a');
  for (let y = 3; y < 11; y += 3) p.trapez(12, 68, 4, 84, y, 1, '#b9533a');
  p.okvir(4, 12, 84, 84, D.kamen, O);
  const rnd = sijac(109);
  for (let i = 0; i < 60; i++) p.r(6 + rnd() * 72, 15 + rnd() * 78, 5 + rnd() * 4, 1, rnd() < 0.6 ? D.sjena : D.svijetli);
  for (let r = 0; r < 2; r++) {
    for (let s = 0; s < prozora; s++) {
      const x = 12 + s * 26;
      const y = 20 + r * 32;
      p.okvir(x + 4, y, 10, 17, '#5f8fa8', O).okvir(x, y, 5, 17, D.skura, O).okvir(x + 13, y, 5, 17, D.skura, O).r(x - 1, y + 17, 20, 2, O);
    }
  }
  p.krug(46, 78, 8, O).okvir(38, 78, 17, 18, '#7d5a43', O).krug(46, 78, 7, '#7d5a43');
}

/** Nonina kuća: na gornjem katu širom otvoren prozor i roba na konopu. */
export function nacrtajKucuNone(p: Platno): void {
  nacrtajKucu(p);
  p.okvir(34, 18, 25, 22, '#4a3a4a', O).okvir(28, 18, 7, 22, D.skura, O).okvir(58, 18, 7, 22, D.skura, O).r(30, 40, 33, 3, O).r(31, 41, 31, 1, D.svijetli);
  p.r(6, 48, 80, 1, O);
  for (const [x, boja] of [[10, '#ffffff'], [24, '#ff8a62'], [66, '#6fb9cf'], [76, '#ffe27a']] as const) p.r(x, 48, 9, 9, O).r(x + 1, 49, 7, 7, boja);
}

/** Okrugla kamena crkva. */
export function nacrtajDonat(p: Platno): void {
  p.trapez(40, 22, 28, 46, 0, 12, O).trapez(41, 20, 30, 42, 1, 10, '#e0704a').okvir(28, 11, 46, 24, D.kamen, O);
  p.trapez(24, 54, 2, 98, 34, 10, O).trapez(25, 52, 4, 94, 35, 8, '#e0704a').okvir(4, 43, 94, 56, D.kamen, O).r(86, 44, 11, 54, D.sjena);
  for (const x of [34, 48, 62]) p.okvir(x, 16, 5, 13, O, O);
  for (const x of [14, 34, 60, 80]) p.r(x, 52, 9, 24, D.sjena).r(x + 1, 53, 7, 23, D.svijetli).okvir(x + 2, 58, 4, 11, O, O);
  p.krug(51, 82, 7, O).okvir(44, 82, 15, 17, '#7d5a43', O).krug(51, 82, 6, '#7d5a43');
}

export function nacrtajStand(p: Platno): void {
  for (const x of [3, 53]) p.r(x, 10, 3, 38, O);
  for (let i = 0; i < 10; i++) p.r(i * 6, 1, 6, 10, i % 2 ? '#fff8e6' : '#2ba7b8').r(i * 6 + 1, 11, 4, 2, i % 2 ? '#fff8e6' : '#2ba7b8');
  p.r(0, 0, 60, 1, O).okvir(0, 28, 60, 20, '#d9a870', O).r(1, 36, 58, 1, '#a5774a');
  for (const [x, boja] of [[4, '#e8392f'], [18, '#7a4a9a'], [32, '#74b345'], [46, '#ffc247']] as const) {
    for (let i = 0; i < 5; i++) p.krug(x + (i % 3) * 4, 27 - (i > 2 ? 4 : 0), 2, O).krug(x + (i % 3) * 4, 27 - (i > 2 ? 4 : 0), 1, boja);
  }
}

export function nacrtajGajbe(p: Platno): void {
  for (const [x, y, boja] of [[0, 12, '#e8392f'], [12, 12, '#7a4a9a'], [6, 0, '#74b345']] as const) {
    for (let i = 0; i < 3; i++) p.krug(x + 3 + i * 3, y + 3, 2, boja);
    p.okvir(x, y + 3, 12, 9, '#d9a870', O).r(x + 1, y + 7, 10, 1, '#a5774a');
  }
}

export function nacrtajSladoled(p: Platno): void {
  p.okvir(0, 20, 34, 24, '#ff9ab0', O).r(1, 28, 32, 3, '#fffaf0').r(16, 4, 2, 17, O).trapez(14, 6, 2, 30, 0, 8, O).trapez(15, 4, 4, 26, 1, 6, '#6fd0c0');
  p.trapez(8, 9, 11, 3, 30, 9, '#d9a870').krug(12, 28, 3, '#fff1d0').krug(17, 14, 0, O);
  for (const x of [6, 26]) p.krug(x, 45, 4, O).krug(x, 45, 2, '#d9cfe0');
}

/** Rokov kofer s nešto sitniša i gitarom iznad. */
export function nacrtajKofer(p: Platno): void {
  p.krug(9, 14, 5, O).krug(9, 7, 4, O).krug(9, 14, 4, '#d98a3f').krug(9, 7, 3, '#d98a3f').krug(9, 12, 1, O).r(8, 0, 3, 5, O);
  p.r(12, 18, 22, 4, O).r(13, 19, 20, 2, '#a92c33').r(17, 18, 2, 1, '#ffc247').r(25, 18, 2, 1, '#ffc247').r(30, 18, 1, 1, '#ffffff');
}

/** Stepenice uz more iz kojih svira. */
export function nacrtajStepenice(p: Platno): void {
  for (let i = 0; i < 4; i++) {
    p.okvir(i * 5, i * 6, 104 - i * 10, 7, i % 2 ? D.kamen : D.svijetli, O);
    for (let x = i * 5 + 8; x < 96 - i * 5; x += 14) p.r(x, i * 6 + 3, 6, 2, O);
  }
}

/** Katedrala s kupolom i bačvastim krovom. */
export function nacrtajKatedralu(p: Platno): void {
  p.krug(86, 26, 17, O).krug(86, 26, 16, D.svijetli).r(69, 27, 35, 20, O).r(70, 27, 33, 19, D.kamen).r(85, 2, 2, 8, O).r(83, 4, 6, 1, O);
  for (let x = 74; x < 102; x += 7) p.r(x, 14, 1, 12, D.sjena).okvir(x, 32, 4, 9, O, O);
  p.krug(36, 42, 22, O).krug(36, 42, 21, D.svijetli).okvir(6, 44, 120, 56, D.kamen, O).r(14, 42, 45, 4, D.svijetli);
  p.krug(36, 48, 9, O).krug(36, 48, 8, '#8fc7dc').krug(36, 48, 3, D.svijetli);
  for (let k = 0; k < 4; k++) p.linija(36, 48, 36 + [8, 0, 6, -6][k]!, 48 + [0, 8, 6, 6][k]!, D.tamni);
  for (let x = 12; x < 122; x += 10) p.krug(x + 2, 64, 3, D.sjena).krug(x + 2, 64, 1, D.tamni);
  p.krug(36, 82, 11, O).okvir(25, 82, 23, 18, '#5e4a3a', O).krug(36, 82, 9, '#5e4a3a').r(36, 74, 1, 26, O);
  for (const x of [68, 90, 110]) p.krug(x + 4, 78, 5, O).okvir(x, 78, 9, 16, '#8fc7dc', O).krug(x + 4, 78, 4, '#8fc7dc');
}

export function nacrtajStolKonobe(p: Platno): void {
  p.r(0, 10, 34, 4, O).r(1, 11, 32, 2, '#d8432f').r(3, 14, 28, 6, O).r(4, 14, 26, 5, '#ffffff').r(15, 20, 4, 10, O).r(9, 29, 16, 2, O);
  p.r(6, 7, 18, 3, O).r(7, 7, 16, 2, '#fffaf0');
  for (let i = 0; i < 3; i++) p.r(8 + i * 5, 5, 5, 2, '#8fa8c4').r(12 + i * 5, 5, 1, 1, O);
  p.r(27, 1, 4, 9, O).r(28, 3, 2, 6, '#74b345');
}

export function nacrtajMrezu(p: Platno): void {
  p.trapez(8, 18, 0, 34, 2, 18, O).trapez(9, 16, 2, 30, 3, 16, '#5fa89a');
  for (let i = 0; i < 9; i++) p.linija(4 + i * 4, 4, i * 4, 18, '#3f7a70').linija(i * 4, 4, 4 + i * 4, 18, '#3f7a70');
  for (const x of [2, 14, 27]) p.krug(x + 2, 17, 2, O).krug(x + 2, 17, 1, '#ff8a3c');
}

/** Ostatak klape: trojica koja pokazuju jedan na drugoga. */
export function nacrtajKlapu(p: Platno): void {
  const osnova = likovi.klapa.izgled as Izgled;
  (['#8d83a3', '#7d432f', '#f2dc8a'] as const).forEach((kosa, i) => {
    p.pomaknuto(i * 16, 0, (q) => nacrtajOsobu(q, { ...osnova, kosa, brkovi: i === 1 }, 0));
    p.r(i * 16 + 12, 13, 5, 2, osnova.koza);
  });
}

/** Skale koje vode prema tvrđavi. */
export function nacrtajSkale(p: Platno): void {
  for (let i = 0; i < 12; i++) {
    const h = 6 + i * 6;
    p.r(i * 13, 80 - h, 15, h, O).r(i * 13 + 1, 81 - h, 13, h - 1, D.kamen).r(i * 13 + 1, 81 - h, 13, 2, D.svijetli).r(i * 13 + 1, 85 - h, 13, 1, D.sjena);
  }
}

export function nacrtajGaleba(p: Platno, kadar: number): void {
  p.r(4, 6, 13, 6, O).r(5, 7, 11, 4, '#ffffff').r(15, 4, 6, 6, O).r(16, 5, 4, 4, '#ffffff').r(20, 7, 4, 2, '#ffb63d').r(18, 6, 1, 1, O).r(1, 8, 4, 2, '#b9c4d4');
  if (kadar) p.r(6, 0, 7, 8, O).r(7, 1, 5, 7, '#b9c4d4').r(7, 1, 2, 2, O);
  else p.r(6, 9, 8, 7, O).r(7, 9, 6, 6, '#b9c4d4').r(7, 13, 2, 2, O);
}

/** Galeb sa Šiminom kapom. */
export function nacrtajGalebaLopova(p: Platno): void {
  p.pomaknuto(0, 5, (q) => {
    q.r(4, 5, 14, 8, O).r(5, 6, 12, 6, '#ffffff').r(5, 7, 9, 4, '#b9c4d4').r(15, 1, 7, 8, O).r(16, 2, 5, 6, '#ffffff').r(21, 4, 4, 2, '#ffb63d').r(19, 3, 1, 1, O);
    q.r(9, 13, 1, 4, '#ffb63d').r(13, 13, 1, 4, '#ffb63d');
  });
  p.r(14, 1, 9, 6, O).r(15, 2, 7, 3, '#27407a').r(20, 5, 6, 2, O).r(17, 3, 2, 1, '#ffc247');
}

export function nacrtajMacku(p: Platno, kadar: number): void {
  p.r(3, 5, 12, 6, O).r(4, 6, 10, 4, '#f09a4a').r(6, 6, 1, 4, '#c96f2a').r(9, 6, 1, 4, '#c96f2a').r(12, 1, 7, 7, O).r(13, 3, 5, 4, '#f09a4a').r(12, 0, 2, 2, O).r(17, 0, 2, 2, O).r(16, 4, 1, 1, O);
  p.r(0, kadar ? 1 : 3, 3, 2, O).r(2, 3, 2, 4, O);
  for (const x of kadar ? [4, 13] : [6, 11]) p.r(x, 10, 2, 3, O);
}

export function nacrtajBocicu(p: Platno): void {
  p.r(0, 0, 32, 32, '#ffd0c0').r(0, 25, 32, 7, '#e8a08a').krug(16, 16, 12, '#fff0e4');
  p.r(13, 3, 7, 5, O).r(14, 4, 5, 3, '#ffc247').r(14, 7, 5, 5, O).r(15, 8, 3, 4, '#c4304a').r(10, 11, 13, 18, O).r(11, 12, 11, 16, '#b01f3f').r(12, 13, 2, 13, '#e8506a');
  p.r(11, 17, 11, 7, '#fffaf0').krug(14, 21, 1, '#c4304a').krug(18, 21, 1, '#c4304a').linija(14, 19, 16, 18, S.travaTamna).linija(18, 19, 16, 18, S.travaTamna);
}

/** Srebrno filigransko puce. */
export function nacrtajBotun(p: Platno): void {
  p.r(0, 0, 32, 32, '#a8d0ec').r(0, 25, 32, 7, '#7fb0d4').krug(16, 17, 11, O).krug(16, 17, 10, '#d5dee6').krug(16, 17, 6, '#a7b4c4').krug(16, 17, 4, '#eef4f8').krug(16, 17, 1, '#8d9aa8');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    p.krug(Math.round(16 + 8 * Math.cos(a)), Math.round(17 + 8 * Math.sin(a)), 1, '#ffffff');
  }
  p.r(14, 3, 5, 4, O).r(15, 4, 3, 3, '#d5dee6').r(10, 11, 3, 2, '#ffffff');
}

/* ---------- Mini igre ---------- */

export const STEPENICA = { sirina: 56, visina: 66, prva: 20, y: 114 };
export const BOJE_TONOVA = ['#ff6f61', '#ffb63d', '#8fd04f', '#4fc7e8', '#b98af0'];

/** Jedna od pet stepenica: 0 tiha, 1 svira. */
export function nacrtajTon(p: Platno, kadar: number, broj: number): void {
  const { sirina: w, visina: h } = STEPENICA;
  const boja = BOJE_TONOVA[broj]!;
  p.r(0, 0, w, h, O).r(1, 1, w - 2, 12, kadar ? '#ffffff' : D.svijetli).r(1, 13, w - 2, h - 14, kadar ? boja : D.kamen).r(1, 13, w - 2, 1, D.tamni);
  p.okvir(12, 22, w - 24, 9, kadar ? '#ffffff' : '#4a4a5c', O).r(4, 40, w - 8, 4, kadar ? '#ffffff' : boja);
  p.tekst(String(broj + 1), 26, 47, kadar ? O : D.tamni);
}

/** Kamen od kojeg su građene skale u mini igri; ponavlja se u oba smjera. */
export function nacrtajKamenSkala(p: Platno): void {
  p.r(0, 0, 32, 24, D.kamen);
  for (const [y, pomak] of [[0, 0], [12, 16]] as const) p.r(0, y, 32, 1, D.sjena).r(pomak, y, 1, 12, D.sjena).r(pomak + 3, y + 4, 9, 1, D.svijetli);
}

/* ---------- Vozila ---------- */

export const KAMPER = { sirina: 112, visina: 60 };

/** Klausov kamper s naljepnicama; prednji prozori su prozirni. */
export function nacrtajKamper(p: Platno): void {
  const bijela = '#fffaf0';
  p.r(2, 0, 100, 5, O).r(0, 3, 106, 18, O).r(3, 1, 98, 3, bijela).r(1, 4, 104, 16, bijela).r(1, 14, 104, 3, '#ff9a4a');
  p.okvir(80, 6, 18, 8, '#8fc7dc', O);
  // Stambeni dio
  p.r(0, 20, 50, 30, O).r(1, 20, 49, 29, bijela).okvir(6, 23, 18, 13, '#8fc7dc', O).r(7, 24, 5, 11, '#ff7f8f').r(18, 24, 5, 11, '#ff7f8f').okvir(29, 22, 15, 26, '#ffe9c4', O);
  for (const [x, boja] of [[4, '#e8392f'], [9, '#2f63c4'], [14, '#74b345'], [19, '#ffc247']] as const) p.r(x, 41, 4, 4, boja);
  // Oko prozirnih prozora
  p.r(48, 20, 5, 18, O).r(49, 20, 3, 18, bijela).r(71, 20, 4, 18, O).r(72, 20, 2, 18, bijela);
  p.linija(99, 20, 106, 36, O).linija(98, 20, 105, 36, bijela).linija(97, 20, 104, 36, O);
  p.r(48, 36, 63, 14, O).r(49, 37, 61, 12, bijela).r(1, 38, 0, 0, O).r(49, 41, 61, 3, '#ff9a4a').r(72, 37, 1, 12, '#cdd2ea').r(77, 38, 4, 1, O);
  p.okvir(107, 40, 4, 5, '#ffe58a', O).r(104, 49, 8, 3, '#d9cfe0').r(0, 48, 104, 3, O);
  for (const x of [20, 88]) p.krug(x, 51, 8, O).krug(x, 51, 4, '#d9cfe0').krug(x, 51, 1, O);
}

export const BROD = { sirina: 128, visina: 64 };
export const BOJA_SIMINE_KAPE = '#27407a';

/** Šimin ribarski brod; posada stoji iza ograde. */
export function nacrtajBrod(p: Platno): void {
  // Jarbol i konop
  p.r(30, 0, 3, 44, O).r(31, 1, 1, 42, '#d9a870').linija(32, 2, 120, 36, O).r(33, 4, 11, 2, '#e8392f').r(33, 6, 11, 2, '#ffffff').r(33, 8, 11, 2, '#27407a');
  // Kabina bez stakla, iza nje kormilar
  p.r(70, 12, 30, 5, O).r(71, 13, 28, 3, '#2f8fd0').r(72, 16, 3, 26, O).r(95, 16, 3, 26, O);
  // Kapa koja stoji točno na glavi kormilara iza slike
  p.r(81, 20, 9, 5, O).r(82, 21, 7, 3, BOJA_SIMINE_KAPE).r(88, 23, 5, 2, O).r(84, 22, 2, 1, '#ffc247');
  // Trup
  p.trapez(0, 128, 14, 98, 38, 24, O).trapez(2, 123, 15, 95, 39, 21, '#fffaf0').trapez(8, 112, 14, 97, 50, 10, '#2f8fd0').r(4, 42, 118, 2, '#e8392f');
  p.r(116, 34, 10, 5, O).r(117, 35, 8, 3, '#fffaf0').tekst('Kapa', 88, 42, O);
  for (const x of [20, 48]) p.krug(x, 49, 4, O).krug(x, 49, 3, '#ff8a3c').krug(x, 49, 1, '#fffaf0');
  p.r(6, 61, 112, 2, '#a8e4f8').r(0, 62, 128, 2, '#2a82c4');
}

/** Hrid po imenu Jure. */
export function nacrtajHrid(p: Platno): void {
  p.trapez(20, 14, 0, 58, 0, 26, O).trapez(21, 12, 2, 54, 1, 24, D.sjena).trapez(21, 5, 4, 22, 2, 20, D.svijetli).r(34, 10, 4, 2, D.tamni).r(24, 13, 3, 2, O).r(33, 13, 3, 2, O).r(26, 19, 9, 1, O);
  p.r(0, 25, 60, 3, D.sjaj);
}
