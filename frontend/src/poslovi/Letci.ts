import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { PROLAZNICI } from '../grafika/zagreb';
import { SIRINA } from '../sustavi/ekran';
import { boja, Posao, type Okruzenje } from './Posao';

const MATE = { x: 160, y: 158 };
/** Prolaznici hodaju ispred Mate, u dva reda. */
const REDOVI = [168, 175];

interface Prolaznik {
  slika: Phaser.GameObjects.Sprite;
  y: number;
  brzina: number;
  letak?: Phaser.GameObjects.Image;
}

/** Zagreb: letak treba pružiti točno kad prolaznik naiđe. */
export class Letci extends Posao<'zagreb'> {
  private ljudi: Prolaznik[] = [];
  private doIduceg = 0;
  private proslo = 0;
  private izaslo = 0;
  private zbunjen = 0;
  private oznaka!: Phaser.GameObjects.Graphics;
  private mate!: Phaser.GameObjects.Sprite;

  constructor(okruzenje: Okruzenje) {
    super('zagreb', okruzenje);
  }

  protected pripremi(): void {
    this.oznaka = this.crtez();
    this.mate = this.dodajMatu(MATE.x, MATE.y);
    this.slika(MATE.x + 5, MATE.y - 12, 'letak');
    this.nacrtajOznaku();
  }

  protected odigraj(dt: number): void {
    this.proslo += dt;
    this.setaj(dt);
    if (!this.traje) return;
    this.zbunjen = Math.max(0, this.zbunjen - dt);
    this.mate.setAlpha(this.zbunjen ? 0.6 : 1);
    this.pusti(dt);
    if (this.udarac() && !this.zbunjen) this.pruzi();
    this.nacrtajOznaku();
    if (this.izaslo === this.podaci.ukupno && !this.ljudi.length) this.zavrsi(this.uspio());
  }

  private pusti(dt: number): void {
    this.doIduceg -= dt;
    if (this.doIduceg > 0 || this.izaslo === this.podaci.ukupno) return;
    this.doIduceg = this.podaci.razmak;
    const { od, do: najvise } = this.podaci.brzinaLjudi;
    const zdesna = Math.random() < 0.5;
    const y = REDOVI[this.izaslo % 2]!;
    const slika = this.lik(zdesna ? SIRINA + 10 : -10, y, `prolaznik-${this.izaslo % PROLAZNICI.length}`).setFlipX(zdesna);
    this.ljudi.push({ slika, y, brzina: (zdesna ? -1 : 1) * Phaser.Math.Between(od, najvise) });
    this.izaslo++;
  }

  private setaj(dt: number): void {
    this.ljudi = this.ljudi.filter(({ slika, y, brzina, letak }, i) => {
      slika.x += brzina * dt;
      // Lagano poskakivanje umjesto koraka.
      slika.y = y - (Math.sin(this.proslo * 12 + i * 2) > 0.3 ? 1 : 0);
      letak?.setPosition(Math.round(slika.x) + (brzina > 0 ? 4 : -11), slika.y - 13);
      if (slika.x > -14 && slika.x < SIRINA + 14) return true;
      slika.destroy();
      letak?.destroy();
      return false;
    });
  }

  private pruzi(): void {
    const razmak = (p: Prolaznik) => Math.abs(p.slika.x - MATE.x);
    const najblizi = this.ljudi.filter((p) => !p.letak && razmak(p) <= this.podaci.doseg).sort((a, b) => razmak(a) - razmak(b))[0];
    if (najblizi) {
      najblizi.letak = this.slika(0, 0, 'letak');
      this.pogodi(MATE.x, MATE.y - 26);
      return;
    }
    // Letak u prazno: Mate ga mora podići s poda.
    this.promasi();
    this.zbunjen = this.podaci.zbunjen;
    const pao = this.slika(MATE.x + 6, MATE.y - 12, 'letak');
    this.scena.tweens.add({ targets: pao, y: MATE.y + 12, x: pao.x + Phaser.Math.Between(-14, 14), alpha: { from: 1, to: 0.3 }, duration: 700 });
  }

  /** Zlatni kutovi na pločniku pokazuju dokle Mate dohvati. */
  private nacrtajOznaku(): void {
    const { doseg } = this.podaci;
    const netko = this.ljudi.some((p) => !p.letak && Math.abs(p.slika.x - MATE.x) <= doseg);
    this.oznaka.clear().fillStyle(boja(netko ? OSNOVNE.zlatna : OSNOVNE.krema));
    for (const strana of [-1, 1]) {
      const x = MATE.x + strana * (doseg + 2);
      this.oznaka.fillRect(x, 164, 2, 13).fillRect(strana < 0 ? x : x - 3, 164, 5, 2).fillRect(strana < 0 ? x : x - 3, 176, 5, 2);
    }
  }
}
