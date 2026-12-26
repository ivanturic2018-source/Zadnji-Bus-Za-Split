import { beforeEach, describe, expect, it } from 'vitest';
import podaci from '../src/podaci/odjeca.json';
import zavrseci from '../src/podaci/zavrseci.json';
import { STILOVI } from '../src/grafika/odjeca';
import { ODJECA, odabrana, odjecaZa, otkljucana, zapamtiOdjecu } from '../src/sustavi/odjeca';
import { obrisi, pohraniSamoUMemoriju, zapisi } from '../src/sustavi/pohrana';
import { dodajUZbirku } from '../src/sustavi/zbirka';

pohraniSamoUMemoriju();
beforeEach(() => ['zbirka', 'odjeca'].forEach(obrisi));

describe('Matina odjeća', () => {
  it('svaki završetak otključava točno jedan komad, a svaki komad ima crtež', () => {
    expect(ODJECA.slice(1).map((o) => o.zavrsetak).sort()).toEqual(zavrseci.zavrseci.map(({ id }) => id).sort());
    expect(ODJECA.map(({ id }) => id).sort()).toEqual(Object.keys(STILOVI).sort());
    expect(odjecaZa('legenda')?.naziv).toBe('Zlatni Mate');
  });

  it('na početku je dostupna samo košulja', () => {
    expect(ODJECA.filter(otkljucana)).toEqual([podaci.stavke[0]]);
    expect(odabrana()).toBe('obicna');
  });

  it('završetak otključa svoju, i ona ostane na Mati', () => {
    dodajUZbirku('zavrseci', 'legenda');
    zapamtiOdjecu('zlatni');
    expect(odabrana()).toBe('zlatni');
    expect(ODJECA.filter(otkljucana)).toHaveLength(2);
  });

  it('zaključana, nepoznata ili oštećena znači običnu', () => {
    for (const zapis of ['zlatni', 'nema', 7, null, { id: 'zlatni' }]) {
      zapisi('odjeca', zapis);
      expect(odabrana()).toBe('obicna');
    }
  });
});
