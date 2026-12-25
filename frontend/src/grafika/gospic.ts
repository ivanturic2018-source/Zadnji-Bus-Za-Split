import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
/** Lika: tamnozeleno i kamen. */
const L = { livada: '#5f9a4a', svijetla: '#86bd5c', tamna: '#3f7345', kamen: '#c4ccd4', sjena: '#93a0b0', drvo: '#8a6248', drvoTamno: '#64442f' };
const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/* ---------- Pozadine; Velebit se ponavlja i u vožnji ---------- */

export function nacrtajVelebit(p: Platno): void {
  const rnd = sijac(91);
  const greben = (x: number) => Math.round(70 + 9 * val(x, 2) + 6 * val(x, 5, 1) + 3 * val(x, 13, 2));
  for (let x = 0; x < KRUG; x++) {
    const y = greben(x);
    p.r(x, y, 1, 180 - y, '#7f93ad');
    // Osunčane strane grebena su svjetlije
    if (greben(x + 2) < y) p.r(x, y, 1, 8 + rnd() * 10, '#aebccc');
    else p.r(x, y, 1, 4 + rnd() * 4, '#6a7f9c');
    const suma = Math.round(98 + 4 * val(x, 3) + (x % 4 < 2 ? 2 : 0));
    p.r(x, suma, 1, 180 - suma, '#4f7a68');
  }
  for (let i = 0; i < 60; i++) {
    const x = rnd() * KRUG;
    p.r(x, greben(Math.floor(x)) + 6 + rnd() * 18, 2 + rnd() * 5, 1, '#c4d0dc');
  }
}

function livada(p: Platno, sirina: number, visina: (x: number) => number, sjeme: number): void {
  const rnd = sijac(sjeme);
  for (let x = 0; x < sirina; x++) {
    const y = visina(x);
    p.r(x, y, 1, 180 - y, L.livada).r(x, y, 1, 1, L.svijetla);
  }
  for (let i = 0; i < sirina / 2; i++) {
    const x = Math.floor(rnd() * sirina);
    p.r(x, visina(x) + 2 + rnd() * 20, 1, 2, rnd() < 0.5 ? L.tamna : L.svijetla);
  }
}

function jela(p: Platno, x: number, dno: number, h: number): void {
  p.r(x - 1, dno - 4, 2, 5, L.drvoTamno);
  for (let i = 0; i < 3; i++) {
    const y = dno - 4 - h + (i * h) / 4;
    p.trapez(x, 1, x - 4 - i * 2, 9 + i * 4, y, h / 2, O).trapez(x, 1, x - 3 - i * 2, 7 + i * 4, y + 1, h / 2 - 2, L.tamna);
  }
}

function kamen(p: Platno, x: number, y: number, w: number): void {
  p.r(x, y + 1, w, 5, O).r(x + 1, y, w - 2, 6, O).r(x + 1, y + 1, w - 2, 4, L.kamen).r(x + 1, y + 4, w - 2, 1, L.sjena);
}

export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(92);
  const y = (x: number) => Math.round(120 + 4 * Math.sin(x / 55) + 2 * Math.sin(x / 17));
  livada(p, sirina, y, 93);
  for (const x of [30, 44, 60, 180, 196, 330, 480, 494, 510, 650, 690]) jela(p, x, y(x) + 2, 20 + rnd() * 10);
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(rnd() * (sirina - 14));
    kamen(p, x, y(x) + 6 + rnd() * 8, 6 + Math.floor(rnd() * 7));
  }
}

export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(94);
  p.r(0, 139, sirina, 9, L.livada).r(0, 139, sirina, 1, L.svijetla);
  for (let i = 0; i < sirina / 3; i++) {
    p.r(rnd() * sirina, 140 + rnd() * 6, 1, 2, rnd() < 0.5 ? L.tamna : L.svijetla);
    if (i % 14 === 0) p.r(rnd() * sirina, 141 + rnd() * 4, 2, 2, i % 3 ? '#fffaf0' : '#8f6fd0');
  }
  p.r(0, 146, sirina, 9, '#c9b28f').r(0, 146, sirina, 1, '#a48c70');
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 148 + rnd() * 6, 2 + rnd() * 3, 1, rnd() < 0.5 ? '#a48c70' : '#ded0b4');
  p.r(0, 155, sirina, 2, L.kamen).r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, S.asfalt).r(0, 158, sirina, 1, S.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 160 + rnd() * 19, 1 + rnd() * 2, 1, rnd() < 0.5 ? S.asfaltTamni : S.asfaltSvijetli);
}

/** Lička polja za vožnju. */
export function nacrtajLiku(p: Platno): void {
  const y = (x: number) => Math.round(122 + 4 * val(x, 2) + 2 * val(x, 7));
  livada(p, KRUG, y, 95);
  for (const x of [40, 56, 150, 260, 274, 290, 420]) jela(p, x, y(x) + 2, 24);
  for (const x of [90, 120, 200, 330, 370, 450]) kamen(p, x, y(x) + 8, 10);
}

/** Kamenjar i borovi nagnuti od bure. */
export function nacrtajKamenjar(p: Platno): void {
  const rnd = sijac(96);
  const y = (x: number) => Math.round(108 + 9 * val(x, 1) + 6 * val(x, 4, 1) + 2 * val(x, 11));
  for (let x = 0; x < KRUG; x++) p.r(x, y(x), 1, 180 - y(x), L.sjena).r(x, y(x), 1, 3, '#e4e9ee');
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(rnd() * (KRUG - 14));
    p.r(x, y(x) + 4 + rnd() * 26, 4 + rnd() * 10, 2, rnd() < 0.6 ? L.kamen : '#76869a');
    if (i % 5 === 0) p.r(x, y(x) + 6 + rnd() * 18, 5, 3, L.tamna).r(x + 1, y(x) + 5 + rnd() * 18, 3, 1, L.livada);
  }
  for (const x of [70, 210, 226, 390]) {
    const dno = y(x) + 3;
    p.linija(x, dno, x + 9, dno - 18, O).linija(x + 1, dno, x + 10, dno - 18, L.drvo);
    p.r(x + 4, dno - 24, 22, 7, O).r(x + 5, dno - 23, 20, 5, L.tamna).r(x + 9, dno - 23, 14, 2, L.livada);
  }
}

/* ---------- Predmeti ---------- */

export function nacrtajStog(p: Platno): void {
  p.r(21, 0, 3, 8, O).trapez(20, 6, 2, 42, 4, 40, O).trapez(21, 4, 4, 38, 5, 38, S.zito);
  const rnd = sijac(97);
  for (let i = 0; i < 60; i++) {
    const y = 10 + rnd() * 30;
    const pola = 2 + (y - 5) * 0.45;
    p.r(22 - pola + rnd() * pola * 2, y, 1, 4, rnd() < 0.5 ? S.zitoSvijetlo : S.zitoTamno);
  }
}

export function nacrtajOgradu(p: Platno): void {
  for (const y of [5, 13]) p.r(0, y, 64, 4, O).r(0, y + 1, 64, 2, L.drvo).r(0, y + 1, 64, 1, '#b08a68');
  for (const x of [3, 24, 45]) p.r(x, 0, 6, 22, O).r(x + 1, 1, 4, 20, L.drvo).r(x + 1, 1, 1, 20, '#b08a68');
}

function brvnara(p: Platno, w: number, h: number, zid: string): void {
  p.trapez(16, w - 32, 0, w, 0, 26, O).trapez(17, w - 34, 2, w - 4, 1, 24, '#7d5a4a');
  for (let y = 4; y < 24; y += 4) p.trapez(17 - y * 0.5, w - 34 + y, 17 - y * 0.5, w - 34 + y, y, 1, '#5e4238');
  p.okvir(5, 25, w - 10, h - 25, zid, O);
  for (let y = 31; y < h - 12; y += 6) p.r(6, y, w - 12, 1, L.drvoTamno);
  p.r(6, h - 11, w - 12, 10, L.kamen);
  for (let x = 8; x < w - 12; x += 9) p.r(x, h - 7, 6, 1, L.sjena).r(x + 4, h - 10, 1, 4, L.sjena);
}

/** Štala koju turist smatra muzejom. */
export function nacrtajStalu(p: Platno): void {
  brvnara(p, 92, 62, L.drvo);
  p.okvir(32, 32, 28, 30, L.drvoTamno, O).linija(33, 33, 58, 60, L.drvo).linija(58, 33, 33, 60, L.drvo).r(45, 32, 2, 30, O).okvir(68, 34, 12, 10, O, O);
}

export function nacrtajKucuMande(p: Platno): void {
  p.okvir(80, 0, 9, 16, L.kamen, O);
  brvnara(p, 106, 66, '#e8dcc4');
  for (const x of [14, 72]) p.okvir(x, 33, 18, 14, '#8fc7dc', O).r(x + 8, 33, 2, 14, O).r(x + 1, 44, 16, 2, '#e8392f');
  p.okvir(44, 32, 16, 34, '#3f7345', O).r(56, 49, 2, 2, '#ffc247');
}

export function nacrtajStolSira(p: Platno): void {
  p.r(0, 13, 34, 4, O).r(1, 14, 32, 2, L.drvo).r(3, 17, 3, 10, O).r(28, 17, 3, 10, O);
  for (const [x, y] of [[2, 6], [15, 6], [8, 0]] as const) p.r(x, y, 14, 7, O).r(x + 1, y + 1, 12, 5, '#ffe27a').r(x + 1, y + 1, 12, 1, '#fff6c9').r(x + 5, y + 3, 2, 1, '#e0b84a');
}

export function nacrtajKosu(p: Platno): void {
  p.linija(6, 30, 10, 2, O).linija(7, 30, 11, 2, L.drvo).r(4, 14, 5, 2, O);
  for (let x = 0; x < 12; x++) p.r(11 - x, 1 + (x * x) / 26, 1, 3, O).r(11 - x, 2 + (x * x) / 26, 1, 1, '#e4e9ee');
}

const BOJE_PSA = { o: O, w: '#fff4e6', b: '#4a3a4a', r: '#e8697a' };
export function nacrtajPsa(p: Platno): void {
  p.mapa(
    ['.............ooo....', '............obbbo...', '...........obbbobo..', '...........obbwwwoo.', '.o.........obwwwwwo.', 'obo.......ooowwrro..', 'obbo..ooooowwwooo...', '.obbbobbbbwwwwo.....', '..obbbbbbbwwwwo.....', '..obbbbbbbbwwwo.....', '..obbbooooobbwo.....', '..obbo....obbwo.....', '..owwo....owwwo.....', '..ooo......ooo......'],
    BOJE_PSA,
  );
}

const BOJE_OVCE = { o: O, w: '#fffaf0', W: '#d9d4e4', b: '#4a3a4a' };
const OVCA = ['...ooooo........', '..owwwwwooo.....', '.owwwwwwwwwooo..', '.owwwwwwwwobbbo.', 'owwwwwwwwwobobbo', 'owwwWwwwwwobbbbo', '.owWWWwwwwwooo..', '.oowWWWWwwwo....', '..oobooooboo....', '....b....b......', '....b....b......'];
const OVCA_KORAK = [...OVCA.slice(0, 9), '...b......b.....', '..b........b....'];

export function nacrtajOvcu(p: Platno, kadar: number): void {
  p.mapa(kadar ? OVCA_KORAK : OVCA, BOJE_OVCE);
}

/** Stado koje je zauzelo cestu. */
export function nacrtajStado(p: Platno): void {
  for (const [x, y] of [[4, 0], [30, 2], [58, 0], [86, 3], [16, 11], [44, 10], [72, 12], [100, 11]] as const) {
    p.pomaknuto(x, y, (q) => nacrtajOvcu(q, 0));
  }
}

/** Mala lička kapa. */
export function nacrtajKapu(p: Platno): void {
  p.r(0, 0, 32, 32, '#a9cf8a').r(0, 25, 32, 7, L.livada).krug(16, 16, 12, '#cfe6b8');
  p.r(6, 9, 20, 16, O).r(8, 8, 16, 2, O).r(7, 10, 18, 9, '#d8322f').r(9, 9, 14, 1, '#ff6a5a').r(7, 18, 18, 6, '#33233f').r(7, 20, 18, 1, '#5c4a6a');
  p.linija(25, 20, 29, 27, O).linija(26, 20, 30, 27, '#33233f').linija(23, 22, 26, 29, '#33233f');
}

/** Kapa koju nosi bura. */
export function nacrtajLetecuKapu(p: Platno, kadar: number): void {
  const y = kadar * 2;
  p.r(1, y, 11, 6, O).r(2, y + 1, 9, 4, '#3c5ca6').r(10, y + 4, 6, 3, O).r(10, y + 5, 5, 1, '#3c5ca6');
}

/* ---------- Mini igra Ovce, pogled odozgo ---------- */

/** Tor je desno, s vratima na lijevoj strani. */
export const TOR = { lijevo: 254, desno: 312, gore: 66, dolje: 138, vrataOd: 88, vrataDo: 116 };

export function nacrtajPasnjak(p: Platno): void {
  const rnd = sijac(98);
  p.r(0, 0, 320, 180, L.livada);
  for (let i = 0; i < 420; i++) p.r(rnd() * 320, 15 + rnd() * 163, 1 + rnd() * 2, 2, rnd() < 0.5 ? L.svijetla : '#558c43');
  for (let i = 0; i < 26; i++) p.r(rnd() * 318, 18 + rnd() * 158, 2, 2, ['#fffaf0', '#8f6fd0', '#ffd662'][i % 3]!);
  for (const [x, y] of [[40, 40], [120, 160], [210, 34], [30, 140]] as const) kamen(p, x, y, 12);
  const { lijevo, desno, gore, dolje, vrataOd, vrataDo } = TOR;
  p.r(lijevo, gore, desno - lijevo, dolje - gore, '#c9b28f');
  for (let i = 0; i < 50; i++) p.r(lijevo + 2 + rnd() * 50, gore + 3 + rnd() * 64, 3, 1, rnd() < 0.5 ? S.zito : '#a48c70');
  const vodoravno = (y: number) => {
    p.r(lijevo, y - 2, desno - lijevo + 3, 5, O).r(lijevo + 1, y - 1, desno - lijevo + 1, 3, L.drvo).r(lijevo + 1, y - 1, desno - lijevo + 1, 1, '#b08a68');
  };
  const okomito = (x: number, od: number, doY: number) => p.r(x, od, 4, doY - od, O).r(x + 1, od, 2, doY - od, L.drvo);
  vodoravno(gore);
  vodoravno(dolje);
  okomito(desno, gore, dolje + 3);
  okomito(lijevo, gore, vrataOd);
  okomito(lijevo, vrataDo, dolje);
  for (const y of [vrataOd, vrataDo]) p.krug(lijevo + 1, y, 3, O).krug(lijevo + 1, y, 2, '#ffc247');
}

/* ---------- Mandin terenac ---------- */

export const TERENAC = { sirina: 80, visina: 40 };

export function nacrtajTerenac(p: Platno): void {
  const zelena = '#5a7f5a';
  p.r(8, 0, 52, 4, O).r(9, 1, 50, 2, '#fff1d0').r(8, 3, 4, 16, O).r(9, 3, 2, 16, zelena).r(35, 3, 4, 16, O).r(36, 3, 2, 16, zelena);
  p.linija(58, 3, 62, 18, O).linija(59, 3, 63, 18, zelena).linija(60, 3, 64, 18, O);
  p.r(4, 18, 74, 14, O).r(5, 19, 72, 12, zelena).r(5, 19, 72, 1, '#8fb58a').r(5, 27, 72, 1, '#3f5f44').r(37, 19, 1, 12, O).r(30, 22, 4, 1, O).r(53, 22, 4, 1, O);
  // Rezerva straga, blato i svjetla
  p.r(0, 14, 5, 13, O).r(1, 15, 3, 11, '#5c5578').r(75, 21, 3, 5, '#ffe58a').r(72, 30, 8, 3, '#d9cfe0');
  for (const [x, y] of [[10, 28], [24, 29], [46, 28], [66, 29]] as const) p.r(x, y, 6, 2, '#a5825f');
  for (const x of [19, 63]) p.krug(x, 32, 7, O).krug(x, 32, 4, '#8d83a3').krug(x, 32, 1, O);
}
