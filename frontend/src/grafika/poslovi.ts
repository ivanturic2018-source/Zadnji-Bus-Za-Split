import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const DRVO = { svijetlo: '#d9a870', srednje: '#b5834f', tamno: '#8a5f3c', dubina: '#5e4030' };
const SLAMA = { svijetla: '#ffe08a', srednja: '#f2c04a', tamna: '#cf9a32' };

/** Staklo u kojem se čisti prljavština; djeljivo je poljima od 8 piksela. */
export const STAKLO = { x: 56, y: 40, sirina: 208, visina: 80 };
export const MREZA = { stupaca: 4, redaka: 2, polje: { sirina: 48, visina: 48 }, rub: 4 };

/** Kokošinjac iznutra: greda s pet gnijezda i slama po podu. */
export function nacrtajKokosinjac(p: Platno): void {
  p.r(0, 0, 320, 180, DRVO.tamno);
  for (let x = 0; x < 320; x += 20) p.r(x, 0, 19, 150, x % 40 ? DRVO.srednje : '#a87745').r(x + 19, 0, 1, 150, DRVO.dubina);
  const rnd = sijac(1200);
  for (let i = 0; i < 90; i++) p.r(rnd() * 320, 16 + rnd() * 130, 1, 4 + rnd() * 9, DRVO.tamno);
  // Prozorčić kroz koji se vidi večer
  p.okvir(136, 84, 48, 32, '#ffc968', O).r(137, 100, 46, 15, '#f2b632').r(159, 85, 2, 30, O).r(137, 99, 46, 2, O).r(133, 115, 54, 3, O);
  p.r(0, 66, 320, 9, O).r(0, 67, 320, 5, DRVO.svijetlo).r(0, 72, 320, 2, DRVO.srednje);
  for (const x of [22, 78, 134, 190, 246]) {
    p.r(x + 1, 60, 50, 9, O).r(x + 2, 62, 48, 6, SLAMA.srednja);
    for (let i = 0; i < 22; i++) p.r(x + 1 + rnd() * 46, 60 + rnd() * 8, 4, 1, rnd() < 0.5 ? SLAMA.svijetla : SLAMA.tamna);
    p.r(x + 22, 75, 7, 5, O);
  }
  p.r(0, 150, 320, 30, SLAMA.srednja).r(0, 150, 320, 1, O);
  for (let i = 0; i < 260; i++) p.r(rnd() * 320, 152 + rnd() * 27, 3 + rnd() * 5, 1, rnd() < 0.5 ? SLAMA.svijetla : SLAMA.tamna);
}

export function nacrtajJaje(p: Platno): void {
  p.r(2, 0, 3, 9, O).r(1, 1, 5, 7, O).r(0, 3, 7, 4, O).r(2, 1, 3, 7, '#fff4e6').r(1, 3, 5, 4, '#fff4e6').r(4, 5, 2, 2, '#f0c9b8').r(2, 2, 1, 2, '#ffffff');
}

export function nacrtajRazbijenoJaje(p: Platno): void {
  p.r(1, 2, 14, 3, '#fff4e6').r(3, 1, 9, 5, '#fff4e6').r(6, 1, 5, 3, '#ffb63d').r(7, 1, 2, 1, '#ffe27a').r(0, 1, 2, 2, '#f0c9b8').r(14, 3, 2, 2, '#f0c9b8');
}

export function nacrtajSalicu(p: Platno): void {
  p.r(0, 0, 7, 7, O).r(6, 2, 3, 4, O).r(1, 1, 5, 5, '#fffaf0').r(1, 1, 5, 2, '#7a4327').r(6, 3, 2, 2, '#fffaf0');
}

export function nacrtajProlivenu(p: Platno): void {
  p.r(0, 5, 9, 2, '#7a4327').r(2, 4, 5, 1, '#7a4327').r(1, 5, 3, 1, '#a8651f');
}

/** Auto izbliza: krov, vjetrobran, a iza njega vozač i sjedala. */
export function nacrtajSoferku(p: Platno): void {
  p.prijelaz(0, 0, 320, 100, ['#25246a', '#343087', '#6a51b0']);
  p.r(0, 78, 320, 102, '#3a3554').r(0, 78, 320, 1, O);
  for (const [x, boja] of [[8, '#ffc247'], [288, '#6fd0c0']] as const) p.r(x, 44, 24, 34, O).r(x + 2, 46, 20, 14, boja).r(x + 4, 64, 16, 10, '#5c5578');
  const { x, y, sirina: w, visina: h } = STAKLO;
  // Karoserija
  p.trapez(x + 6, w - 12, x - 18, w + 36, y - 16, h + 24, O).trapez(x + 8, w - 16, x - 15, w + 30, y - 14, h + 20, '#d8432f').r(x + 14, y - 12, w - 28, 2, '#ff8a62');
  p.r(24, y + h + 6, 272, 54, O).r(26, y + h + 8, 268, 52, '#d8432f').r(26, y + h + 8, 268, 3, '#ff8a62').r(26, y + h + 34, 268, 2, '#a92c33');
  for (const sx of [34, 256]) p.krug(sx + 15, 158, 12, O).krug(sx + 15, 158, 10, '#fff1d0').krug(sx + 12, 155, 4, '#ffffff');
  p.r(116, 150, 88, 22, O).r(118, 152, 84, 18, '#5c5578');
  for (let i = 0; i < 5; i++) p.r(120, 154 + i * 3, 80, 1, O);
  // Staklo i unutrašnjost
  p.r(x - 2, y - 2, w + 4, h + 4, O).r(x, y, w, h, '#8fd4e8').r(x, y + 46, w, h - 46, '#5f8fa8');
  for (const sx of [x + 28, x + 134]) p.r(sx, y + 26, 46, h - 26, O).r(sx + 2, y + 28, 42, h - 28, '#4a4467').r(sx + 12, y + 16, 22, 14, O).r(sx + 14, y + 18, 18, 12, '#5c5578');
  // Vozač kombija čeka i masažu
  p.krug(x + 157, y + 34, 13, O).krug(x + 157, y + 34, 12, '#e0986a').r(x + 146, y + 21, 23, 8, '#3f6cb8').r(x + 148, y + 38, 18, 4, '#5e3423').r(x + 151, y + 32, 2, 3, O).r(x + 161, y + 32, 2, 3, O);
  p.trapez(x + 140, 34, x + 134, 46, y + 48, h - 48, '#f2b632');
  p.linija(x + 20, y + h - 12, x + 50, y + 8, '#d8f2fb').linija(x + 24, y + h - 12, x + 54, y + 8, '#d8f2fb').linija(x + 34, y + h - 12, x + 64, y + 8, '#d8f2fb');
  for (const [sx, s] of [[x + 40, 1], [x + 130, 1]] as const) p.linija(sx, y + h + 4, sx + 52 * s, y + h - 2, O).linija(sx, y + h + 5, sx + 52 * s, y + h - 1, O);
}

export function nacrtajSpuzvu(p: Platno): void {
  p.r(1, 0, 24, 17, O).r(0, 1, 26, 15, O).r(1, 1, 24, 10, '#ffe03d').r(1, 11, 24, 4, '#74b345').r(1, 1, 24, 1, '#fff6a8');
  for (const [x, y] of [[4, 4], [10, 7], [16, 3], [21, 6], [7, 8], [18, 8]] as const) p.r(x, y, 2, 2, '#dba51c');
  p.krug(3, 15, 2, '#ffffff').krug(22, 14, 2, '#ffffff').krug(12, 16, 1, '#ffffff');
}

export function nacrtajLetak(p: Platno): void {
  p.r(0, 0, 8, 10, O).r(1, 1, 6, 8, '#fffaf0').r(2, 2, 4, 2, '#c9669f').r(2, 5, 4, 1, '#8490a8').r(2, 7, 3, 1, '#8490a8');
}

export function nacrtajVrecu(p: Platno): void {
  p.r(1, 0, 18, 11, O).r(0, 2, 20, 8, O).r(2, 1, 16, 9, '#f3e6cc').r(1, 3, 18, 6, '#f3e6cc').r(2, 8, 16, 2, '#cdb48c').r(16, 2, 2, 7, '#cdb48c').r(7, 3, 6, 4, '#c98a4a').r(8, 4, 4, 2, '#f2c04a');
}

/** Tipka sa strelicom: 0-3 lijevo, desno, gore i dolje, a 4-7 iste, istaknute. */
export function nacrtajStrelicu(p: Platno, kadar: number): void {
  const istaknuta = kadar >= 4;
  const [podloga, rub, znak] = istaknuta ? [OSNOVNE.zlatna, '#fff1d0', O] : [OSNOVNE.ploca, OSNOVNE.plocaSvijetla, OSNOVNE.krema];
  p.r(0, 0, 15, 15, O).r(1, 1, 13, 13, podloga).r(1, 1, 13, 1, rub);
  const smjer = kadar % 4;
  for (let i = 0; i < 4; i++) {
    const [d, w] = [i, 1 + i * 2];
    if (smjer === 0) p.r(3 + d, 7 - i, 1, w, znak);
    else if (smjer === 1) p.r(11 - d, 7 - i, 1, w, znak);
    else if (smjer === 2) p.r(7 - i, 3 + d, w, 1, znak);
    else p.r(7 - i, 11 - d, w, 1, znak);
  }
  if (smjer < 2) p.r(smjer ? 3 : 7, 6, 5, 3, znak);
  else p.r(6, smjer === 2 ? 7 : 3, 3, 5, znak);
}

/** Busen: 0 lijevo, 1 desno, 2 uspravno, 3 polegnuto, 4 pokošeno. */
export function nacrtajBusen(p: Platno, kadar: number): void {
  const [svijetla, srednja, tamna] = ['#b9d65a', '#7fb04a', '#4b8a45'];
  p.r(4, 20, 16, 2, tamna);
  if (kadar === 4) {
    p.r(6, 18, 12, 2, srednja).r(2, 19, 6, 1, svijetla).r(16, 19, 6, 1, svijetla);
    return;
  }
  for (let i = 0; i < 8; i++) {
    const x = 5 + i * 2;
    const boja = [svijetla, srednja, tamna][i % 3]!;
    const vrh: readonly [number, number] =
      kadar === 0 ? [x - 5 - (i % 3), 7 + (i % 4)] : kadar === 1 ? [x + 5 + (i % 3), 7 + (i % 4)] : kadar === 2 ? [x, 1 + (i % 3) * 2] : [x + (i < 4 ? -5 : 5), 16 + (i % 2)];
    p.linija(x, 20, vrh[0], vrh[1], boja).linija(x + 1, 20, vrh[0], vrh[1] + 1, boja);
  }
}

export function nacrtajRajcicu(p: Platno): void {
  p.krug(6, 7, 6, O).krug(6, 7, 5, '#e8392f').r(3, 4, 2, 2, '#ff8a7a').r(8, 9, 2, 2, '#a92c33').r(4, 1, 5, 2, '#4b8a45').r(6, 0, 1, 4, '#4b8a45').r(3, 2, 1, 1, '#4b8a45').r(9, 2, 1, 1, '#4b8a45');
}

export function nacrtajSmokvu(p: Platno): void {
  p.r(5, 0, 3, 5, O).krug(6, 9, 5, O).trapez(4, 5, 1, 11, 3, 6, O).r(6, 1, 1, 4, '#74b345').krug(6, 9, 4, '#7a4a9a').trapez(5, 3, 2, 9, 4, 5, '#7a4a9a').r(4, 7, 1, 4, '#b98ad0').r(8, 8, 1, 5, '#4f2d6b');
}

export function nacrtajGajbu(p: Platno): void {
  p.r(0, 0, 48, 24, O);
  for (let i = 0; i < 3; i++) p.r(1, 1 + i * 8, 46, 6, DRVO.svijetlo).r(1, 5 + i * 8, 46, 2, DRVO.srednje);
  for (const x of [1, 22, 43]) p.r(x, 1, 4, 22, DRVO.tamno);
}

/** Ribarska mreža razapeta na okvir. */
export function nacrtajVelikuMrezu(p: Platno): void {
  const { stupaca, redaka, polje, rub } = MREZA;
  const w = stupaca * polje.sirina + rub * 2;
  const h = redaka * polje.visina + rub * 2;
  p.r(0, 0, w, h, O).r(1, 1, w - 2, h - 2, DRVO.svijetlo).r(rub - 1, rub - 1, w - rub * 2 + 2, h - rub * 2 + 2, O);
  p.r(rub, rub, w - rub * 2, h - rub * 2, '#2f6f9a');
  for (let y = rub; y < h - rub; y++) {
    for (let x = rub; x < w - rub; x++) if ((x + y) % 8 === 0 || (x - y + 800) % 8 === 0) p.r(x, y, 1, 1, '#e8d9b0');
  }
  for (let s = 1; s < stupaca; s++) p.r(rub + s * polje.sirina, rub, 1, h - rub * 2, '#c99b5a');
  for (let r = 1; r < redaka; r++) p.r(rub, rub + r * polje.visina, w - rub * 2, 1, '#c99b5a');
  for (const x of [10, 60, 110, 160]) p.krug(x + 12, 1, 3, O).krug(x + 12, 1, 2, '#ff8a62');
}

export function nacrtajRupuUMrezi(p: Platno): void {
  p.krug(15, 15, 13, '#e8d9b0').krug(15, 15, 11, '#1b2d5c');
  for (const [x, y, dx, dy] of [[4, 10, 6, 3], [25, 8, -5, 4], [9, 26, 3, -5], [23, 24, -4, -5], [15, 3, 1, 6]] as const) p.linija(x, y, x + dx, y + dy, '#e8d9b0');
  p.r(11, 15, 8, 3, '#8fd4e8').r(19, 14, 2, 5, '#8fd4e8').r(12, 15, 1, 1, O);
}

export function nacrtajZakrpu(p: Platno): void {
  p.r(4, 4, 23, 23, O).r(5, 5, 21, 21, '#ffc247').r(5, 5, 21, 1, '#fff1d0');
  for (let i = 5; i < 26; i += 4) p.r(i, 3, 2, 3, '#fffaf0').r(i, 25, 2, 3, '#fffaf0').r(3, i, 3, 2, '#fffaf0').r(25, i, 3, 2, '#fffaf0');
}

export function nacrtajIglu(p: Platno): void {
  for (let i = 0; i < 12; i++) p.r(i, i, 3, 3, O);
  for (let i = 0; i < 11; i++) p.r(1 + i, 1 + i, 1, 1, '#dfe6f4');
  p.r(11, 11, 4, 4, O).r(12, 12, 2, 2, '#e8392f');
}

export function nacrtajRibicu(p: Platno): void {
  p.r(3, 0, 9, 7, O).r(1, 1, 12, 5, O).r(0, 0, 3, 7, O).r(3, 1, 9, 5, '#8fd4e8').r(1, 1, 1, 5, '#5f8fa8').r(3, 4, 8, 2, '#d8f2fb').r(10, 2, 1, 1, O);
}

/** Dva prsta koja stišću nos na portretu. */
export function nacrtajPrste(p: Platno): void {
  p.r(0, 2, 5, 7, O).r(1, 3, 4, 4, '#f6bf8f').r(5, 0, 6, 8, O).r(6, 1, 4, 5, '#f6bf8f').r(6, 5, 4, 2, '#e0986a').r(1, 6, 4, 2, '#e0986a');
}

export function nacrtajPerje(p: Platno): void {
  p.linija(1, 8, 15, 1, O).r(4, 2, 9, 5, '#fffaf0').r(3, 4, 8, 4, '#fffaf0').r(10, 1, 5, 4, '#fffaf0').linija(0, 9, 14, 2, '#8490a8').r(6, 3, 1, 1, '#cdd2ea').r(9, 5, 1, 1, '#cdd2ea');
}

/** Svadbena stolica: kadar 0 gola, 1 s mašnom. */
export function nacrtajStolac(p: Platno, kadar: number): void {
  p.r(2, 0, 14, 16, O).r(4, 2, 10, 12, '#fffaf0').r(7, 2, 1, 12, '#cdd2ea').r(10, 2, 1, 12, '#cdd2ea').r(0, 13, 18, 5, O).r(1, 14, 16, 2, '#fffaf0').r(1, 16, 16, 1, '#cdd2ea');
  for (const x of [1, 14]) p.r(x, 17, 3, 8, O).r(x + 1, 17, 1, 7, '#cdd2ea');
  if (kadar === 1) p.r(4, 5, 10, 5, O).r(5, 6, 3, 3, '#ff8fa8').r(10, 6, 3, 3, '#ff8fa8').r(8, 6, 2, 3, '#e0567a').r(7, 10, 1, 3, '#ff8fa8').r(10, 10, 1, 3, '#ff8fa8');
}

export function nacrtajOznakuStolice(p: Platno): void {
  p.r(0, 0, 22, 7, O).r(1, 1, 20, 5, '#ffc247').r(3, 2, 16, 3, '#fff1d0');
}
