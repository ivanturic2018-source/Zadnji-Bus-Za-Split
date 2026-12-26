import { D } from './dalmacija';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7a1f2a', spaga: '#f3dba8' };
const DRVO = { svijetlo: '#d9a870', srednje: '#b5834f', tamno: '#7d5a43' };
const ZID = { osnovna: '#f0d3a0', sjena: '#dfbc85' };
const PLOCICE = { osnovna: '#8fc7dc', fuga: '#6fa8c4', cvijet: '#ffffff' };
export const IRSKA = { zelena: '#2f8a4f', tamna: '#1f6238', zlato: '#ffc247', sjena: '#d98f2b' };
const PUTOVNICA = '#27407a';

/** Visina na kojoj zid prelazi u pod. */
const PRIZEMLJE = 146;

/** Mamina kuhinja; sve važno stoji ispod okvira razgovora, koji prekrije gornju trećinu. */
export function nacrtajKuhinju(p: Platno): void {
  p.r(0, 0, 320, PRIZEMLJE, ZID.osnovna);
  for (let x = 0; x < 320; x += 16) p.r(x, 0, 1, 112, ZID.sjena);
  // Pločice do pola zida; svaka četvrta ima cvijet
  p.r(0, 112, 320, 34, PLOCICE.osnovna).r(0, 111, 320, 2, O);
  for (let y = 113; y < PRIZEMLJE; y += 11) p.r(0, y + 10, 320, 1, PLOCICE.fuga);
  for (let x = 0; x < 320; x += 11) p.r(x, 113, 1, 33, PLOCICE.fuga);
  for (let i = 0; i < 29; i += 2) p.r(i * 11 + 5, 118 + ((i / 2) % 3) * 11, 3, 1, PLOCICE.cvijet).r(i * 11 + 6, 117 + ((i / 2) % 3) * 11, 1, 3, PLOCICE.cvijet);
  p.r(0, PRIZEMLJE, 320, 34, '#c9784f').r(0, PRIZEMLJE, 320, 1, O);
  for (let r = 0; r < 3; r++) for (let x = r % 2 ? 0 : 20; x < 320; x += 40) p.r(x, PRIZEMLJE + 1 + r * 12, 20, 12, '#b9653f');

  // Prozor s burom: more je bijelo od vjetra, a čempres se savio
  p.r(18, 76, 68, 48, O).r(20, 78, 64, 44, '#fffaf0').r(24, 82, 56, 36, O).prijelaz(25, 83, 54, 20, ['#5f9fd0', '#a8d0e8']).r(25, 103, 54, 14, D.tamno);
  const rnd = sijac(2211);
  for (let i = 0; i < 26; i++) p.r(25 + rnd() * 48, 103 + rnd() * 13, 3 + rnd() * 4, 1, '#ffffff');
  for (let i = 0; i < 20; i++) p.r(66 - Math.round((i * i) / 34), 116 - i, 6 - Math.floor(i / 5), 1, i % 3 ? D.cempres : '#3f8f6a');
  p.r(51, 82, 2, 36, '#fffaf0').r(14, 123, 76, 4, O).r(15, 124, 74, 2, DRVO.svijetlo);
  p.r(8, 76, 10, 48, O).r(9, 77, 8, 46, D.skura).r(86, 76, 10, 48, O).r(87, 77, 8, 46, D.skura);
  for (let y = 80; y < 120; y += 4) p.r(9, y, 8, 1, '#2f6a4a').r(87, y, 8, 1, '#2f6a4a');

  // Polica sa slikom sa svadbe
  p.r(192, 104, 52, 4, O).r(193, 105, 50, 2, DRVO.svijetlo).r(198, 108, 3, 5, O).r(236, 108, 3, 5, O);
  p.r(198, 78, 32, 26, O).r(199, 79, 30, 24, '#e9b84a').r(201, 81, 26, 20, '#f7c9d4').r(201, 95, 26, 6, '#74b345');
  // Duje i Ana
  p.r(206, 87, 7, 14, O).r(207, 91, 5, 9, '#33334f').r(207, 88, 5, 4, '#f0b080').r(207, 87, 5, 1, '#3b2338');
  p.r(214, 86, 9, 15, O).r(215, 90, 7, 10, '#ffffff').r(216, 88, 4, 4, '#f6bf8f').r(215, 86, 7, 2, '#ffffff');
  p.r(233, 96, 8, 8, O).r(234, 97, 6, 6, '#d8432f').krug(235, 93, 2, '#74b345').krug(238, 92, 2, '#74b345');

  // Sudoper i ormarići
  p.r(196, 124, 60, 24, O).r(197, 128, 58, 19, '#fffaf0').r(196, 124, 60, 4, O).r(197, 125, 58, 2, '#cdd2ea').r(225, 128, 1, 19, O).r(221, 136, 2, 4, O).r(228, 136, 2, 4, O);
  p.r(206, 116, 2, 9, O).r(206, 115, 7, 2, O).r(211, 116, 2, 3, O);

  // Ulazna vrata s otvorom za poštu
  p.r(262, 74, 46, 73, O).r(264, 76, 42, 71, DRVO.tamno).r(268, 80, 34, 26, O).r(269, 81, 32, 24, DRVO.srednje).r(268, 126, 34, 18, O).r(269, 127, 32, 16, DRVO.srednje);
  p.r(272, 112, 26, 8, O).r(273, 113, 24, 6, '#e9b84a').r(276, 115, 18, 2, O).krug(302, 122, 2, '#e9b84a');
}

export function nacrtajStolMame(p: Platno): void {
  p.r(0, 0, 60, 6, O).r(1, 1, 58, 3, '#fffaf0');
  for (let x = 1; x < 59; x += 6) p.r(x, 1, 3, 3, '#e0567a');
  for (let x = 0; x < 60; x += 6) p.r(x, 5, 6, 3, O).r(x + 1, 5, 4, 2, '#fffaf0');
  for (const x of [4, 52]) p.r(x, 8, 4, 20, O).r(x + 1, 8, 2, 19, DRVO.srednje);
}

/** Drugi kulen na kuki, čitav i uvezan. */
export function nacrtajKulenVisi(p: Platno): void {
  p.r(7, 0, 1, 24, KULEN.spaga).r(4, 21, 7, 3, O);
  p.r(3, 22, 9, 26, O).r(1, 25, 13, 20, O).r(0, 28, 15, 14, O);
  p.r(4, 23, 7, 24, KULEN.osnovna).r(2, 26, 11, 18, KULEN.osnovna).r(1, 29, 13, 12, KULEN.osnovna);
  p.r(3, 26, 3, 16, KULEN.svijetla).r(11, 28, 2, 13, KULEN.tamna);
  for (const y of [28, 34, 40]) p.r(1, y, 13, 1, KULEN.spaga);
  p.r(7, 23, 1, 24, KULEN.spaga);
}

export function nacrtajNeDirati(p: Platno): void {
  const w = 66;
  p.r(0, 0, w, 14, O).r(1, 1, w - 2, 12, '#fffaf0').r(1, 1, w - 2, 1, '#d8432f').r(1, 12, w - 2, 1, '#d8432f').tekst('NE DIRATI', 13, 0, '#a92c33');
}

export function nacrtajOmotnicu(p: Platno): void {
  p.r(0, 0, 18, 12, O).r(1, 1, 16, 10, IRSKA.zelena).linija(1, 1, 8, 6, IRSKA.tamna).linija(16, 1, 9, 6, IRSKA.tamna).krug(9, 6, 2, IRSKA.zlato).r(8, 5, 1, 1, '#fff6c9');
}

/** Pismo preko cijelog ekrana: zeleni pleter, zlatni pečat i kobasica na medalji. */
export function nacrtajPismo(p: Platno): void {
  p.r(0, 0, 320, 180, '#1b3a2c');
  for (let y = 0; y < 180; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < 320; x += 10) p.r(x, y, 1, 1, '#2a523f');
  p.r(43, 13, 236, 158, '#12261d').r(40, 10, 236, 158, O).r(41, 11, 234, 156, '#fff8e6').r(45, 15, 226, 148, IRSKA.zelena).r(49, 19, 218, 140, '#fff8e6');
  // Pleter: dvije vrpce koje se izmjenjuju oko ruba
  for (let x = 47; x < 268; x += 8) for (const y of [16, 160]) p.r(x, y, 4, 1, IRSKA.zlato).r(x + 4, y + 1, 4, 1, IRSKA.zlato);
  for (let y = 19; y < 158; y += 8) for (const x of [46, 268]) p.r(x, y, 1, 4, IRSKA.zlato).r(x + 1, y + 4, 1, 4, IRSKA.zlato);
  for (const [x, y] of [[47, 17], [268, 17], [47, 160], [268, 160]] as const) p.krug(x, y, 5, O).krug(x, y, 4, IRSKA.zlato).krug(x, y, 2, IRSKA.zelena);
  // Djetelina u zaglavlju
  for (const [x, y] of [[154, 30], [162, 30], [158, 25]] as const) p.krug(x, y, 4, IRSKA.zelena).krug(x, y, 1, IRSKA.tamna);
  p.linija(158, 32, 160, 39, IRSKA.zelena).r(100, 36, 46, 1, IRSKA.zlato).r(172, 36, 46, 1, IRSKA.zlato);
  // Pečat s vrpcama
  p.trapez(222, 8, 218, 8, 140, 24, O).trapez(223, 6, 219, 6, 140, 22, '#e8392f').trapez(238, 8, 242, 8, 140, 24, O).trapez(239, 6, 243, 6, 140, 22, '#e8392f');
  p.krug(234, 134, 16, O).krug(234, 134, 15, IRSKA.sjena).krug(233, 133, 14, IRSKA.zlato).krug(234, 134, 10, IRSKA.sjena).krug(234, 134, 9, '#ffd97a');
  p.r(227, 130, 14, 8, O).r(225, 132, 18, 4, O).r(228, 131, 12, 6, KULEN.osnovna).r(226, 133, 16, 2, KULEN.osnovna).r(228, 131, 8, 2, KULEN.svijetla).r(231, 131, 1, 6, KULEN.spaga).r(236, 131, 1, 6, KULEN.spaga);
}

/** Stolić na Rivi s kavom i knjigom koja je šira od vozača. */
export function nacrtajStolSKnjigom(p: Platno): void {
  p.r(0, 34, 72, 5, O).r(1, 35, 70, 2, '#ffffff').r(1, 37, 70, 1, '#cdd2ea').r(34, 39, 4, 15, O).r(24, 52, 24, 3, O);
  // Šalica
  p.r(4, 27, 8, 7, O).r(12, 29, 3, 4, O).r(5, 28, 6, 5, '#fffaf0').r(5, 28, 6, 2, DRVO.tamno).r(12, 30, 2, 2, '#fffaf0');
  // Knjiga stoji; sa strane se vidi koliko ima listova
  p.r(28, 0, 42, 34, O).r(29, 1, 30, 32, '#2ba7b8').r(29, 1, 30, 1, '#7fdbe0').r(29, 1, 2, 32, '#1c7a93').r(59, 3, 10, 29, '#fff8e6');
  for (let x = 60; x < 69; x += 2) p.r(x, 3, 1, 29, '#d3bf9c');
  p.r(59, 1, 10, 2, '#1c7a93').r(59, 31, 10, 2, '#1c7a93');
  p.tekst('Kako', 34, 1, '#fff1d0').tekst('letjeti', 33, 11, '#fff1d0');
  p.r(37, 27, 14, 2, '#ffc247').r(43, 24, 2, 8, '#ffc247').r(36, 25, 2, 3, '#ffc247');
}

export function nacrtajMobitel(p: Platno): void {
  p.r(0, 0, 5, 8, O).r(1, 1, 3, 5, '#8fd4e8').r(2, 7, 1, 1, '#8490a8');
}

export function nacrtajPutovnicu(p: Platno): void {
  p.r(0, 0, 9, 11, O).r(1, 1, 7, 9, PUTOVNICA).r(1, 1, 1, 9, '#1b2d5c').krug(5, 4, 1, IRSKA.zlato).r(3, 7, 4, 1, IRSKA.zlato);
}

/** Plastična kutija za ručak: 0 prazna, 1 do pola, 2 puna i zatvorena. */
export function nacrtajKutiju(p: Platno, kadar: number): void {
  p.r(0, 3, 20, 10, O).r(1, 4, 18, 8, '#c8ecf4');
  if (kadar) p.r(1, kadar === 1 ? 8 : 5, 18, kadar === 1 ? 4 : 7, '#d98a3f').r(3, kadar === 1 ? 8 : 5, 4, 2, '#74b345').r(10, kadar === 1 ? 9 : 6, 5, 2, '#a82a2f');
  if (kadar === 2) p.r(0, 0, 20, 4, O).r(1, 1, 18, 2, '#e8392f').r(1, 1, 18, 1, '#ff8a7a');
  p.r(2, 5, 1, 5, '#ffffff');
}

export const AVION = { sirina: 74, visina: 30 };

/** Zadnji let: ista krem i plava kao na busu, i ista žuta tabla "Split". */
export function nacrtajAvion(p: Platno, kadar: number): void {
  const [plava, tamna, krem, staklo] = ['#2ba7b8', '#1c7a93', '#fff1d0', '#bfeaf0'];
  // Rep
  p.trapez(2, 8, 8, 14, 0, 12, O).trapez(3, 6, 9, 12, 1, 11, plava).r(5, 3, 3, 2, '#ffc247');
  // Trup
  p.r(6, 10, 60, 13, O).r(3, 11, 68, 9, O).r(64, 12, 9, 7, O).r(7, 11, 58, 11, krem).r(4, 12, 66, 6, krem).r(64, 13, 8, 5, krem);
  p.r(7, 18, 60, 4, plava).r(9, 21, 54, 1, tamna).r(7, 11, 56, 1, '#ffffff');
  p.r(64, 12, 5, 3, O).r(65, 13, 4, 2, staklo);
  for (let i = 0; i < 6; i++) p.r(16 + i * 5, 13, 3, 3, O).r(17 + i * 5, 14, 1, 1, staklo);
  p.r(46, 11, 15, 7, O).r(47, 12, 13, 5, '#2a1a38');
  for (let i = 0; i < 5; i++) p.r(48 + i * 2 + (i > 1 ? 1 : 0), 13, 1, 3, '#ffc247');
  // Krilo i motor
  p.trapez(28, 18, 14, 12, 19, 9, O).trapez(29, 16, 16, 9, 20, 7, tamna).r(30, 23, 14, 6, O).r(31, 24, 12, 4, '#dfe6f4').r(41, 24, 2, 4, '#8490a8');
  p.r(0, 9, 14, 3, O).r(1, 10, 12, 1, tamna);
  // Svjetlo na krilu trepće
  if (kadar) p.krug(16, 28, 1, '#ff5a4a').r(3, 0, 2, 1, '#ffffff');
}
