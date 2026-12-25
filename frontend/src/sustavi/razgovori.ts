import type { Izgled } from '../grafika/osobe';
import likoviJson from '../podaci/likovi.json';
import opcenito from '../podaci/razgovori/opcenito.json';
import gospic from '../podaci/razgovori/gospic.json';
import karlovac from '../podaci/razgovori/karlovac.json';
import osijek from '../podaci/razgovori/osijek.json';
import rijeka from '../podaci/razgovori/rijeka.json';
import sibenik from '../podaci/razgovori/sibenik.json';
import split from '../podaci/razgovori/split.json';
import zadar from '../podaci/razgovori/zadar.json';
import brod from '../podaci/razgovori/slavonski-brod.json';
import vukovar from '../podaci/razgovori/vukovar.json';
import zagreb from '../podaci/razgovori/zagreb.json';
import type { ImeMjesta } from './mjesto';
import type { Nacin } from './pravila';
import type { Zvuk } from './sinteza';

export type ImeLika = keyof typeof likoviJson;

export interface Lik {
  ime: string;
  izgled: Izgled;
}

/** Jedna rečenica; bez govornika (null) to je opis onoga što se dogodilo. */
export interface Redak {
  tko: ImeLika | null;
  tekst: string;
  /** Slika i naslov umjesto portreta i imena, npr. za suvenir. */
  slika?: string;
  naslov?: string;
  /** Čuje se čim se rečenica pojavi, npr. kad Jozo kukurikne. */
  zvuk?: Zvuk;
  /** Čuje se samo ako je ovo među obavljenim stvarima, npr. "tajna/glavni-grad". */
  ako?: string;
}

interface Opcija {
  natpis: string;
  poslije: Redak[];
}

export interface Izbor extends Record<Nacin, Opcija & { prizor: string }> {
  zaglavlje: string;
  odustani: Opcija;
}

/** Sporedni lik: razgovor prvi put košta vrijeme, poslije ima samo kratku rečenicu. */
export interface SporedniRazgovor {
  uputa: string;
  prvi: Redak[];
  poslije: Redak[];
}

/** Lik s glavnim problemom mjesta i izborom A, B ili C. */
export interface GlavniRazgovor {
  uputa: string;
  prvi: Redak[];
  podsjetnik: Redak[];
  izbor: Izbor;
  rijeseno: Redak[];
  /** Što dalje, nakon što je problem riješen. */
  obavijest: string;
}

export type Razgovor = SporedniRazgovor | GlavniRazgovor;

/** Kava ili hrana i sitni posao; svako se može jednom po mjestu. */
interface Usputno {
  uputa: string;
  prizor: string;
  poslije: Redak[];
}

export interface TekstoviMjesta {
  uvod: Redak[];
  /** Kad bus koji čeka ode Mati pred nosom. */
  bus?: Redak[];
  /** Matin odgovor mami, ovisno o tome je li kulen još čitav. */
  mama?: Record<'citav' | 'nacet', Redak[]> & { /** Umjesto uobičajenog maminog pitanja. */ pitanje?: Redak };
  tocke: { hrana: Usputno; posao: Usputno; suvenir: { uputa: string; poslije: Redak[] } };
  /** `scena` se odigra nakon što igrač potvrdi polazak. */
  polazak: { zaglavlje: string; kreni: string; scena: Redak[] };
  likovi: Partial<Record<ImeLika, Razgovor>>;
}

export const likovi = likoviJson as Record<ImeLika, Lik>;
export const opciTekstovi = opcenito as {
  nedostaje: Record<'novac' | 'kulen', string>;
  san: Record<'jozo' | 'prespavao', Redak[]>;
  mama: { zaglavlje: string; javiSe: string; neJaviSe: string; pitanje: Redak; propusteno: Redak[] };
  polazak: { ostani: string };
};

const mjesta = { vukovar, osijek, 'slavonski-brod': brod, zagreb, karlovac, rijeka, gospic, zadar, sibenik, split } as Record<
  ImeMjesta,
  TekstoviMjesta
>;

/** Glas prati izgled: brkovi su dublji, pundže i marame više, a svatko ima i svoju boju. */
export function visinaGlasa(tko: ImeLika): number {
  const { frizura, pokrivalo, brkovi, star } = likovi[tko].izgled;
  const visok = frizura === 'duga' || frizura === 'pundja' || pokrivalo === 'marama';
  const osobno = [...tko].reduce((zbroj, slovo) => zbroj + slovo.charCodeAt(0), 0) % 9;
  return (visok ? 1.5 : brkovi ? 0.72 : 1) * (star ? 0.9 : 1) * (0.92 + osobno * 0.02);
}

export function tekstoviMjesta(mjesto: ImeMjesta): TekstoviMjesta {
  return mjesta[mjesto];
}

/** Kako se zvao odgovor kojim je riješen glavni problem mjesta, npr. "Popravi ogradu". */
export function opisOdluke(mjesto: ImeMjesta, nacin: 'A' | 'B' | 'C'): string | undefined {
  const glavni = Object.values(mjesta[mjesto].likovi).find((r): r is GlavniRazgovor => 'izbor' in r);
  return glavni?.izbor[nacin].natpis;
}

export function razgovorS(mjesto: ImeMjesta, lik: ImeLika): Razgovor {
  const razgovor = mjesta[mjesto].likovi[lik];
  if (!razgovor) throw new Error(`Lik "${lik}" nema razgovor u mjestu "${mjesto}".`);
  return razgovor;
}
