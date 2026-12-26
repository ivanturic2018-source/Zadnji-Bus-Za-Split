import likovi from '../podaci/likovi.json';
import type { Kroj } from './likovi';
import { nacrtajPortret, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;
const ZLATO = { sjaj: '#fff6c9', svijetlo: '#ffe27a', srednje: '#ffc93f', tamno: '#e09a26', sjena: '#a8701c' };
const DRES = { crvena: '#e0342f', bijela: '#fffaf0', plava: '#2f5fc0' };
const SAKO = { svijetli: '#4a4a74', osnovni: '#38385c', tamni: '#272742' };
const SPAGA = { svijetla: '#f8e4b8', tamna: '#c99b5a' };
const PJENA = { bijela: '#ffffff', sjena: '#bfe3f2' };
const PREGACA = { svijetla: '#6fb9cf', tamna: '#4a93ad' };
const GUMA = { svijetla: '#ffe03d', tamna: '#dba51c' };
const RUPCIC = '#d8342f';

interface Stil extends Kroj {
  portret?: Partial<Izgled>;
  naPortretu?: (p: Platno) => void;
  /** Kako odjeća visi na štriku, 22x26. */
  naStriku: (p: Platno) => void;
}

const jeOdjeca = (znak: string) => 'wWjJ'.includes(znak);

function majica(p: Platno, boja: string, sjena: string): void {
  p.r(4, 2, 14, 20, O).r(0, 3, 22, 8, O).r(1, 4, 4, 6, sjena).r(17, 4, 4, 6, sjena).r(5, 3, 12, 18, boja).r(14, 5, 3, 16, sjena);
  p.r(8, 2, 6, 3, O).r(9, 2, 4, 2, sjena);
}

/** Meke kuglice pjene. */
function pjena(p: Platno, tocke: readonly (readonly [number, number, number])[]): void {
  for (const [x, y, r] of tocke) p.krug(x, y, r + 1, O);
  for (const [x, y, r] of tocke) p.krug(x, y, r, PJENA.bijela).r(x - r + 1, y + r, r, 1, PJENA.sjena);
}

/** Odjeća po imenu iz odjeca.json. */
export const STILOVI: Record<string, Stil> = {
  obicna: { naStriku: (p) => majica(p, '#fffaf0', '#cdd2ea') },

  zlatni: {
    boje: {
      h: ZLATO.sjena, H: ZLATO.tamno, s: ZLATO.svijetlo, S: ZLATO.tamno, w: ZLATO.srednje, W: ZLATO.tamno, b: ZLATO.tamno, B: ZLATO.sjena,
      j: ZLATO.tamno, J: ZLATO.sjena, r: ZLATO.svijetlo, e: ZLATO.svijetlo, E: ZLATO.tamno, m: ZLATO.svijetlo, M: ZLATO.tamno,
    },
    dodaci: (p, y) => p.r(8, 3 + y, 2, 1, ZLATO.sjaj).r(11, 13 + y, 1, 2, ZLATO.sjaj).r(2, 12 + y, 1, 2, ZLATO.sjaj),
    portret: { koza: ZLATO.svijetlo, kosa: ZLATO.sjena, gore: ZLATO.srednje, pozadina: '#7a3f63' },
    naPortretu: (p) => p.r(10, 7, 2, 1, ZLATO.sjaj).r(9, 11, 1, 5, ZLATO.sjaj).r(5, 28, 4, 1, ZLATO.sjaj).r(26, 3, 1, 5, ZLATO.sjaj).r(24, 5, 5, 1, ZLATO.sjaj),
    naStriku(p) {
      majica(p, ZLATO.srednje, ZLATO.tamno);
      p.r(6, 6, 2, 9, ZLATO.sjaj).r(6, 17, 2, 2, ZLATO.sjaj);
    },
  },

  odijelo: {
    boje: { w: SAKO.osnovni, W: SAKO.tamni, j: SAKO.osnovni, J: SAKO.tamni, r: '#7a4327', e: SAKO.svijetli, E: SAKO.tamni, b: '#7a4327', B: '#5a2f22', 1: '#fffaf0', 2: '#d8342f', 3: '#74b345' },
    uzorak(x, y, znak) {
      if (znak !== 'w' && znak !== 'W') return znak;
      if (y === 11 && x >= 9) return x === 11 ? '2' : '1';
      if (x === 11 && (y === 12 || y === 13)) return '2';
      if (x === 12 && y === 12) return '1';
      return x === 12 && y === 13 ? '3' : znak;
    },
    portret: { gore: SAKO.osnovni, pozadina: '#c9669f' },
    naPortretu(p) {
      p.trapez(10, 12, 14, 4, 27, 5, '#fffaf0').r(14, 27, 4, 2, RUPCIC).r(15, 29, 2, 3, RUPCIC);
      p.linija(9, 27, 13, 31, SAKO.tamni).linija(22, 27, 18, 31, SAKO.tamni).krug(24, 29, 1, '#74b345').r(24, 28, 1, 1, '#ffffff');
    },
    naStriku(p) {
      majica(p, SAKO.osnovni, SAKO.tamni);
      p.trapez(7, 8, 10, 2, 3, 10, '#fffaf0').r(10, 4, 2, 7, RUPCIC).r(10, 13, 2, 8, SAKO.tamni).r(12, 15, 1, 1, ZLATO.srednje).r(14, 8, 2, 2, '#74b345');
    },
  },

  dres: {
    boje: { e: DRES.crvena, E: '#a92c33', 1: DRES.crvena, 2: DRES.bijela, 3: DRES.plava, r: DRES.bijela },
    uzorak(x, y, znak) {
      if (!jeOdjeca(znak)) return znak;
      if (y < 16) return ((x >> 1) + (y >> 1)) % 2 ? '1' : '2';
      if (y < 20) return '2';
      return y === 20 ? 's' : '3';
    },
    portret: { gore: DRES.bijela, pozadina: DRES.plava },
    naPortretu(p) {
      for (let y = 27; y < 32; y++) {
        for (let x = 5; x < 27; x++) if ((x < 13 || x > 18 || y > 28) && ((x >> 2) + (y >> 1)) % 2) p.r(x, y, 1, 1, DRES.crvena);
      }
    },
    naStriku(p) {
      majica(p, DRES.bijela, DRES.bijela);
      for (let y = 3; y < 21; y++) for (let x = 5; x < 17; x++) if ((Math.floor((x - 5) / 3) + Math.floor((y - 3) / 3)) % 2) p.r(x, y, 1, 1, DRES.crvena);
      p.r(1, 4, 4, 6, DRES.crvena).r(17, 4, 4, 6, DRES.crvena).r(8, 2, 6, 3, O).r(9, 2, 4, 2, DRES.plava);
    },
  },

  spaga: {
    boje: { e: SPAGA.svijetla, E: SPAGA.tamna, m: SPAGA.svijetla, M: SPAGA.tamna, j: SPAGA.svijetla, 1: SPAGA.svijetla, 2: SPAGA.tamna },
    uzorak(x, y, znak) {
      if ('sS'.includes(znak)) return y === 9 ? '1' : znak;
      return (y * 2 + (x >> 1)) % 4 < 2 ? '1' : '2';
    },
    // Slobodan kraj leprša za njim.
    dodaci: (p, y) => p.r(4, 1 + y, 1, 2, SPAGA.svijetla).r(3, 0 + y, 1, 1, SPAGA.svijetla).r(2, 1 + y, 1, 2, SPAGA.tamna),
    portret: { gore: SPAGA.svijetla, kosa: SPAGA.tamna, pozadina: '#5c5578' },
    naPortretu(p) {
      for (let i = 0; i < 3; i++) p.linija(8, 6 + i * 2, 23, 5 + i * 2, i % 2 ? SPAGA.tamna : SPAGA.svijetla);
      for (let i = 0; i < 4; i++) p.linija(5 + i, 28 + i, 27, 27 + i, i % 2 ? SPAGA.svijetla : SPAGA.tamna);
      p.linija(8, 21, 23, 22, SPAGA.svijetla).linija(23, 5, 28, 2, SPAGA.svijetla);
    },
    naStriku(p) {
      p.r(10, 0, 1, 6, SPAGA.tamna).krug(10, 14, 9, O).krug(10, 14, 8, SPAGA.svijetla);
      for (let i = -6; i <= 6; i += 3) p.linija(10 + i - 3, 9, 10 + i + 2, 20, SPAGA.tamna);
      p.krug(11, 14, 3, SPAGA.svijetla).linija(8, 13, 14, 15, SPAGA.tamna).linija(8, 16, 13, 17, SPAGA.tamna).linija(16, 20, 20, 25, SPAGA.svijetla);
    },
  },

  kuhar: {
    boje: { j: '#6f7f9c', J: '#53617c', 1: RUPCIC, 2: O },
    uzorak(x, y, znak) {
      if (y === 10 && 'sS'.includes(znak)) return '1';
      if (y === 11 && x >= 9 && znak === 'w') return '1';
      return x === 11 && (y === 13 || y === 15) ? '2' : znak;
    },
    dodaci(p, y) {
      // Kad se Mate u koraku podigne, kapa ne smije izaći iz sličice.
      const vrh = Math.max(0, y);
      const visina = 3 + y - vrh;
      p.r(4, vrh, 10, visina + 2, O).r(5, vrh, 8, visina, '#ffffff').r(5, 3 + y, 8, 1, '#cdd2ea');
      p.r(7, vrh, 1, visina, '#cdd2ea').r(10, vrh, 1, visina, '#cdd2ea');
    },
    portret: { gore: '#fffaf0', pozadina: '#d98a3f' },
    naPortretu(p) {
      p.krug(9, 3, 5, O).krug(16, 1, 6, O).krug(23, 3, 5, O).r(7, 4, 18, 7, O);
      p.krug(9, 3, 4, '#ffffff').krug(16, 1, 5, '#ffffff').krug(23, 3, 4, '#ffffff').r(8, 4, 16, 6, '#ffffff').r(8, 8, 16, 2, '#cdd2ea');
      p.r(12, 3, 1, 4, '#cdd2ea').r(19, 3, 1, 4, '#cdd2ea').trapez(11, 10, 13, 6, 26, 4, RUPCIC).r(21, 28, 1, 1, O).r(21, 30, 1, 1, O);
    },
    naStriku(p) {
      for (const [r, boja] of [[6, O], [5, '#ffffff']] as const) p.krug(6, 9, r, boja).krug(11, 7, r, boja).krug(16, 9, r, boja);
      p.r(4, 12, 15, 11, O).r(5, 11, 13, 11, '#ffffff').r(5, 18, 13, 4, '#cdd2ea').r(8, 10, 1, 7, '#cdd2ea').r(14, 10, 1, 7, '#cdd2ea');
    },
  },

  perac: {
    boje: { m: GUMA.svijetla, M: GUMA.tamna, e: GUMA.svijetla, E: '#cdd2ea', 1: PREGACA.svijetla, 2: PREGACA.tamna },
    uzorak: (x, y, znak) => (jeOdjeca(znak) && x >= 9 && y >= 12 && y < 20 ? (y === 15 ? '2' : '1') : znak),
    dodaci: (p, y) => p.r(5, y + 1, 7, 3, O).r(6, Math.max(0, y), 3, 3, PJENA.bijela).r(9, y + 1, 3, 2, PJENA.bijela).r(5, y + 2, 2, 2, PJENA.bijela).r(8, y + 3, 2, 1, PJENA.sjena).r(3, y + 3, 1, 1, PJENA.bijela),
    portret: { pregaca: PREGACA.svijetla, pozadina: '#2f8f8a' },
    naPortretu(p) {
      pjena(p, [[10, 5, 3], [16, 3, 4], [22, 6, 2]]);
      p.krug(27, 13, 1, PJENA.bijela).krug(4, 9, 1, PJENA.bijela);
    },
    naStriku(p) {
      for (const x of [1, 12]) {
        p.r(x, 2, 8, 14, O).r(x, 15, 9, 9, O).r(x + 1, 3, 6, 12, GUMA.svijetla).r(x + 1, 15, 7, 5, GUMA.svijetla).r(x + 1, 3, 6, 2, GUMA.tamna);
        p.r(x + 1, 19, 7, 4, GUMA.svijetla).r(x + 3, 19, 1, 5, O).r(x + 6, 19, 1, 5, O).r(x + 1, 13, 1, 6, GUMA.tamna);
      }
    },
  },
};

export function nacrtajPortretMate(p: Platno, kadar: number, odjeca: string): void {
  const { portret, naPortretu } = STILOVI[odjeca]!;
  nacrtajPortret(p, { ...(likovi.mate.izgled as Izgled), ...portret }, kadar);
  naPortretu?.(p);
}
