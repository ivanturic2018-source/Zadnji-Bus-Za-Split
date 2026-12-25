import { beforeEach, describe, expect, it } from 'vitest';
import { obrisi, pohraniSamoUMemoriju, procitaj, zapisi } from '../src/sustavi/pohrana';
import { provjeriPostavke } from '../src/sustavi/postavke';
import { novoStanje, type Stanje } from '../src/sustavi/pravila';
import { obrisiIgru, provjeriZapis, spremiIgru, ucitajIgru } from '../src/sustavi/spremanje';
import { dodajUZbirku, provjeriZbirku, ucitajZbirku } from '../src/sustavi/zbirka';

pohraniSamoUMemoriju();

const stanje: Stanje = {
  ...novoStanje(),
  minute: 742,
  novac: 14,
  energija: 65,
  kulen: 78,
  jozoBudio: true,
  odluke: { vukovar: 'A', osijek: 'C' },
  obavljeno: ['vukovar/kata', 'osijek/posao'],
  mamaPozivi: ['vukovar'],
  suveniri: ['vukovar', 'osijek'],
  miniIgre: { vukovar: 'odlicno', osijek: 'lose' },
};
const zapis = { verzija: 1, mjesto: 'zagreb', gotovaMiniIgra: false, stanje };

beforeEach(() => {
  obrisiIgru();
  obrisi('zbirka');
});

describe('spremljena igra', () => {
  it('vrati se ista kakva je spremljena', () => {
    expect(ucitajIgru()).toEqual({ vrsta: 'nema' });
    spremiIgru({ mjesto: 'zagreb', gotovaMiniIgra: true, stanje });
    expect(ucitajIgru()).toEqual({ vrsta: 'igra', mjesto: 'zagreb', gotovaMiniIgra: true, stanje });
    obrisiIgru();
    expect(ucitajIgru()).toEqual({ vrsta: 'nema' });
  });

  it('pamti i mjesto na mapi, a stara igra bez njega i dalje vrijedi', () => {
    spremiIgru({ mjesto: 'zagreb', gotovaMiniIgra: false, x: 412, stanje });
    expect(ucitajIgru()).toMatchObject({ vrsta: 'igra', x: 412 });
    expect(provjeriZapis(zapis)).not.toHaveProperty('x');
  });

  it.each<[string, unknown]>([
    ['položaj koji nije broj', { ...zapis, x: 'lijevo' }],
    ['nije objekt', 'kulen'],
    ['nečitljiv JSON', null],
    ['prazan objekt', {}],
    ['druga verzija', { ...zapis, verzija: 99 }],
    ['nepoznato mjesto', { ...zapis, mjesto: 'atlantida' }],
    ['ime koje postoji na svakom objektu', { ...zapis, mjesto: 'constructor' }],
    ['nema stanja', { ...zapis, stanje: undefined }],
    ['tekst umjesto broja', { ...zapis, stanje: { ...stanje, minute: '742' } }],
    ['negativno vrijeme', { ...zapis, stanje: { ...stanje, minute: -1 } }],
    ['decimalan novac', { ...zapis, stanje: { ...stanje, novac: 1.5 } }],
    ['previše kulena', { ...zapis, stanje: { ...stanje, kulen: 101 } }],
    ['nepoznat način', { ...zapis, stanje: { ...stanje, odluke: { vukovar: 'D' } } }],
    ['nepoznata ocjena', { ...zapis, stanje: { ...stanje, miniIgre: { vukovar: 'super' } } }],
    ['isti suvenir dvaput', { ...zapis, stanje: { ...stanje, suveniri: ['vukovar', 'vukovar'] } }],
    ['popis koji nije popis', { ...zapis, stanje: { ...stanje, mamaPozivi: 'vukovar' } }],
  ])('oštećena se prepozna: %s', (_opis, vrijednost) => {
    expect(provjeriZapis(vrijednost)).toEqual({ vrsta: 'ostecena' });
  });

  it('stara igra iza Rijeke dobije novi rok, a ona prije nje ne', () => {
    const obavljeno = (mjesto: string) => {
      const provjereno = provjeriZapis({ ...zapis, mjesto });
      return provjereno.vrsta === 'igra' ? provjereno.stanje.obavljeno : [];
    };
    expect(obavljeno('gospic')).toContain('rijeka/rok');
    for (const mjesto of ['karlovac', 'rijeka']) expect(obavljeno(mjesto)).not.toContain('rijeka/rok');
    expect(provjeriZapis(provjeriZapis({ ...zapis, mjesto: 'split' }))).toEqual({ vrsta: 'ostecena' });
  });

  it('ispravna prođe provjeru', () => {
    expect(provjeriZapis(zapis).vrsta).toBe('igra');
  });
});

describe('vitrina', () => {
  it('pamti svaki suvenir i završetak jednom, i nakon brisanja igre', () => {
    dodajUZbirku('suveniri', 'zadar');
    dodajUZbirku('suveniri', 'zadar');
    dodajUZbirku('zavrseci', 'brat');
    obrisiIgru();
    expect(ucitajZbirku()).toEqual({ suveniri: ['zadar'], zavrseci: ['brat'] });
  });

  it('iz oštećenog zapisa spasi što se može', () => {
    expect(provjeriZbirku(null)).toEqual({ suveniri: [], zavrseci: [] });
    expect(provjeriZbirku({ suveniri: ['split', 7], zavrseci: 'sve' })).toEqual({ suveniri: ['split'], zavrseci: [] });
  });
});

describe('postavke', () => {
  it('neispravnu vrijednost zamijeni početnom, a ostale zadrži', () => {
    const pocetne = provjeriPostavke(undefined);
    expect(provjeriPostavke({ glazba: 9, zvukovi: 0, brzinaTeksta: 'munjevito', lakseMiniIgre: true })).toEqual({
      ...pocetne,
      zvukovi: 0,
      lakseMiniIgre: true,
    });
  });
});

describe('pohrana', () => {
  it('razlikuje ono čega nema od onoga što se ne može pročitati', () => {
    expect(procitaj('toga-nema')).toBeUndefined();
    zapisi('proba', { a: 1 });
    expect(procitaj('proba')).toEqual({ a: 1 });
  });
});
