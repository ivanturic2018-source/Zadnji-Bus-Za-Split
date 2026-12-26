import Phaser from 'phaser';
import { Posao, SMJEROVI, type Okruzenje, type Smjer } from './Posao';

const MATE = { x: 112, y: 170 };
const PRVI = 138;
const RAZMAK = 28;
const TLO = 171;
const STRELICA_Y = TLO - 40;
/** Pokošeni kadar busena, iza četiri savijena. */
const POKOSEN = 4;

interface Busen {
  smjer: Smjer;
  trava: Phaser.GameObjects.Image;
  strelica: Phaser.GameObjects.Image;
}

/** Gospić: svaki busen kosi se u smjeru u kojem ga je bura savila. */
export class Kosnja extends Posao<'gospic'> {
  private mate!: Phaser.GameObjects.Sprite;
  private kosa!: Phaser.GameObjects.Image;
  private red: Busen[] = [];
  private klizi = 0;
  private zbunjen = 0;
  private zamah = 0;

  constructor(okruzenje: Okruzenje) {
    super('gospic', okruzenje);
  }

  protected pripremi(): void {
    let prosli: Smjer | undefined;
    this.red = Array.from({ length: this.podaci.ukupno }, () => {
      const smjer = Phaser.Utils.Array.GetRandom(SMJEROVI.filter((s) => s !== prosli));
      prosli = smjer;
      const i = SMJEROVI.indexOf(smjer);
      return {
        smjer,
        trava: this.slika(0, TLO, 'busen', i).setOrigin(0.5, 1).setTint(this.svjetlo),
        strelica: this.slika(0, STRELICA_Y, 'strelica', i).setOrigin(0.5, 0),
      };
    });
    this.mate = this.dodajMatu(MATE.x, MATE.y);
    this.kosa = this.slika(MATE.x + 7, MATE.y, 'kosa').setOrigin(0.5, 1).setTint(this.svjetlo);
    this.poredaj();
  }

  protected odigraj(dt: number): void {
    this.klizi = Math.max(0, this.klizi - 260 * dt);
    this.zamah = Math.max(0, this.zamah - dt);
    this.kosa.setX(MATE.x + (this.zamah ? 15 : 7)).setFlipX(this.zamah > 0.06);
    this.poredaj();
    if (!this.traje) return;
    this.zbunjen = Math.max(0, this.zbunjen - dt);
    this.mate.setAlpha(this.zbunjen ? 0.6 : 1);
    for (const smjer of this.pritisnuti()) if (!this.zbunjen && this.traje) this.zamahni(smjer);
  }

  private zamahni(smjer: Smjer): void {
    const busen = this.red[0]!;
    this.zamah = 0.14;
    if (smjer !== busen.smjer) {
      this.promasi();
      this.zbunjen = this.podaci.zbunjen;
      return;
    }
    this.red.shift();
    busen.strelica.destroy();
    busen.trava.setFrame(POKOSEN);
    this.scena.tweens.add({ targets: busen.trava, x: MATE.x - 40, alpha: 0, duration: 450, onComplete: () => busen.trava.destroy() });
    this.klizi = RAZMAK;
    this.pogodi(PRVI, STRELICA_Y - 2);
    if (!this.red.length) this.zavrsi(true);
  }

  private poredaj(): void {
    this.red.forEach(({ trava, strelica }, i) => {
      const x = Math.round(PRVI + i * RAZMAK + this.klizi);
      trava.x = x;
      strelica.x = x;
      strelica.setAlpha(i ? 0.7 : 1).setFrame(SMJEROVI.indexOf(this.red[i]!.smjer) + (i ? 0 : 4));
    });
  }
}
