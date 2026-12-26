import Phaser from 'phaser';
import { SIRINA } from '../sustavi/ekran';
import { Posao, type Okruzenje } from './Posao';

const SREDINA = SIRINA / 2;
const VRH = 44;
const DNO = 160;
const GAJBE = { lijevo: 92, desno: 228 } as const;
const VOCE = { lijevo: 'rajcica', desno: 'smokva' } as const;
type Strana = keyof typeof VOCE;

/** Zadar: rajčice lijevo, smokve desno, sve brže. */
export class Gajbe extends Posao<'zadar'> {
  private pada?: { slika: Phaser.GameObjects.Image; strana: Strana; proslo: number };
  private redom = 0;
  private stanka = 0.15;

  constructor(okruzenje: Okruzenje) {
    super('zadar', okruzenje);
  }

  protected pripremi(): void {
    for (const strana of ['lijevo', 'desno'] as const) {
      this.slika(GAJBE[strana], DNO + 8, 'gajba').setOrigin(0.5, 1).setTint(this.svjetlo);
      this.slika(GAJBE[strana], DNO + 2, VOCE[strana]).setOrigin(0.5, 1);
      this.slika(SREDINA + (strana === 'lijevo' ? -34 : 34), 96, 'strelica', strana === 'lijevo' ? 0 : 1).setOrigin(0.5);
    }
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const novi = this.pritisnuti().filter((s): s is Strana => s === 'lijevo' || s === 'desno');
    if (this.dodir) novi.push(this.dodir.x < SREDINA ? 'lijevo' : 'desno');
    this.stanka -= dt;
    if (!this.pada) {
      if (this.stanka <= 0) this.baci();
      return;
    }
    const { od, do: najbrze } = this.podaci.pada;
    this.pada.proslo += dt / Phaser.Math.Linear(od, najbrze, Math.min(1, this.redom / this.podaci.ukupno));
    this.pada.slika.y = VRH + (DNO - VRH) * this.pada.proslo ** 1.6;
    if (novi[0]) this.razvrstaj(novi[0]);
    else if (this.pada.proslo >= 1) this.ispusti();
  }

  private baci(): void {
    const strana: Strana = Math.random() < 0.5 ? 'lijevo' : 'desno';
    this.pada = { slika: this.slika(SREDINA, VRH, VOCE[strana]).setOrigin(0.5), strana, proslo: 0 };
    this.redom++;
  }

  private razvrstaj(kamo: Strana): void {
    const { slika, strana } = this.pada!;
    const tocno = kamo === strana;
    this.pada = undefined;
    this.stanka = tocno ? 0.08 : 0.4;
    this.scena.tweens.add({ targets: slika, x: GAJBE[kamo], duration: 200 });
    this.scena.tweens.add({
      targets: slika,
      // Krivo voće odskoči od gajbe.
      y: tocno ? DNO - 6 : DNO - 34,
      alpha: tocno ? 1 : 0,
      duration: tocno ? 200 : 420,
      ease: 'Quad.easeIn',
      onComplete: () => slika.destroy(),
    });
    if (!tocno) {
      this.promasi();
      return;
    }
    this.pogodi(GAJBE[kamo], DNO - 14);
    if (this.broj === this.podaci.ukupno) this.zavrsi(true);
  }

  private ispusti(): void {
    const { slika } = this.pada!;
    this.pada = undefined;
    this.stanka = 0.15;
    this.promasi();
    this.scena.tweens.add({ targets: slika, scaleY: 0.4, alpha: 0, duration: 350, onComplete: () => slika.destroy() });
  }
}
