import karta from '../podaci/karta.json';
import type { Zapis } from './spremanje';

/**
 * Tajni Varaždin 1776. Sve što se ondje dogodi pamti se među obavljenim stvarima, pod "tajna/...",
 * pa ne ulazi u obične brojače suvenira, poziva i mini igara.
 */
export type Oznaka =
  | 'sat-1' | 'sat-2' | 'sat-3'
  | 'usao' | 'odbio' | 'pusten' | 'mama' | 'ignac' | 'eleonora' | 'kapetan' | 'naslikan'
  | 'ugaseno' | 'glavni-grad' | 'pero' | 'pero-potroseno' | 'gotovo';

export const MJESTO = 'tajna';
export const oznaka = (o: Oznaka) => `${MJESTO}/${o}`;

export interface Trag {
  /** Knjiga bajki, sat na Trgu, zlatni tramvaj. */
  koraci: [boolean, boolean, boolean];
  /** Može li se do Varaždina još stići u spremljenoj igri. */
  jos: boolean;
}

const redni = (mjesto: string) => karta.ruta.findIndex((m) => m.mjesto === mjesto);

/** Dokle je spremljena igra stigla prema Varaždinu; ako je prilika prošla, sve kreće od početka. */
export function tragDoTajne(zapis: Zapis): Trag {
  const ispocetka: Trag = { koraci: [false, false, false], jos: false };
  if (zapis.vrsta !== 'igra') return ispocetka;
  const { mjesto, gotovaMiniIgra, stanje } = zapis;
  const ima = (o: Oznaka) => stanje.obavljeno.includes(oznaka(o));
  const knjiga = stanje.suveniri.includes('slavonski-brod');
  const zvao = ima('sat-3');
  // Na mjestu gdje treba nešto napraviti ima se vremena samo do mini igre.
  const stize = (cilj: string) => redni(mjesto) < redni(cilj) || (mjesto === cilj && !gotovaMiniIgra);
  const ceka = mjesto === 'zagreb' && zvao && !ima('odbio') && !ima('gotovo');
  if (!ceka && !stize(knjiga ? 'zagreb' : 'slavonski-brod')) return ispocetka;
  return { koraci: [knjiga, zvao, ima('usao')], jos: true };
}
