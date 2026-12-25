import podaci from '../podaci/ljestvica.json';
import { brojOdlicnih } from '../sustavi/bodovi';
import type { Stanje } from '../sustavi/pravila';

export interface Rezultat {
  nadimak: string;
  minute: number;
  kulen: number;
  suveniri: number;
  mamaPozivi: number;
  odlicneMiniIgre: number;
}

export interface RedakLjestvice {
  mjesto: number;
  nadimak: string;
  minute: number;
  kulen: number;
  bodovi: number;
}

export interface Plasman {
  mjesto: number;
  bodovi: number;
}

/** Igra mora raditi i bez backenda, pa se njegov izostanak vraća kao običan odgovor. */
export type Odgovor<T> =
  | { vrsta: 'ok'; podaci: T }
  | { vrsta: 'odbijeno'; greska: string }
  | { vrsta: 'nedostupno' };

const CEKAJ_NAJVISE = 5000;

type Objekt = Record<string, unknown>;
const jeObjekt = (x: unknown): x is Objekt => typeof x === 'object' && x !== null;
const imaBrojeve = (x: unknown, ...polja: string[]): x is Objekt =>
  jeObjekt(x) && polja.every((polje) => typeof x[polje] === 'number');

const jePlasman = (x: unknown): x is Plasman => imaBrojeve(x, 'mjesto', 'bodovi');
const jeLjestvica = (x: unknown): x is RedakLjestvice[] =>
  Array.isArray(x) &&
  x.every((r) => imaBrojeve(r, 'mjesto', 'minute', 'kulen', 'bodovi') && typeof r.nadimak === 'string');

async function upitaj<T>(adresa: string, jeIspravno: (x: unknown) => x is T, zahtjev?: RequestInit): Promise<Odgovor<T>> {
  try {
    const odgovor = await fetch(adresa, { ...zahtjev, signal: AbortSignal.timeout(CEKAJ_NAJVISE) });
    const sadrzaj: unknown = await odgovor.json();
    if (odgovor.ok && jeIspravno(sadrzaj)) return { vrsta: 'ok', podaci: sadrzaj };
    if ((odgovor.status === 400 || odgovor.status === 429) && jeObjekt(sadrzaj) && typeof sadrzaj.greska === 'string') {
      return { vrsta: 'odbijeno', greska: sadrzaj.greska };
    }
  } catch {
    // Backend je ugašen, predugo šuti ili nije odgovorio JSON-om
  }
  return { vrsta: 'nedostupno' };
}

/** @param osnova Adresa backenda iz .env; bez nje je ljestvica jednostavno nedostupna. */
export function vezaPremaLjestvici(osnova: string | undefined) {
  const adresa = osnova && `${osnova.replace(/\/+$/, '')}/api/rezultati`;
  return {
    async najbolji(): Promise<Odgovor<RedakLjestvice[]>> {
      return adresa ? upitaj(adresa, jeLjestvica) : { vrsta: 'nedostupno' };
    },
    async posalji(rezultat: Rezultat): Promise<Odgovor<Plasman>> {
      if (!adresa) return { vrsta: 'nedostupno' };
      return upitaj(adresa, jePlasman, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rezultat),
      });
    },
  };
}

/**
 * "localhost" iz .env na mobitelu znači sam mobitel. Kad je igra otvorena s druge adrese,
 * upit zato ide na tu adresu, a Vite ga proslijedi ljestvici na računalu.
 */
export function adresaLjestvice(izEnv: string | undefined, stranica?: Pick<Location, 'hostname' | 'origin'>) {
  if (!izEnv || !stranica || !URL.canParse(izEnv)) return izEnv;
  return new URL(izEnv).hostname === 'localhost' && stranica.hostname !== 'localhost' ? stranica.origin : izEnv;
}

export const ljestvica = vezaPremaLjestvici(adresaLjestvice(import.meta.env.VITE_LJESTVICA, globalThis.location));

export function rezultatIz(stanje: Stanje, nadimak: string): Rezultat {
  return {
    nadimak,
    minute: stanje.minute,
    kulen: stanje.kulen,
    suveniri: stanje.suveniri.length,
    mamaPozivi: stanje.mamaPozivi.length,
    odlicneMiniIgre: brojOdlicnih(stanje),
  };
}

/** Isto pravilo kao na backendu, da igrač grešku vidi bez čekanja. Vraća poruku ili `null`. */
export function greskaNadimka(nadimak: string): string | null {
  const { od, do: najvise } = podaci.nadimak;
  const duljina = [...nadimak].length;
  if (duljina < od || duljina > najvise) return podaci.upis.duljina;
  return /^[\p{L}0-9 _-]+$/u.test(nadimak) ? null : podaci.upis.znakovi;
}
