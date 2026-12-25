import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Komentar } from '../provjere/komentar.ts';
import type { Rezultat } from '../provjere/rezultat.ts';
import { ISPRED, POPIS, UNOS, UNOS_KOMENTARA, zaPopis, zaUnos, type RedakBaze, type RedakLjestvice } from './upiti.ts';

const MAPA = resolve(import.meta.dirname, '../../cloudflare/migracije');
/** Iste datoteke stvaraju i tablice na internetu. */
const TABLICE = readdirSync(MAPA).sort().map((ime) => readFileSync(resolve(MAPA, ime), 'utf8')).join('\n');

export interface Baza {
  /** Sprema rezultat i vraća njegovo mjesto na ljestvici. */
  spremi(rezultat: Rezultat, bodovi: number): number;
  najbolji(koliko: number): RedakLjestvice[];
  komentiraj(komentar: Komentar): void;
  zatvori(): void;
}

/** @param putanja Datoteka baze, ili ":memory:" za privremenu bazu u testovima. */
export function otvoriBazu(putanja: string): Baza {
  const baza = new DatabaseSync(putanja);
  baza.exec(TABLICE);
  // Baza napravljena prije nego što se pamtio put dobije samo novi stupac; rezultati ostaju.
  const stupci = baza.prepare("SELECT name FROM pragma_table_info('rezultati')").all();
  if (!stupci.some(({ name }) => name === 'put')) baza.exec('ALTER TABLE rezultati ADD COLUMN put TEXT');

  const unos = baza.prepare(UNOS);
  const ispred = baza.prepare(ISPRED);
  const popis = baza.prepare(POPIS);
  const unosKomentara = baza.prepare(UNOS_KOMENTARA);

  return {
    spremi(rezultat, bodovi) {
      const { id } = unos.get(...zaUnos(rezultat, bodovi)) as { id: number };
      const { broj } = ispred.get(bodovi, rezultat.minute, id) as { broj: number };
      return broj + 1;
    },
    najbolji: (koliko) => zaPopis(popis.all(koliko) as unknown as RedakBaze[]),
    komentiraj({ nadimak, komentar }) {
      unosKomentara.get(nadimak, komentar);
    },
    zatvori: () => baza.close(),
  };
}
