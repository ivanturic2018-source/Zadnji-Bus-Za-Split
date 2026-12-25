import podaci from '../podaci/zavrseci.json';
import { cekaj } from '../sucelje/Zatamnjenje';
import type { Redak } from '../sustavi/razgovori';
import type { PodaciPozornice } from '../sustavi/zavrsetak';
import { Prica } from './Prica';

const { obrat } = podaci;
/** Bus stane ulijevo, tako da su vrata odmah do Mate. */
const BUS = { x: 26, y: 153 };
const KADAR_BEZ_STIPE = 4;

/** Zajednička scena nakon svakog završetka: bus napokon stigne, a u njemu drugi kulen. */
export class Obrat extends Prica {
  constructor() {
    super('Obrat');
  }

  create(): void {
    this.postavi(obrat.pozornica as PodaciPozornice, obrat.natpis);
    void this.odigraj();
  }

  private async odigraj(): Promise<void> {
    await cekaj(this, 2400);
    await this.tama.razvedri();
    await this.razgovor.prikazi(obrat.prijeBusa as Redak[]);

    const bus = this.add.sprite(-130, BUS.y, 'bus').setOrigin(0, 1).setDepth(100).setTint(this.svjetlo);
    bus.play('bus-mase');
    await new Promise<void>((gotovo) =>
      this.tweens.add({ targets: bus, x: BUS.x, duration: 2600, ease: 'Quad.easeOut', onComplete: () => gotovo() }),
    );
    bus.stop().setFrame(0);
    await cekaj(this, 500);
    bus.setFrame(KADAR_BEZ_STIPE);
    this.dodajGlumca('stipe', 'stipe', 164, 157);
    await this.razgovor.prikazi(obrat.poslijeBusa as Redak[]);

    this.jozo.setFrame(2);
    await this.razgovor.prikazi(obrat.paket as Redak[]);
    await cekaj(this, 500);
    await this.tama.zatamni();
    this.scene.start('Spica');
  }
}
