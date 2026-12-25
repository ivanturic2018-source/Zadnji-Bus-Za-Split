import { beforeEach, describe, expect, it } from 'vitest';
import { obrisi, pohraniSamoUMemoriju } from '../src/sustavi/pohrana';
import { novoStanje } from '../src/sustavi/pravila';
import type { Zapis } from '../src/sustavi/spremanje';
import { oznaka, tragDoTajne, type Oznaka } from '../src/sustavi/trag';
import { dodajUZbirku, prosaoIgru } from '../src/sustavi/zbirka';

pohraniSamoUMemoriju();
beforeEach(() => obrisi('zbirka'));

const zapis = (mjesto: string, gotovaMiniIgra: boolean, knjiga: boolean, ...oznake: Oznaka[]): Zapis => ({
  vrsta: 'igra',
  mjesto: mjesto as 'zagreb',
  gotovaMiniIgra,
  stanje: { ...novoStanje(), suveniri: knjiga ? ['slavonski-brod'] : [], obavljeno: oznake.map(oznaka) },
});
const POZDRAVI: Oznaka[] = ['sat-1', 'sat-2', 'sat-3'];
const ISPOCETKA = { koraci: [false, false, false], jos: false };

describe('pomoć za tajni level', () => {
  it('nudi se tek nakon prvog završetka, a sam suvenir nije dovoljan', () => {
    expect(prosaoIgru()).toBe(false);
    dodajUZbirku('suveniri', 'vukovar');
    expect(prosaoIgru()).toBe(false);
    dodajUZbirku('zavrseci', 'gulas');
    expect(prosaoIgru()).toBe(true);
  });

  it('bez čitljive spremljene igre sve kreće od početka', () => {
    expect(tragDoTajne({ vrsta: 'nema' })).toEqual(ISPOCETKA);
    expect(tragDoTajne({ vrsta: 'ostecena' })).toEqual(ISPOCETKA);
  });

  it('prati knjigu, sat i tramvaj', () => {
    expect(tragDoTajne(zapis('vukovar', false, false))).toEqual({ koraci: [false, false, false], jos: true });
    expect(tragDoTajne(zapis('slavonski-brod', true, true))).toEqual({ koraci: [true, false, false], jos: true });
    expect(tragDoTajne(zapis('zagreb', false, true, 'sat-1'))).toEqual({ koraci: [true, false, false], jos: true });
    expect(tragDoTajne(zapis('zagreb', true, true, ...POZDRAVI))).toEqual({ koraci: [true, true, false], jos: true });
    expect(tragDoTajne(zapis('zagreb', true, true, ...POZDRAVI, 'usao'))).toEqual({ koraci: [true, true, true], jos: true });
  });

  it.each([
    ['knjiga je ostala u Brodu', zapis('slavonski-brod', true, false)],
    ['sat nije pozdravljen prije mini igre', zapis('zagreb', true, true, 'sat-1')],
    ['tramvaj je odbijen', zapis('zagreb', true, true, ...POZDRAVI, 'odbio')],
    ['Varaždin je već prošao', zapis('zagreb', true, true, ...POZDRAVI, 'usao', 'gotovo')],
    ['Zagreb je daleko iza', zapis('split', false, true, ...POZDRAVI)],
  ])('šalje u novu igru kad %s', (_opis, spremljena) => expect(tragDoTajne(spremljena)).toEqual(ISPOCETKA));
});
