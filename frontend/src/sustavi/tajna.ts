import type { Stanje } from './pravila';
import { igra } from './stanje';
import { MJESTO, oznaka, type Oznaka } from './trag';
import { imaVoznju } from './voznje';

export { oznaka, type Oznaka };

export const ima = (o: Oznaka, stanje: Pick<Stanje, 'obavljeno'> = igra.sada): boolean => stanje.obavljeno.includes(oznaka(o));
export const zapamti = (o: Oznaka): void => igra.zabiljezi(MJESTO, o);

/** Sat na Trgu odgovara samo onome tko ima knjigu bajki. */
export const imaKnjigu = (): boolean => igra.sada.suveniri.includes('slavonski-brod');

/** Koliko je puta Mate pozdravio sat, najviše tri. */
export function pozdrava(): number {
  return (['sat-1', 'sat-2', 'sat-3'] as const).filter((o) => ima(o)).length;
}

/** Anđeosko pero dopušta da se jedna neuspjela mini igra ponovi. */
export const imaPero = (): boolean => ima('pero') && !ima('pero-potroseno');

/** Kamo nakon mini igre nekog mjesta. Na isto mjesto vraća i nastavak spremljene igre. */
export function nakonMiniIgre(mjesto: string): [scena: string, ulaz?: object] {
  if (!imaVoznju(mjesto)) return ['Trk'];
  if (mjesto === 'zagreb' && ima('sat-3') && !ima('gotovo') && !ima('odbio')) {
    return ima('usao') ? ['Varazdin'] : ['ZlatniTramvaj', { smjer: 'odlazak' }];
  }
  return ['Karta', { iz: mjesto }];
}
