import Phaser from 'phaser';
import { napraviFont } from '../grafika/font';
import { KADAR_SLAVI, KADAR_SPAVA } from '../grafika/likovi';
import { nacrtajOstale, ucitajZamjene, VARIJANTE } from '../grafika/registar';
import { precac } from '../sustavi/precac';
import { likovi } from '../sustavi/razgovori';

/** Priprema slike, font i animacije pa otvara glavni izbornik. */
export class Priprema extends Phaser.Scene {
  constructor() {
    super('Priprema');
  }

  preload(): void {
    ucitajZamjene(this);
  }

  create(): void {
    napraviFont(this);
    nacrtajOstale(this);
    this.napraviAnimacije();
    if (!import.meta.env.DEV || !precac(this)) this.scene.start('Izbornik');
  }

  private napraviAnimacije(): void {
    const kadrovi = (slika: string, start: number, end: number) =>
      this.anims.generateFrameNumbers(slika, { start, end });

    this.anims.create({
      key: 'mate-stoji',
      frames: [
        { key: 'mate', frame: 0, duration: 2600 },
        { key: 'mate', frame: 1, duration: 120 },
      ],
      repeat: -1,
    });
    this.anims.create({ key: 'mate-hoda', frames: kadrovi('mate', 2, 5), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'mate-trci', frames: kadrovi('mate', 6, 9), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'mate-spava', frames: [{ key: 'mate', frame: KADAR_SPAVA }] });
    this.anims.create({
      key: 'mate-slavi',
      frames: kadrovi('mate', KADAR_SLAVI, KADAR_SLAVI + 1),
      frameRate: 4,
      repeat: -1,
    });
    [...Object.keys(likovi), ...Object.keys(VARIJANTE)]
      .filter((ime) => ime !== 'mate')
      .forEach((ime, i) => {
        // Svatko trepće u svom ritmu.
        this.anims.create({
          key: `${ime}-stoji`,
          frames: [
            { key: `lik-${ime}`, frame: 0, duration: 2100 + (i % 5) * 370 },
            { key: `lik-${ime}`, frame: 1, duration: 120 },
          ],
          repeat: -1,
        });
        this.anims.create({ key: `${ime}-trci`, frames: kadrovi(`lik-${ime}`, 2, 3), frameRate: 9, repeat: -1 });
      });
    this.anims.create({ key: 'pljusak', frames: kadrovi('pljusak', 0, 2), frameRate: 8 });
    this.anims.create({
      key: 'jozo-trci',
      frames: [{ key: 'jozo', frame: 0 }, { key: 'jozo', frame: 3 }],
      frameRate: 10,
      repeat: -1,
    });
    this.anims.create({
      key: 'sjaj',
      frames: [
        { key: 'sjaj', frame: 0, duration: 900 },
        { key: 'sjaj', frame: 1, duration: 110 },
        { key: 'sjaj', frame: 2, duration: 160 },
        { key: 'sjaj', frame: 1, duration: 110 },
      ],
      repeat: -1,
    });
    this.anims.create({ key: 'bicikl-ide', frames: kadrovi('bicikl', 0, 1), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'lubenica-ide', frames: kadrovi('lubenica', 0, 3), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'pcela-ide', frames: kadrovi('pcela', 0, 1), frameRate: 16, repeat: -1 });
    this.anims.create({ key: 'kapa-ide', frames: kadrovi('kapa', 0, 1), frameRate: 9, repeat: -1 });
    this.anims.create({ key: 'ovca-hoda', frames: kadrovi('ovca', 0, 1), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'macka-ide', frames: kadrovi('macka', 0, 1), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'galeb-ide', frames: kadrovi('galeb', 0, 1), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'puz-ide', frames: kadrovi('puz', 0, 1), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'krmaca-trci', frames: kadrovi('krmaca', 0, 1), frameRate: 11, repeat: -1 });
    this.anims.create({ key: 'avion-leti', frames: kadrovi('avion', 0, 1), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'bus-vozi', frames: kadrovi('bus', 0, 1), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'bus-mase', frames: kadrovi('bus', 2, 3), frameRate: 7, repeat: -1 });
    this.anims.create({
      key: 'kokos-kljuca',
      frames: [
        { key: 'kokos', frame: 0, duration: 1300 },
        { key: 'kokos', frame: 1, duration: 140 },
        { key: 'kokos', frame: 0, duration: 140 },
        { key: 'kokos', frame: 1, duration: 260 },
      ],
      repeat: -1,
    });
    this.anims.create({
      key: 'kokos-bjezi',
      frames: [{ key: 'kokos', frame: 0 }, { key: 'kokos', frame: 2 }],
      frameRate: 14,
      repeat: -1,
    });
  }
}
