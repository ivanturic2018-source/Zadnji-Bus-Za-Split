import Phaser from 'phaser';
import type { ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { KADAR_SJEDI, KADAR_SPAVA, uskladiKulen } from './likovi';
import type { Vozilo } from './Vozilo';

/** Položaj prikolice i motora, u pikselima od donjeg lijevog kuta. */
const PRIKOLICA_X = 0;
const MOTOR_X = 47;
const NEVIJA = { x: 18, y: -16 };
const MATE = { x: 18, y: -15 };

/** Motor none Nevije s prikolicom: u njoj sjedi Mate, a Jozo mu je na glavi. */
export class Motor extends Phaser.GameObjects.Container implements Vozilo {
  private readonly motor: Phaser.GameObjects.Container;
  private readonly prikolica: Phaser.GameObjects.Container;
  private readonly mate: Phaser.GameObjects.Sprite;
  private readonly kulen: Phaser.GameObjects.Image;
  private readonly jozo: Phaser.GameObjects.Image;
  private vrijeme = 0;

  constructor(scena: Phaser.Scene, x: number, y: number, svjetlo: number) {
    super(scena, x, y);
    scena.add.existing(this);
    const slika = (ime: string) => scena.add.image(0, 0, ime).setOrigin(0, 1).setTint(svjetlo);

    const nevija = scena.add.sprite(NEVIJA.x, NEVIJA.y, 'lik-nevija').setOrigin(0.5, 1).setTint(svjetlo).play('nevija-stoji');
    nevija.setCrop(0, 0, 16, 20).setY(NEVIJA.y + 4);
    this.motor = scena.add.container(MOTOR_X, 0, [nevija, slika('motor')]);

    this.mate = scena.add.sprite(MATE.x, MATE.y, 'mate', KADAR_SJEDI).setOrigin(0.5, 1).setTint(svjetlo);
    this.kulen = scena.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.jozo = scena.add.image(MATE.x + 1, MATE.y - 17, 'jozo-naocale').setOrigin(0.5, 1).setTint(svjetlo);
    this.prikolica = scena.add.container(PRIKOLICA_X, 0, [this.kulen, this.mate, slika('motor-prikolica'), this.jozo]);
    this.add([this.prikolica, this.motor]);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  gdje(tko: ImeLika): number | undefined {
    const mjesto =
      tko === 'mate' ? this.prikolica.x + MATE.x : tko === 'nevija' ? this.motor.x + NEVIJA.x : undefined;
    return mjesto === undefined ? undefined : this.x + mjesto - this.scene.cameras.main.scrollX;
  }

  uspavajMatu(): void {
    this.mate.setFrame(KADAR_SPAVA);
  }

  bezPutnika(): this {
    for (const dio of [this.mate, this.kulen, this.jozo]) dio.setVisible(false);
    return this;
  }

  /** Na jednom zavoju prikolica prestigne motor, a poslije se predomisli. */
  prestigni(prikolicaNaprijed: boolean): Promise<void> {
    const klizi = (targets: Phaser.GameObjects.Container, x: number) =>
      new Promise<void>((gotovo) =>
        this.scene.tweens.add({ targets, x, duration: 1200, ease: 'Sine.easeInOut', onComplete: () => gotovo() }),
      );
    const [prikolica, motor] = prikolicaNaprijed ? [72, 8] : [PRIKOLICA_X, MOTOR_X];
    return Promise.all([klizi(this.prikolica, prikolica), klizi(this.motor, motor)]).then(() => undefined);
  }

  osvjezi(dt: number): void {
    this.vrijeme += dt;
    this.motor.y = this.vrijeme % 0.18 < 0.07 ? -1 : 0;
    this.prikolica.y = this.vrijeme % 0.31 < 0.09 ? -1 : 0;
    if (this.mate.visible) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }
}
