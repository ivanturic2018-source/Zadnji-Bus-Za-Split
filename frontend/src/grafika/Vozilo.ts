import type Phaser from 'phaser';
import type { ImeLika } from '../sustavi/razgovori';

export type VrstaVozila = 'zaprega' | 'auto' | 'kamion' | 'kombi' | 'pcelar' | 'terenac' | 'kamper' | 'brod' | 'motor';

/** Ono što scene traže od svakog vozila. */
export interface Vozilo extends Phaser.GameObjects.Container {
  /** Vodoravni položaj lika na ekranu, za strelicu razgovora. */
  gdje(tko: ImeLika): number | undefined;
  uspavajMatu(): void;
  /** Vozač se vraća sam: bez Mate i Joze. */
  bezPutnika(): this;
  /** Poziva se svaki kadar. */
  osvjezi(dt: number): void;
}
