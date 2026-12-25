import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;

/** Opis izgleda iz likovi.json; iz njega se crtaju i tijelo na mapi i portret. */
export interface Izgled {
  koza: string;
  kosa: string;
  frizura: 'kratka' | 'duga' | 'pundja' | 'celav';
  gore: string;
  dolje: string;
  pozadina: string;
  suknja?: boolean;
  pregaca?: string;
  tregeri?: string;
  pokrivalo?: 'slamnati' | 'marama' | 'silterica' | 'veo' | 'letacka' | 'zvoncar' | 'krznena' | 'perika' | 'trorog' | 'beretka';
  /** Kratke hlače i bose noge. */
  kratke?: boolean;
  /** Boja šilterice ili marame, ako nije uobičajena. */
  bojaPokrivala?: string;
  brkovi?: boolean;
  naocale?: boolean;
  star?: boolean;
}

const MARAMA = { crvena: '#d8432f', tocke: '#fff1d0' };
const SILTERICA = '#2ba7b8';
const SLAMA = { svijetla: '#ffe08a', srednja: '#f2b632', traka: '#a92c33' };

/** Miješa boju s tamnom ljubičastom, za sjene; negativan udio je posvijetli. */
function sjena(boja: string, udio = 0.22): string {
  const broj = parseInt(boja.slice(1), 16);
  const tama = [42, 26, 56];
  const kanali = [16, 8, 0].map((pomak, i) => {
    const kanal = (broj >> pomak) & 255;
    return Math.min(255, Math.max(0, Math.round(kanal + (tama[i]! - kanal) * udio)));
  });
  return `#${kanali.map((k) => k.toString(16).padStart(2, '0')).join('')}`;
}

/** Lik na mapi, 16x24, gleda udesno. Kadar 0 stoji, 1 trepne, 2 i 3 su trk. */
export function nacrtajOsobu(p: Platno, l: Izgled, kadar: number): void {
  const goreSjena = sjena(l.gore);

  // Noge ili suknja
  if (l.suknja) {
    p.r(5, 21, 3, 3, O).r(9, 21, 3, 3, O).r(6, 21, 1, 2, l.koza).r(10, 21, 1, 2, l.koza);
    p.trapez(4, 8, 2, 12, 15, 7, O).trapez(5, 6, 3, 10, 15, 6, l.dolje).r(3, 20, 10, 1, sjena(l.dolje));
  } else if (kadar >= 2) {
    const [straga, naprijed] = kadar === 2 ? [1, 10] : [4, 7];
    p.r(4, 17, 8, 3, O).r(5, 17, 6, 2, l.dolje);
    for (const x of [straga, naprijed]) {
      p.r(x, 19, 5, 5, O).r(x + 1, 18, 3, 4, l.kratke ? l.koza : l.dolje).r(x + 1, 22, 3, 1, l.kratke ? l.koza : '#8a5232');
    }
  } else {
    p.r(4, 17, 8, 7, O).r(5, 17, 3, 5, l.dolje).r(9, 17, 2, 5, l.dolje).r(8, 17, 1, 2, l.dolje);
    p.r(5, 22, 3, 1, '#8a5232').r(9, 22, 3, 1, '#8a5232').r(12, 22, 1, 2, O);
    if (l.kratke) p.r(5, 20, 3, 3, l.koza).r(9, 20, 2, 3, l.koza).r(9, 22, 3, 1, l.koza);
  }

  // Trup
  p.r(4, 10, 8, 8, O).r(3, 11, 10, 6, O).r(5, 11, 6, 6, l.gore).r(4, 11, 1, 6, goreSjena).r(11, 12, 1, 5, goreSjena);
  if (l.tregeri) p.r(6, 11, 1, 6, l.tregeri).r(10, 11, 1, 6, l.tregeri).r(5, 15, 6, 2, l.tregeri);
  if (l.pregaca) p.r(7, 12, 4, 8, l.pregaca).r(7, 15, 4, 1, sjena(l.pregaca));
  // Ruka
  p.r(6, 12, 2, 3, goreSjena).r(6, 15, 2, 2, l.koza);

  if (l.pokrivalo === 'veo') p.r(1, 2, 5, 17, O).r(2, 3, 4, 15, '#ffffff').r(3, 6, 1, 11, '#dfe6f4');
  // Glava
  if (l.frizura === 'pundja') p.r(1, 2, 4, 5, O).r(2, 3, 3, 3, l.kosa);
  if (l.frizura === 'duga') p.r(3, 3, 4, 10, O).r(4, 4, 3, 8, l.kosa);
  p.r(5, 1, 7, 10, O).r(4, 2, 9, 8, O);
  p.r(5, 3, 7, 6, l.koza).r(6, 9, 5, 1, sjena(l.koza));
  if (l.frizura === 'celav') {
    p.r(6, 2, 5, 1, l.koza).r(5, 4, 1, 4, l.kosa);
  } else {
    p.r(5, 2, 7, 2, l.kosa).r(5, 4, 2, 3, l.kosa).r(7, 2, 3, 1, sjena(l.kosa, -0.2));
  }
  // Lice
  if (kadar === 1) p.r(9, 6, 1, 1, O).r(11, 6, 1, 1, O);
  else p.r(9, 5, 1, 2, O).r(11, 5, 1, 2, O);
  if (l.naocale) p.r(8, 5, 1, 2, '#e9fbff').r(10, 5, 1, 2, '#e9fbff').r(12, 5, 1, 2, '#e9fbff').r(8, 4, 5, 1, O);
  if (l.brkovi) p.r(8, 7, 5, 2, l.kosa).r(10, 8, 1, 1, l.koza);
  if (l.pokrivalo === 'slamnati') {
    p.r(5, 0, 7, 3, O).r(2, 2, 13, 3, O).r(6, 0, 5, 2, SLAMA.svijetla).r(6, 2, 5, 1, SLAMA.traka);
    p.r(3, 3, 11, 1, SLAMA.srednja);
  }
  if (l.pokrivalo === 'veo') p.r(4, 1, 9, 2, O).r(5, 1, 7, 1, '#ffffff').r(6, 1, 1, 1, '#ff8fa8').r(9, 1, 1, 1, '#ff8fa8');
  if (l.pokrivalo === 'marama') {
    const marama = l.bojaPokrivala ?? MARAMA.crvena;
    p.r(4, 1, 9, 3, O).r(3, 2, 4, 8, O).r(5, 1, 7, 2, marama).r(4, 2, 3, 7, marama);
    p.r(6, 9, 4, 2, marama).r(6, 2, 1, 1, MARAMA.tocke).r(9, 1, 1, 1, MARAMA.tocke).r(5, 5, 1, 1, MARAMA.tocke);
  }
  if (l.pokrivalo === 'silterica') {
    const kapa = l.bojaPokrivala ?? SILTERICA;
    p.r(5, 0, 7, 4, O).r(4, 1, 12, 3, O).r(5, 1, 7, 2, kapa).r(11, 2, 4, 1, kapa);
  }
  if (l.pokrivalo === 'letacka') {
    p.r(5, 0, 7, 3, O).r(4, 1, 4, 9, O).r(5, 1, 7, 2, '#8a5232').r(5, 3, 2, 6, '#8a5232');
    p.r(7, 4, 7, 4, O).r(8, 5, 2, 2, '#8fd4e8').r(11, 5, 2, 2, '#8fd4e8');
  }
  if (l.pokrivalo === 'zvoncar') {
    const runo = l.bojaPokrivala ?? '#fffaf0';
    p.r(4, 0, 9, 4, O).r(3, 1, 3, 9, O).r(5, 1, 7, 2, runo).r(4, 2, 2, 7, runo);
    p.r(2, 0, 3, 2, O).r(12, 0, 3, 2, O).r(2, 0, 2, 1, '#d9b98c').r(13, 0, 2, 1, '#d9b98c').r(6, 16, 2, 2, '#f4c63d').r(10, 16, 1, 2, '#f4c63d');
  }
  if (l.pokrivalo === 'krznena') p.r(4, 0, 9, 4, O).r(5, 0, 7, 3, '#3b2338').r(8, 1, 2, 2, '#e9b84a');
  if (l.pokrivalo === 'perika') {
    p.r(4, 0, 9, 4, O).r(3, 2, 4, 9, O).r(5, 0, 7, 3, '#f4f1fa').r(4, 3, 2, 7, '#f4f1fa').r(4, 5, 2, 1, '#c4c0de').r(4, 8, 2, 1, '#c4c0de').r(10, 0, 2, 1, '#ff8fa8');
  }
  if (l.pokrivalo === 'trorog') p.r(5, 0, 7, 3, O).r(2, 2, 13, 2, O).r(6, 1, 5, 1, '#5e4a5a').r(3, 2, 11, 1, '#e9b84a');
  if (l.pokrivalo === 'beretka') p.r(3, 0, 10, 4, O).r(4, 1, 8, 2, '#c4303a').r(6, 0, 1, 1, '#c4303a');
}

/** Zaobljeni pravokutnik: kutovi su odrezani za po jedan ili dva piksela. */
function oblo(p: Platno, x: number, y: number, w: number, h: number, boja: string): void {
  p.r(x + 2, y, w - 4, h, boja).r(x + 1, y + 1, w - 2, h - 2, boja).r(x, y + 2, w, h - 4, boja);
}

/** Portret za razgovor, 32x32. Kadar 0 zatvorena usta, kadar 1 govori. */
export function nacrtajPortret(p: Platno, l: Izgled, kadar: number): void {
  const kozaSjena = sjena(l.koza);
  const kosaSvijetla = sjena(l.kosa, -0.18);

  p.r(0, 0, 32, 32, l.pozadina).r(0, 24, 32, 8, sjena(l.pozadina, 0.14));

  if (l.pokrivalo === 'veo') {
    p.trapez(6, 20, 1, 30, 2, 30, O).trapez(7, 18, 2, 28, 3, 29, '#ffffff');
    for (const x of [4, 27]) p.r(x, 14, 1, 18, '#dfe6f4');
  }
  // Kosa iza glave
  if (l.frizura === 'duga') {
    oblo(p, 4, 4, 24, 24, O);
    oblo(p, 5, 5, 22, 22, l.kosa);
  }
  if (l.frizura === 'pundja') {
    p.krug(16, 3, 5, O).krug(16, 3, 4, l.kosa).r(14, 1, 3, 1, kosaSvijetla);
  }

  // Vrat i ramena
  p.trapez(8, 16, 2, 28, 25, 7, O).trapez(9, 14, 3, 26, 26, 6, l.gore);
  p.r(12, 21, 8, 7, O).r(13, 21, 6, 6, kozaSjena);
  if (l.tregeri) p.r(7, 27, 3, 5, l.tregeri).r(22, 27, 3, 5, l.tregeri);
  if (l.pregaca) p.r(8, 28, 2, 4, l.pregaca).r(22, 28, 2, 4, l.pregaca).r(10, 30, 12, 2, l.pregaca);
  if (!l.tregeri && !l.pregaca) p.linija(12, 26, 15, 29, sjena(l.gore)).linija(19, 26, 16, 29, sjena(l.gore));

  // Glava i uši
  p.r(5, 12, 22, 6, O).r(6, 13, 20, 4, l.koza).r(6, 15, 1, 2, kozaSjena).r(25, 15, 1, 2, kozaSjena);
  oblo(p, 7, 4, 18, 20, O);
  oblo(p, 8, 5, 16, 18, l.koza);
  p.r(22, 9, 2, 11, kozaSjena).r(11, 22, 10, 1, kozaSjena);

  // Kosa sprijeda
  if (l.frizura === 'celav') {
    p.r(8, 10, 2, 6, l.kosa).r(22, 10, 2, 6, l.kosa);
  } else {
    p.r(10, 5, 12, 1, l.kosa).r(9, 6, 14, 1, l.kosa).r(8, 7, 16, 3, l.kosa);
    p.r(8, 10, 2, 4, l.kosa).r(22, 10, 2, 4, l.kosa).r(11, 6, 6, 1, kosaSvijetla);
    if (l.frizura === 'kratka') p.r(10, 10, 3, 1, l.kosa).r(15, 10, 4, 1, l.kosa).r(12, 3, 5, 2, O).r(13, 4, 5, 1, l.kosa);
    if (l.frizura === 'duga') p.r(10, 10, 7, 1, l.kosa).r(10, 11, 4, 1, l.kosa);
    if (l.frizura === 'pundja') p.r(15, 7, 2, 2, l.koza).r(14, 9, 4, 1, l.koza);
  }

  // Oči i obrve
  const obrva = l.frizura === 'celav' ? l.kosa : sjena(l.kosa, 0.35);
  for (const x of [11, 18]) {
    p.r(x, 13, 3, 3, '#ffffff').r(x + 1, 13, 2, 3, O).r(x + 1, 13, 1, 1, '#ffffff');
    p.r(x, 11, 3, 1, obrva);
    if (l.star) p.r(x, 17, 3, 1, kozaSjena);
  }
  if (l.star) p.r(9, 14, 1, 1, kozaSjena).r(22, 14, 1, 1, sjena(kozaSjena));
  if (l.naocale) {
    const okvir = '#27407a';
    for (const x of [10, 17]) p.r(x, 12, 5, 1, okvir).r(x, 16, 5, 1, okvir).r(x, 12, 1, 5, okvir).r(x + 4, 12, 1, 5, okvir);
    p.r(15, 13, 2, 1, okvir).r(8, 13, 2, 1, okvir).r(22, 13, 2, 1, okvir);
  }

  // Nos, obrazi, usta
  p.r(15, 15, 2, 3, kozaSjena).r(9, 18, 2, 1, '#f08a7a').r(21, 18, 2, 1, '#f08a7a');
  if (kadar === 1) p.r(13, 19, 6, 3, '#7a2338').r(14, 19, 4, 1, '#ffffff').r(14, 21, 4, 1, '#e8697a');
  else p.r(13, 20, 6, 1, '#7a2338').r(12, 19, 1, 1, '#7a2338').r(19, 19, 1, 1, '#7a2338');
  if (l.brkovi) {
    p.r(10, 17, 12, 3, l.kosa).r(9, 18, 2, 3, l.kosa).r(21, 18, 2, 3, l.kosa).r(15, 17, 2, 1, kozaSjena);
    p.r(11, 19, 10, 1, sjena(l.kosa, 0.14));
  }

  if (l.pokrivalo === 'slamnati') {
    oblo(p, 7, -3, 18, 12, O);
    oblo(p, 8, -2, 16, 10, SLAMA.svijetla);
    p.r(8, 4, 16, 3, SLAMA.traka).r(1, 7, 30, 4, O).r(2, 8, 28, 2, SLAMA.srednja).r(2, 8, 28, 1, SLAMA.svijetla);
    for (let x = 10; x < 24; x += 4) p.r(x, 1, 2, 1, SLAMA.srednja).r(x - 2, 3, 2, 1, SLAMA.srednja);
  }
  if (l.pokrivalo === 'marama') {
    // Marama uokviri lice i veže se pod bradom.
    oblo(p, 6, 2, 20, 9, O);
    p.r(5, 8, 4, 15, O).r(23, 8, 4, 15, O).r(7, 22, 18, 4, O);
    const marama = l.bojaPokrivala ?? MARAMA.crvena;
    oblo(p, 7, 3, 18, 7, marama);
    p.r(6, 8, 3, 14, marama).r(23, 8, 3, 14, marama).r(8, 23, 16, 2, marama);
    p.r(13, 24, 6, 5, O).r(14, 24, 4, 4, marama).r(10, 10, 12, 1, l.kosa);
    const tocke = [[10, 5], [15, 4], [20, 6], [7, 12], [24, 12], [7, 18], [24, 18], [15, 25]] as const;
    for (const [x, y] of tocke) p.r(x, y, 2, 1, MARAMA.tocke);
  }
  if (l.pokrivalo === 'veo') {
    p.r(8, 4, 16, 3, O).r(9, 4, 14, 2, '#ffffff');
    for (const x of [10, 15, 20]) p.krug(x + 1, 4, 2, O).krug(x + 1, 4, 1, '#ff8fa8').r(x + 1, 4, 1, 1, '#ffe27a');
  }
  if (l.pokrivalo === 'silterica') {
    const kapa = l.bojaPokrivala ?? SILTERICA;
    oblo(p, 6, 0, 20, 10, O);
    oblo(p, 7, 1, 18, 8, kapa);
    p.r(4, 8, 24, 4, O).r(5, 9, 22, 2, sjena(kapa)).krug(16, 4, 2, '#fff1d0');
  }
  if (l.pokrivalo === 'letacka') {
    oblo(p, 6, 1, 20, 10, O);
    p.r(5, 8, 4, 15, O).r(23, 8, 4, 15, O);
    oblo(p, 7, 2, 18, 8, '#8a5232');
    p.r(6, 8, 3, 13, '#8a5232').r(23, 8, 3, 13, '#8a5232').r(9, 3, 14, 1, '#b0714a');
    for (const x of [12, 20]) p.krug(x, 14, 4, O).krug(x, 14, 3, '#e9b84a').krug(x, 14, 2, '#8fd4e8').r(x, 13, 1, 2, O).r(x - 1, 12, 1, 1, '#ffffff');
    p.r(15, 13, 3, 2, O);
  }
  if (l.pokrivalo === 'zvoncar') {
    const runo = l.bojaPokrivala ?? '#fffaf0';
    for (const [x, s] of [[4, -1], [27, 1]] as const) p.krug(x, 6, 4, O).krug(x, 6, 3, '#d9b98c').krug(x - s, 7, 1, O);
    oblo(p, 5, 0, 22, 11, O);
    oblo(p, 6, 1, 20, 9, runo);
    p.r(5, 8, 4, 14, O).r(23, 8, 4, 14, O).r(6, 8, 3, 13, runo).r(23, 8, 3, 13, runo);
    for (const [x, y] of [[9, 3], [14, 5], [19, 3], [22, 7], [7, 13], [24, 15]] as const) p.r(x, y, 2, 1, sjena(runo));
    p.r(14, 27, 5, 5, O).r(15, 28, 3, 3, '#f4c63d');
  }
  if (l.pokrivalo === 'krznena') {
    oblo(p, 5, -6, 22, 17, O);
    oblo(p, 6, -5, 20, 15, '#3b2338');
    for (const [x, y] of [[8, 2], [12, 5], [21, 3], [23, 7], [9, 8]] as const) p.r(x, y, 2, 1, '#5e4a5a');
    p.r(13, 2, 6, 6, O).r(14, 3, 4, 4, '#e9b84a').r(15, 4, 2, 2, '#ffe29a').r(24, 0, 4, 7, O).r(25, 0, 2, 6, '#e8392f');
    p.r(8, 10, 16, 1, '#e9b84a');
  }
  if (l.pokrivalo === 'perika') {
    for (const [r, boja] of [[5, O], [4, '#f4f1fa']] as const) for (const [x, y] of [[8, 5], [14, 2], [20, 2], [25, 6], [5, 13], [27, 14], [5, 21], [27, 22]] as const) p.krug(x, y, r, boja);
    for (const [x, y] of [[8, 5], [14, 2], [20, 2], [25, 6], [5, 13], [27, 14], [5, 21], [27, 22]] as const) p.krug(x, y, 1, '#c4c0de');
    p.krug(11, 6, 2, '#ff8fa8').r(20, 18, 1, 1, O);
  }
  if (l.pokrivalo === 'trorog') {
    oblo(p, 8, -2, 16, 10, O);
    oblo(p, 9, -1, 14, 8, '#5e4a5a');
    p.trapez(2, 28, 6, 20, 4, 6, O).trapez(3, 26, 7, 18, 5, 4, '#5e4a5a').r(3, 5, 26, 1, '#e9b84a');
  }
  if (l.pokrivalo === 'beretka') {
    oblo(p, 3, 0, 24, 9, O);
    oblo(p, 4, 1, 22, 7, '#c4303a');
    p.r(8, 2, 9, 1, '#ff7a70').r(14, 0, 2, 2, O);
  }
}
