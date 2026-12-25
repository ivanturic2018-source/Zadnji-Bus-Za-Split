import { OSNOVNE, SLAVONIJA as S } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;

/* ---------- Slojevi pozadine ---------- */

function vodotoranj(p: Platno, x: number, dno: number): void {
  // Stup se širi u čašu na vrhu.
  p.trapez(x - 5, 10, x - 6, 12, dno - 32, 32, S.cigla);
  p.trapez(x - 13, 26, x - 5, 10, dno - 40, 8, S.cigla);
  p.r(x - 13, dno - 54, 26, 14, S.cigla);
  p.r(x - 14, dno - 56, 28, 2, S.ciglaTamna).r(x - 10, dno - 58, 20, 2, S.ciglaTamna);
  // Svjetlo zalaska slijeva, sjena zdesna
  p.r(x - 13, dno - 54, 4, 14, S.ciglaSvijetla).r(x - 5, dno - 32, 2, 32, S.ciglaSvijetla);
  p.r(x + 8, dno - 54, 5, 14, S.ciglaTamna).r(x + 3, dno - 32, 2, 32, S.ciglaTamna);
  for (let i = 0; i < 4; i++) p.r(x - 7 + i * 4, dno - 50, 2, 6, S.ciglaTamna);
  for (let i = 0; i < 3; i++) p.r(x - 1, dno - 27 + i * 9, 2, 4, S.ciglaTamna);
}

/** Dunav, druga obala i vodotoranj u daljini. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(11);
  // Druga obala
  for (let x = 0; x < sirina; x += 4) {
    const v = 5 + Math.round(3 * Math.sin(x / 23) + rnd() * 4);
    p.krug(x, 101 - v / 3, v / 1.6, S.sumaDaleka);
  }
  p.r(0, 100, sirina, 5, S.sumaDaleka);

  // Rijeka
  p.r(0, 104, sirina, 24, S.dunav).r(0, 104, sirina, 1, S.dunavSjaj);
  for (let i = 0; i < sirina / 3; i++) {
    const y = 106 + Math.floor(rnd() * 20);
    p.r(rnd() * sirina, y, 3 + rnd() * 9, 1, rnd() < 0.5 ? S.dunavTamni : S.dunavSjaj);
  }
  // Odsjaj sunca
  for (let y = 105; y < 124; y += 2) p.r(201 - 8 + rnd() * 6, y, 6 + rnd() * 10, 1, S.sunce);

  // Naša obala
  for (let x = 0; x < sirina; x += 5) {
    p.krug(x, 121 - rnd() * 2, 3 + rnd() * 3, S.sumaSrednja);
  }
  p.r(0, 121, sirina, 59, S.sumaSrednja);
  vodotoranj(p, 201, 119);
  for (let x = 184; x < 222; x += 5) p.krug(x, 119, 3 + rnd() * 2, S.sumaSrednja);

  // Mala barka
  p.trapez(318, 24, 322, 16, 112, 4, O).r(319, 112, 22, 1, '#fff1d0').r(329, 102, 1, 10, O);
  p.trapez(330, 1, 330, 9, 103, 7, '#fff1d0');
}

export function kucica(p: Platno, x: number, dno: number, w: number, zid: string): void {
  p.okvir(x, dno - 13, w, 14, zid, O);
  p.trapez(x + 3, w - 6, x - 2, w + 4, dno - 21, 9, O);
  p.trapez(x + 4, w - 8, x - 1, w + 2, dno - 20, 7, OSNOVNE.krov);
  p.r(x - 1, dno - 14, w + 2, 1, OSNOVNE.krovTamni);
  for (let i = x + 4; i < x + w - 5; i += 7) p.okvir(i, dno - 10, 4, 5, '#ffe58a', O);
}

export function jablan(p: Platno, x: number, dno: number, h: number): void {
  p.r(x - 1, dno - 6, 2, 6, '#6b4433');
  for (let i = 0; i < h; i++) {
    const w = Math.round(1 + 3.2 * Math.sin((Math.PI * (i + 2)) / (h + 3)));
    p.r(x - w, dno - 5 - h + i, w * 2, 1, S.travaTamna).r(x - w, dno - 5 - h + i, w, 1, S.trava);
  }
}

/** Žitna polja, kuće s crvenim krovovima i jablani. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(5);
  const brijeg = (x: number) => Math.round(124 + 4 * Math.sin(x / 47) + 2 * Math.sin(x / 19));

  for (const x of [22, 34, 176, 306, 316, 326, 470, 610, 622, 690]) {
    jablan(p, x, brijeg(x) + 2, 20 + rnd() * 10);
  }

  // Crkva i selo oko nje
  const cx = 248;
  p.okvir(cx, brijeg(cx) - 28, 11, 32, '#fff1d0', O).okvir(cx + 3, brijeg(cx) - 22, 5, 7, '#6b5f86', O);
  p.trapez(cx + 5, 1, cx - 1, 13, brijeg(cx) - 44, 17, O).trapez(cx + 5, 1, cx + 1, 9, brijeg(cx) - 41, 13, OSNOVNE.krov);
  p.r(cx + 5, brijeg(cx) - 50, 1, 6, O).r(cx + 4, brijeg(cx) - 48, 3, 1, O);
  const zidovi = ['#fff1d0', '#ffd98c', '#f7b7a0', '#cfe3d2'];
  [6, 60, 96, 210, 272, 352, 392, 520, 556, 648].forEach((x, i) => {
    kucica(p, x, brijeg(x + 10) + 3, 20 + (i % 3) * 4, zidovi[i % 4]!);
  });

  // Polja: svaki stupac piksela prati brijeg
  for (let x = 0; x < sirina; x++) {
    const y = brijeg(x);
    const zito = Math.sin(x / 61 + 1) > -0.35;
    p.r(x, y, 1, 180 - y, zito ? S.zito : S.trava);
    p.r(x, y, 1, 1, zito ? S.zitoSvijetlo : S.travaSvijetla);
    if (x % 3 === 0) p.r(x, y + 3, 1, 14, zito ? S.zitoTamno : S.travaTamna);
  }
  for (let i = 0; i < sirina; i++) {
    const x = Math.floor(rnd() * sirina);
    p.r(x, brijeg(x) + 2 + rnd() * 14, 1, 2, S.zitoSvijetlo);
  }
}

/** Trava, staza i cesta po kojima se hoda. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(3);
  // Živica i trava iza staze
  for (let x = 0; x < sirina; x += 6) p.krug(x, 140 + rnd() * 2, 3 + rnd() * 2, S.travaTamna);
  p.r(0, 140, sirina, 8, S.trava).r(0, 140, sirina, 1, S.travaSvijetla);
  for (let i = 0; i < sirina / 4; i++) {
    const x = rnd() * sirina;
    p.r(x, 141 + rnd() * 5, 1, 2, rnd() < 0.5 ? S.travaTamna : S.travaSvijetla);
    if (i % 9 === 0) p.r(x, 139 + rnd() * 5, 2, 2, ['#fff1d0', '#e8392f', '#ffd662'][i % 3]!);
  }

  // Staza
  p.r(0, 146, sirina, 9, S.staza).r(0, 146, sirina, 1, S.stazaTamna);
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 148 + rnd() * 6, 2 + rnd() * 2, 1, S.stazaTamna);
  // Rubnjak i cesta
  p.r(0, 155, sirina, 2, '#f3e4d3').r(0, 157, sirina, 1, O);
  p.r(0, 158, sirina, 22, S.asfalt).r(0, 158, sirina, 1, S.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) {
    p.r(rnd() * sirina, 160 + rnd() * 19, 1 + rnd() * 2, 1, rnd() < 0.5 ? S.asfaltTamni : S.asfaltSvijetli);
  }
}

export function nacrtajOblak(p: Platno, broj: number): void {
  const grude: [number, number, number][][] = [
    [[12, 13, 6], [22, 9, 8], [33, 12, 6], [42, 14, 4]],
    [[8, 13, 4], [16, 11, 6], [26, 13, 5]],
  ];
  const oblik = grude[broj]!;
  for (const [x, y, r] of oblik) p.krug(x, y, r, S.oblakSjena);
  for (const [x, y, r] of oblik) p.krug(x, y - 1, r - 1, S.oblak);
  const zadnji = oblik.at(-1)!;
  const lijevo = oblik[0]![0] - oblik[0]![2];
  p.r(lijevo, 16, zadnji[0] + zadnji[2] - lijevo, 2, S.oblakSjena);
}

/* ---------- Predmeti u mjestu ---------- */

/** Mali kolodvor: žuta fasada, crveni krov i sat (kazaljke crta Prizor prema vremenu). */
export function nacrtajKolodvor(p: Platno): void {
  const zid = '#ffcf6b';
  const zidTamni = '#e8a94c';
  p.okvir(6, 26, 94, 40, zid, O).r(7, 60, 92, 5, zidTamni);
  // Krov
  p.trapez(16, 74, 2, 102, 8, 19, O).trapez(17, 72, 4, 98, 9, 16, OSNOVNE.krov);
  p.r(3, 25, 100, 2, OSNOVNE.krovTamni);
  for (let y = 12; y < 24; y += 4) {
    for (let x = 14 - (y - 12) / 2; x < 94 + (y - 12) / 2; x += 6) {
      p.r(x + (y % 8 ? 0 : 3), y, 3, 1, OSNOVNE.krovTamni);
    }
  }
  // Zabat sa satom
  p.trapez(52, 2, 40, 26, 2, 13, O).trapez(52, 2, 42, 22, 4, 11, zid).r(41, 14, 24, 12, O).r(42, 14, 22, 11, zid);
  p.krug(53, 15, 7, O).krug(53, 15, 5, '#fffaf0');
  // Ploča s imenom
  p.okvir(31, 29, 45, 13, OSNOVNE.ploca, O).tekst('Vukovar', 36, 29, '#fff1d0');
  // Šalter, vrata, prozor
  p.okvir(12, 38, 17, 15, '#9fdce4', O).r(20, 38, 1, 15, O).r(10, 53, 21, 2, O).r(11, 53, 19, 1, '#fff1d0');
  p.linija(14, 49, 18, 41, '#e9fbff');
  p.okvir(44, 44, 18, 22, '#3f9a72', O).okvir(47, 47, 5, 8, '#9fdce4', O).okvir(54, 47, 5, 8, '#9fdce4', O);
  p.r(58, 58, 2, 1, '#ffc247');
  p.okvir(77, 38, 17, 15, '#9fdce4', O).r(85, 38, 1, 15, O).r(75, 53, 21, 2, O).r(76, 53, 19, 1, '#fff1d0');
  // Cvijeće na prozoru
  for (let i = 0; i < 5; i++) p.r(77 + i * 4, 51, 2, 2, i % 2 ? '#e8392f' : '#ff8fa8');
}

/** Kuća tete Kate, s kulenima koji se suše na trijemu. */
export function nacrtajKucuKate(p: Platno): void {
  const zid = '#fffaf0';
  p.okvir(6, 30, 110, 38, zid, O).r(7, 60, 108, 7, '#6fa8c9');
  // Krov i dimnjak
  p.okvir(90, 2, 9, 16, '#d98a5b', O).r(89, 1, 11, 3, O);
  p.trapez(14, 94, 0, 122, 10, 21, O).trapez(15, 92, 2, 118, 11, 18, OSNOVNE.krov);
  p.r(1, 29, 120, 2, OSNOVNE.krovTamni);
  for (let y = 14; y < 28; y += 4) {
    const pola = (y - 11) * 0.7;
    for (let x = 16 - pola; x < 106 + pola; x += 6) p.r(x + (y % 8 ? 3 : 0), y, 3, 1, OSNOVNE.krovTamni);
  }
  // Trijem sa stupovima
  p.r(66, 32, 48, 28, '#c9b7cf').r(66, 32, 48, 3, '#8f7d9e');
  for (const x of [66, 88, 110]) p.okvir(x, 32, 5, 35, zid, O);
  // Prozori sa zelenim kapcima
  for (const x of [14, 40]) {
    p.okvir(x + 5, 37, 12, 15, '#9fdce4', O).r(x + 10, 37, 1, 15, O).r(x + 5, 43, 12, 1, O);
    p.okvir(x, 36, 6, 17, '#3f9a72', O).okvir(x + 16, 36, 6, 17, '#3f9a72', O);
    for (let i = 0; i < 6; i++) p.r(x + 4 + i * 2, 51 + (i % 2), 2, 2, i % 2 ? '#e8392f' : '#4b8a45');
  }
  // Vrata na trijemu
  p.okvir(74, 42, 12, 24, '#a5623f', O).okvir(77, 45, 6, 7, '#ffe58a', O).r(83, 56, 1, 2, '#ffc247');
  // Kuleni i paprike na konopu
  p.r(93, 36, 17, 1, O);
  for (let i = 0; i < 3; i++) p.okvir(94 + i * 5, 37, 4, 9 + (i % 2) * 2, '#a82a2f', O).r(95 + i * 5, 38, 1, 5, '#dc5642');
}

export function nacrtajOgradu(p: Platno): void {
  p.r(0, 6, 64, 4, O).r(0, 7, 64, 2, '#fff1d0').r(0, 13, 64, 4, O).r(0, 14, 64, 2, '#fff1d0');
  for (let x = 2; x < 64; x += 10) {
    p.okvir(x, 1, 6, 20, '#fff1d0', O).r(x + 4, 3, 1, 17, '#e0b9a0').r(x + 1, 0, 4, 1, O);
  }
}

export function nacrtajBalu(p: Platno): void {
  p.krug(13, 13, 13, O).krug(13, 13, 12, S.zito);
  p.krug(13, 13, 9, S.zitoTamno).krug(13, 13, 8, S.zitoSvijetlo);
  p.krug(13, 13, 5, S.zitoTamno).krug(13, 13, 4, S.zito).krug(13, 13, 1, S.zitoTamno);
}

/** Prikolica djeda Marijana, uvijek puna sijena. */
export function nacrtajPrikolicu(p: Platno): void {
  // Sijeno
  p.r(3, 4, 38, 16, O).r(1, 8, 42, 12, O).r(4, 5, 36, 14, S.zito).r(2, 9, 40, 10, S.zito);
  const rnd = sijac(9);
  for (let i = 0; i < 46; i++) {
    p.r(3 + rnd() * 34, 6 + rnd() * 12, 2 + rnd() * 3, 1, rnd() < 0.5 ? S.zitoSvijetlo : S.zitoTamno);
  }
  // Sanduk, ruda i kotači
  p.okvir(0, 17, 44, 10, '#a5623f', O).r(1, 21, 42, 1, '#7d432f').r(1, 18, 42, 1, '#d98a5b').r(43, 23, 6, 3, O);
  for (const x of [10, 33]) p.krug(x, 28, 6, O).krug(x, 28, 3, '#ffc247').krug(x, 28, 1, O);
}

/** Automat za kavu ispred kolodvora. */
export function nacrtajAutomat(p: Platno): void {
  p.okvir(0, 0, 18, 31, '#a5623f', O).r(1, 1, 16, 2, '#d98a5b').r(1, 28, 16, 2, '#7d432f');
  p.okvir(2, 4, 14, 10, '#fff1d0', O);
  // Šalica s parom
  p.r(6, 8, 6, 4, '#7d432f').r(12, 9, 1, 2, '#7d432f').r(7, 5, 1, 2, '#d9b89a').r(10, 6, 1, 1, '#d9b89a');
  p.okvir(3, 17, 8, 8, O, O).r(5, 21, 4, 3, '#fffaf0').r(13, 17, 2, 2, '#ffc247').r(13, 20, 2, 1, '#8fd04f').r(13, 23, 2, 2, O);
  p.r(1, 31, 3, 1, O).r(14, 31, 3, 1, O);
}

/** Košara s jajima. */
export function nacrtajKosaru(p: Platno): void {
  p.r(3, 0, 8, 1, O).r(2, 1, 1, 5, O).r(11, 1, 1, 5, O);
  p.krug(4, 5, 2, '#fffaf0').krug(9, 5, 2, '#f7dcc4').krug(7, 4, 2, '#fffaf0');
  p.trapez(0, 14, 2, 10, 6, 6, O).trapez(1, 12, 3, 8, 7, 4, '#d98a5b').r(2, 8, 10, 1, '#a5623f');
}

/** Odsjaj u travi iznad skrivenog suvenira. */
export function nacrtajSjaj(p: Platno, broj: number): void {
  const krak = [0, 1, 3][broj]!;
  if (broj === 0) return;
  p.r(4 - krak, 4, krak * 2 + 1, 1, '#fff6c9').r(4, 4 - krak, 1, krak * 2 + 1, '#fff6c9').r(4, 4, 1, 1, '#ffffff');
}

/** Mala vučedolska golubica, na tri noge i s bijelim urezima. */
export function nacrtajGolubicu(p: Platno): void {
  const glina = '#5a3f4c';
  const svijetla = '#7d5c66';
  p.r(0, 0, 32, 32, '#f7b7a0').r(0, 25, 32, 7, '#d98a5b').krug(16, 14, 12, '#ffd9b8');
  // Noge
  for (const x of [10, 15, 20]) p.r(x, 22, 4, 7, O).r(x + 1, 22, 2, 6, glina);
  // Tijelo i rep
  p.krug(15, 18, 8, O).trapez(3, 5, 6, 8, 12, 8, O).krug(15, 18, 7, glina).trapez(4, 3, 7, 6, 13, 6, glina);
  p.r(12, 12, 6, 1, svijetla).r(10, 13, 4, 1, svijetla);
  // Vrat i glava s krijestom
  p.r(17, 7, 8, 11, O).krug(21, 7, 4, O).r(18, 8, 6, 9, glina).krug(21, 7, 3, glina).r(24, 7, 4, 3, O).r(24, 8, 3, 1, glina);
  p.r(15, 3, 6, 4, O).r(16, 4, 4, 2, glina).r(22, 6, 1, 1, '#fff1d0');
  // Bijeli urezi
  p.r(18, 12, 6, 1, '#fff1d0').r(18, 14, 6, 1, '#fff1d0');
  for (let x = 9; x < 21; x += 3) p.r(x, 18, 2, 1, '#fff1d0').r(x + 1, 20, 2, 1, '#fff1d0');
  p.r(11, 16, 9, 1, '#fff1d0');
}

export function nacrtajKlupu(p: Platno): void {
  p.okvir(0, 0, 30, 5, '#d98a5b', O).okvir(0, 7, 30, 4, '#d98a5b', O);
  p.r(3, 4, 2, 12, O).r(25, 4, 2, 12, O);
}

export function nacrtajPutokaz(p: Platno): void {
  p.r(23, 16, 4, 28, O).r(24, 16, 2, 28, '#d9cfe0');
  p.r(0, 0, 50, 17, O).trapez(49, 1, 49, 8, 0, 9, O).trapez(49, 8, 49, 1, 8, 9, O);
  p.r(1, 1, 48, 15, '#ffd23f').trapez(49, 1, 49, 6, 2, 7, '#ffd23f').trapez(49, 6, 49, 1, 8, 7, '#ffd23f');
  p.tekst('Osijek 35', 5, 2, O);
}

export function nacrtajStablo(p: Platno): void {
  p.r(20, 34, 8, 28, O).r(21, 34, 6, 28, '#8a5232').r(21, 34, 2, 28, '#b0714a');
  const krosnja: [number, number, number][] = [[13, 25, 12], [35, 25, 12], [24, 14, 13], [24, 28, 13]];
  for (const [x, y, r] of krosnja) p.krug(x, y, r, O);
  for (const [x, y, r] of krosnja) p.krug(x, y, r - 1, S.travaTamna);
  for (const [x, y, r] of krosnja) p.krug(x - 2, y - 2, r - 4, S.trava);
  p.krug(20, 9, 5, S.travaSvijetla).krug(9, 20, 4, S.travaSvijetla);
  // Šljive
  for (const [x, y] of [[10, 29], [19, 24], [30, 18], [36, 28], [27, 32], [16, 14]]) p.krug(x!, y!, 1, '#6b3fa0');
}
