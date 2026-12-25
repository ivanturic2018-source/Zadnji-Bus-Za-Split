import { describe, expect, it } from 'vitest';
import karta from '../src/podaci/karta.json';
import { mamaPamti, odaberiZavrsetak, zavrseci } from '../src/sustavi/zavrsetak';

const mjesta = karta.ruta.map((m) => m.mjesto);
const ishod = (minute: number, kulen: number, suvenira = 0, poziva = 9) => ({
  minute,
  kulen,
  suveniri: mjesta.slice(0, suvenira),
  mamaPozivi: mjesta.slice(0, poziva),
});

describe('odabir završetka', () => {
  it.each([
    ['legenda', 1500, 80, 10, 9],
    ['legenda', 1050, 100, 10, 9],
    // Za Legendu mora biti ispunjeno baš sve
    ['junak', 1500, 79, 10, 9],
    ['junak', 1500, 100, 9, 9],
    ['junak', 1500, 100, 10, 8],
    ['junak', 1500, 60, 0, 0],
    ['brat', 1500, 59, 10, 9],
    ['brat', 1500, 20, 0, 0],
    ['spaga', 1500, 19, 10, 9],
    ['spaga', 1500, 0, 0, 0],
    // Minutu nakon roka više nije važno koliko je sve ostalo dobro
    ['gulas', 1501, 100, 10, 9],
    ['gulas', 1501, 20, 0, 0],
    ['sudje', 1501, 19, 10, 9],
    ['sudje', 5000, 0, 0, 0],
  ])('%s: %i minuta, %i %% kulena, %i suvenira, %i javljanja', (id, minute, kulen, suvenira, poziva) => {
    expect(odaberiZavrsetak(ishod(minute, kulen, suvenira, poziva)).id).toBe(id);
  });

  it('za svaki mogući ishod postoji završetak', () => {
    for (const minute of [1050, 1500, 1501, 10000]) {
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
    expect(mamaPamti(ishod(1300, 50, 0, 9))).toEqual([]);
    expect(mamaPamti(ishod(1300, 50, 0, 7))).toEqual([]);
    expect(mamaPamti(ishod(1300, 50, 0, 6))).toHaveLength(1);
  });

  it('spominje koliko ih je bilo', () => {
    expect(mamaPamti(ishod(1300, 50, 0, 3))[0]).toMatchObject({ tko: 'mama', tekst: expect.stringContaining(' 6.') });
  });
});
