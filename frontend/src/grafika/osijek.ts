import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const SVJETLO_PROZORA = '#ffd76a';
const STAKLO = '#8fc7dc';

/* ---------- Slojevi pozadine ---------- */

/** Drava s pješačkim mostom koji visi na dva stupa. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(51);
  for (let x = 0; x < sirina; x += 4) p.krug(x, 100 - rnd() * 3, 3 + rnd() * 2, S.sumaDaleka);
  p.r(0, 101, sirina, 4, S.sumaDaleka).r(0, 104, sirina, 76, S.dunav).r(0, 104, sirina, 1, S.dunavSjaj);
  for (let i = 0; i < sirina / 3; i++) {
    p.r(rnd() * sirina, 106 + rnd() * 24, 3 + rnd() * 9, 1, rnd() < 0.5 ? S.dunavTamni : S.dunavSjaj);
  }

  const most = '#fff1d0';
  const [a, b, kolnik] = [96, 196, 108];
  p.r(40, kolnik, 212, 3, O).r(40, kolnik, 212, 1, most);
  for (const x of [a, b]) p.r(x - 2, 66, 5, 56, O).r(x - 1, 67, 3, 54, most);
  for (let x = 44; x <= 248; x += 4) {
    // Užad visi u luku između stupova, a prema obalama pada ravno.
    const y = x < a ? 68 + (a - x) * 0.74 : x > b ? 68 + (x - b) * 0.74 : 68 + 34 * (1 - ((x - 146) / 50) ** 2);
    if (y < kolnik) p.r(x, y, 1, kolnik - y, '#b9a9c9').r(x - 2, y, 4, 1, most);
    if (x % 12 === 8) p.r(x, kolnik - 2, 1, 2, SVJETLO_PROZORA).r(x - 1, 116, 3, 1, S.dunavSjaj);
  }
}

function krov(p: Platno, x: number, w: number, y: number, h: number): void {
  p.trapez(x + h * 0.6, w - h * 1.2, x - 2, w + 4, y - h, h + 1, O);
  p.trapez(x + h * 0.6 + 1, w - h * 1.2 - 2, x - 1, w + 2, y - h + 1, h - 1, OSNOVNE.krov);
}

/** Tvrđa: zidine, barokni krovovi, crkva s dva tornja i katedrala. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(52);
  const prozori = (x: number, y: number, stupaca: number, redova: number) => {
    for (let r = 0; r < redova; r++) {
      for (let s = 0; s < stupaca; s++) {
        p.okvir(x + s * 7, y + r * 9, 4, 6, rnd() < 0.55 ? SVJETLO_PROZORA : '#6b5f86', O);
      }
    }
  };
  const zidovi = ['#e8b98a', '#d9a0a0', '#cfc0dd', '#f0d9a8'];
  for (const [i, [x, w, h]] of ([[212, 34, 26], [252, 44, 32], [352, 40, 28], [470, 38, 30], [514, 46, 24], [566, 34, 34], [606, 44, 26], [660, 46, 30]] as const).entries()) {
    const y = 134 - h;
    krov(p, x, w, y, 11);
    p.okvir(x, y, w, h + 8, zidovi[i % 4]!, O);
    prozori(x + 5, y + 5, Math.floor((w - 6) / 7), h > 27 ? 2 : 1);
  }
  // Crkva s dva tornja
  p.okvir(300, 96, 46, 44, '#f0d9a8', O);
  for (const x of [300, 332]) {
    p.okvir(x, 74, 14, 66, '#f0d9a8', O).okvir(x + 5, 82, 4, 8, '#6b5f86', O);
    p.krug(x + 6, 70, 6, O).krug(x + 6, 70, 5, '#3f9a72').r(x + 6, 58, 1, 8, O).r(x + 5, 60, 3, 1, O);
  }
  p.okvir(319, 118, 8, 22, '#7d432f', O).krug(322, 106, 3, SVJETLO_PROZORA);
  // Katedrala od crvene cigle, viša od svega
  p.okvir(404, 102, 54, 38, S.cigla, O);
  krov(p, 416, 42, 102, 12);
  p.okvir(404, 72, 16, 68, S.ciglaSvijetla, O).r(414, 73, 5, 66, S.cigla);
  p.trapez(411, 2, 402, 20, 34, 39, O).trapez(411, 2, 404, 16, 37, 35, '#4b8a86').r(411, 27, 1, 8, O).r(410, 29, 3, 1, O);
  for (const y of [80, 96]) p.okvir(410, y, 4, 9, SVJETLO_PROZORA, O);
  for (let x = 426; x < 454; x += 9) p.okvir(x, 112, 5, 13, SVJETLO_PROZORA, O);
  // Zidine Tvrđe uz Dravu
  p.r(0, 124, 206, 20, O).r(0, 125, 205, 19, S.cigla).r(0, 125, 205, 2, S.ciglaSvijetla);
  for (let i = 0; i < 90; i++) p.r(rnd() * 200, 128 + rnd() * 14, 4, 1, rnd() < 0.5 ? S.ciglaTamna : S.ciglaSvijetla);
  p.r(0, 138, sirina, 42, S.travaTamna);
}

/** Kaldrma, rubnjak i ulica s tramvajskim tračnicama. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(53);
  p.r(0, 140, sirina, 6, S.trava).r(0, 140, sirina, 1, S.travaSvijetla);
  p.r(0, 145, sirina, 10, '#c9b7a6').r(0, 145, sirina, 1, '#8f7d86');
  for (let y = 147; y < 155; y += 3) {
    for (let x = (y % 2) * 3; x < sirina; x += 6) p.r(x, y, 5, 2, rnd() < 0.25 ? '#e0d0bd' : rnd() < 0.3 ? '#b3a096' : '#d3c2b0');
  }
  p.r(0, 155, sirina, 2, '#f3e4d3').r(0, 157, sirina, 1, O);
  p.r(0, 158, sirina, 22, S.asfalt).r(0, 158, sirina, 1, S.asfaltTamni);
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 160 + rnd() * 18, 1 + rnd() * 2, 1, S.asfaltTamni);
  for (const y of [159, 178]) p.r(0, y, sirina, 1, '#a79fc0');
}

/* ---------- Kuće; svaka ima i sliku svojih noćnih svjetala ---------- */

const PROZORI_SECESIJE = [0, 1].flatMap((r) => [0, 1, 2].map((s) => ({ x: 13 + s * 22, y: 33 + r * 24 })));

/** Secesijska kuća: zaobljen zabat, vijenci i cvjetni ukrasi. */
export function nacrtajSecesiju(p: Platno, zid: string, ukras: string): void {
  p.krug(39, 20, 18, O).krug(39, 20, 17, zid).krug(39, 17, 7, O).krug(39, 17, 6, ukras).krug(39, 17, 3, '#fff1d0');
  p.okvir(3, 18, 73, 72, zid, O).r(24, 19, 31, 2, zid);
  p.r(1, 24, 77, 3, O).r(2, 24, 75, 2, '#fff1d0').r(4, 54, 71, 2, '#fff1d0');
  for (let x = 8; x < 74; x += 11) p.r(x, 28, 3, 2, ukras).r(x + 1, 30, 1, 2, ukras);
  for (const { x, y } of PROZORI_SECESIJE) {
    if (x === 35 && y > 50) continue;
    p.krug(x + 4, y, 5, O).okvir(x - 1, y, 11, 15, STAKLO, O).krug(x + 4, y, 4, STAKLO).r(x + 4, y - 3, 1, 17, O);
    p.r(x - 2, y + 15, 13, 2, ukras).r(x - 2, y + 17, 13, 1, O);
  }
  p.krug(39, 64, 7, O).okvir(32, 64, 15, 26, '#7d432f', O).krug(39, 64, 6, ukras).r(39, 58, 1, 32, O).r(41, 77, 2, 1, '#ffc247');
}

export function nacrtajSvjetlaSecesije(p: Platno): void {
  for (const [i, { x, y }] of PROZORI_SECESIJE.entries()) {
    if (i === 1 || i === 3 || i === 4) continue;
    p.r(x, y, 4, 14, SVJETLO_PROZORA).r(x + 5, y, 4, 14, SVJETLO_PROZORA).r(x + 1, y - 2, 3, 2, SVJETLO_PROZORA).r(x + 5, y - 2, 3, 2, SVJETLO_PROZORA);
  }
}

/** Zvonkova kavana s prugastom tendom. */
export function nacrtajKafic(p: Platno): void {
  p.okvir(3, 14, 90, 50, '#e8b98a', O).r(4, 58, 88, 5, '#a5623f').r(0, 11, 96, 4, O).r(1, 12, 94, 2, OSNOVNE.krov);
  p.okvir(20, 0, 58, 13, OSNOVNE.ploca, O).tekst('Kod Zvonka', 25, 0, '#fff1d0');
  p.okvir(9, 32, 32, 22, STAKLO, O).r(25, 32, 1, 22, O).okvir(66, 30, 18, 34, '#3f9a72', O).okvir(69, 33, 12, 14, STAKLO, O);
  for (let i = 0; i < 15; i++) {
    const boja = i % 2 ? '#fff1d0' : OSNOVNE.krov;
    p.r(3 + i * 6, 17, 6, 10, boja).r(4 + i * 6, 27, 4, 2, boja);
  }
  p.r(3, 16, 90, 1, O);
}

export function nacrtajSvjetlaKafica(p: Platno): void {
  p.r(10, 33, 15, 20, SVJETLO_PROZORA).r(26, 33, 14, 20, SVJETLO_PROZORA).r(70, 34, 10, 12, SVJETLO_PROZORA);
}

export function nacrtajPekaru(p: Platno): void {
  p.okvir(2, 12, 36, 36, '#fff1d0', O).r(3, 38, 34, 9, '#d98a5b').r(0, 9, 40, 4, O).r(1, 10, 38, 2, '#3f9a72');
  p.okvir(2, 0, 37, 12, '#3f9a72', O).tekst('Kifle', 9, -1, '#fff1d0');
  p.okvir(6, 17, 28, 18, STAKLO, O).r(4, 35, 32, 2, O);
  for (let x = 9; x < 30; x += 7) p.r(x, 31, 5, 3, '#d98a5b').r(x + 1, 30, 3, 1, '#ffc27a');
}

export function nacrtajSvjetlaPekare(p: Platno): void {
  p.r(7, 18, 26, 11, SVJETLO_PROZORA);
}

/** Kuća bake Marice; dim iz dimnjaka znači da se kuha, dakle uvijek. */
export function nacrtajKucuMarice(p: Platno): void {
  p.krug(94, 4, 3, '#cfc0dd').krug(99, 1, 2, '#cfc0dd');
  p.okvir(86, 8, 10, 16, S.cigla, O);
  krov(p, 6, 96, 32, 20);
  p.okvir(4, 31, 100, 38, '#ffcf6b', O).r(5, 61, 98, 7, S.cigla);
  for (const x of [12, 70]) {
    p.okvir(x, 39, 20, 15, STAKLO, O).r(x + 9, 39, 1, 15, O).r(x - 2, 54, 24, 2, O);
    for (let i = 0; i < 6; i++) p.r(x + i * 3 + 1, 51 + (i % 2), 2, 2, i % 2 ? '#e8392f' : '#ff8fa8');
  }
  p.okvir(44, 38, 15, 30, '#27607a', O).okvir(47, 41, 9, 9, '#fff1d0', O).r(55, 55, 2, 1, '#ffc247');
}

export function nacrtajSvjetlaMarice(p: Platno): void {
  for (const x of [13, 71]) p.r(x, 40, 8, 11, SVJETLO_PROZORA).r(x + 9, 40, 9, 11, SVJETLO_PROZORA);
  p.r(48, 42, 7, 7, SVJETLO_PROZORA);
}

export function nacrtajLampu(p: Platno): void {
  p.r(13, 16, 4, 44, O).r(14, 16, 1, 43, '#6b7a9e').r(11, 57, 8, 3, O);
  p.trapez(13, 4, 10, 10, 2, 4, O).okvir(10, 6, 10, 10, '#fff1d0', O);
}

export function nacrtajSvjetloLampe(p: Platno): void {
  p.krug(15, 11, 14, '#ffd76a22').krug(15, 11, 10, '#ffd76a30').krug(15, 11, 6, '#ffe9a855').r(11, 7, 8, 8, '#fff6c9');
}

/** Vodena vrata u zidu Tvrđe. */
export function nacrtajKapiju(p: Platno): void {
  p.okvir(0, 12, 74, 56, S.cigla, O).r(1, 13, 72, 3, S.ciglaSvijetla);
  const rnd = sijac(54);
  for (let i = 0; i < 70; i++) p.r(1 + rnd() * 67, 17 + rnd() * 49, 4, 1, rnd() < 0.5 ? S.ciglaTamna : S.ciglaSvijetla);
  p.trapez(34, 6, 14, 46, 0, 13, O).trapez(35, 4, 17, 40, 2, 10, OSNOVNE.krov);
  p.krug(36, 44, 15, O).r(21, 44, 31, 24, O).krug(36, 44, 12, '#4a2b45').r(24, 44, 25, 24, '#4a2b45');
  p.okvir(18, 17, 37, 12, OSNOVNE.ploca, O).tekst('Tvrđa', 25, 16, '#fff1d0');
}

export function nacrtajSuncobran(p: Platno): void {
  p.r(16, 8, 2, 34, O).trapez(14, 6, 0, 34, 0, 11, O).trapez(15, 4, 2, 30, 1, 9, '#fff1d0');
  p.trapez(16, 2, 12, 10, 1, 9, OSNOVNE.krov);
  p.r(5, 26, 24, 3, O).r(6, 26, 22, 1, '#d98a5b').r(9, 23, 3, 3, '#fffaf0').r(21, 23, 3, 3, '#fffaf0').r(11, 40, 12, 2, O);
}

/** Pladanj na stoliću, čeka nekoga tko ima ruke. */
export function nacrtajPladanj(p: Platno): void {
  p.r(6, 8, 2, 9, O).r(3, 16, 8, 2, O).r(0, 5, 14, 3, O).r(1, 5, 12, 1, '#d9cfe0');
  for (const x of [2, 6, 10]) p.r(x, 1, 3, 4, O).r(x, 2, 2, 2, '#fffaf0');
}

/** Kotao s čobancem na tronošcu. */
export function nacrtajKotao(p: Platno): void {
  p.linija(15, 0, 3, 35, O).linija(15, 0, 27, 35, O).linija(16, 0, 16, 12, O);
  p.r(6, 13, 20, 13, O).r(8, 25, 16, 2, O).r(7, 14, 18, 10, '#a5623f').r(8, 15, 2, 8, '#d98a5b').r(7, 14, 18, 2, '#d8432f');
  p.r(11, 13, 3, 2, '#ffb35c').r(18, 13, 3, 2, '#fff1d0');
  nacrtajVatru(p);
  p.r(6, 34, 19, 2, '#5e3423');
}

/** Vatra ispod kotla; ujedno i njezino noćno svjetlo. */
export function nacrtajVatru(p: Platno): void {
  p.trapez(14, 3, 8, 15, 28, 6, '#ff8a3c').trapez(15, 1, 11, 9, 30, 4, '#ffe03d');
}

export function nacrtajDrva(p: Platno): void {
  const red = (y: number, od: number, n: number) => {
    for (let i = 0; i < n; i++) p.krug(od + i * 8, y, 4, O).krug(od + i * 8, y, 3, '#e0a870').krug(od + i * 8, y, 1, '#a5623f');
  };
  red(18, 4, 4);
  red(11, 8, 3);
  red(4, 12, 2);
}

/** Mali bakreni kotlić. */
export function nacrtajKotlic(p: Platno): void {
  p.r(0, 0, 32, 32, '#8fc7dc').r(0, 25, 32, 7, '#5a9ab8').krug(16, 15, 12, '#c4e6f0');
  p.krug(16, 11, 9, O).krug(16, 11, 7, '#c4e6f0').r(5, 13, 23, 13, O).r(7, 25, 19, 3, O);
  p.r(6, 14, 21, 11, '#d9783f').r(8, 25, 17, 2, '#a8522f').r(8, 15, 3, 8, '#ffb98a').r(22, 15, 4, 10, '#a8522f');
  p.r(4, 13, 25, 3, O).r(5, 14, 23, 1, '#ffb98a').r(6, 11, 3, 3, O).r(24, 11, 3, 3, O);
}

/* ---------- Kuhinja bake Marice, za mini igru ---------- */

export function nacrtajKuhinju(p: Platno): void {
  p.r(0, 0, 320, 180, '#f7c98a').r(0, 92, 320, 88, '#d98a5b').r(0, 90, 320, 2, O);
  for (let x = 8; x < 320; x += 16) for (let y = 20; y < 88; y += 16) p.r(x + (y % 32 ? 8 : 0), y, 2, 2, '#e8a96a');
  // Prozor s noći i zavjesama
  p.okvir(36, 36, 52, 48, '#fff1d0', O).okvir(40, 40, 44, 40, '#343087', O).r(61, 40, 2, 40, O);
  p.krug(70, 54, 4, '#fff1c4').trapez(41, 12, 41, 4, 41, 38, OSNOVNE.krov).trapez(71, 12, 79, 4, 41, 38, OSNOVNE.krov);
  // Polica s ajvarom
  p.r(120, 52, 78, 4, O).r(121, 52, 76, 2, '#a5623f');
  for (let i = 0; i < 7; i++) p.okvir(123 + i * 11, 40, 8, 12, i % 3 ? '#d8432f' : '#74b345', O).r(123 + i * 11, 38, 8, 3, '#fff1d0');
  // Štednjak s loncem
  p.okvir(236, 74, 64, 46, '#fff1d0', O).okvir(244, 88, 30, 22, '#5e3423', O).r(248, 96, 22, 10, '#ff8a3c').r(236, 74, 64, 4, O);
  p.okvir(248, 56, 34, 18, '#d8432f', O).r(250, 58, 3, 12, '#ff8a62').r(244, 60, 4, 3, O).r(282, 60, 4, 3, O).r(247, 54, 36, 3, O);
  p.krug(262, 46, 3, '#ffe9cc').krug(268, 38, 4, '#ffe9cc');
}

/** Stol s kariranim stolnjakom; crta se ispred Mate i bake. */
export function nacrtajStol(p: Platno): void {
  p.r(0, 0, 320, 64, O).r(0, 1, 320, 63, '#fff1d0');
  for (let y = 1; y < 64; y += 8) for (let x = y % 16 === 1 ? 0 : 8; x < 320; x += 16) p.r(x, y, 8, 8, '#e8705f');
  p.r(0, 13, 320, 1, '#c9545a');
}

/** Tanjur: tri veličine, a u svakoj četiri razine čobanca. */
export function nacrtajTanjur(p: Platno, kadar: number): void {
  const pola = [17, 26, 38][Math.floor(kadar / 4)]!;
  const puno = kadar % 4;
  p.trapez(40 - pola, pola * 2, 40 - pola * 0.6, pola * 1.2, 8, 9, O);
  p.trapez(41 - pola, pola * 2 - 2, 41 - pola * 0.6, pola * 1.2 - 2, 9, 7, '#fffaf0');
  p.r(40 - pola, 6, pola * 2, 3, O).r(41 - pola, 7, pola * 2 - 2, 1, '#cdd2ea');
  if (!puno) return;
  const w = pola - 4;
  p.r(40 - w, 7 - puno, w * 2, puno, '#c2452f').r(40 - w + 3, 6 - puno, w * 2 - 6, 1, '#c2452f');
  for (let x = 42 - w; x < 38 + w; x += 7) p.r(x, 6 - puno, 3, 2, x % 2 ? '#ffb35c' : '#7d432f');
}

/** Žlica: kadar 0 puna, kadar 1 prazna. */
export function nacrtajZlicu(p: Platno, kadar: number): void {
  p.r(5, 12, 3, 13, O).r(6, 12, 1, 12, '#d9cfe0').krug(6, 7, 6, O).krug(6, 7, 5, '#d9cfe0').krug(6, 7, 3, '#a79fc0');
  if (kadar === 0) p.krug(6, 6, 4, '#c2452f').r(4, 4, 3, 2, '#ffb35c').r(7, 7, 2, 2, '#7d432f');
}
