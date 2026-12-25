import { describe, expect, it } from 'vitest';
import karta from '../src/podaci/karta.json';
import { izracunajBodove, NAJVISE_BODOVA } from '../src/sustavi/bodovi';
import type { Ocjena } from '../src/sustavi/pravila';

const mjesta = karta.ruta.map((m) => m.mjesto);

function ishod({ minute = 1380, kulen = 0, suvenira = 0, poziva = 0, odlicnih = 0 }) {
  const miniIgre: Record<string, Ocjena> = Object.fromEntries(
    mjesta.map((mjesto, i) => [mjesto, i < odlicnih ? 'odlicno' : i % 2 ? 'prolaz' : 'lose']),
  );
  return { minute, kulen, suveniri: mjesta.slice(0, suvenira), mamaPozivi: mjesta.slice(0, poziva), miniIgre };
}

describe('bodovi', () => {
  it('najviše ih je 2700', () => {
    const bodovi = izracunajBodove(ishod({ minute: 1050, kulen: 100, suvenira: 9, poziva: 8, odlicnih: 9 }));
    expect(bodovi).toEqual({ kulen: 1000, vrijeme: 600, suveniri: 450, mamaPozivi: 200, miniIgre: 450, ukupno: 2700 });
    expect(NAJVISE_BODOVA).toBe(2700);
  });

  it('primjer iz dokumenta: 1290 minuta, 78 %, 7 suvenira, 5 javljanja, 4 odlične igre', () => {
    const bodovi = izracunajBodove(ishod({ minute: 1290, kulen: 78, suvenira: 7, poziva: 5, odlicnih: 4 }));
    expect(bodovi.ukupno).toBe(780 + 180 + 350 + 125 + 200);
  });

  it.each([
    [1000, 600],
    [1080, 600],
    [1081, 598],
    [1379, 2],
    [1380, 0],
    [1381, 0],
    [9999, 0],
  ])('dolazak nakon %i minuta vrijedi %i bodova', (minute, vrijeme) => {
    expect(izracunajBodove(ishod({ minute })).vrijeme).toBe(vrijeme);
  });

  it('"Prolaz" i "Loše" ne donose bodove', () => {
    expect(izracunajBodove(ishod({}))).toMatchObject({ miniIgre: 0, ukupno: 0 });
  });
});
