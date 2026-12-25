import { DatabaseSync } from 'node:sqlite';
import type { Rezultat } from '../provjere/rezultat.ts';

export interface RedakLjestvice extends Rezultat {
  mjesto: number;
  bodovi: number;
}

export interface Baza {
  /** Sprema rezultat i vraća njegovo mjesto na ljestvici. */
  spremi(rezultat: Rezultat, bodovi: number): number;
  najbolji(koliko: number): RedakLjestvice[];
  zatvori(): void;
}

/** @param putanja Datoteka baze, ili ":memory:" za privremenu bazu u testovima. */
export function otvoriBazu(putanja: string): Baza {
  const baza = new DatabaseSync(putanja);
  baza.exec(`
    CREATE TABLE IF NOT EXISTS rezultati (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nadimak TEXT NOT NULL,
      minute INTEGER NOT NULL,
      kulen INTEGER NOT NULL,
      suveniri INTEGER NOT NULL,
      mama_pozivi INTEGER NOT NULL,
      odlicne_mini_igre INTEGER NOT NULL,
      bodovi INTEGER NOT NULL,
      vrijeme_unosa TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    ) STRICT;
    CREATE INDEX IF NOT EXISTS poredak ON rezultati (bodovi DESC, minute, id);
  `);

  // Vrijednosti idu samo kroz parametre, nikad spajanjem teksta.
  const unos = baza.prepare(`
    INSERT INTO rezultati (nadimak, minute, kulen, suveniri, mama_pozivi, odlicne_mini_igre, bodovi)
    VALUES (:nadimak, :minute, :kulen, :suveniri, :mamaPozivi, :odlicneMiniIgre, :bodovi)
  `);
  // Kod istih bodova prvi je onaj s manje minuta, a zatim onaj koji je prije stigao.
  const ispred = baza.prepare(`
    SELECT COUNT(*) AS broj FROM rezultati
    WHERE bodovi > :bodovi
      OR (bodovi = :bodovi AND minute < :minute)
      OR (bodovi = :bodovi AND minute = :minute AND id < :id)
  `);
  const popis = baza.prepare(`
    SELECT nadimak, minute, kulen, suveniri, mama_pozivi AS mamaPozivi,
      odlicne_mini_igre AS odlicneMiniIgre, bodovi
    FROM rezultati
    ORDER BY bodovi DESC, minute, id
    LIMIT :koliko
  `);

  return {
    spremi({ nadimak, minute, kulen, suveniri, mamaPozivi, odlicneMiniIgre }, bodovi) {
      const id = unos.run({ nadimak, minute, kulen, suveniri, mamaPozivi, odlicneMiniIgre, bodovi }).lastInsertRowid;
      const { broj } = ispred.get({ bodovi, minute, id }) as { broj: number };
      return broj + 1;
    },
    najbolji(koliko) {
      const redci = popis.all({ koliko }) as unknown as Omit<RedakLjestvice, 'mjesto'>[];
      return redci.map((redak, i) => ({ mjesto: i + 1, ...redak }));
    },
    zatvori: () => baza.close(),
  };
}
