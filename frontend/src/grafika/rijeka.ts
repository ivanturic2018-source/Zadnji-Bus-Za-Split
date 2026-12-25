import likovi from '../podaci/likovi.json';
import mjesta from '../podaci/mjesta.json';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
/** Sve je mokro sivo; boje imaju samo dizalice, kišobrani i kontejneri. */
const R = {
  magla: '#b4bfcc',
  brdo: '#8796ab',
  brdoBlize: '#73839b',
  more: '#94a6b8',
  moreTamno: '#8295a9',
  fasada: ['#cbbfae', '#b9bcc4', '#c9b0a6', '#aeb9b4'],
  krov: '#7d5a66',
  prozor: '#5d6b82',
  ploca: '#8f9bb0',
  plocaTamna: '#7a879e',
  plocaSjaj: '#c4cedb',
  asfalt: '#4c5870',
  asfaltTamni: '#3f4a61',
  lokva: '#8ea2ba',
  lokvaSjaj: '#c9d6e3',
};
const JAKE = { narancasta: '#f2a33a', crvena: '#e0483e', tirkizna: '#2fa39a', zuta: '#f4c63d', plava: '#3f6cb8' };
const MAGLA = '#d5dde655';

/* ---------- Slojevi pozadine ---------- */

/** Lučka dizalica u daljini; jedina jasna boja u magli. */
function dalekaDizalica(p: Platno, x: number, dno: number, boja: string): void {
  p.r(x, dno - 40, 3, 40, boja).r(x + 14, dno - 40, 3, 40, boja).r(x - 2, dno - 42, 22, 4, boja);
  p.r(x + 5, dno - 58, 4, 18, boja).linija(x + 7, dno - 57, x + 40, dno - 66, boja).linija(x + 7, dno - 56, x + 40, dno - 65, boja);
  p.linija(x + 7, dno - 58, x - 8, dno - 52, boja).r(x + 36, dno - 64, 1, 20, O);
}

/** Trsat na brdu, luka i dugački lukobran. More se samo nazire. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(84 - 20 * Math.exp(-(((x - 118) / 62) ** 2)) + 4 * Math.sin(x / 37) + 2 * Math.sin(x / 11));
    p.r(x, y, 1, 60, R.brdo);
    const blize = Math.round(102 + 3 * Math.sin(x / 26 + 2));
    if (x < 230) p.r(x, blize, 1, 40, R.brdoBlize);
  }
  // Trsatska gradina
  const t = '#9ca9bb';
  p.r(98, 54, 40, 12, t).r(94, 48, 9, 18, t).r(118, 42, 10, 24, t).r(134, 50, 8, 16, t);
  for (let x = 118; x < 128; x += 4) p.r(x, 40, 2, 2, t);
  p.r(122, 47, 2, 4, R.brdo).r(104, 58, 3, 5, R.brdo).r(112, 58, 3, 5, R.brdo);
  // More u magli i lukobran sa svjetionikom
  p.r(230, 104, sirina - 230, 40, R.more).r(230, 104, sirina - 230, 1, R.magla);
  const rnd = sijac(201);
  for (let i = 0; i < 60; i++) p.r(230 + rnd() * (sirina - 230), 107 + rnd() * 26, 4 + rnd() * 10, 1, R.moreTamno);
  p.r(262, 110, 218, 4, '#7f8ca0').r(262, 110, 218, 1, '#a9b5c4').r(300, 98, 5, 12, '#c9d2dc').r(299, 96, 7, 3, JAKE.crvena);
  dalekaDizalica(p, 356, 118, '#d9984c');
  dalekaDizalica(p, 408, 120, '#4c9a96');
  for (const y of [66, 82, 97, 112]) p.r(0, y, sirina, 5, MAGLA);
}

function procelje(p: Platno, x: number, w: number, h: number, boja: string, rnd: () => number): void {
  const y = 142 - h;
  p.trapez(x + 5, w - 10, x - 1, w + 2, y - 8, 9, O).trapez(x + 6, w - 12, x, w, y - 7, 7, R.krov);
  p.okvir(x, y, w, h + 2, boja, O).r(x + 1, y + 1, w - 2, 1, '#ffffff55').r(x, y + 15, w, 1, O);
  for (let py = y + 5; py < 122; py += 14) {
    for (let px = x + 6; px < x + w - 7; px += 11) {
      p.okvir(px, py, 6, 8, rnd() < 0.25 ? '#ffe6a3' : R.prozor, O).r(px - 1, py + 8, 8, 1, '#ffffff66');
    }
  }
}

/** Lijevo Korzo, desno skladišta i šareni kontejneri uz vodu. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(202);
  for (let x = -8, i = 0; x < 420; i++) {
    const w = 40 + Math.floor(rnd() * 16);
    procelje(p, x, w, 46 + Math.floor(rnd() * 18), R.fasada[i % 4]!, rnd);
    // Tende nad izlozima
    const tenda = [JAKE.crvena, JAKE.tirkizna, JAKE.zuta][i % 3]!;
    p.r(x + 4, 126, w - 8, 6, O);
    for (let t = x + 5; t < x + w - 6; t += 6) p.r(t, 127, 3, 4, tenda).r(t + 3, 127, 3, 4, '#fff1d0');
    p.okvir(x + 6, 132, w - 12, 10, '#ffe6a3', O);
    x += w + 2;
  }
  p.r(430, 112, sirina - 430, 32, R.more).r(430, 112, sirina - 430, 1, R.magla);
  for (let i = 0; i < 40; i++) p.r(430 + rnd() * (sirina - 430), 115 + rnd() * 22, 4 + rnd() * 9, 1, R.moreTamno);
  // Kontejneri, složeni kako je kome došlo
  const boje = [JAKE.narancasta, JAKE.tirkizna, JAKE.crvena, JAKE.plava, JAKE.zuta];
  for (const [x, katova] of [[450, 2], [484, 3], [518, 1], [586, 3], [620, 2], [676, 2]] as const) {
    for (let k = 0; k < katova; k++) {
      const boja = boje[Math.floor(rnd() * 5)]!;
      p.okvir(x, 128 - k * 13, 33, 14, boja, O);
      for (let r = x + 4; r < x + 31; r += 4) p.r(r, 130 - k * 13, 1, 10, '#00000033');
    }
  }
  for (const y of [108, 122]) p.r(0, y, sirina, 4, '#d5dde633');
  p.r(0, 142, sirina, 38, R.plocaTamna);
}

/** Mokre ploče Korza i cesta s lokvama; u lokvama se zrcali nebo. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(203);
  p.r(0, 141, sirina, 14, R.ploca).r(0, 141, sirina, 1, R.plocaSjaj);
  for (let y = 145; y < 155; y += 4) {
    p.r(0, y, sirina, 1, R.plocaTamna);
    for (let x = y % 8 === 1 ? 0 : 11; x < sirina; x += 22) p.r(x, y, 1, 4, R.plocaTamna);
  }
  for (let i = 0; i < sirina / 9; i++) p.r(rnd() * sirina, 143 + rnd() * 11, 4 + rnd() * 10, 1, R.plocaSjaj);
  p.r(0, 155, sirina, 2, '#c9d2dc').r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, R.asfalt).r(0, 158, sirina, 1, R.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) {
    p.r(rnd() * sirina, 160 + rnd() * 19, 2 + rnd() * 5, 1, rnd() < 0.5 ? R.asfaltTamni : '#5d6b86');
  }
  for (const [x, w] of mjesta.rijeka.lokve as [number, number][]) {
    p.r(x + 4, 158, w - 8, 14, R.lokva).r(x, 160, w, 9, R.lokva).r(x + 8, 172, w - 20, 1, R.lokva);
    p.r(x + 9, 162, w / 3, 1, R.lokvaSjaj).r(x + w / 2, 168, w / 4, 1, R.lokvaSjaj).r(x + 5, 170, 8, 1, R.asfaltTamni);
  }
}

/* ---------- Obala u magli, za vožnju ---------- */

const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/** More koje se samo nazire; prvi pravi pogled na njega ostaje za Zadar. */
export function nacrtajKvarnerDaleko(p: Platno): void {
  p.r(0, 96, KRUG, 84, R.more);
  for (let x = 0; x < KRUG; x++) {
    const h = Math.max(0, 8 * val(x, 1, 1) + 3 * val(x, 5) - 1);
    if (h > 0) p.r(x, 98 - h, 1, h + 1, '#a3b0c0');
  }
  const rnd = sijac(204);
  for (let i = 0; i < 70; i++) p.r(rnd() * (KRUG - 14), 102 + rnd() * 30, 4 + rnd() * 10, 1, R.moreTamno);
  for (const y of [88, 98, 108, 119]) p.r(0, y, KRUG, 8, '#d5dde677');
}

/** Kamen, makija i zidić uz cestu. */
export function nacrtajKvarnerSredinu(p: Platno): void {
  const rnd = sijac(205);
  for (let x = 0; x < KRUG; x++) {
    const y = Math.round(131 + 3 * val(x, 3) + 2 * val(x, 8, 1));
    p.r(x, y, 1, 180 - y, '#8d99a4').r(x, y, 1, 1, '#c9d2dc');
  }
  for (let i = 0; i < 46; i++) p.krug(4 + rnd() * (KRUG - 8), 133 + rnd() * 4, 3 + rnd() * 3, rnd() < 0.5 ? '#5f7f72' : '#73907c');
  for (let x = 0; x < KRUG; x += 12) p.okvir(x, 135, 12, 5, '#b9bcc4', '#8d99a4');
}

/** Prekrižena tabla na izlazu iz grada; kiša se drži propisa. */
export function nacrtajTablu(p: Platno): void {
  p.r(9, 18, 3, 26, O).r(40, 18, 3, 26, O).r(10, 18, 1, 26, '#c9d2dc').r(41, 18, 1, 26, '#c9d2dc');
  p.okvir(0, 0, 52, 20, JAKE.zuta, O).r(2, 2, 48, 1, '#ffe9a0').tekst('Rijeka', 11, 4, O).linija(3, 17, 48, 2, JAKE.crvena).linija(3, 18, 48, 3, JAKE.crvena);
}

/* ---------- Predmeti na Korzu i u luci ---------- */

/** Gradski toranj sa satom; kazaljke crta Prizor. */
export function nacrtajToranj(p: Platno): void {
  const zid = '#e0c06a';
  p.okvir(2, 58, 44, 56, zid, O).r(36, 59, 9, 54, '#c4a050').r(2, 82, 44, 2, O);
  // Prolaz
  p.krug(24, 96, 10, O).r(14, 96, 21, 18, O).krug(24, 96, 8, '#5d6b82').r(16, 96, 17, 18, '#5d6b82').r(20, 100, 9, 14, '#7a879e');
  p.okvir(8, 64, 8, 12, R.prozor, O).okvir(32, 64, 8, 12, R.prozor, O).okvir(18, 62, 12, 14, '#cbbfae', O).r(23, 65, 2, 8, JAKE.crvena);
  // Sat
  p.okvir(8, 28, 32, 31, zid, O).r(32, 29, 7, 29, '#c4a050').krug(24, 42, 9, O).krug(24, 42, 7, '#fffaf0');
  for (const [x, y] of [[24, 36], [24, 48], [18, 42], [30, 42]] as const) p.r(x, y, 1, 1, O);
  // Kupola
  p.r(6, 25, 36, 4, O).r(7, 26, 34, 2, '#c9d2dc').okvir(14, 15, 20, 11, zid, O);
  p.krug(24, 13, 9, O).krug(24, 13, 8, '#4f8f86').r(18, 8, 3, 6, '#76b0a4').r(14, 15, 21, 1, O).r(24, 0, 1, 5, O).r(22, 2, 5, 1, O);
}

/** Tržnica: tende, riba i povrće. */
export function nacrtajTrznicu(p: Platno): void {
  for (const [x, boja] of [[0, JAKE.crvena], [38, JAKE.tirkizna]] as const) {
    p.r(x + 3, 12, 2, 38, O).r(x + 31, 12, 2, 38, O).trapez(x + 4, 28, x, 36, 0, 13, O);
    for (let i = 0; i < 6; i++) p.trapez(x + 5 + i * 4.4, 4.4, x + 1 + i * 5.7, 5.7, 1, 11, i % 2 ? '#fff1d0' : boja);
    p.okvir(x + 1, 30, 34, 20, '#a5623f', O).r(x + 2, 31, 32, 2, '#d98a5b').r(x + 2, 41, 32, 1, '#7d432f');
  }
  for (let i = 0; i < 5; i++) p.r(4 + i * 6, 26, 5, 3, O).r(5 + i * 6, 27, 4, 1, '#c9d8e6');
  for (let i = 0; i < 5; i++) p.krug(43 + i * 6, 27, 2, [JAKE.narancasta, '#74b345', JAKE.crvena][i % 3]!);
}

/** Dva stola s kišobranima; nitko ne sjedi, ali svi tvrde da će sad. */
export function nacrtajKisobrane(p: Platno): void {
  for (const [x, boja] of [[0, JAKE.zuta], [30, JAKE.crvena]] as const) {
    p.r(x + 14, 8, 2, 34, O).trapez(x + 13, 4, x, 30, 1, 11, O).trapez(x + 14, 2, x + 2, 26, 2, 9, boja);
    p.trapez(x + 14, 1, x + 11, 8, 2, 9, '#fff1d0').okvir(x + 6, 28, 18, 3, '#d9e0ec', O);
  }
}

/** Šetači u kratkim rukavima i sa sunčanim naočalama. Kiše nema, jer su tako odlučili. */
export function nacrtajSetace(p: Platno): void {
  const osoba = (dio: Partial<Izgled>): Izgled => ({
    koza: '#f3b98a', kosa: '#7d432f', frizura: 'kratka', gore: '#f4c63d', dolje: '#fff1d0', pozadina: '#000000', kratke: true, ...dio,
  });
  p.pomaknuto(0, 0, (q) => nacrtajOsobu(q, osoba({ pokrivalo: 'slamnati' }), 0));
  p.pomaknuto(18, 0, (q) => nacrtajOsobu(q, osoba({ kosa: '#33233f', frizura: 'duga', gore: '#ff8fa8', dolje: '#2fa39a', suknja: true }), 0));
  for (const x of [8, 26]) p.r(x, 5, 5, 2, O);
  p.r(14, 13, 2, 4, '#d98a5b').krug(15, 11, 2, '#ffd9e6');
}

/** Dva zvončara iz pozadine; treći razgovara. */
export function nacrtajZvoncare(p: Platno): void {
  const izgled = likovi.zvoncar.izgled as Izgled;
  p.pomaknuto(0, 1, (q) => nacrtajOsobu(q, { ...izgled, koza: '#e8a273' }, 0));
  p.zrcaljeno(17, 0, 16, (q) => nacrtajOsobu(q, { ...izgled, bojaPokrivala: '#8a5232' }, 0));
}

/** Zvona koja treba držati, a ne zazvoniti. */
export function nacrtajZvona(p: Platno): void {
  for (const [x, y] of [[0, 2], [8, 0], [15, 3]] as const) {
    p.r(x + 2, y, 3, 2, O).trapez(x + 1, 5, x, 7, y + 2, 8, O).trapez(x + 2, 3, x + 1, 5, y + 3, 5, JAKE.zuta).r(x + 1, y + 8, 5, 1, '#a8651f').r(x + 3, y + 10, 1, 2, O);
  }
}

/** Skladište s kavom: vreće čekaju na red. */
export function nacrtajSkladiste(p: Platno): void {
  p.trapez(6, 68, 0, 80, 0, 11, O).trapez(7, 66, 2, 76, 1, 9, R.krov).okvir(3, 10, 74, 44, '#a9a0a0', O).r(4, 11, 72, 1, '#ffffff55');
  p.okvir(14, 22, 30, 32, '#4c5870', O).okvir(52, 20, 16, 12, '#ffe6a3', O).r(60, 20, 1, 12, O).tekst('Kava', 18, 9, O);
  for (const [x, y] of [[16, 45], [26, 45], [21, 38]] as const) p.okvir(x, y, 12, 9, '#d9b98c', O).r(x + 4, y + 3, 3, 2, '#7d432f');
}

/** Portalna dizalica; u kabini sjedi Berto i gleda sve s visine. */
export function nacrtajDizalicu(p: Platno): void {
  const b = JAKE.narancasta;
  const s = '#c9772a';
  for (const x of [12, 78]) p.okvir(x, 52, 8, 68, b, O).r(x + 5, 53, 2, 66, s).r(x - 3, 116, 14, 4, O);
  p.linija(20, 116, 78, 60, O).linija(20, 60, 78, 116, O).okvir(6, 46, 88, 9, b, O).r(7, 52, 86, 2, s);
  // Kabina s otvorenim prozorom, u kojem se Berto vidi do pojasa
  p.okvir(36, 22, 32, 25, b, O).okvir(41, 24, 22, 16, '#c4dbe8', O).r(37, 41, 30, 1, s);
  // Toranj i ruka
  p.okvir(70, 6, 8, 41, b, O);
  for (let y = 10; y < 44; y += 8) p.linija(71, y, 76, y + 6, O);
  p.r(0, 4, 110, 5, O).r(1, 5, 108, 3, b);
  for (let x = 4; x < 106; x += 8) p.r(x, 5, 1, 3, s);
  p.linija(74, 0, 6, 5, O).linija(74, 0, 106, 5, O).r(10, 8, 1, 26, O).r(8, 33, 5, 3, O).r(8, 36, 1, 3, O).r(12, 35, 1, 3, O);
}

/** Motor none Nevije. Kočnica postoji, ali nitko je ne spominje. */
export const MOTOR = { sirina: 54, visina: 32 };
export const PRIKOLICA = { sirina: 46, visina: 24 };

export function nacrtajMotor(p: Platno): void {
  for (const x of [9, 44]) p.krug(x, 23, 8, O).krug(x, 23, 6, '#8d83a3').krug(x, 23, 5, '#d9cfe0').krug(x, 23, 2, O);
  p.linija(44, 22, 38, 6, O).linija(45, 22, 39, 6, O).r(33, 4, 8, 2, O).krug(42, 10, 3, O).krug(42, 10, 2, '#fff6c9');
  p.r(12, 14, 26, 8, O).r(13, 15, 24, 6, JAKE.crvena).trapez(24, 12, 22, 16, 9, 6, O).trapez(25, 10, 23, 14, 10, 5, JAKE.crvena).r(26, 10, 6, 1, '#ff8a7a');
  p.r(8, 11, 16, 4, O).r(9, 11, 14, 2, '#7d432f').okvir(18, 21, 13, 6, '#8d83a3', O).r(2, 24, 18, 2, O).r(2, 24, 10, 1, '#d9cfe0');
}

/** Prikolica u kojoj sjedi Mate; ona je i zadnji teret u "Dizalici". */
export function nacrtajPrikolicu(p: Platno): void {
  p.r(0, 3, 40, 14, O).r(2, 17, 34, 2, O).r(1, 4, 38, 12, JAKE.tirkizna).r(1, 4, 38, 2, '#6fd0c4').r(1, 12, 38, 1, '#fff1d0');
  p.r(39, 12, 7, 2, O).krug(18, 18, 6, O).krug(18, 18, 4, '#d9cfe0').krug(18, 18, 1, O);
}

/** Malo zvončarsko zvono. */
export function nacrtajZvono(p: Platno): void {
  p.r(0, 0, 32, 32, '#9fb0c4').r(0, 25, 32, 7, '#7a8ca4').krug(16, 14, 12, '#c9d6e3');
  p.r(11, 2, 11, 5, O).r(13, 4, 7, 3, '#9fb0c4').r(12, 3, 9, 1, '#a5623f');
  p.trapez(11, 11, 7, 19, 7, 18, O).trapez(12, 9, 9, 15, 8, 14, JAKE.zuta).trapez(12, 3, 10, 4, 9, 12, '#ffe9a0').r(8, 22, 17, 2, '#c98a2a');
  p.krug(16, 26, 2, O).r(16, 26, 1, 1, '#c98a2a').r(10, 17, 13, 1, '#c98a2a');
}

/* ---------- Mini igra "Dizalica" ---------- */

/** Visine na kojima teret stoji: paluba broda i obala. */
export const LUKA = { paluba: 134, obala: 146, brodDo: 142, obalaOd: 170, tracnica: 30 };

/** Brod za Singapur lijevo, obala desno, a između njih voda koja sve pamti. */
export function nacrtajLuku(p: Platno): void {
  const rnd = sijac(206);
  p.r(0, 0, 320, 180, '#9aa8ba');
  for (let y = 15; y < 110; y++) p.r(0, y, 320, 1, y < 50 ? '#8e9bb0' : y < 84 ? '#9aa8ba' : '#a9b5c4');
  for (let x = 0; x < 320; x++) {
    const y = Math.round(92 - 12 * Math.exp(-(((x - 250) / 60) ** 2)) + 3 * Math.sin(x / 21));
    p.r(x, y, 1, 40, '#8796ab');
  }
  for (const y of [82, 96]) p.r(0, y, 320, 5, MAGLA);
  p.r(0, 118, 320, 62, '#6f8399').r(0, 118, 320, 1, '#b4bfcc');
  for (let i = 0; i < 90; i++) p.r(rnd() * 320, 121 + rnd() * 58, 5 + rnd() * 12, 1, rnd() < 0.5 ? '#5f7389' : '#8fa3b8');
  // Kontejneri iza obale
  const boje = [JAKE.tirkizna, JAKE.crvena, JAKE.zuta, JAKE.plava];
  for (let i = 0; i < 7; i++) {
    const [x, k] = [176 + (i % 4) * 36, Math.floor(i / 4)];
    p.okvir(x, 132 - k * 14, 35, 15, boje[(i * 3 + k) % 4]!, O);
    for (let r = x + 4; r < x + 33; r += 4) p.r(r, 134 - k * 14, 1, 11, '#00000033');
  }
  // Brod
  p.r(0, LUKA.paluba, 144, 3, O).r(0, LUKA.paluba + 1, 143, 1, '#d9cfe0');
  p.trapez(0, 144, 0, 132, LUKA.paluba + 3, 34, O).trapez(0, 142, 0, 130, LUKA.paluba + 3, 32, '#27407a').trapez(0, 134, 0, 130, 160, 9, JAKE.crvena);
  p.tekst('Singapur', 78, 141, '#fff1d0');
  for (let x = 4; x < 140; x += 14) p.r(x, LUKA.paluba - 6, 1, 6, O);
  p.r(0, LUKA.paluba - 6, 142, 1, '#d9cfe0');
  // Obala
  p.r(LUKA.obalaOd, LUKA.obala, 150, 34, O).r(LUKA.obalaOd + 1, LUKA.obala + 1, 149, 33, '#7a879e').r(LUKA.obalaOd + 1, LUKA.obala + 1, 149, 2, '#c4cedb');
  for (let x = LUKA.obalaOd + 10; x < 320; x += 26) p.r(x, LUKA.obala + 9, 14, 1, '#616e86').r(x - 6, LUKA.obala + 20, 18, 1, '#616e86');
  for (const x of [LUKA.obalaOd + 2, 246]) p.okvir(x, LUKA.obala + 6, 7, 12, '#2a1a38', O);
}

/** Čelični nosač po kojem klizi kolica dizalice. */
export function nacrtajNosac(p: Platno): void {
  p.r(0, 0, 320, 9, O).r(0, 1, 320, 7, JAKE.narancasta).r(0, 6, 320, 1, '#c9772a');
  for (let x = 0; x < 320; x += 12) p.linija(x, 6, x + 6, 2, '#c9772a').linija(x + 6, 2, x + 12, 6, '#c9772a');
}

export function nacrtajKolica(p: Platno): void {
  p.okvir(0, 0, 22, 9, JAKE.zuta, O).r(3, 2, 6, 4, '#c4dbe8').r(10, 9, 2, 2, O);
  for (const x of [3, 16]) p.krug(x + 1, 9, 2, O);
}

export function nacrtajKuku(p: Platno): void {
  p.r(3, 0, 5, 4, O).r(4, 1, 3, 2, JAKE.zuta).r(5, 4, 1, 3, O).r(2, 7, 7, 2, O).r(1, 5, 2, 3, O).r(8, 4, 1, 4, O);
}

/** Tereti redom kojim idu s broda. */
export const TERETI = [
  { sirina: 26, visina: 18 },
  { sirina: 22, visina: 18 },
  { sirina: 34, visina: 24 },
  PRIKOLICA,
];

const CRTEZI_TERETA: ((p: Platno) => void)[] = [
  (p) => {
    for (const [x, y] of [[0, 9], [13, 9], [6, 0]] as const) p.okvir(x, y, 13, 9, '#d9b98c', O).r(x + 5, y + 3, 3, 2, '#7d432f').r(x + 1, y + 1, 10, 1, '#f0d9b0');
  },
  (p) => {
    p.okvir(0, 5, 22, 13, '#a5623f', O).r(1, 9, 20, 1, '#7d432f').r(1, 13, 20, 1, '#7d432f');
    for (let i = 0; i < 5; i++) p.krug(3 + i * 4, 4, 2, O).krug(3 + i * 4, 4, 1, JAKE.narancasta);
  },
  (p) => {
    p.r(0, 2, 34, 13, O).r(1, 3, 32, 6, '#4a3a5e').r(1, 3, 32, 1, '#8a7aa8').r(2, 9, 30, 4, '#fffaf0');
    for (let x = 4; x < 31; x += 3) p.r(x, 9, 1, 2, O);
    for (const x of [3, 16, 29]) p.r(x, 15, 2, 8, O);
    p.r(0, 22, 34, 1, O).linija(6, 2, 24, 0, O);
  },
  nacrtajPrikolicu,
];

export function nacrtajTeret(p: Platno, i: number): void {
  CRTEZI_TERETA[i]!(p);
}
