import podaci from '../podaci/zavrseci.json';
import type { Stanje } from './pravila';
import type { Redak } from './razgovori';
import { naVrijeme } from './vrijeme';

interface Polozaj {
  x: number;
  y: number;
  /** Gleda ulijevo. */
  lijevo?: boolean;
}

/** Tko i što se vidi u jednoj sceni bez hodanja. */
export interface PodaciPozornice {
  /** Doba dana za scene na otvorenom; bez toga svjetlo ostaje neutralno. */
  svjetlo?: 'zlatno' | 'noc';
  /** Slike preko cijelog ekrana, od najudaljenije. */
  slojevi: string[];
  predmeti: { slika: string; x: number; y: number }[];
  /** Predmeti ispred likova, npr. stol. */
  ispred?: { slika: string; x: number; y: number }[];
  mate: Polozaj;
  jozo: Polozaj;
  /** `kao`: isti lik u drugoj odjeći. */
  glumci: (Polozaj & { lik: string; kao?: string })[];
  /** U pozadini stoje svi likovi s puta. */
  svi?: boolean;
}

export interface Zavrsetak {
  id: string;
  naziv: string;
  /** Što u vitrini piše dok završetak nije otključan. */
  trag: string;
  uvjet: { naVrijeme: boolean; kulen: number; suvenira?: number; mamaPoziva?: number };
  pozornica: PodaciPozornice;
  /** `slavlje`: dok traje ovaj dio razgovora, svi skaču i plješću. */
  dijelovi: { slavlje?: boolean; redci: Redak[] }[];
  kartica: string;
}

export const zavrseci = podaci.zavrseci as Zavrsetak[];
/** Mama zove u svakom mjestu osim u Splitu. */
export const MAMINIH_POZIVA = 9;

type Ishod = Pick<Stanje, 'minute' | 'kulen' | 'suveniri' | 'mamaPozivi'>;

/** Prvi završetak s popisa čiji su uvjeti ispunjeni. */
export function odaberiZavrsetak({ minute, kulen, suveniri, mamaPozivi }: Ishod): Zavrsetak {
  return zavrseci.find(
    ({ uvjet }) =>
      uvjet.naVrijeme === naVrijeme(minute) &&
      kulen >= uvjet.kulen &&
      suveniri.length >= (uvjet.suvenira ?? 0) &&
      mamaPozivi.length >= (uvjet.mamaPoziva ?? 0),
  )!;
}

/** Mamina dodatna rečenica, ako je propušteno previše poziva. */
export function mamaPamti({ mamaPozivi }: Pick<Stanje, 'mamaPozivi'>): Redak[] {
  const { propustenihOd, redak } = podaci.mama;
  const propusteno = MAMINIH_POZIVA - mamaPozivi.length;
  if (propusteno < propustenihOd) return [];
  return [{ ...(redak as Redak), tekst: redak.tekst.replace('{broj}', String(propusteno)) }];
}
