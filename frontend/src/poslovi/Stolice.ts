import type Phaser from 'phaser';
import { Posao, type Okruzenje } from './Posao';

const PRVA = 64;
const RAZMAK = 32;
const TLO = 156;
const RUB = { lijevo: 46, desno: 274 };

/** Split: stolicu treba spustiti točno na njezinu oznaku. */
export class Stolice extends Posao<'split'> {
  private oznake: Phaser.GameObjects.Image[] = [];
  private zauzete = new Set<number>();
  private stolica!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private x = RUB.lijevo;
  private smjer = 1;
  private zbunjen = 0;

  constructor(okruzenje: Okruzenje) {
    super('split', okruzenje);
  }

  protected pripremi(): void {
    this.oznake = Array.from({ length: this.podaci.ukupno }, (_, i) => this.slika(PRVA + i * RAZMAK, TLO, 'oznaka-stolice').setOrigin(0.5));
    this.stolica = this.slika(this.x, TLO - 7, 'stolac').setOrigin(0.5, 1).setTint(this.svjetlo);
    this.jozo = this.lik(300, TLO + 2, 'jozo').setFlipX(true);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.zbunjen = Math.max(0, this.zbunjen - dt);
    const pritisnuto = this.udarac();
    if (this.zbunjen) {
      this.stolica.x = Math.round(this.x + Math.sin(this.zbunjen * 50) * 2);
      return;
    }
    this.x += this.smjer * (this.podaci.brzina + this.podaci.ubrzanje * this.broj) * dt;
    if (this.x <= RUB.lijevo || this.x >= RUB.desno) {
      this.x = this.smjer > 0 ? RUB.desno : RUB.lijevo;
      this.smjer *= -1;
    }
    this.stolica.x = Math.round(this.x);
    if (pritisnuto) this.spusti();
  }

  private spusti(): void {
    const i = Math.round((this.x - PRVA) / RAZMAK);
    const cilj = PRVA + i * RAZMAK;
    if (!this.oznake[i] || this.zauzete.has(i) || Math.abs(this.x - cilj) > this.podaci.doseg) {
      this.promasi();
      this.zbunjen = this.podaci.zbunjen;
      return;
    }
    this.zauzete.add(i);
    this.oznake[i].setVisible(false);
    this.slika(cilj, TLO + 2, 'stolac', 1).setOrigin(0.5, 1).setTint(this.svjetlo);
    this.pogodi(cilj, TLO - 22);
    this.sloj.bringToTop(this.stolica).bringToTop(this.jozo);
    if (this.broj < this.podaci.ukupno) return;
    // Na zadnju odmah sjedne Jozo.
    this.stolica.setVisible(false);
    this.scena.tweens.add({ targets: this.jozo, x: cilj, y: TLO - 9, duration: 420, ease: 'Quad.easeOut' });
    this.zavrsi(true);
  }
}
