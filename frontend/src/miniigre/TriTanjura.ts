import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoPostotku } from '../sustavi/pravila';
import type { Redak } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

const SREDINA = SIRINA / 2;
/** Staza po kojoj žlica klizi, lijevo i desno od sredine. */
const POLA_STAZE = 122;
const STAZA_Y = 158;
const VRH_STOLA = 116;
const MARICA_X = 206;

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Ritam igra: žlica klizi preko stola, a zalogaj vrijedi samo u zlatnom polju. */
export class TriTanjura extends MiniIgra<'tanjuri'> {
  private razgovor!: OkvirRazgovora;
  private mate!: Phaser.GameObjects.Sprite;
  private slikaTanjura!: Phaser.GameObjects.Sprite;
  private zlica!: Phaser.GameObjects.Sprite;
  private polje!: Phaser.GameObjects.Rectangle;
  private natpis!: Phaser.GameObjects.BitmapText;
  private natpisPogodaka!: Phaser.GameObjects.BitmapText;
  private tanjur = 0;
  /** Koliko je žlica prešla trenutni prolaz, 0-1; ispod nule traje zalet. */
  private prolaz = 0;
  private smjer = 1;
  private zalogaj = 0;
  /** U ovom prolazu je igrač već pritisnuo. */
  private odigrano = false;
  private pogodaka = 0;
  private ukupno = 0;
  /** Baka donosi idući tanjur, pa žlica miruje. */
  private stanka = false;
  private dodir = false;

  constructor() {
    super('tanjuri');
  }

  protected pripremi(): void {
    this.tanjur = 0;
    this.pogodaka = 0;
    this.ukupno = 0;
    this.stanka = false;
    this.dodir = false;

    this.add.image(0, 0, 'kuhinja').setOrigin(0);
    this.add.sprite(MARICA_X, VRH_STOLA + 7, 'lik-marica').setOrigin(0.5, 1).setFlipX(true).play('marica-stoji');
    const kulen = this.add.image(0, 0, 'kulen-ruksak');
    this.mate = this.add.sprite(SREDINA, VRH_STOLA + 9, 'mate', 0).setOrigin(0.5, 1);
    uskladiKulen(kulen, this.mate, igra.sada.kulen);
    this.add.image(0, VRH_STOLA, 'stol-kuhinja').setOrigin(0);
    this.slikaTanjura = this.add.sprite(SREDINA, VRH_STOLA + 14, 'tanjur', 3).setOrigin(0.5, 1);

    this.add.rectangle(SREDINA, STAZA_Y, POLA_STAZE * 2 + 16, 14, boja(OSNOVNE.obrub));
    this.add.rectangle(SREDINA, STAZA_Y, POLA_STAZE * 2 + 14, 12, boja(OSNOVNE.ploca));
    this.polje = this.add.rectangle(SREDINA, STAZA_Y, this.podaci.sirinaPolja, 12, boja(OSNOVNE.zlatna));
    this.zlica = this.add.sprite(SREDINA - POLA_STAZE, STAZA_Y, 'zlica', 0);

    const natpis = (x: number) => napisi(this, x, 18, '', OSNOVNE.obrub).setDepth(DUBINA.oznake);
    this.natpis = natpis(8);
    this.natpisPogodaka = natpis(SIRINA - 76);

    this.razgovor = new OkvirRazgovora(this, (tko) => (tko === 'mate' ? SREDINA : MARICA_X));
    this.input.on('pointerdown', () => (this.dodir = this.traje && !this.stanka));
    this.pocniTanjur();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    if (this.stanka) {
      this.razgovor.osvjezi(dt * 1000);
      if (this.kontrole.radnja()) this.razgovor.dalje();
      return;
    }

    this.natpis.setText(popuni(this.podaci.natpisi.tanjur, { broj: this.tanjur + 1, ukupno: this.podaci.prolaz.length }));
    this.osvjeziPogotke();
    this.prolaz += dt / this.podaci.prolaz[this.tanjur]!;

    const pritisak = this.kontrole.radnja() || this.dodir;
    this.dodir = false;
    this.pomakniZlicu();
    if (pritisak && this.prolaz >= 0 && !this.odigrano) this.zagrizi();
    if (this.prolaz >= 1) this.zavrsiProlaz();
  }

  private osvjeziPogotke(): void {
    this.natpisPogodaka.setText(popuni(this.podaci.natpisi.pogoci, { broj: this.pogodaka, ukupno: this.ukupno }));
  }

  private pocniTanjur(): void {
    // Žlica kratko pričeka prije prvog prolaza; zalet se mjeri u prolazima.
    this.prolaz = -this.podaci.zalet;
    this.smjer = 1;
    this.zalogaj = 0;
    this.odigrano = false;
    this.osvjeziTanjur();
    this.pomakniZlicu();
  }

  private pomakniZlicu(): void {
    const dio = Phaser.Math.Clamp(this.prolaz, 0, 1) * 2 - 1;
    this.zlica.x = SREDINA + Math.round(dio * this.smjer * POLA_STAZE);
  }

  private osvjeziTanjur(): void {
    const ostalo = Math.ceil((3 * (this.podaci.zalogaja - this.zalogaj)) / this.podaci.zalogaja);
    this.slikaTanjura.setFrame(this.tanjur * 4 + ostalo);
  }

  private zagrizi(): void {
    const pogodak = Math.abs(this.zlica.x - SREDINA) <= this.podaci.sirinaPolja / 2;
    this.zabiljezi(pogodak);
    if (!pogodak) return;
    this.zlica.setFrame(1);
    this.tweens.add({ targets: this.mate, y: VRH_STOLA + 11, duration: 70, yoyo: true });
  }

  /** Svaki prolaz žlice broji se jednom: ili kao pogodak ili kao promašaj. */
  private zabiljezi(pogodak: boolean): void {
    this.odigrano = true;
    this.ukupno++;
    if (pogodak) this.pogodaka++;
    this.polje.setFillStyle(boja(pogodak ? '#8fd04f' : '#e8392f'));
    this.time.delayedCall(180, () => this.polje.setFillStyle(boja(OSNOVNE.zlatna)));
  }

  private zavrsiProlaz(): void {
    if (!this.odigrano) this.zabiljezi(false);
    this.zalogaj++;
    this.osvjeziTanjur();
    this.prolaz -= 1;
    this.smjer *= -1;
    this.odigrano = false;
    this.zlica.setFrame(0);
    if (this.zalogaj < this.podaci.zalogaja) return;

    const izmedu = this.podaci.izmedu[this.tanjur];
    if (izmedu) {
      void this.donesiIduci(izmedu as Redak[]);
    } else {
      this.osvjeziPogotke();
      this.zavrsi(ocjenaPoPostotku((100 * this.pogodaka) / this.ukupno, this.podaci.posto));
    }
  }

  private async donesiIduci(redci: Redak[]): Promise<void> {
    this.stanka = true;
    await this.razgovor.prikazi(redci);
    this.tanjur++;
    this.pocniTanjur();
    this.stanka = false;
  }
}
