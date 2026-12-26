import Phaser from 'phaser';
import { Posao, type Okruzenje } from './Posao';

const GNIJEZDA = [48, 104, 160, 216, 272];
const GREDA = 62;
const POD = 164;
/** Košara je iznad glave; jaje se lovi dok prolazi njezinim rubom. */
const HVATA = { od: POD - 40, do: POD - 28 };
const TEZA = 125;

interface Jaje {
  slika: Phaser.GameObjects.Image;
  brzina: number;
}

/** Vukovar: jaja padaju s grede, a Mate ih lovi košarom. */
export class Jaja extends Posao<'vukovar'> {
  private mate!: Phaser.GameObjects.Sprite;
  private kosara!: Phaser.GameObjects.Image;
  private kokosi: Phaser.GameObjects.Sprite[] = [];
  private jaja: Jaje[] = [];
  private x = 160;
  private sneseno = 0;
  private gnijezdo = 2;
  private doIduceg = 0.2;
  private najavljeno = false;

  constructor(okruzenje: Okruzenje) {
    super('vukovar', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 0, 'kokosinjac');
    this.kokosi = GNIJEZDA.map((x, i) => this.lik(x, GREDA, 'kokos').clearTint().setFlipX(i > 2).play({ key: 'kokos-kljuca', delay: i * 310 }));
    this.mate = this.dodajMatu(this.x, POD).clearTint();
    this.kosara = this.slika(0, 0, 'kosara').setOrigin(0.5, 1);
    this.postaviMatu();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const smjer = this.vuca(this.x);
    this.x = Phaser.Math.Clamp(this.x + smjer * this.podaci.brzina * dt, 14, 306);
    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(smjer ? 'mate-hoda' : 'mate-stoji', true);
    this.postaviMatu();
    this.nesi(dt);
    this.padaj(dt);
    if (this.sneseno === this.podaci.ukupno && !this.jaja.length) this.zavrsi(this.uspio());
  }

  private postaviMatu(): void {
    this.mate.x = Math.round(this.x);
    this.kosara.setPosition(this.mate.x, POD - 23);
  }

  /** Kokoš se prvo nakostriješi, pa igrač ima vremena krenuti. */
  private nesi(dt: number): void {
    if (this.sneseno === this.podaci.ukupno) return;
    this.doIduceg -= dt;
    if (!this.najavljeno && this.doIduceg <= this.podaci.najava) {
      this.najavljeno = true;
      // Iduće gnijezdo je najviše dva dalje, da se do njega stigne.
      const blizu = GNIJEZDA.map((_, i) => i).filter((i) => i !== this.gnijezdo && Math.abs(i - this.gnijezdo) <= 2);
      this.gnijezdo = Phaser.Utils.Array.GetRandom(blizu);
      this.kokosi[this.gnijezdo]!.play('kokos-bjezi');
    }
    if (this.doIduceg > 0) return;
    this.kokosi[this.gnijezdo]!.play('kokos-kljuca');
    this.jaja.push({ slika: this.slika(GNIJEZDA[this.gnijezdo]!, GREDA + 6, 'jaje').setOrigin(0.5), brzina: 20 });
    this.sneseno++;
    this.najavljeno = false;
    this.doIduceg = this.podaci.razmak;
  }

  private padaj(dt: number): void {
    this.jaja = this.jaja.filter((jaje) => {
      jaje.brzina += TEZA * dt;
      const { slika } = jaje;
      slika.y += jaje.brzina * dt;
      if (slika.y >= HVATA.od && slika.y <= HVATA.do && Math.abs(slika.x - this.x) <= this.podaci.hvat) {
        this.pogodi(slika.x, HVATA.od - 6);
        slika.destroy();
        return false;
      }
      if (slika.y < POD - 1) return true;
      this.promasi();
      slika.setTexture('jaje-razbijeno').setOrigin(0.5, 1).setY(POD + 1);
      return false;
    });
  }
}
