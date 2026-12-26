import type Phaser from 'phaser';
import { SIRINA } from '../sustavi/ekran';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje, type Smjer } from './Posao';

const POCETAK = 58;
const CILJ = 254;
const TLO = 170;
/** Kadrovi hoda: noga naprijed, prolaz, druga noga, prolaz. */
const HOD = [2, 3, 4, 5];

/** Karlovac: svaki korak pod vrećom treba stisnuti, lijevom pa desnom. */
export class Vrece extends Posao<'karlovac'> {
  override readonly glumi = 'visnja';
  private mate!: Phaser.GameObjects.Sprite;
  private vreca!: Phaser.GameObjects.Image;
  private strelice!: Record<'lijevo' | 'desno', Phaser.GameObjects.Image>;
  private x = POCETAK;
  private koraka = 0;
  private iduci: 'lijevo' | 'desno' = 'lijevo';
  private vracaSe = 0;

  constructor(okruzenje: Okruzenje) {
    super('karlovac', okruzenje);
  }

  protected pripremi(): void {
    this.slika(14, TLO - 19, 'vrece').setTint(this.svjetlo);
    this.lik(CILJ + 34, TLO, 'lik-visnja').setFlipX(true).play('visnja-stoji');
    this.mate = this.dodajMatu(this.x, TLO);
    this.vreca = this.slika(0, 0, 'vreca').setOrigin(0.5, 1).setTint(this.svjetlo);
    this.strelice = {
      lijevo: this.slika(SIRINA / 2 - 18, 108, 'strelica', 0),
      desno: this.slika(SIRINA / 2 + 3, 108, 'strelica', 1),
    };
    this.postaviMatu();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const novi: Smjer[] = this.pritisnuti();
    if (this.dodir) novi.push(this.dodir.x < SIRINA / 2 ? 'lijevo' : 'desno');
    if (this.vracaSe > 0) {
      this.vracaSe -= dt;
      this.x = POCETAK + (CILJ - POCETAK) * Math.max(0, this.vracaSe / this.podaci.povratak);
      this.mate.play('mate-trci', true).setFlipX(true);
      if (this.vracaSe <= 0) this.mate.stop().setFrame(0).setFlipX(false);
    } else {
      for (const smjer of novi) if (smjer === this.iduci) this.korakni();
    }
    this.postaviMatu();
  }

  private korakni(): void {
    this.iduci = this.iduci === 'lijevo' ? 'desno' : 'lijevo';
    this.x += this.podaci.korak;
    this.mate.stop().setFrame(HOD[this.koraka++ % HOD.length]!);
    sviraj('korak', this.iduci === 'lijevo' ? 0.8 : 1);
    if (this.x < CILJ) return;
    this.slika(CILJ + 4 + (this.broj % 2) * 7, TLO - 10 - this.broj * 7, 'vreca').setTint(this.svjetlo);
    this.pogodi(CILJ, TLO - 34);
    if (this.broj === this.podaci.ukupno) this.zavrsi(true);
    else this.vracaSe = this.podaci.povratak;
  }

  private postaviMatu(): void {
    this.mate.x = Math.round(this.x);
    this.vreca.setPosition(this.mate.x - 1, TLO - 21).setVisible(this.traje ? this.vracaSe <= 0 : this.broj < this.podaci.ukupno);
    this.strelice.lijevo.setFrame(this.iduci === 'lijevo' ? 4 : 0);
    this.strelice.desno.setFrame(this.iduci === 'desno' ? 5 : 1);
  }
}
