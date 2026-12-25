import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Rezultat } from '../provjere/rezultat.ts';
import { ISPRED, POPIS, UNOS, zaPopis, zaUnos, type RedakBaze, type RedakLjestvice } from './upiti.ts';

const MAPA = resolve(import.meta.dirname, '../../cloudflare/migracije');
/** Iste datoteke stvaraju i tablicu na internetu. */
const TABLICA = readFileSync(resolve(MAPA, '0001_rezultati.sql'), 'utf8');

export interface Baza {
  /** Sprema rezultat i vraća njegovo mjesto na ljestvici. */
  spremi(rezultat: Rezultat, bodovi: number): number;
  najbolji(koliko: number): RedakLjestvice[];
  zatvori(): void;
}

/** @param putanja Datoteka baze, ili ":memory:" za privremenu bazu u testovima. */
export function otvoriBazu(putanja: string): Baza {
  const baza = new DatabaseSync(putanja);
  baza.exec(TABLICA);
  // Baza napravljena prije nego što se pamtio put dobije samo novi stupac; rezultati ostaju.
  const stupci = baza.prepare("SELECT name FROM pragma_table_info('rezultati')").all();
  if (!stupci.some(({ name }) => name === 'put')) baza.exec('ALTER TABLE rezultati ADD COLUMN put TEXT');

  const unos = baza.prepare(UNOS);
  const ispred = baza.prepare(ISPRED);
  const popis = baza.prepare(POPIS);

  return {
    spremi(rezultat, bodovi) {
      const { id } = unos.get(...zaUnos(rezultat, bodovi)) as { id: number };
      const { broj } = ispred.get(bodovi, rezultat.minute, id) as { broj: number };
      return broj + 1;
    },
    najbolji: (koliko) => zaPopis(popis.all(koliko) as unknown as RedakBaze[]),
    zatvori: () => baza.close(),
  };
}
