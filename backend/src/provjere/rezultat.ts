import pravila from '../pravila.json' with { type: 'json' };

export interface Rezultat {
  nadimak: string;
  minute: number;
  kulen: number;
  suveniri: number;
  mamaPozivi: number;
  odlicneMiniIgre: number;
}

export type Provjera = { rezultat: Rezultat } | { greska: string };

type Brojka = keyof typeof pravila.granice;

/** Slova bilo koje abecede, pa prolaze i č, ć, ž, š, đ. */
const DOPUSTENO = /^[\p{L}0-9 _-]+$/u;

/** Prihvaća samo ono što je igra stvarno mogla poslati; inače kaže što nije u redu. */
export function provjeriRezultat(tijelo: unknown): Provjera {
  if (typeof tijelo !== 'object' || tijelo === null || Array.isArray(tijelo)) {
    return { greska: 'Pošalji rezultat kao JSON objekt.' };
  }
  const podaci = tijelo as Record<string, unknown>;

  if (typeof podaci.nadimak !== 'string') return { greska: 'Nedostaje nadimak.' };
  // Isto slovo može biti zapisano na dva načina (č ili c + kvačica); sprema se jedan.
  const nadimak = podaci.nadimak.normalize('NFC').trim();
  const { od, do: najvise } = pravila.nadimak;
  const duljina = [...nadimak].length;
  if (duljina < od || duljina > najvise) {
    return { greska: `Nadimak mora imati od ${od} do ${najvise} znakova.` };
  }
  if (!DOPUSTENO.test(nadimak)) {
    return { greska: 'Nadimak smije imati samo slova, brojke, razmak, crticu i podvlaku.' };
  }

  const brojke = {} as Record<Brojka, number>;
  for (const [ime, granica] of Object.entries(pravila.granice) as [Brojka, { od: number; do: number }][]) {
    const broj = podaci[ime];
    if (typeof broj !== 'number' || !Number.isInteger(broj) || broj < granica.od || broj > granica.do) {
      return { greska: `Polje "${ime}" mora biti cijeli broj od ${granica.od} do ${granica.do}.` };
    }
    brojke[ime] = broj;
  }
  return { rezultat: { nadimak, ...brojke } };
}
