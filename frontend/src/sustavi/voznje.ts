import type { VrstaVozila } from '../grafika/Vozilo';
import karta from '../podaci/karta.json';
import voznje from '../podaci/voznje.json';
import type { ImeMjesta } from './mjesto';
import type { Ucinak } from './pravila';
import type { Redak } from './razgovori';

export type DogadajVoznje = 'bicikl' | 'puz' | 'bus' | 'lubenica' | 'pcela' | 'kapa' | 'hrid' | PosebanDogadaj;
/** Ne pretječe nitko, nego se mijenja vrijeme, vozilo ili krajolik. */
export type PosebanDogadaj = 'kraj-kise' | 'prikolica' | 'brda';

export interface Voznja {
  do: ImeMjesta;
  minute: number;
  vozi: string;
  vozilo: VrstaVozila;
  /** Koliko brzo prolazi krajolik, u pikselima u sekundi. */
  brzina: number;
  /** Što se vidi uz cestu; bez toga slavonska polja. */
  krajolik?: 'slavonija' | 'brezuljci' | 'lika' | 'velebit' | 'dalmacija' | 'more' | 'kvarner';
  /** Kreće po kiši; prestane na događaj "kraj-kise". */
  kisa?: boolean;
  /** Razgovor po dijelovima; svaki može početi nečim što se vidi na cesti. */
  dijelovi: { dogadaj?: DogadajVoznje; redci: Redak[] }[];
  pitanje: string;
  odgovori: { natpis: string; ucinak: Ucinak; poslije: Redak[] }[];
  dolazak: string;
}

export type PocetakVoznje = keyof typeof voznje;

/** Iz Splita se ne ide dalje. */
export function imaVoznju(mjesto: string): mjesto is PocetakVoznje {
  return mjesto in voznje;
}

export function voznjaIz(mjesto: PocetakVoznje): Voznja {
  return voznje[mjesto] as Voznja;
}

export function nazivMjesta(mjesto: string): string {
  return karta.ruta.find((m) => m.mjesto === mjesto)?.naziv ?? mjesto;
}
