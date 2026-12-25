import likovi from '../podaci/likovi.json';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const ROZA = '#ff5fa8';
const TIRKIZ = '#4ff0e0';
const ZUTA = '#ffe27a';

/* ---------- Slojevi pozadine ---------- */

/** Brda preko Save i obris zvjezdaste tvrđave. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(92 + 6 * Math.sin(x / 38) + 3 * Math.sin(x / 13 + 1));
    p.r(x, y, 1, 180 - y, S.sumaDaleka);
  }
  // Bedemi u šiljcima, a iza njih duga vojarna
  const tvrdava = '#4a4a78';
  p.r(196, 88, 88, 20, tvrdava).trapez(198, 84, 192, 96, 82, 7, '#5d5488');
  for (let x = 204; x < 280; x += 10) p.r(x, 94, 3, 5, x % 20 ? '#8d83a3' : ZUTA);
  for (let i = 0; i < 5; i++) p.trapez(170 + i * 30, 2, 156 + i * 30, 30, 102, 14, tvrdava);
  p.r(150, 114, 172, 66, tvrdava).r(150, 114, 172, 1, '#6d679c');
  p.r(0, 118, sirina, 62, S.sumaSrednja);
}

/** Autocesta u daljini, stabla i svjetla kamiona. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(61);
  for (let x = 0; x < sirina; x += 7) p.krug(x, 126 - rnd() * 4, 4 + rnd() * 4, '#3f6a52');
  p.r(0, 126, sirina, 54, '#3f6a52');
  p.r(0, 124, sirina, 8, O).r(0, 125, sirina, 5, '#6f688c').r(0, 123, sirina, 1, '#d9cfe0');
  for (let x = 20; x < sirina; x += 46) {
    p.r(x, 104, 1, 20, O).r(x - 3, 104, 7, 1, O).r(x - 3, 105, 2, 1, ZUTA);
    if (rnd() < 0.6) p.r(x + 12, 119, 14, 6, O).r(x + 13, 120, 9, 4, ['#d8432f', '#2ba7b8', '#fff1d0'][Math.floor(rnd() * 3)]!).r(x + 26, 122, 2, 2, ZUTA);
  }
  p.r(0, 134, sirina, 46, S.travaTamna);
}

/** Parkiralište s crtama za kamione. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(62);
  p.r(0, 139, sirina, 7, S.trava).r(0, 139, sirina, 1, S.travaSvijetla);
  p.r(0, 145, sirina, 10, '#9a92ae').r(0, 145, sirina, 1, '#6f688c');
  for (let x = 0; x < sirina; x += 24) p.r(x, 146, 1, 9, '#847b9c');
  p.r(0, 155, sirina, 2, '#f3e4d3').r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, S.asfalt).r(0, 158, sirina, 1, S.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 160 + rnd() * 18, 1 + rnd() * 2, 1, rnd() < 0.5 ? S.asfaltTamni : S.asfaltSvijetli);
}

/* ---------- Zgrade; neon je u zasebnim slikama svjetala ---------- */

export function nacrtajTrgovinu(p: Platno): void {
  p.okvir(2, 20, 156, 44, '#fff1d0', O).r(3, 56, 154, 7, OSNOVNE.krov).r(0, 16, 160, 6, O).r(1, 17, 158, 4, '#27607a');
  p.okvir(46, 0, 68, 17, '#33233f', O).tekst('Odmorište', 56, 1, '#c9a0b8');
  p.okvir(10, 27, 58, 26, '#8fc7dc', O).okvir(108, 27, 42, 26, '#8fc7dc', O);
  // Police pune grickalica
  for (let i = 0; i < 9; i++) p.r(13 + i * 6, 44, 4, 8, ['#d8432f', '#ffc247', '#74b345'][i % 3]!);
  for (let i = 0; i < 6; i++) p.r(112 + i * 6, 42, 3, 10, ['#2ba7b8', '#fffaf0', '#c9669f'][i % 3]!);
  p.okvir(76, 27, 26, 37, '#8fc7dc', O).r(88, 27, 2, 37, O).r(85, 44, 2, 5, '#d9cfe0').r(91, 44, 2, 5, '#d9cfe0');
}

export function nacrtajSvjetlaTrgovine(p: Platno): void {
  p.tekst('Odmorište', 56, 1, ROZA).r(48, 2, 64, 1, TIRKIZ).r(48, 14, 64, 1, TIRKIZ).r(1, 18, 158, 1, TIRKIZ);
  p.r(11, 28, 56, 15, ZUTA).r(109, 28, 40, 13, ZUTA).r(77, 28, 11, 16, ZUTA).r(90, 28, 11, 16, ZUTA);
}

/** Nadstrešnica s dva aparata za gorivo. */
export function nacrtajPumpu(p: Platno): void {
  p.r(0, 0, 144, 14, O).r(1, 1, 142, 12, '#fff1d0').r(1, 8, 142, 4, OSNOVNE.krov);
  p.r(52, 0, 40, 14, O).r(53, 1, 38, 12, '#33233f').tekst('Pumpa', 58, 0, '#c9a0b8');
  for (const x of [16, 122]) p.okvir(x, 14, 6, 60, '#d9cfe0', O);
  for (const x of [40, 88]) {
    p.okvir(x, 36, 18, 36, OSNOVNE.krov, O).okvir(x + 3, 40, 12, 8, '#b9e08a', O).r(x + 4, 52, 10, 1, '#ff8a62');
    p.r(x + 18, 44, 2, 18, O).r(x + 16, 60, 4, 2, O);
  }
  p.r(8, 71, 128, 4, O).r(9, 72, 126, 2, '#b9b0c9');
}

export function nacrtajSvjetlaPumpe(p: Platno): void {
  p.r(1, 13, 142, 1, ZUTA).tekst('Pumpa', 58, 0, ROZA);
  for (const x of [43, 91]) p.r(x + 1, 41, 10, 6, '#d6ff9a');
  p.trapez(24, 96, 12, 120, 14, 58, '#ffe27a18');
}

export function nacrtajGrill(p: Platno): void {
  p.okvir(2, 14, 38, 34, '#d8432f', O).r(3, 40, 36, 7, '#a92c33').r(0, 11, 42, 4, O).r(1, 12, 40, 2, '#ffc247');
  p.okvir(6, 0, 30, 12, '#33233f', O).tekst('Grill', 11, -1, '#c9a0b8').okvir(7, 19, 28, 15, '#5e3423', O).r(4, 34, 34, 2, O);
  for (let x = 10; x < 32; x += 7) p.r(x, 30, 5, 3, '#d98a5b').r(x, 31, 5, 1, '#74b345');
}

export function nacrtajSvjetlaGrilla(p: Platno): void {
  p.tekst('Grill', 11, -1, TIRKIZ).r(8, 20, 26, 9, '#ff9a4a');
}

/** Dva izgubljena svirača: Joža s harmonikom i netko iza basa. */
export function nacrtajOrkestar(p: Platno): void {
  const osnova = likovi.orkestar.izgled as Izgled;
  p.pomaknuto(0, 6, (q) => nacrtajOsobu(q, { ...osnova, naocale: false, brkovi: false, kosa: '#5e3423' }, 0));
  p.okvir(3, 18, 5, 8, '#d8432f', O).r(8, 19, 5, 6, '#fff1d0').okvir(12, 18, 4, 8, '#d8432f', O);
  for (const x of [9, 11]) p.r(x, 18, 1, 8, O);
  p.pomaknuto(20, 6, (q) => nacrtajOsobu(q, { ...osnova, naocale: false, kosa: '#f2dc8a' }, 0));
  // Bas je veći od svirača
  p.r(37, 0, 3, 16, O).r(38, 1, 1, 14, '#7d432f').krug(38, 17, 5, O).krug(38, 24, 6, O).krug(38, 17, 4, '#a5623f').krug(38, 24, 5, '#a5623f');
  p.r(38, 12, 1, 16, '#fff1d0');
}

export function nacrtajKantu(p: Platno): void {
  p.trapez(0, 14, 2, 10, 4, 12, O).trapez(1, 12, 3, 8, 5, 10, '#2ba7b8').r(2, 4, 10, 2, '#bfeaf0');
  p.r(3, 0, 8, 1, O).r(2, 1, 1, 4, O).r(11, 1, 1, 4, O).r(9, 1, 5, 4, '#ffc247');
}

/** Plava tabla prema Zagrebu. */
export function nacrtajTablu(p: Platno): void {
  p.r(16, 22, 3, 40, O).r(50, 22, 3, 40, O);
  p.okvir(0, 0, 70, 28, '#2f7a52', O).r(2, 2, 66, 1, '#fff1d0').r(2, 25, 66, 1, '#fff1d0');
  p.tekst('Zagreb 190', 9, 7, '#fff1d0');
}

/** Knjiga bajki. */
export function nacrtajKnjigu(p: Platno): void {
  p.r(0, 0, 32, 32, '#c4a0dd').r(0, 25, 32, 7, '#9a72b8').krug(16, 15, 12, '#e0c8f0');
  p.r(6, 5, 21, 23, O).r(8, 6, 18, 20, '#27607a').r(7, 6, 3, 20, '#1b4358').r(9, 26, 17, 1, '#fff1d0');
  p.r(12, 8, 12, 1, '#ffc247').r(12, 23, 12, 1, '#ffc247').r(12, 8, 1, 16, '#ffc247').r(23, 8, 1, 16, '#ffc247');
  // Na koricama šuma i mjesec
  p.trapez(16, 1, 14, 5, 13, 8, '#74b345').trapez(20, 1, 18, 5, 15, 6, '#4b8a45').krug(20, 11, 1, '#fff6c9');
}

/* ---------- Lubenice i kamion ---------- */

const KORA = { svijetla: '#74b345', tamna: '#2f6a3a', sjaj: '#c9f08a' };

/** Lubenica polumjera r; faza pomiče pruge, pa izgleda kao da se kotrlja. */
export function nacrtajLubenicu(p: Platno, r: number, faza = 0): void {
  p.krug(r, r, r, O).krug(r, r, r - 1, KORA.svijetla);
  for (let y = 1 - r; y < r; y++) {
    const pola = Math.floor(Math.sqrt(Math.max(0, (r - 1) ** 2 - y * y)));
    for (let x = -pola; x <= pola; x++) {
      // Pruge se prema rubu zgusnu, kao na kugli.
      const kut = Math.asin(Math.max(-1, Math.min(1, x / r))) + faza;
      if (((kut * 2.6) % 2 + 2) % 2 < 0.8) p.r(r + x, r + y, 1, 1, KORA.tamna);
    }
  }
  p.r(r - Math.ceil(r / 2), r - Math.ceil(r / 2), 2, 1, KORA.sjaj);
}

export function nacrtajProsute(p: Platno): void {
  [[2, 7], [24, 6], [44, 8], [92, 6], [118, 7], [146, 8], [170, 6]].forEach(([x, r], i) => {
    p.pomaknuto(x!, 18 - r! * 2, (q) => nacrtajLubenicu(q, r!, i));
  });
}

export const KAMION = { sirina: 152, visina: 66 };

/** Đurin kamion, pun ili prazan; prozor kabine je proziran. */
export function nacrtajKamion(p: Platno, pun: boolean): void {
  const zuta = '#ffc247';
  if (pun) {
    // Lubenice iznad ograde
    for (let i = 0; i < 9; i++) p.pomaknuto(4 + i * 10, 17 + (i % 2) * 2, (q) => nacrtajLubenicu(q, 7, i));
    for (let i = 0; i < 7; i++) p.pomaknuto(14 + i * 10, 8 + (i % 3), (q) => nacrtajLubenicu(q, 6, i * 2));
  }
  // Sanduk
  p.r(0, 28, 104, 24, O).r(1, 29, 102, 22, '#a5623f');
  for (const y of [35, 43]) p.r(1, y, 102, 1, '#7d432f');
  for (let x = 1; x < 104; x += 17) p.r(x, 28, 3, 24, O).r(x + 1, 29, 1, 22, '#d98a5b');
  // Kabina oko prozora
  p.r(106, 6, 38, 6, O).r(107, 7, 36, 4, zuta).r(106, 10, 5, 18, O).r(107, 10, 3, 18, zuta);
  p.linija(143, 11, 149, 27, O).linija(142, 11, 148, 27, zuta).linija(141, 11, 147, 27, O);
  p.r(106, 27, 45, 27, O).r(107, 28, 43, 25, zuta).r(107, 42, 43, 4, OSNOVNE.krov).r(107, 28, 43, 1, '#ffe9a8');
  p.r(124, 29, 1, 24, '#c9862f').r(128, 34, 5, 1, O).okvir(146, 44, 5, 5, '#ffe58a', O).r(143, 53, 9, 3, '#d9cfe0');
  p.r(0, 51, 152, 5, O).r(103, 14, 3, 38, O);
  for (const x of [18, 38, 126]) p.krug(x, 56, 9, O).krug(x, 56, 5, '#d9cfe0').krug(x, 56, 2, O);
}

/** Prikolica za slaganje; ishodište je sredina gornjeg ruba dna. */
export const DNO_PRIKOLICE = { sirina: 118, visina: 22, stranica: 8 };

export function nacrtajDnoPrikolice(p: Platno): void {
  const { sirina: w, stranica: h } = DNO_PRIKOLICE;
  p.r(0, h, w, 14, O).r(1, h + 1, w - 2, 12, '#a5623f').r(1, h + 1, w - 2, 2, '#d98a5b').r(1, h + 8, w - 2, 1, '#7d432f');
  for (const x of [0, w - 5]) p.okvir(x, 0, 5, h + 2, '#d98a5b', O);
}

/** Podvozak ispod prikolice, miran dok se prikolica njiše. */
export function nacrtajPodvozak(p: Platno): void {
  p.r(28, 0, 64, 6, O).r(50, 0, 20, 10, '#6f688c');
  for (const x of [28, 92]) p.krug(x, 13, 10, O).krug(x, 13, 6, '#d9cfe0').krug(x, 13, 2, O);
}
