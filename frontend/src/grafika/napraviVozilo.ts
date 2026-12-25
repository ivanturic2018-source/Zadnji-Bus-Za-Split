import type Phaser from 'phaser';
import type { Vozilo, VrstaVozila } from './Vozilo';
import { Zaprega } from './Zaprega';
import { RASPOREDI, ZatvorenoVozilo } from './ZatvorenoVozilo';

export function napraviVozilo(
  scena: Phaser.Scene,
  vrsta: VrstaVozila,
  x: number,
  y: number,
  svjetlo: number,
): Vozilo {
  return vrsta === 'zaprega'
    ? new Zaprega(scena, x, y, svjetlo)
    : new ZatvorenoVozilo(scena, x, y, svjetlo, RASPOREDI[vrsta]);
}
