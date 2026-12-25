import Phaser from 'phaser';
import type { Dionica, RedakLjestvice } from '../api/ljestvica';
import { napisi, uFontu } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import karta from '../podaci/karta.json';
import tekstovi from '../podaci/ljestvica.json';
import { Popis } from '../sucelje/Popis';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import type { ImeMjesta } from '../sustavi/mjesto';
import type { Ocjena } from '../sustavi/pravila';
import { opisOdluke } from '../sustavi/razgovori';
import { popuni } from '../sustavi/tekst';
import { danISat } from '../sustavi/vrijeme';
import { odaberiZavrsetak } from '../sustavi/zavrsetak';
import { zdesna, type UlazLjestvice } from './Ljestvica';

const { putnik: t } = tekstovi;
const RUB = 8;
const DESNO = SIRINA - RUB;
const PRVI_REDAK = 45;
const VISINA_RETKA = 13;
/** Lijevi rubovi tekstova i sredine stupaca s oznakama. */
const X = { mjesto: 11, kako: 86, igra: 210, suvenir: 268, mama: 298 };
const BOJA_OCJENE: Record<Ocjena, string> = { odlicno: OSNOVNE.zlatna, prolaz: OSNOVNE.krema, lose: OSNOVNE.plocaTekst };

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Od "2026-12-25T18:00:00Z" ostaje "25. 12. 2026." */
const datum = (uneseno: string) => uneseno.slice(0, 10).split('-').reverse().map((d) => `${Number(d)}.`).join(' ');

/** Kako je jedan putnik s ljestvice prošao cijeli put, mjesto po mjesto. */
export class Putnik extends Phaser.Scene {
  constructor() {
    super('Putnik');
  }

  create({ putnik, natrag }: { putnik: RedakLjestvice; natrag: UlazLjestvice }): void {
    pokaziGumbe(['radnja']);
    const { minute, kulen, bodovi, suveniri, mamaPozivi, uneseno, put } = putnik;
    this.add.rectangle(0, 0, SIRINA, VISINA, boja(OSNOVNE.plocaTamna)).setOrigin(0);
    this.add.image(0, 0, 'traka').setOrigin(0);
    napisi(this, RUB, 0, `${putnik.mjesto}. ${uFontu(putnik.nadimak)}`, OSNOVNE.zlatna);
    if (uneseno) zdesna(this, DESNO, 0, popuni(t.uneseno, { datum: datum(uneseno) }), OSNOVNE.plocaTekst);

    napisi(this, X.mjesto, 16, popuni(t.sazetak, { stigao: danISat(minute), kulen, bodovi }), OSNOVNE.krema);
    // Za završetak je važno samo koliko ih je, a ne koji.
    const { naziv } = odaberiZavrsetak({
      minute,
      kulen,
      suveniri: Array<string>(suveniri).fill(''),
      mamaPozivi: Array<string>(mamaPozivi).fill(''),
    });
    zdesna(this, DESNO - 3, 16, naziv, OSNOVNE.zlatna);

    if (put) this.nacrtajPut(put);
    else napisi(this, SIRINA / 2, 88, t.bezPuta, OSNOVNE.krema).setOrigin(0.5, 0);

    const zatvori = () => this.scene.start('Ljestvica', natrag);
    new Popis(this, 85, VISINA - 15, 150, [{ id: 'natrag', natpis: t.natrag }], zatvori);
    this.input.keyboard!.on('keydown-ESC', (dogadaj: KeyboardEvent) => {
      if (!dogadaj.repeat && preuzmi(dogadaj)) zatvori();
    });
  }

  private nacrtajPut(put: Record<string, Dionica>): void {
    const { mjesto, kako, igra, suvenir, mama } = t.stupci;
    napisi(this, X.mjesto, PRVI_REDAK - 14, mjesto, OSNOVNE.plocaTekst);
    napisi(this, X.kako, PRVI_REDAK - 14, kako, OSNOVNE.plocaTekst);
    napisi(this, X.igra, PRVI_REDAK - 14, igra, OSNOVNE.plocaTekst);
    this.sredina(X.suvenir, PRVI_REDAK - 14, suvenir, OSNOVNE.plocaTekst);
    this.sredina(X.mama, PRVI_REDAK - 14, mama, OSNOVNE.plocaTekst);

    karta.ruta.forEach(({ mjesto: ime, naziv }, i) => {
      const y = PRVI_REDAK + i * VISINA_RETKA;
      this.add.rectangle(RUB, y, SIRINA - RUB * 2, VISINA_RETKA - 1, boja(OSNOVNE.ploca)).setOrigin(0);
      napisi(this, X.mjesto, y - 1, naziv, OSNOVNE.zlatna);
      const dionica = put[ime];
      if (!dionica) return;
      const { nacin, ocjena } = dionica;
      if (nacin) napisi(this, X.kako, y - 1, opisOdluke(ime as ImeMjesta, nacin) ?? '', OSNOVNE.krema);
      if (ocjena) napisi(this, X.igra, y - 1, t.ocjene[ocjena], BOJA_OCJENE[ocjena]);
      this.oznaka(X.suvenir, y, dionica.suvenir);
      // U Splitu mama ne zove, nego čeka na Rivi.
      if (ime !== 'split') this.oznaka(X.mama, y, dionica.mama);
    });
  }

  private oznaka(x: number, y: number, da: boolean): void {
    this.sredina(x, y - 1, da ? t.da : t.ne, da ? OSNOVNE.zlatna : OSNOVNE.plocaTekst);
  }

  private sredina(x: number, y: number, tekst: string, hex: string): void {
    const natpis = napisi(this, 0, y, tekst, hex);
    natpis.x = Math.round(x - natpis.width / 2);
  }
}
