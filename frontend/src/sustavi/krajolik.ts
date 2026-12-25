import type Phaser from 'phaser';
import { SVJETLO } from '../grafika/palete';
import { SIRINA, VISINA } from './ekran';
import type { ImeMjesta } from './mjesto';
import { dobaDana } from './vrijeme';

interface Sloj {
  slika: string;
  /** Koliko brzo prolazi u odnosu na cestu. */
  brzina: number;
  /** Okomiti pomak, npr. kad cesta zauzima više ekrana. */
  y?: number;
}

/** Krajolik koji beskonačno prolazi pokraj vozila. */
export class Krajolik {
  /** Boja svjetla doba dana, za sve ostalo u sceni. */
  readonly svjetlo: number;
  private readonly slojevi: { slika: Phaser.GameObjects.TileSprite; brzina: number }[];
  private prijedeno = 0;

  constructor(scena: Phaser.Scene, minute: number, slojevi: Sloj[], mjesto?: ImeMjesta) {
    const doba = dobaDana(minute, mjesto);
    this.svjetlo = SVJETLO[doba];
    scena.add.image(0, 0, `nebo-${doba}`).setOrigin(0);
    this.slojevi = slojevi.map(({ slika, brzina, y = 0 }) => ({
      slika: scena.add.tileSprite(0, y, SIRINA, VISINA, slika).setOrigin(0).setTint(this.svjetlo),
      brzina,
    }));
  }

  pomakni(piksela: number): void {
    this.prijedeno += piksela;
    for (const { slika, brzina } of this.slojevi) slika.tilePositionX = Math.floor(this.prijedeno * brzina);
  }
}
