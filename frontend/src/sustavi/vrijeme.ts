import pravila from '../podaci/pravila.json';
import sucelje from '../podaci/sucelje.json';
import type { Stanje } from './pravila';
import { popuni } from './tekst';

const DAN = 24 * 60;

export type DobaDana = 'zalazak' | 'noc' | 'zora' | 'dan' | 'zlatno' | 'kisa';

/** Rok koji vrijedi na kraju: svatko tko stigne u Split prošao je Rijeku. */
export const KONACNI_ROK = pravila.noviRok;
/** Pod ovim se imenom pamti da je stigla Anina poruka o kasnijoj svadbi. */
export const PORUKA_O_ROKU = ['rijeka', 'rok'] as const;

/** Svadba je u 17:00, a od Anine poruke u Rijeci u 19:00. */
export function vazeciRok({ obavljeno }: Pick<Stanje, 'obavljeno'>): number {
  return obavljeno.includes(PORUKA_O_ROKU.join('/')) ? pravila.noviRok : pravila.rok;
}

/** Minute od ponoći za trenutak u igri. */
function odPonoci(minute: number): number {
  return (pravila.polazakMinuta + minute) % DAN;
}

export function sat(minute: number): { sati: number; minute: number } {
  const m = odPonoci(minute);
  return { sati: Math.floor(m / 60), minute: m % 60 };
}

/** Npr. "pet 18:00". */
export function danISat(minute: number): string {
  const dan = Math.floor((pravila.polazakMinuta + minute) / DAN);
  const s = sat(minute);
  const dvije = (n: number) => String(n).padStart(2, '0');
  return `${pravila.dani[dan % pravila.dani.length]} ${dvije(s.sati)}:${dvije(s.minute)}`;
}

/** Npr. "22 h 5 min", "3 h" ili "45 min". */
export function trajanje(minute: number): string {
  const h = Math.floor(minute / 60);
  const m = minute % 60;
  return [h ? `${h} h` : '', m || !h ? `${m} min` : ''].filter(Boolean).join(' ');
}

export function naVrijeme(minute: number, rok = KONACNI_ROK): boolean {
  return minute <= rok;
}

/** Koliko je ostalo do svadbe ili koliko Mate već kasni. */
export function doSvadbe(minute: number, rok = KONACNI_ROK): string {
  return naVrijeme(minute, rok)
    ? popuni(sucelje.rok.ostalo, { trajanje: trajanje(rok - minute) })
    : popuni(sucelje.rok.kasni, { trajanje: trajanje(minute - rok) });
}

/** @param mjesto U Splitu je dan od podneva do zalaska zlatno popodne, a u Rijeci po danu pada kiša. */
export function dobaDana(minute: number, mjesto = ''): DobaDana {
  const m = odPonoci(minute);
  const doba = pravila.dobaDana.findLast((d) => m >= d.od)!.doba as DobaDana;
  const { kisa } = pravila;
  if (kisa.mjesta.includes(mjesto) && kisa.umjesto.includes(doba)) return 'kisa';
  const { od, mjesta } = pravila.zlatnoPopodne;
  return doba === 'dan' && m >= od && mjesta.includes(mjesto) ? 'zlatno' : doba;
}
