import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;

export const BUS = { sirina: 120, visina: 48 };

function kotac(p: Platno, x: number, y: number, r: number, okret: number, naplatak: string): void {
  p.krug(x, y, r, O).krug(x, y, r - 3, naplatak).krug(x, y, 1, O);
  const [dx, dy] = okret ? [2, 2] : [0, 3];
  p.r(x + dx, y + dy, 1, 1, O).r(x - dx, y - dy, 1, 1, O);
  p.r(x + dy, y - dx, 1, 1, O).r(x - dy, y + dx, 1, 1, O);
}

/** Zadnji bus. Kadar 4: prazan, Stipe je izašao. Kadrovi 0-1: kotači se okreću. Kadrovi 2-3: Stipe usput maše. */
export function nacrtajBus(p: Platno, broj: number): void {
  const okret = broj % 2;
  const mase = broj === 2 || broj === 3;
  const prazan = broj === 4;
  const plava = '#2ba7b8';
  const tamna = '#1c7a93';
  const krem = '#fff1d0';
  const staklo = '#bfeaf0';
  const stakloTamno = '#6fb9cf';

  // Karoserija
  p.r(3, 0, 110, 1, O).r(1, 1, 115, 1, O).r(0, 2, 118, 40, O).r(117, 6, 2, 36, O);
  p.r(3, 1, 110, 2, krem).r(1, 3, 116, 38, krem);
  p.r(117, 20, 1, 20, krem);
  p.r(1, 24, 117, 17, plava).r(1, 37, 117, 4, tamna);
  p.r(1, 26, 117, 1, '#7fdbe0');
  p.r(3, 3, 110, 1, '#ffffff');

  // Prozori putnika
  for (let i = 0; i < 5; i++) {
    const x = 4 + i * 15;
    p.okvir(x, 9, 14, 13, staklo, O).r(x + 1, 17, 12, 4, stakloTamno);
    p.linija(x + 3, 16, x + 8, 11, '#ffffff').linija(x + 4, 16, x + 9, 11, '#ffffff');
    // Nasloni sjedala
    p.r(x + 3, 18, 4, 3, '#c0504a').r(x + 9, 18, 4, 3, '#c0504a');
  }

  // Vrata
  p.okvir(80, 9, 12, 30, staklo, O).r(85, 9, 2, 30, O);
  p.r(81, 27, 4, 11, stakloTamno).r(87, 27, 4, 11, stakloTamno);

  // Vozačev prozor i Stipe
  p.okvir(94, 9, 23, 14, staklo, O).r(116, 10, 2, 12, staklo).r(118, 9, 1, 14, O);
  const koza = '#f0b080';
  if (!prazan) {
    p.r(100, 12, 6, 1, O).r(99, 13, 8, 6, O).r(100, 13, 6, 5, koza);
    p.r(99, 11, 7, 2, '#e8e2ee').r(104, 14, 1, 2, O).r(102, 16, 5, 1, '#d8d0de');
    p.r(98, 19, 9, 3, '#4c74c4');
  }
  if (mase) {
    p.r(108 + okret, 11, 3, 3, koza).r(108, 14, 2, 5, '#4c74c4');
  } else if (!prazan) {
    p.r(106, 19, 5, 2, koza);
  }
  p.linija(111, 18, 113, 22, O);

  // Bočna traka i ručke prtljažnika
  p.okvir(26, 29, 14, 8, plava, tamna).okvir(42, 29, 14, 8, plava, tamna);
  p.r(31, 31, 4, 1, O).r(47, 31, 4, 1, O);

  // Svjetla i branik
  p.r(115, 29, 3, 4, '#ffe58a').r(0, 28, 2, 6, '#e8392f').r(112, 40, 8, 3, '#d9cfe0').r(0, 40, 6, 3, '#d9cfe0');
  p.r(112, 43, 8, 1, O).r(0, 43, 6, 1, O).r(119, 39, 1, 5, O);

  // Kotači
  for (const x of [17, 99]) {
    p.krug(x, 40, 9, O);
    kotac(p, x, 40, 7, okret, '#d9cfe0');
  }

  // Tabla s odredištem viri iznad krova
  p.okvir(94, 1, 23, 8, '#3a2140', O);
}

/** Natpis SPLIT na prednjoj tabli busa, prilagođen veličini table. */
export function nacrtajBusSNatpisom(p: Platno, broj: number): void {
  nacrtajBus(p, broj);
  const slova: Record<string, string[]> = {
    S: ['###', '#..', '###', '..#', '###'],
    P: ['###', '#.#', '###', '#..', '#..'],
    L: ['#..', '#..', '#..', '#..', '###'],
    I: ['#', '#', '#', '#', '#'],
    T: ['###', '.#.', '.#.', '.#.', '.#.'],
  };
  let x = 97;
  for (const znak of 'SPLIT') {
    const redovi = slova[znak]!;
    p.mapa(redovi, { '#': '#ffc247' }, x, 2);
    x += redovi[0]!.length + 1;
  }
}

export const AUTO = { sirina: 72, visina: 34 };

/** Darijev auto; prozori su prozirni, pa se vidi tko sjedi unutra. */
export function nacrtajAuto(p: Platno): void {
  const crvena = '#d8432f';
  const tamna = '#a92c33';
  // Krov i stupovi oko prozora
  p.trapez(18, 34, 14, 44, 0, 4, O).trapez(20, 30, 17, 38, 1, 2, crvena);
  p.linija(15, 3, 11, 15, O).linija(16, 3, 12, 15, crvena).linija(57, 3, 63, 15, O).linija(56, 3, 62, 15, crvena);
  p.r(35, 3, 4, 13, O).r(36, 3, 2, 12, crvena);
  // Karoserija
  p.r(2, 15, 68, 14, O).r(0, 18, 72, 9, O).r(3, 16, 66, 12, crvena).r(1, 19, 70, 7, crvena);
  p.r(3, 16, 66, 1, '#ff8a62').r(1, 24, 70, 2, tamna);
  p.r(37, 16, 1, 11, O).r(18, 16, 1, 9, tamna).r(30, 19, 4, 1, O).r(49, 19, 4, 1, O);
  // Zakrpa druge boje, svjetla i branici
  p.r(22, 20, 7, 4, '#d9707a').r(69, 18, 2, 4, '#ffe58a').r(1, 18, 2, 4, '#ff8a62');
  p.r(66, 26, 6, 2, '#d9cfe0').r(0, 26, 6, 2, '#d9cfe0');
  for (const x of [15, 56]) p.krug(x, 27, 6, O).krug(x, 27, 3, '#d9cfe0').krug(x, 27, 1, O);
}

export const TRAKTOR = { sirina: 60, visina: 40 };

/** Traktor djeda Marijana: star, crven i siguran da leti. */
export function nacrtajTraktor(p: Platno): void {
  const crvena = '#e2513a';
  const tamna = '#a8323a';
  const zuta = '#ffc247';
  // Ispušna cijev
  p.r(43, 3, 4, 14, O).r(44, 4, 2, 12, '#8d83a3').r(42, 2, 5, 2, O);
  // Poklopac motora
  p.okvir(28, 15, 28, 14, crvena, O).r(29, 16, 26, 2, '#ff8a62').r(29, 25, 26, 3, tamna);
  for (let i = 0; i < 4; i++) p.r(37 + i * 3, 20, 1, 4, tamna);
  p.okvir(53, 17, 5, 8, '#ffe9a8', O);
  // Krov i nosači
  p.r(8, 5, 2, 17, O).r(27, 5, 2, 12, O);
  p.r(5, 1, 27, 5, O).r(6, 2, 25, 2, crvena).r(6, 4, 25, 1, tamna);
  // Sjedalo i volan
  p.okvir(12, 14, 4, 10, '#6b4a8a', O).okvir(12, 20, 10, 4, '#6b4a8a', O);
  p.linija(24, 12, 27, 18, O).linija(22, 14, 26, 11, O);
  // Blatobran
  p.r(4, 17, 22, 3, O).r(5, 18, 20, 1, '#ff8a62');
  // Kotači
  p.krug(14, 27, 12, O).krug(14, 27, 7, zuta).krug(14, 27, 5, '#e8982f').krug(14, 27, 2, O);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.r(14 + Math.cos(a) * 10, 27 + Math.sin(a) * 10, 1, 1, '#6b5f86');
  }
  p.krug(47, 32, 7, O).krug(47, 32, 4, zuta).krug(47, 32, 1, O);
}
