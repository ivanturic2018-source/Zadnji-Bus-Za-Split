import { describe, expect, it } from 'vitest';
import karta from '../src/podaci/karta.json';
import { mamaPamti, odaberiZavrsetak, zavrseci } from '../src/sustavi/zavrsetak';

const mjesta = karta.ruta.map((m) => m.mjesto);
const ishod = (minute: number, kulen: number, suvenira = 0, poziva = 8) => ({
  minute,
  kulen,
  suveniri: mjesta.slice(0, suvenira),
  mamaPozivi: mjesta.slice(0, poziva),
});

describe('odabir završetka', () => {
  it.each([
    ['legenda', 1380, 80, 9, 8],
    ['legenda', 1050, 100, 9, 8],
    // Za Legendu mora biti ispunjeno baš sve
    ['junak', 1380, 79, 9, 8],
    ['junak', 1380, 100, 8, 8],
    ['junak', 1380, 100, 9, 7],
    ['junak', 1380, 60, 0, 0],
    ['brat', 1380, 59, 9, 8],
    ['brat', 1380, 20, 0, 0],
    ['spaga', 1380, 19, 9, 8],
    ['spaga', 1380, 0, 0, 0],
    // Minutu nakon roka više nije važno koliko je sve ostalo dobro
    ['gulas', 1381, 100, 9, 8],
    ['gulas', 1381, 20, 0, 0],
    ['sudje', 1381, 19, 9, 8],
    ['sudje', 5000, 0, 0, 0],
  ])('%s: %i minuta, %i %% kulena, %i suvenira, %i javljanja', (id, minute, kulen, suvenira, poziva) => {
    expect(odaberiZavrsetak(ishod(minute, kulen, suvenira, poziva)).id).toBe(id);
  });

  it('za svaki mogući ishod postoji završetak', () => {
    for (const minute of [1050, 1380, 1381, 10000]) {
      for (let kulen = 0; kulen <= 100; kulen++) {
        expect(odaberiZavrsetak(ishod(minute, kulen))).toBeDefined();
      }
    }
  });

  it('svih šest ima ime, trag za vitrinu i scenu', () => {
    expect(zavrseci.map((z) => z.id)).toEqual(['legenda', 'junak', 'brat', 'spaga', 'gulas', 'sudje']);
    for (const { naziv, trag, kartica, dijelovi } of zavrseci) {
      expect([naziv, trag, kartica].every(Boolean)).toBe(true);
      expect(dijelovi.flatMap(({ redci }) => redci).length).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('mamina dodatna rečenica', () => {
  it('stiže tek nakon tri propuštena poziva', () => {
    expect(mamaPamti(ishod(1300, 50, 0, 8))).toEqual([]);
    expect(mamaPamti(ishod(1300, 50, 0, 6))).toEqual([]);
    expect(mamaPamti(ishod(1300, 50, 0, 5))).toHaveLength(1);
  });

  it('spominje koliko ih je bilo', () => {
    expect(mamaPamti(ishod(1300, 50, 0, 2))[0]).toMatchObject({ tko: 'mama', tekst: expect.stringContaining(' 6.') });
  });
});
