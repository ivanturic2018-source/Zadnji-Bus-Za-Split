import type Phaser from 'phaser';
import { Motor } from './Motor';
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
  if (vrsta === 'zaprega') return new Zaprega(scena, x, y, svjetlo);
  if (vrsta === 'motor') return new Motor(scena, x, y, svjetlo);
  return new ZatvorenoVozilo(scena, x, y, svjetlo, RASPOREDI[vrsta]);
}
