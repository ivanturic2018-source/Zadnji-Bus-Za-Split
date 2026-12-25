import { OSNOVNE } from './palete';
import type { Platno } from './platno';
import { nacrtajDugiKulen } from './sucelje';

const O = OSNOVNE.obrub;
const ZID = { osnovni: '#f6dfb4', pruga: '#efd19c', letvica: '#fffaf0' };
const DRVO = { srednje: '#a5623f', svijetlo: '#d98a5a', tamno: '#7d432f' };
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

export const UVOD_STOL = { sirina: 320, visina: 128 };
export const UVOD_MISAO = { sirina: 66, visina: 46 };
/** Otvor prozora; kroz njega se vidi ono što je na sceni iza slike. */
const PROZOR = { x: 24, y: 12, w: 108, h: 62 };

/** Kulen izbliza, vezan špagom, s cedulom na kojoj piše za koga je. */
function velikiKulen(p: Platno, x: number, y: number): void {
  const oblik = [[0, 3, 10], [12, 1, 14], [28, 0, 17], [46, 0, 18], [62, 1, 16], [75, 3, 11]] as const;
  for (const [dx, dy, r] of oblik) p.krug(x + dx, y + dy, r, O);
  for (const [dx, dy, r] of oblik) p.krug(x + dx, y + dy, r - 1, KULEN.tamna);
  for (const [dx, dy, r] of oblik) p.krug(x + dx, y + dy - 2, r - 3, KULEN.osnovna);
  // Svjetlo s prozora pada slijeva odozgo
  p.r(x + 8, y - 11, 24, 2, KULEN.svijetla).r(x + 2, y - 8, 14, 2, KULEN.svijetla).r(x + 36, y - 14, 18, 2, KULEN.svijetla);
  p.r(x + 58, y - 11, 8, 1, KULEN.svijetla);
  // Špaga: četiri petlje, a po sredini uzica koja ih povezuje
  for (const [dx, pola] of [[8, 11], [26, 15], [45, 16], [63, 14]] as const) {
    p.r(x + dx, y - pola, 2, pola * 2 + 1, KULEN.spaga).r(x + dx + 2, y - pola + 1, 1, pola * 2 - 1, KULEN.tamna);
  }
  p.r(x - 8, y + 1, 92, 1, KULEN.spaga);
  // Čvor i petlja za vješanje
  p.r(x + 84, y - 2, 6, 7, O).r(x + 85, y - 1, 4, 5, KULEN.spaga);
  p.krug(x + 95, y - 1, 6, O).krug(x + 95, y - 1, 5, KULEN.spaga).krug(x + 95, y - 1, 3, ZID.osnovni);
}

/** Kuhinja tete Kate: kulen je ostao na stolu, a kroz prozor se vidi tko ga je zaboravio. */
export function nacrtajUvodStol(p: Platno): void {
  const { x, y, w, h } = PROZOR;
  // Zid oko otvora prozora
  const zid = (zx: number, zy: number, zw: number, zh: number) => {
    p.r(zx, zy, zw, zh, ZID.osnovni);
    for (let i = Math.ceil(zx / 16) * 16; i < zx + zw; i += 16) p.r(i, zy, Math.min(6, zx + zw - i), zh, ZID.pruga);
  };
  zid(0, 0, 320, y);
  zid(0, y, x, h);
  zid(x + w, y, 320 - x - w, h);
  zid(0, y + h, 320, 28);

  // Okvir prozora, križ, zavjese na kockice i klupčica
  for (const [ox, oy, ow, oh] of [[x - 5, y - 5, w + 10, 5], [x - 5, y, 5, h], [x + w, y, 5, h]] as const) {
    p.r(ox, oy, ow, oh, ZID.letvica);
  }
  p.r(x - 6, y - 6, w + 12, 1, O).r(x - 6, y - 6, 1, h + 6, O).r(x + w + 5, y - 6, 1, h + 6, O);
  p.r(x, y, w, 1, O).r(x, y, 1, h, O).r(x + w - 1, y, 1, h, O);
  p.r(x + w / 2 - 2, y, 4, h, O).r(x + w / 2 - 1, y, 2, h, ZID.letvica);
  for (let i = 0; i < w - 2; i += 4) {
    const duljina = 11 + Math.round(3 * Math.sin(i / 7));
    for (let j = 0; j < duljina; j += 4) {
      const boja = (i / 4 + j / 4) % 2 ? '#fffaf0' : '#e8604a';
      p.r(x + 1 + i, y + 1 + j, Math.min(4, w - 2 - i), Math.min(4, duljina - j), boja);
    }
    p.r(x + 1 + i, y + 1 + duljina, Math.min(4, w - 2 - i), 1, O);
  }
  p.okvir(x - 9, y + h, w + 18, 6, ZID.letvica, O);

  // Polica sa zimnicom
  for (const [px, boja, poklopac] of [[176, '#e8392f', '#fffaf0'], [198, '#74b345', '#ffc247'], [220, '#f08a2b', '#fffaf0'], [242, '#e8392f', '#ffc247'], [264, '#8a3f7a', '#fffaf0']] as const) {
    p.okvir(px, 17, 15, 18, boja, O).r(px + 2, 19, 2, 13, '#fff1d0').r(px, 14, 15, 4, O).r(px + 1, 15, 13, 2, poklopac);
  }
  p.okvir(166, 35, 124, 5, DRVO.srednje, O).r(167, 36, 122, 1, DRVO.svijetlo);
  for (const nx of [176, 274]) p.r(nx, 40, 4, 6, O).r(nx + 1, 40, 2, 5, DRVO.tamno);

  // Stol s miljeom
  p.r(0, 98, 320, 30, O).r(0, 99, 320, 29, DRVO.srednje).r(0, 99, 320, 2, DRVO.svijetlo);
  for (let i = 0; i < 9; i++) p.r((i * 83) % 300, 106 + ((i * 7) % 19), 22 + (i % 3) * 8, 1, DRVO.tamno);
  p.trapez(166, 134, 150, 166, 103, 17, '#fffaf0');
  for (let i = 0; i < 17; i++) p.krug(154 + i * 10, 120, 4, '#fffaf0').r(153 + i * 10, 120, 2, 2, DRVO.srednje);
  for (let i = 0; i < 13; i++) p.r(172 + i * 10, 115, 3, 1, '#d9cbd6');

  p.r(182, 106, 88, 5, '#d9cbd6');
  velikiKulen(p, 188, 89);
  // Cedula visi s kulena
  p.linija(181, 91, 170, 101, KULEN.spaga).okvir(132, 98, 46, 15, '#fffaf0', O).r(174, 101, 2, 2, O).tekst('Za Anu', 136, 99, '#a92c33');

  // Pozivnica naslonjena na zid ispod prozora
  p.r(27, 83, 72, 36, O).r(28, 84, 70, 34, '#fffaf0').r(30, 86, 66, 30, '#f7b7c8').r(31, 87, 64, 28, '#fffaf0');
  p.tekst('Ana i Duje', 37, 87, '#a92c33').tekst('subota 17:00', 35, 100, O);
}

/** Što Mati upravo sijeva kroz glavu. */
export function nacrtajUvodMisao(p: Platno): void {
  const oblak = [[14, 17, 12], [30, 13, 12], [47, 15, 12], [54, 21, 9], [22, 24, 9], [40, 25, 9]] as const;
  for (const [x, y, r] of oblak) p.krug(x, y, r, O);
  for (const [x, y, r] of oblak) p.krug(x, y, r - 1, '#fffaf0');
  p.krug(42, 38, 3, O).krug(42, 38, 2, '#fffaf0').krug(43, 44, 1, O).r(43, 44, 1, 1, '#fffaf0');
  p.r(11, 23, 44, 3, O).r(12, 23, 42, 2, DRVO.srednje).r(15, 26, 2, 4, O).r(49, 26, 2, 4, O);
  p.pomaknuto(11, 13, (q) => nacrtajDugiKulen(q, 0));
}
