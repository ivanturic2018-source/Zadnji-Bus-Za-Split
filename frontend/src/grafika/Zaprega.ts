import Phaser from 'phaser';
import { igra } from '../sustavi/stanje';
import type { ImeLika } from '../sustavi/razgovori';
import { KADAR_SJEDI, KADAR_SPAVA, uskladiKulen } from './likovi';
import type { Vozilo } from './Vozilo';

/** Gdje na zaprezi tko sjedi, u pikselima od donjeg lijevog kuta. */
const SIJENO = 20;
const SJEDALO = 63;
const KROV = { x: 64, y: -38 };
const DIMNJAK = { x: 91, y: -38 };

/** Traktor s prikolicom i posadom. Ishodište je dolje lijevo, kod kotača prikolice. */
export class Zaprega extends Phaser.GameObjects.Container implements Vozilo {
  static readonly SIRINA = 106;

  /** Sve što se trese zajedno; sam Container ostaje na svom mjestu. */
  private readonly tijelo: Phaser.GameObjects.Container;
  private readonly mate: Phaser.GameObjects.Sprite;
  private readonly kulen: Phaser.GameObjects.Image;
  private readonly jozo: Phaser.GameObjects.Sprite;
  private readonly skok = { y: 0 };
  private doDima = 0;
  private vrijeme = 0;

  /** @param voziMate Mate je za volanom, a djed na sijenu; inače obrnuto. */
  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    private readonly svjetlo: number,
    private readonly voziMate = false,
  ) {
    super(scena, x, y);
    scena.add.existing(this);

    const slika = (sx: number, ime: string) => scena.add.image(sx, 0, ime).setOrigin(0, 1);
    const marijan = scena.add
      .sprite(voziMate ? SIJENO : SJEDALO, voziMate ? -17 : -9, 'lik-marijan')
      .setOrigin(0.5, 1)
      .play('marijan-stoji');
    this.mate = scena.add
      .sprite(voziMate ? SJEDALO : SIJENO, voziMate ? -9 : -26, 'mate', voziMate ? 0 : KADAR_SJEDI)
      .setOrigin(0.5, 1);
    this.kulen = scena.add.image(0, 0, 'kulen-ruksak');
    this.jozo = scena.add.sprite(KROV.x, KROV.y, 'jozo', 0).setOrigin(0.5, 1);

    // Tko sjedi u traktoru, viri iza njega; na sijenu je djed iza bala, a Mate na njima.
    const straga = voziMate ? [marijan, this.kulen, this.mate] : [marijan];
    const sprijeda = voziMate ? [] : [this.kulen, this.mate];
    this.tijelo = scena.add.container(0, 0, [
      ...straga,
      slika(46, 'traktor'),
      slika(0, 'prikolica'),
      ...sprijeda,
      this.jozo,
    ]);
    this.tijelo.each((dio: Phaser.GameObjects.Image) => dio.setTint(svjetlo));
    this.add(this.tijelo);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  /** Vodoravni položaj lika na ekranu, za strelicu razgovora. */
  gdje(tko: ImeLika): number | undefined {
    if (tko !== 'mate' && tko !== 'marijan') return undefined;
    const straga = (tko === 'mate') !== this.voziMate;
    return this.x + (straga ? SIJENO : SJEDALO) - this.scene.cameras.main.scrollX * this.scrollFactorX;
  }

  /** Gdje je krov na koji Jozo doskoči. */
  get krov(): { x: number; y: number } {
    return { x: this.x + KROV.x, y: this.y + KROV.y };
  }

  pokaziJozu(vidljiv: boolean): this {
    this.jozo.setVisible(vidljiv);
    return this;
  }

  bezPutnika(): this {
    for (const dio of [this.mate, this.kulen, this.jozo]) dio.setVisible(false);
    return this;
  }

  uspavajMatu(): void {
    this.mate.setFrame(KADAR_SPAVA);
  }

  /** Udarac u prepreku: cijela zaprega poskoči. */
  tresni(): void {
    this.scene.tweens.add({ targets: this.skok, y: { from: 0, to: -6 }, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
    this.jozo.setFrame(3);
    this.scene.time.delayedCall(350, () => this.jozo.setFrame(0));
  }

  /** Motor drma, a dim izlazi; poziva se svaki kadar. */
  osvjezi(dt: number): void {
    this.vrijeme += dt;
    this.tijelo.y = Math.round(this.skok.y) - (this.vrijeme % 0.24 < 0.12 ? 1 : 0);
    if (this.mate.visible) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);

    this.doDima -= dt;
    if (this.doDima > 0) return;
    this.doDima = 0.45;
    const dim = this.scene.add.image(DIMNJAK.x, DIMNJAK.y, 'dim').setTint(this.svjetlo);
    this.addAt(dim, 0);
    this.scene.tweens.add({
      targets: dim,
      x: DIMNJAK.x - 26,
      y: DIMNJAK.y - 22,
      alpha: 0,
      duration: 1100,
      onComplete: () => dim.destroy(),
    });
  }
}
