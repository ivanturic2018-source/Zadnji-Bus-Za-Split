import Phaser from 'phaser';
import { ljestvica, type Plasman, type RedakLjestvice } from '../api/ljestvica';
import { napisi, uFontu } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import tekstovi from '../podaci/ljestvica.json';
import { Popis } from '../sucelje/Popis';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { danISat } from '../sustavi/vrijeme';

const RUB = 8;
const PRVI_REDAK = 31;
const VISINA_RETKA = 13;
/** Lijevi rub nadimka i desni rubovi brojčanih stupaca. */
const X = { mjesto: 24, nadimak: 34, stigao: 206, kulen: 256, bodovi: 306 };

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Deset najboljih na ploči dolazaka. Kad backend ne radi, to samo piše. */
export class Ljestvica extends Phaser.Scene {
  private moj?: Plasman;
  /** Raste sa svakim učitavanjem, da zakašnjeli odgovor ne crta po novoj sceni. */
  private redni = 0;

  constructor() {
    super('Ljestvica');
  }

  /** @param ulaz `moj` je upravo poslan rezultat, koji se istakne. */
  create({ moj }: { moj?: Plasman }): void {
    this.moj = moj;
    pokaziGumbe([]);
    this.events.once('shutdown', () => this.redni++);
    this.input.keyboard!.on('keydown-ESC', (dogadaj: KeyboardEvent) => {
      if (!dogadaj.repeat && preuzmi(dogadaj)) this.natrag();
    });
    void this.ucitaj();
  }

  private async ucitaj(): Promise<void> {
    const redni = ++this.redni;
    this.nacrtajPlocu();
    const cekanje = this.poruka(80, tekstovi.ucitava, OSNOVNE.plocaTekst);
    const popis = this.izbor(VISINA - 15, false);

    const odgovor = await ljestvica.najbolji();
    if (redni !== this.redni) return;
    cekanje.destroy();
    if (odgovor.vrsta === 'ok') {
      if (odgovor.podaci.length) odgovor.podaci.forEach((redak, i) => this.nacrtajRedak(redak, i));
      else this.poruka(80, tekstovi.prazna, OSNOVNE.krema);
      return;
    }
    popis.destroy();
    this.poruka(66, tekstovi.nedostupno, OSNOVNE.zlatna);
    this.poruka(80, tekstovi.nedostupnoOpis, OSNOVNE.krema);
    this.izbor(102, true);
  }

  private nacrtajPlocu(): void {
    this.children.removeAll(true);
    this.add.rectangle(0, 0, SIRINA, VISINA, boja(OSNOVNE.plocaTamna)).setOrigin(0);
    this.add.image(0, 0, 'traka').setOrigin(0);
    napisi(this, RUB, 0, tekstovi.naslov, OSNOVNE.zlatna);
    if (this.moj) {
      const { mjesto, bodovi } = this.moj;
      const tekst = tekstovi.tvoje.replace('{mjesto}', `${mjesto}`).replace('{bodovi}', `${bodovi}`);
      this.zdesna(X.bodovi, 0, tekst, OSNOVNE.krema);
    }
    const { nadimak, stigao, kulen, bodovi } = tekstovi.stupci;
    napisi(this, X.nadimak, 17, nadimak, OSNOVNE.plocaTekst);
    this.zdesna(X.stigao, 17, stigao, OSNOVNE.plocaTekst);
    this.zdesna(X.kulen, 17, kulen, OSNOVNE.plocaTekst);
    this.zdesna(X.bodovi, 17, bodovi, OSNOVNE.plocaTekst);
    for (let i = 0; i < 10; i++) {
      this.add.rectangle(RUB, PRVI_REDAK + i * VISINA_RETKA, SIRINA - RUB * 2, VISINA_RETKA - 1, boja(OSNOVNE.ploca)).setOrigin(0);
    }
  }

  private nacrtajRedak({ mjesto, nadimak, minute, kulen, bodovi }: RedakLjestvice, i: number): void {
    const y = PRVI_REDAK + i * VISINA_RETKA;
    const jeMoj = mjesto === this.moj?.mjesto;
    if (jeMoj) this.add.rectangle(RUB, y, SIRINA - RUB * 2, VISINA_RETKA - 1, boja(OSNOVNE.zlatna)).setOrigin(0);
    const tinta = jeMoj ? OSNOVNE.obrub : OSNOVNE.krema;
    this.zdesna(X.mjesto, y - 1, `${mjesto}.`, jeMoj ? OSNOVNE.obrub : OSNOVNE.zlatna);
    napisi(this, X.nadimak, y - 1, uFontu(nadimak), tinta);
    this.zdesna(X.stigao, y - 1, danISat(minute), tinta);
    this.zdesna(X.kulen, y - 1, `${kulen} %`, tinta);
    this.zdesna(X.bodovi, y - 1, `${bodovi}`, tinta);
  }

  private zdesna(x: number, y: number, tekst: string, hex: string): void {
    const natpis = napisi(this, 0, y, tekst, hex);
    natpis.x = x - natpis.width;
  }

  private poruka(y: number, tekst: string, hex: string): Phaser.GameObjects.BitmapText {
    return napisi(this, SIRINA / 2, y, tekst, hex).setOrigin(0.5, 0).setDepth(1);
  }

  private izbor(y: number, ponovi: boolean): Popis<{ id: string; natpis: string }> {
    const natrag = { id: 'natrag', natpis: tekstovi.natrag };
    const stavke = ponovi ? [{ id: 'ponovi', natpis: tekstovi.ponovi }, natrag] : [natrag];
    return new Popis(this, (SIRINA - 130) / 2, y, 130, stavke, ({ id }) => {
      if (id === 'ponovi') void this.ucitaj();
      else this.natrag();
    });
  }

  private natrag(): void {
    this.scene.start('Izbornik');
  }
}
