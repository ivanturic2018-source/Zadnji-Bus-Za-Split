import type Phaser from 'phaser';
import karta from '../podaci/karta.json';
import { pohraniSamoUMemoriju } from './pohrana';
import type { Stanje } from './pravila';
import { igra } from './stanje';
import { imaVoznju, voznjaIz } from './voznje';
import { oznaka, type Oznaka } from './tajna';
import { PORUKA_O_ROKU } from './vrijeme';
import { zavrseci } from './zavrsetak';

/** Koliko minuta otprilike prođe u jednom mjestu. */
const MINUTA_PO_MJESTU = 60;

const mjesta = karta.ruta.map((m) => m.mjesto);

/** Put kakav bi mogao dovesti do zadanog završetka. */
function stanjeZa(id: string): Partial<Stanje> | undefined {
  const uvjet = zavrseci.find((z) => z.id === id)?.uvjet;
  if (!uvjet) return undefined;
  const ocjene = ['odlicno', 'prolaz', 'lose'] as const;
  const nacini = ['A', 'B', 'C'] as const;
  return {
    minute: uvjet.naVrijeme ? 1440 : 1595,
    obavljeno: [PORUKA_O_ROKU.join('/')],
    novac: 12,
    energija: 60,
    kulen: Math.min(100, uvjet.kulen + 9),
    odluke: Object.fromEntries(mjesta.map((m, i) => [m, nacini[i % 3]!])),
    miniIgre: Object.fromEntries(mjesta.map((m, i) => [m, ocjene[i % 3]!])),
    suveniri: mjesta.slice(0, uvjet.suvenira ?? 5),
    mamaPozivi: mjesta.slice(0, uvjet.mamaPoziva ?? 5),
  };
}

/**
 * Samo u razvoju: "?mjesto=split" kreće od zadanog mjesta, a "?zavrsetak=gulas" od
 * završetka, da se kraj igre može isprobati bez cijelog puta. "?scena=poziv" kreće od najave nastavka. Prava spremljena igra i
 * vitrina pritom ostaju netaknute.
 */
export function precac(scena: Phaser.Scene): boolean {
  const upit = new URLSearchParams(window.location.search);
  const broj = (ime: string, inace: number) => Number(upit.get(ime) ?? inace);

  const poziv = upit.get('scena') === 'poziv';
  const stanje = stanjeZa(upit.get('zavrsetak') ?? (poziv ? 'junak' : ''));
  if (stanje) {
    pohraniSamoUMemoriju();
    igra.ucitaj(stanje);
    scena.scene.start(poziv ? 'Poziv' : 'Zavrsetak');
    return true;
  }
  // "?tajna=tramvaj", "grad", "trg" ili "povratak"
  const tajna = { tramvaj: ['sat-3'], grad: ['sat-3', 'usao'], trg: ['sat-3', 'usao', 'pusten'], povratak: ['sat-3', 'usao', 'pusten', 'ugaseno', 'glavni-grad'] }[
    upit.get('tajna') ?? ''
  ] as Oznaka[] | undefined;
  if (tajna) {
    pohraniSamoUMemoriju();
    igra.ucitaj({ minute: 455, kulen: 78, energija: 60, suveniri: ['slavonski-brod'], obavljeno: tajna.map(oznaka) });
    if (tajna.length === 1) scena.scene.start('ZlatniTramvaj', { smjer: 'odlazak' });
    else scena.scene.start('Varazdin');
    return true;
  }
  const mjesto = upit.get('mjesto') ?? '';
  const redni = mjesta.indexOf(mjesto);
  if (redni < 0) return false;
  pohraniSamoUMemoriju();
  const prije = mjesta.slice(0, redni);
  const minute = prije.reduce((zbroj, m) => zbroj + MINUTA_PO_MJESTU + (imaVoznju(m) ? voznjaIz(m).minute : 0), 0);
  const obavljeno = redni > mjesta.indexOf(PORUKA_O_ROKU[0]) ? [PORUKA_O_ROKU.join('/')] : [];
  igra.ucitaj({ minute: broj('minute', minute), kulen: broj('kulen', 78), energija: 80, obavljeno });
  scena.scene.start('Mjesto', { ime: mjesto });
  return true;
}
