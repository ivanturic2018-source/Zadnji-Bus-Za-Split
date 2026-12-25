import likovi from '../podaci/likovi.json';
import { KADAR_SLAVI, nacrtajJozu, nacrtajKulen, nacrtajMatu } from './likovi';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';
import { nacrtajJastuk } from './split';

const O = OSNOVNE.obrub;
const DRVO = { srednje: '#a5623f', svijetlo: '#d98a5a', tamno: '#7d432f', dubina: '#4a2a2a' };
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', spaga: '#f3dba8' };

/** Police za suvenir iz svakog mjesta i jedan tajni, svaki 32x32. Šire su od ekrana, pa klize. */
export const POLICA = { prva: 4, korak: 35, y: 82, velicina: 32, mjesta: 11, sirina: 389, visina: 43 };
/** Šest uokvirenih slika na zidu iznad vitrine. */
export const OKVIR = { prvi: 7, korak: 52, y: 28, sirina: 46, visina: 36 };

/** Mamin dnevni boravak: tapeta, vitrina s miljeima i ploča na kojoj piše što je što. */
export function nacrtajSobu(p: Platno): void {
  p.r(0, 0, 320, 68, '#ecd3a8');
  for (let x = 0; x < 320; x += 20) p.r(x, 0, 10, 68, '#e2c290');
  for (let i = 0; i < 16; i++) {
    for (let y = i % 2 ? 22 : 30; y < 66; y += 16) {
      const x = i * 20 + 15;
      // Lijevo iznad slika stoji natpis.
      if (y < 28 && x < 96) continue;
      p.r(x - 1, y, 3, 1, '#c4705a').r(x, y - 1, 1, 3, '#c4705a').r(x, y, 1, 1, '#ffe9b0').r(x + 1, y + 2, 1, 2, '#7a9a5a');
    }
  }

  p.r(0, 66, 320, 58, O).r(0, 67, 320, 13, DRVO.srednje).r(0, 67, 320, 1, DRVO.svijetlo).r(0, 78, 320, 2, DRVO.tamno);
  p.r(0, 80, 320, 37, DRVO.tamno).r(0, 117, 320, 6, DRVO.srednje).r(0, 117, 320, 1, DRVO.svijetlo);

  p.r(0, 124, 320, 56, O).r(1, 125, 318, 54, OSNOVNE.ploca).r(1, 125, 318, 1, OSNOVNE.plocaSvijetla);
}

/** Pretinci vitrine u jednom redu. */
export function nacrtajPolicu(p: Platno): void {
  const { sirina, visina, mjesta, prva, korak } = POLICA;
  p.r(0, 0, sirina, visina - 7, DRVO.tamno).r(0, visina - 7, sirina, 6, DRVO.srednje).r(0, visina - 7, sirina, 1, DRVO.svijetlo);
  for (let i = 0; i < mjesta; i++) {
    const x = prva + i * korak;
    p.r(x - 1, 0, 34, 36, O).r(x, 1, 32, 34, DRVO.dubina);
    // Milje: ispod svega što vrijedi mora biti milje
    for (let k = 0; k < 4; k++) p.krug(x + 4 + k * 8, 36, 3, '#fffaf0').krug(x + 4 + k * 8, 37, 1, '#d9cbd6');
    p.r(x, 33, 32, 3, '#fffaf0');
  }
}

/** Prazno mjesto na polici, s paučinom u kutu. */
export function nacrtajPraznuPolicu(p: Platno): void {
  p.r(0, 0, 32, 32, DRVO.dubina).r(0, 0, 32, 3, '#3a2024');
  p.linija(0, 9, 9, 0, '#7d5a5a').linija(0, 5, 5, 0, '#7d5a5a').linija(0, 0, 7, 7, '#7d5a5a');
  p.tekst('?', 14, 11, '#b98a72');
}

/* ---------- Slike završetaka, 40x30 ---------- */

function spomenik(p: Platno): void {
  p.r(0, 0, 40, 30, '#83ccf8').r(0, 17, 40, 6, '#2f8fd0').r(0, 23, 40, 7, '#f0d6a0').r(0, 23, 40, 1, O);
  p.krug(20, 6, 5, O).r(15, 6, 11, 9, O).krug(20, 14, 5, O);
  p.krug(20, 6, 4, KULEN.osnovna).r(16, 6, 9, 9, KULEN.osnovna).krug(20, 14, 4, KULEN.osnovna).r(17, 5, 2, 10, KULEN.svijetla);
  p.r(16, 8, 9, 1, KULEN.spaga).r(16, 13, 9, 1, KULEN.spaga).okvir(12, 19, 17, 8, '#ffc247', O);
  for (const [x, y] of [[5, 6], [33, 4], [30, 14], [8, 14]] as const) p.r(x - 1, y, 3, 1, '#fff6c9').r(x, y - 1, 1, 3, '#fff6c9');
}

function pljesak(p: Platno): void {
  p.r(0, 0, 40, 30, '#ead7b4').r(0, 22, 40, 8, '#d9b98c').trapez(13, 14, 4, 32, 22, 8, '#c4303a');
  for (const [x, boja] of [[2, '#6fb9cf'], [33, '#ff8a62']] as const) p.okvir(x, 3, 6, 14, boja, O);
  for (const [dx, dy] of [[0, -9], [8, -6], [10, 1], [-8, -6]] as const) p.linija(29 + dx * 0.6, 12 + dy * 0.6, 29 + dx, 12 + dy, '#ffb63d');
  p.pomaknuto(7, 5, (q) => nacrtajMatu(q, KADAR_SLAVI));
  p.pomaknuto(23, 9, nacrtajKulen);
}

function zagrljaj(p: Platno): void {
  p.r(0, 0, 40, 30, '#ffdbe0').r(0, 23, 40, 7, '#f0a8b8');
  p.pomaknuto(5, 5, (q) => nacrtajMatu(q, 0));
  p.zrcaljeno(16, 5, 16, (q) => nacrtajOsobu(q, likovi.ana.izgled as Izgled, 0));
  p.mapa(['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], { r: '#e8392f' }, 16, 0);
}

function spaga(p: Platno): void {
  p.r(0, 0, 40, 30, '#cbbce6').r(0, 21, 40, 9, '#a893cc');
  p.pomaknuto(5, 7, (q) => nacrtajJastuk(q, true));
}

function lonac(p: Platno): void {
  p.r(0, 0, 40, 30, '#4a3a6e').r(0, 23, 40, 7, '#fffaf0').r(0, 23, 40, 1, O);
  p.r(9, 9, 22, 4, O).r(10, 10, 20, 2, '#b9502f').r(14, 10, 3, 1, '#ffb63d').r(10, 12, 20, 14, O).r(11, 13, 18, 12, '#8d83a3').r(13, 14, 3, 9, '#c9c0d6');
  p.r(6, 14, 4, 3, O).r(30, 14, 4, 3, O);
  for (const x of [14, 20, 26]) p.r(x, 5, 1, 3, '#e8dcf0').r(x + 1, 2, 1, 3, '#e8dcf0');
}

function tanjuri(p: Platno): void {
  p.r(0, 0, 40, 30, '#8fb4c4');
  for (let i = 0; i < 40; i += 8) p.r(i, 0, 1, 30, '#7fa2b4').r(0, i, 40, 1, '#7fa2b4');
  p.r(0, 26, 40, 4, '#7d93a8').r(0, 26, 40, 1, O);
  for (let i = 0; i < 7; i++) p.r(3 + (i % 3), 23 - i * 3, 17, 4, O).r(4 + (i % 3), 24 - i * 3, 15, 2, '#ffffff');
  p.zrcaljeno(22, 10, 16, (q) => nacrtajJozu(q, 0));
}

function nepoznato(p: Platno): void {
  p.r(0, 0, 40, 30, '#8a6a58').r(0, 0, 40, 2, '#6b4f44').tekst('?', 18, 9, '#ecd3a8');
}

const SLIKE_ZAVRSETAKA: Record<string, (p: Platno) => void> = {
  legenda: spomenik,
  junak: pljesak,
  brat: zagrljaj,
  spaga,
  gulas: lonac,
  sudje: tanjuri,
  nepoznato,
};
export const IMENA_SLIKA = Object.keys(SLIKE_ZAVRSETAKA);

/** Uokvirena slika završetka; okvir se crta zadnji i pokrije sve što viri. */
export function nacrtajUokvireno(p: Platno, ime: string): void {
  p.pomaknuto(3, 3, SLIKE_ZAVRSETAKA[ime]!);
  const { sirina: w, visina: h } = OKVIR;
  for (const [x, y, sirina, visina] of [[0, 0, w, 3], [0, h - 3, w, 3], [0, 0, 3, h], [w - 3, 0, 3, h]] as const) {
    p.r(x, y, sirina, visina, '#c9973f');
  }
  p.r(1, 1, w - 2, 1, '#ffe08a').r(1, 1, 1, h - 2, '#ffe08a');
  for (const [rub, a, b] of [[0, w, h], [2, w - 4, h - 4]] as const) {
    p.r(rub, rub, a, 1, O).r(rub, rub + b - 1, a, 1, O).r(rub, rub, 1, b, O).r(rub + a - 1, rub, 1, b, O);
  }
}
