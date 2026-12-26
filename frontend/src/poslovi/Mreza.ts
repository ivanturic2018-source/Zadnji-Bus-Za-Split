import Phaser from 'phaser';
import { MREZA } from '../grafika/poslovi';
import { OSNOVNE } from '../grafika/palete';
import { boja, Posao, type Okruzenje } from './Posao';

const { stupaca, redaka, polje } = MREZA;
const LIJEVO = 60;
const VRH = 38;
const sredina = (i: number) => ({
  x: LIJEVO + MREZA.rub + ((i % stupaca) + 0.5) * polje.sirina,
  y: VRH + MREZA.rub + (Math.floor(i / stupaca) + 0.5) * polje.visina,
});

/** Šibenik: mreža puca, a svaku rupu treba zakrpati prije nego riba izađe. */
export class Mreza extends Posao<'sibenik'> {
  private rupe = new Map<number, { slika: Phaser.GameObjects.Image; ceka: number }>();
  private kursor = 0;
  private okvir!: Phaser.GameObjects.Graphics;
  private igla!: Phaser.GameObjects.Image;
  private doIduce = 0.2;
  private puklo = 0;

  constructor(okruzenje: Okruzenje) {
    super('sibenik', okruzenje);
  }

  protected pripremi(): void {
    this.slika(LIJEVO, VRH, 'mreza-velika');
    this.okvir = this.crtez();
    this.igla = this.slika(0, 0, 'igla');
    this.postaviIglu();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    for (const smjer of this.pritisnuti()) {
      const [s, r] = [this.kursor % stupaca, Math.floor(this.kursor / stupaca)];
      const noviS = Phaser.Math.Clamp(s + Number(smjer === 'desno') - Number(smjer === 'lijevo'), 0, stupaca - 1);
      const noviR = Phaser.Math.Clamp(r + Number(smjer === 'dolje') - Number(smjer === 'gore'), 0, redaka - 1);
      this.kursor = noviR * stupaca + noviS;
    }
    if (this.dodir) this.dodirni(this.dodir);
    else if (this.udarac()) this.zakrpaj();
    this.postaviIglu();
    this.pucaj(dt);
    if (this.puklo === this.podaci.ukupno && !this.rupe.size) this.zavrsi(this.uspio());
  }

  private dodirni({ x, y }: { x: number; y: number }): void {
    const [s, r] = [Math.floor((x - LIJEVO - MREZA.rub) / polje.sirina), Math.floor((y - VRH - MREZA.rub) / polje.visina)];
    if (s < 0 || r < 0 || s >= stupaca || r >= redaka) return;
    this.kursor = r * stupaca + s;
    this.zakrpaj();
  }

  private zakrpaj(): void {
    const rupa = this.rupe.get(this.kursor);
    if (!rupa) return;
    const { x, y } = sredina(this.kursor);
    rupa.slika.setTexture('zakrpa').setAlpha(1);
    this.scena.tweens.add({ targets: rupa.slika, alpha: 0, delay: 900, duration: 500, onComplete: () => rupa.slika.destroy() });
    this.rupe.delete(this.kursor);
    this.pogodi(x, y - 8);
  }

  private pucaj(dt: number): void {
    this.doIduce -= dt;
    if (this.doIduce <= 0 && this.puklo < this.podaci.ukupno) {
      const slobodna = Array.from({ length: stupaca * redaka }, (_, i) => i).filter((i) => !this.rupe.has(i) && i !== this.kursor);
      const gdje = Phaser.Utils.Array.GetRandom(slobodna);
      const { x, y } = sredina(gdje);
      this.rupe.set(gdje, { slika: this.slika(x, y, 'rupa-mreza').setOrigin(0.5), ceka: this.podaci.ceka });
      this.sloj.bringToTop(this.okvir).bringToTop(this.igla);
      this.puklo++;
      this.doIduce = this.podaci.razmak;
    }
    for (const [gdje, rupa] of this.rupe) {
      rupa.ceka -= dt;
      // Pred kraj zatreperi, da se vidi koja je hitna.
      rupa.slika.setAlpha(rupa.ceka < 0.8 && rupa.ceka % 0.2 > 0.1 ? 0.45 : 1);
      if (rupa.ceka > 0) continue;
      this.rupe.delete(gdje);
      rupa.slika.destroy();
      this.pobjegni(gdje);
    }
  }

  private pobjegni(gdje: number): void {
    const { x, y } = sredina(gdje);
    const riba = this.slika(x, y, 'ribica').setOrigin(0.5);
    this.promasi();
    this.scena.tweens.add({ targets: riba, x: x + 30, duration: 700 });
    this.scena.tweens.add({ targets: riba, y: { from: y, to: y + 70 }, ease: 'Back.easeIn', duration: 700, onComplete: () => riba.destroy() });
  }

  private postaviIglu(): void {
    const { x, y } = sredina(this.kursor);
    this.igla.setPosition(x + 6, y - 2);
    const [l, v, s, h] = [x - polje.sirina / 2 + 2, y - polje.visina / 2 + 2, polje.sirina - 4, polje.visina - 4];
    this.okvir.clear().fillStyle(boja(OSNOVNE.zlatna)).fillRect(l, v, s, 2).fillRect(l, v + h - 2, s, 2).fillRect(l, v, 2, h).fillRect(l + s - 2, v, 2, h);
  }
}
