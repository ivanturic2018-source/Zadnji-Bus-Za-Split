import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { RIJEKA } from '../grafika/karlovac';
import { KADAR_SJEDI, uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA, manjePokreta } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

const KANU_X = 62;
/** Rijeka je podijeljena na pet prolaza; bova uvijek stoji u slobodnom. */
const PROLAZI = [76, 98, 120, 142, 164];
const RUB = { gore: RIJEKA.gore + 12, dolje: RIJEKA.dolje - 4 };

interface Plutajuce {
  slika: Phaser.GameObjects.Image;
  vrsta: 'prepreka' | 'bova' | 'kljuc';
  gotovo: boolean;
}

/** Spust rijekom: kamenje, grane i bove koje pokazuju siguran put. */
export class Kanu extends MiniIgra<'kanu'> {
  private krajolik!: Krajolik;
  private kanu!: Phaser.GameObjects.Container;
  private naVodi: Plutajuce[] = [];
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBove!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;
  private y = 0;
  private preostalo = 0;
  private udaraca = 0;
  private bova = 0;
  private redova = 0;
  private zastita = 0;
  private doIduce = 0;
  private prolaz = 2;
  private kljucBacen = false;

  constructor() {
    super('kanu');
  }

  protected pripremi(): void {
    this.krajolik = new Krajolik(this, igra.sada.minute, [
      { slika: 'slavonija-daleko', brzina: 0.1, y: -72 },
      { slika: 'rijeka', brzina: 1 },
    ]);
    this.naVodi = [];
    this.y = PROLAZI[2]!;
    this.preostalo = this.podaci.trajanje;
    this.udaraca = 0;
    this.bova = 0;
    this.redova = 0;
    this.zastita = 0;
    this.doIduce = 40;
    this.prolaz = 2;
    this.kljucBacen = false;
    this.napraviKanu();

    const natpis = (x: number) =>
      napisi(this, x, 16, '', OSNOVNE.krema)
        .setDropShadow(1, 1, Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color, 1)
        .setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(6);
    this.natpisBove = natpis(130);
    this.natpisUdarci = natpis(SIRINA - 56);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { trajanje, brzina, udaraca, natpisi } = this.podaci;
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.zastita = Math.max(0, this.zastita - dt);
    const napredak = 1 - this.preostalo / trajanje;
    const pomak = (brzina.od + (brzina.do - brzina.od) * napredak) * dt;

    this.krajolik.pomakni(pomak);
    this.veslaj(dt);
    this.dodajRed(pomak, napredak);
    this.pomakniSve(pomak);

    this.natpisVrijeme.setText(this.jos(this.preostalo));
    this.natpisBove.setText(popuni(natpisi.bove, { broj: this.bova }));
    this.natpisUdarci.setText(popuni(natpisi.udarci, { broj: this.udaraca }));
    if (this.preostalo === 0) {
      this.kanu.setAlpha(1);
      this.zavrsi(ocjenaPoUdarcima(this.udaraca, udaraca));
    }
  }

  private napraviKanu(): void {
    const { svjetlo } = this.krajolik;
    const kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    const mate = this.add.sprite(-3, 0, 'mate', KADAR_SJEDI).setOrigin(0.5, 1).setTint(svjetlo);
    uskladiKulen(kulen, mate, igra.sada.kulen);
    const jozo = this.add.sprite(15, -3, 'jozo', 0).setOrigin(0.5, 1).setTint(svjetlo);
    const trup = this.add.image(0, 6, 'kanu-obala').setOrigin(0.5, 1).setTint(svjetlo);
    this.kanu = this.add.container(KANU_X, this.y, [kulen, mate, jozo, trup]).setDepth(this.y);
  }

  /** Tipkama ili prstom: kanu prati visinu na kojoj igrač drži prst. */
  private veslaj(dt: number): void {
    const prst = this.input.activePointer;
    const premaPrstu = prst.isDown && Math.abs(prst.y - this.y) > 3 ? Math.sign(prst.y - this.y) : 0;
    const smjer = this.kontrole.smjerOkomito || premaPrstu;
    this.y = Phaser.Math.Clamp(this.y + smjer * this.podaci.veslanje * dt, RUB.gore, RUB.dolje);
    this.kanu
      .setPosition(KANU_X, Math.round(this.y + Math.sin(this.preostalo * 4)))
      .setDepth(this.y)
      .setAngle(smjer * 5)
      .setAlpha(this.zastita > 0 && this.zastita % 0.2 < 0.1 ? 0.55 : 1);
  }

  /** Red prepreka: siguran prolaz se miče najviše za jedno mjesto. Pred kraj umjesto njih dolazi ključ. */
  private dodajRed(pomak: number, napredak: number): void {
    const { razmak, kljucPredKraj, sansaTriPrepreke: tri } = this.podaci;
    if (this.preostalo < kljucPredKraj) {
      if (!this.kljucBacen) this.dodaj('kljuc', 'kljuc', PROLAZI[this.prolaz]!);
      this.kljucBacen = true;
      return;
    }
    this.doIduce -= pomak;
    if (this.doIduce > 0) return;
    this.doIduce += razmak.od + (razmak.do - razmak.od) * napredak;

    const pomaci = [-1, 0, 1].filter((d) => PROLAZI[this.prolaz + d] !== undefined);
    this.prolaz += Phaser.Utils.Array.GetRandom(pomaci);
    const koliko = Math.random() < tri.od + (tri.do - tri.od) * napredak ? 3 : 2;
    const ostali = Phaser.Utils.Array.Shuffle([0, 1, 2, 3, 4].filter((i) => i !== this.prolaz));
    for (const i of ostali.slice(0, koliko)) {
      this.dodaj('prepreka', Math.random() < 0.55 ? 'kamen' : 'grana', PROLAZI[i]!, Phaser.Math.Between(-8, 8));
    }
    this.redova++;
    if (this.redova % 2) this.dodaj('bova', 'bova', PROLAZI[this.prolaz]!);
  }

  private dodaj(vrsta: Plutajuce['vrsta'], ime: string, y: number, dx = 0): void {
    const slika = this.add
      .image(SIRINA + 26 + dx, y + 6, ime)
      .setOrigin(0.5, 1)
      .setDepth(y)
      .setTint(this.krajolik.svjetlo);
    this.naVodi.push({ slika, vrsta, gotovo: false });
  }

  private pomakniSve(pomak: number): void {
    for (const stvar of this.naVodi) {
      const { slika } = stvar;
      slika.x -= pomak;
      const blizu = Math.abs(slika.x - KANU_X) < 16 + slika.width / 2;
      if (stvar.gotovo || !blizu || Math.abs(slika.y - 6 - this.y) > this.podaci.dodir) continue;
      if (stvar.vrsta === 'prepreka') this.udari(stvar);
      else this.pokupi(stvar);
    }
    this.naVodi = this.naVodi.filter(({ slika }) => {
      if (slika.x > -40) return true;
      slika.destroy();
      return false;
    });
  }

  private udari(stvar: Plutajuce): void {
    if (this.zastita > 0) return;
    stvar.gotovo = true;
    this.udaraca++;
    this.zastita = this.podaci.zastita;
    if (!manjePokreta()) this.cameras.main.shake(120, 0.008);
  }

  private pokupi(stvar: Plutajuce): void {
    stvar.gotovo = true;
    if (stvar.vrsta === 'bova') this.bova++;
    else {
      napisi(this, KANU_X, this.y - 44, this.podaci.kljuc, OSNOVNE.zlatna)
        .setOrigin(0.3, 1)
        .setDropShadow(1, 1, Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color, 1)
        .setDepth(DUBINA.oznake);
    }
    this.tweens.add({ targets: stvar.slika, y: stvar.slika.y - 18, alpha: 0, duration: 350 });
  }
}
