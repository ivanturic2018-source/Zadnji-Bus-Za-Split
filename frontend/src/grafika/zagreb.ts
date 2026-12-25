import likovi from '../podaci/likovi.json';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const ZUTA = '#ffe27a';
/** Zagreb je sivo-plav; krovovi su jedini crveni. */
const Z = { siva: '#9fb0cc', svijetla: '#c3d0e4', tamna: '#6f82a8', kamen: '#d9e0ec', asfalt: '#56628a', mokro: '#7f92bd' };

/* ---------- Slojevi pozadine ---------- */

/** Sljeme s tornjem i svjetlima po obroncima. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(71);
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(84 + 9 * Math.sin(x / 70 + 2) + 4 * Math.sin(x / 23));
    p.r(x, y, 1, 180 - y, '#5a6a94');
  }
  p.r(232, 50, 1, 34, O).r(231, 60, 3, 24, '#8a96b8').r(232, 49, 1, 2, '#ff6a5a');
  for (let i = 0; i < 90; i++) p.r(rnd() * sirina, 100 + rnd() * 22, 1, 1, rnd() < 0.5 ? ZUTA : '#c3d0e4');
}

/** Donjogradske zgrade i katedrala s dva zvonika. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(72);
  const zidovi = [Z.siva, Z.svijetla, '#b0b4cc', Z.kamen];
  for (let x = -6, i = 0; x < sirina; i++) {
    const w = 38 + Math.floor(rnd() * 18);
    const h = 30 + Math.floor(rnd() * 16);
    const y = 140 - h;
    p.trapez(x + 7, w - 14, x - 1, w + 2, y - 9, 10, O).trapez(x + 8, w - 16, x, w, y - 8, 8, i % 3 ? '#a9505a' : '#7a5f86');
    p.okvir(x, y, w, h + 4, zidovi[i % 4]!, O).r(x + 1, y + 2, w - 2, 1, Z.kamen);
    for (let py = y + 6; py < 132; py += 11) {
      for (let px = x + 5; px < x + w - 6; px += 9) p.okvir(px, py, 5, 7, rnd() < 0.35 ? ZUTA : Z.tamna, O);
    }
    x += w + 3;
  }
  // Katedrala, viša od svega
  const k = 214;
  p.trapez(k + 12, 40, k + 8, 48, 74, 14, '#7a5f86').okvir(k + 8, 86, 48, 58, Z.kamen, O);
  p.trapez(k + 31, 2, k + 22, 20, 70, 17, O).trapez(k + 31, 2, k + 23, 18, 72, 15, Z.kamen);
  p.krug(k + 32, 98, 6, O).krug(k + 32, 98, 5, '#8fc7dc').krug(k + 32, 98, 2, ZUTA).okvir(k + 27, 120, 11, 24, '#5e4a5a', O);
  for (const x of [k, k + 48]) {
    p.okvir(x, 72, 16, 72, Z.kamen, O).r(x + 11, 73, 4, 70, Z.siva);
    p.trapez(x + 7, 2, x - 1, 18, 28, 45, O).trapez(x + 7, 2, x + 1, 14, 32, 41, Z.kamen).trapez(x + 9, 1, x + 10, 5, 36, 37, Z.siva);
    for (let y = 46; y < 70; y += 8) p.r(x + 6, y, 1, 4, O).r(x + 9, y, 1, 4, O);
    p.r(x + 7, 22, 2, 7, O).r(x + 5, 24, 6, 1, O);
    for (const y of [80, 98, 116]) p.okvir(x + 5, y, 5, 11, '#6b7a9e', O);
  }
  p.r(0, 140, sirina, 40, Z.asfalt);
}

function mokro(p: Platno, sirina: number, y: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(0, y, sirina, h, Z.asfalt);
  for (let i = 0; i < (sirina * h) / 110; i++) {
    const boja = ['#46527a', Z.mokro, '#6b7aa6'][Math.floor(rnd() * 3)]!;
    p.r(rnd() * sirina, y + 1 + rnd() * (h - 2), 3 + rnd() * 10, 1, boja);
  }
}

/** Kamene ploče Trga i mokri asfalt u kojem se zrcale svjetla. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  p.r(0, 140, sirina, 15, Z.siva).r(0, 140, sirina, 1, Z.kamen);
  for (let y = 144; y < 155; y += 4) {
    p.r(0, y, sirina, 1, '#8596b8');
    for (let x = (y % 8 ? 0 : 9); x < sirina; x += 18) p.r(x, y, 1, 4, '#8596b8');
  }
  p.r(0, 155, sirina, 2, Z.kamen).r(0, 157, sirina, 1, O);
  mokro(p, sirina, 158, 22, 73);
  for (let x = 30; x < sirina; x += 74) p.r(x, 160, 5, 1, ZUTA).r(x - 1, 163, 7, 1, '#c9b878').r(x + 1, 167, 4, 1, '#a89f86');
  for (const y of [159, 178]) p.r(0, y, sirina, 1, '#b6c2dc');
}

/* ---------- Predmeti na Trgu ---------- */

/** Konjanik na postolju; Jozo mu sjedne na šešir. */
export function nacrtajKip(p: Platno): void {
  const b = '#4f7f78';
  const s = '#76a89c';
  p.okvir(8, 48, 48, 26, Z.kamen, O).r(4, 71, 56, 4, O).r(5, 72, 54, 2, Z.siva).r(9, 52, 46, 1, Z.siva).okvir(22, 56, 20, 9, Z.siva, O);
  // Konj
  p.r(14, 25, 32, 14, O).r(15, 26, 30, 12, b).r(15, 26, 28, 2, s);
  for (const [x, y] of [[16, 37], [23, 37], [37, 37]] as const) p.r(x, y, 5, 12, O).r(x + 1, y, 3, 11, b);
  p.linija(43, 36, 50, 40, O).r(48, 38, 4, 6, O).r(49, 39, 2, 4, b);
  p.r(41, 14, 9, 16, O).r(42, 15, 7, 15, b).r(47, 14, 10, 8, O).r(48, 15, 8, 6, b).r(53, 16, 1, 1, O).r(42, 12, 3, 4, O);
  p.r(9, 26, 6, 3, O).r(8, 28, 4, 12, O).r(9, 28, 2, 11, b);
  // Jahač
  p.r(25, 9, 11, 18, O).r(26, 10, 9, 16, b).r(26, 10, 3, 14, s).r(26, 2, 9, 9, O).r(27, 4, 7, 6, s).r(24, 1, 13, 3, O).r(26, 0, 9, 2, O);
  p.linija(35, 14, 44, 5, O).linija(35, 15, 45, 5, s);
}

export function nacrtajBurek(p: Platno): void {
  p.okvir(2, 12, 38, 36, Z.kamen, O).r(3, 38, 36, 9, '#c9883f').r(0, 9, 42, 4, O).r(1, 10, 40, 2, '#ffc247');
  p.okvir(3, 0, 36, 12, '#27407a', O).tekst('Burek', 8, -1, '#a9bfe8').okvir(6, 17, 30, 18, '#8fc7dc', O).r(4, 35, 34, 2, O);
  for (const x of [10, 20]) p.krug(x + 2, 31, 4, O).krug(x + 2, 31, 3, '#d98a5b').r(x, 30, 5, 1, '#ffd08a');
}

export function nacrtajSvjetlaBureka(p: Platno): void {
  p.tekst('Burek', 8, -1, '#ffe27a').r(7, 18, 28, 9, ZUTA);
}

/** Stajalište s natpisom i svijetlećim plakatom. */
export function nacrtajStajaliste(p: Platno): void {
  p.r(0, 8, 96, 5, O).r(1, 9, 94, 3, '#27407a').okvir(4, 13, 88, 40, '#8fc7dc88', O).r(47, 13, 1, 40, O);
  for (const x of [2, 90]) p.r(x, 12, 4, 46, O).r(x + 1, 12, 2, 45, Z.tamna);
  p.okvir(12, 40, 44, 4, '#d98a5b', O).r(16, 44, 2, 13, O).r(50, 44, 2, 13, O);
  p.okvir(64, 17, 20, 32, '#c9669f', O).r(68, 38, 12, 1, '#fff1d0').r(68, 41, 9, 1, '#fff1d0').krug(74, 27, 5, '#ffc247');
  p.okvir(32, 0, 32, 13, '#27407a', O).tekst('Trg', 41, 0, '#fff1d0');
}

export function nacrtajSvjetlaStajalista(p: Platno): void {
  p.r(5, 13, 86, 1, '#fff6c9').r(65, 18, 18, 30, '#ff8fc0').krug(74, 27, 5, '#ffe27a').r(68, 38, 12, 1, '#ffffff').r(68, 41, 9, 1, '#ffffff');
}

/** Mali zdenac na Trgu. */
export function nacrtajZdenac(p: Platno): void {
  p.r(1, 14, 42, 10, O).r(0, 13, 44, 3, O).r(2, 15, 40, 8, Z.kamen).r(1, 14, 42, 1, Z.svijetla).r(4, 13, 36, 1, '#8fd4e8');
  p.r(21, 2, 2, 11, '#c4ecf5').linija(20, 3, 13, 12, '#c4ecf5').linija(23, 3, 30, 12, '#c4ecf5').r(20, 1, 4, 2, '#ffffff');
}

export function nacrtajLetke(p: Platno): void {
  p.okvir(1, 4, 16, 10, '#d98a5b', O).r(0, 2, 18, 3, O).r(2, 0, 14, 4, O).r(3, 1, 12, 2, '#fffaf0').r(5, 1, 6, 1, '#d8432f').r(5, 8, 8, 1, '#a5623f');
}

/** Član društva u nošnji, s tamburicom. */
export function nacrtajFolklorasa(p: Platno): void {
  const osnova = likovi.stef.izgled as Izgled;
  nacrtajOsobu(p, { ...osnova, brkovi: false, kosa: '#33233f' }, 0);
  p.krug(9, 15, 4, O).krug(9, 15, 3, '#c9883f').r(9, 15, 1, 1, O).linija(12, 13, 20, 8, O).linija(12, 12, 20, 7, '#7d432f');
}

/** Licitarsko srce. */
export function nacrtajSrce(p: Platno): void {
  p.r(0, 0, 32, 32, '#a9c0e0').r(0, 25, 32, 7, '#7f98c4');
  const srce = (r: number, boja: string) => {
    p.krug(11, 12, r, boja).krug(21, 12, r, boja).trapez(11 - r, 11 + r * 2, 15, 3, 13, 9 + r, boja);
  };
  srce(7, O);
  srce(6, '#d8232f');
  p.r(8, 9, 2, 1, '#ffffff').r(22, 9, 2, 1, '#ffffff').r(7, 13, 1, 2, '#ffffff').r(24, 13, 1, 2, '#ffffff');
  for (const [x, y] of [[10, 18], [12, 21], [20, 21], [22, 18], [16, 24]] as const) p.r(x, y, 1, 1, '#ffffff');
  p.okvir(12, 11, 9, 7, '#cfe8f5', '#ffc247').r(14, 2, 5, 3, '#ffc247').r(16, 4, 1, 4, '#ffc247');
}

/* ---------- Noćni tramvaj ---------- */

export const TRAMVAJ = { sirina: 172, visina: 58 };
/** Sredine dvaju vrata, od lijevog ruba tramvaja. */
export const VRATA_TRAMVAJA = [55, 117];

/** Plavi tramvaj: kadar 0 zatvorena vrata, kadar 1 otvorena. */
export function nacrtajTramvaj(p: Platno, kadar: number): void {
  const plava = '#2f63c4';
  p.linija(84, 6, 76, 0, O).linija(84, 0, 76, 0, O).r(60, 5, 50, 3, O);
  p.r(3, 7, 166, 44, O).r(0, 12, 172, 36, O).r(4, 8, 164, 42, plava).r(1, 13, 170, 34, plava).r(4, 8, 164, 3, '#6f9cec');
  p.r(1, 40, 170, 3, '#fff1d0').r(4, 47, 164, 3, '#1f4490');
  for (const x of [8, 26, 72, 90, 134]) p.okvir(x, 20, 15, 16, ZUTA, O).r(x + 1, 30, 13, 5, '#f0c050');
  p.okvir(152, 18, 18, 19, '#bfeaf0', O).r(168, 41, 3, 4, '#fff6c9').r(0, 41, 3, 4, '#e8392f');
  for (const x of VRATA_TRAMVAJA) {
    p.okvir(x - 8, 18, 16, 32, kadar ? '#fff6c9' : '#6f9cec', O);
    if (kadar) p.r(x - 7, 19, 3, 30, '#6f9cec').r(x + 4, 19, 3, 30, '#6f9cec').r(x - 4, 47, 8, 2, '#f0c050');
    else p.r(x, 18, 1, 32, O).r(x - 5, 22, 4, 12, ZUTA).r(x + 2, 22, 4, 12, ZUTA);
  }
  for (const x of [22, 40, 134, 152]) p.krug(x, 52, 5, O).krug(x, 52, 2, '#8d9cc0');
}

/** Tlo stanice: tračnice gore, peron ispod njih. */
export function nacrtajStanicu(p: Platno): void {
  mokro(p, 320, 94, 18, 74);
  p.r(0, 94, 320, 1, O).r(0, 107, 320, 1, '#b6c2dc').r(0, 101, 320, 1, '#b6c2dc');
  p.r(0, 111, 320, 69, Z.siva).r(0, 111, 320, 1, O).r(0, 112, 320, 3, ZUTA).r(0, 115, 320, 1, '#8596b8');
  for (let y = 122; y < 180; y += 8) {
    p.r(0, y, 320, 1, '#8596b8');
    for (let x = y % 16 ? 0 : 14; x < 320; x += 28) p.r(x, y, 1, 8, '#8596b8');
  }
  for (const [x, y] of [[40, 130], [150, 160], [250, 138], [300, 168]] as const) p.krug(x, y, 4, Z.mokro).r(x - 9, y, 19, 2, Z.mokro).r(x - 2, y, 6, 1, Z.kamen);
}

const osoba = (koza: string, kosa: string, frizura: Izgled['frizura'], gore: string, dolje: string, ostalo: Partial<Izgled> = {}): Izgled => ({
  koza, kosa, frizura, gore, dolje, pozadina: '#000000', ...ostalo,
});

/** Noćni prolaznici na stanici. */
export const PROLAZNICI: Izgled[] = [
  osoba('#f3b98a', '#33233f', 'kratka', '#c9669f', '#33233f'),
  osoba('#fbcfa4', '#f2dc8a', 'duga', '#3f9a72', '#4a3d9e'),
  osoba('#e8a273', '#8d83a3', 'celav', '#a5623f', '#5c5578', { brkovi: true }),
  osoba('#f6bf8f', '#a9502e', 'pundja', '#8a5bb0', '#8a5bb0', { suknja: true }),
];

/* ---------- Kombi i brežuljci prema Karlovcu ---------- */

export const KOMBI = { sirina: 108, visina: 50 };

/** Kombi folklornog društva; prednja dva prozora su prozirna. */
export function nacrtajKombi(p: Platno): void {
  const krem = '#fff1d0';
  p.r(4, 0, 86, 4, O).r(2, 3, 92, 7, O).r(5, 1, 84, 2, krem).r(3, 4, 90, 5, krem);
  // Stražnji dio sa šarenom putnicom iza stakla
  p.r(0, 9, 52, 34, O).r(1, 9, 50, 33, krem).okvir(5, 9, 21, 15, '#8fc7dc', O).okvir(29, 9, 20, 15, '#8fc7dc', O);
  for (const [x, marama] of [[10, '#d8432f'], [33, '#ffc247']] as const) {
    p.r(x, 11, 10, 12, O).r(x + 1, 12, 8, 11, marama).r(x + 4, 14, 5, 6, '#f3b98a').r(x + 6, 16, 1, 2, O).r(x + 8, 16, 1, 2, O);
  }
  // Stupovi oko prozirnih prozora
  p.r(50, 9, 3, 16, O).r(73, 9, 4, 16, O).r(74, 9, 2, 15, krem);
  p.linija(93, 9, 101, 24, O).linija(92, 9, 100, 24, krem).linija(91, 9, 99, 24, O);
  p.r(50, 24, 57, 19, O).r(51, 25, 55, 17, krem).r(1, 30, 105, 5, OSNOVNE.krov);
  for (let x = 4; x < 104; x += 8) p.r(x, 31, 3, 3, krem).r(x + 1, 32, 1, 1, OSNOVNE.krov);
  p.r(74, 25, 1, 17, '#c9b48a').r(78, 27, 4, 1, O).okvir(102, 34, 4, 5, '#ffe58a', O).r(100, 42, 8, 3, '#d9cfe0').r(0, 41, 100, 3, O);
  for (const x of [20, 86]) p.krug(x, 42, 7, O).krug(x, 42, 3, '#d9cfe0').krug(x, 42, 1, O);
}

const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

export function nacrtajBrezuljke(p: Platno): void {
  const rnd = sijac(75);
  const brijeg = (x: number) => Math.round(118 + 9 * val(x, 2) + 4 * val(x, 3, 1));
  for (let x = 0; x < KRUG; x++) {
    const y = brijeg(x);
    p.r(x, y, 1, 180 - y, S.trava).r(x, y, 1, 1, S.travaSvijetla);
    if (val(x, 4, 2) > 0.2 && x % 4 === 0) p.r(x, y + 5, 1, 18, S.travaTamna);
  }
  for (const x of [20, 34, 48, 140, 154, 236, 330, 344, 358, 372, 450]) {
    const y = brijeg(x) + 2;
    const r = 6 + Math.floor(rnd() * 4);
    p.r(x, y - 6, 2, 8, '#6b4433').krug(x, y - 6 - r, r, O).krug(x, y - 6 - r, r - 1, S.travaTamna).krug(x - 2, y - 8 - r, r - 4, S.trava);
  }
  for (const x of [96, 280]) {
    const y = brijeg(x);
    p.trapez(x + 4, 12, x - 2, 24, y - 20, 9, O).trapez(x + 5, 10, x, 20, y - 19, 8, OSNOVNE.krov).okvir(x, y - 12, 20, 14, '#fff1d0', O).okvir(x + 7, y - 8, 5, 5, '#ffe58a', O);
  }
}
