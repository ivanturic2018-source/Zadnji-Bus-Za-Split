import Phaser from 'phaser';
import { STAKLO } from '../grafika/poslovi';
import { boja, Posao, type Okruzenje } from './Posao';

const POLJE = 8;
const STUPACA = STAKLO.sirina / POLJE;
const REDAKA = STAKLO.visina / POLJE;
const PRLJAVSTINA = ['#8a7a5a', '#7a6b52', '#9a8a68', '#6b5e4a'];
/** Prst povuče spužvu brže od tipki, ali ne trenutačno. */
const BRZINA_PRSTA = 420;

/** Slavonski Brod: spužvom očisti vjetrobran. */
export class Stakla extends Posao<'slavonski-brod'> {
  private blato!: Phaser.GameObjects.Graphics;
  private spuzva!: Phaser.GameObjects.Image;
  private prljava: boolean[] = [];
  private polozaj = { x: 160, y: 80 };

  constructor(okruzenje: Okruzenje) {
    super('slavonski-brod', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 0, 'soferka');
    this.blato = this.crtez();
    this.prljava = Array.from({ length: STUPACA * REDAKA }, () => true);
    this.spuzva = this.slika(0, 0, 'spuzva').setOrigin(0.5);
    this.nacrtaj();
    this.postaviSpuzvu();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const smjer = new Phaser.Math.Vector2(this.kontrole.smjer, this.kontrole.smjerOkomito);
    const { activePointer: prst } = this.scena.input;
    let korak = this.podaci.brzina * dt;
    if (!smjer.lengthSq() && prst.isDown) {
      smjer.set(prst.x - this.polozaj.x, prst.y - this.polozaj.y);
      korak = Math.min(BRZINA_PRSTA * dt, smjer.length());
    }
    if (!smjer.lengthSq()) return;
    smjer.normalize().scale(korak);
    const { x, y, sirina, visina } = STAKLO;
    this.polozaj.x = Phaser.Math.Clamp(this.polozaj.x + smjer.x, x + 4, x + sirina - 4);
    this.polozaj.y = Phaser.Math.Clamp(this.polozaj.y + smjer.y, y + 4, y + visina - 4);
    this.postaviSpuzvu();
    this.obrisi();
  }

  private postaviSpuzvu(): void {
    this.spuzva.setPosition(Math.round(this.polozaj.x), Math.round(this.polozaj.y));
  }

  private obrisi(): void {
    let promjena = false;
    this.prljava.forEach((prljavo, i) => {
      if (!prljavo) return;
      const dx = STAKLO.x + ((i % STUPACA) + 0.5) * POLJE - this.polozaj.x;
      const dy = STAKLO.y + (Math.floor(i / STUPACA) + 0.5) * POLJE - this.polozaj.y;
      if (Math.hypot(dx, dy) > this.podaci.spuzva) return;
      this.prljava[i] = false;
      promjena = true;
    });
    if (!promjena) return;
    const ostalo = this.prljava.filter(Boolean).length;
    this.broj = Math.floor((1 - ostalo / this.prljava.length) * 100);
    this.nacrtaj();
    if (ostalo === 0) this.zavrsi(true);
  }

  /** Prljavština je u mrljama različitih boja, a rub joj je nazubljen. */
  private nacrtaj(): void {
    this.blato.clear();
    this.prljava.forEach((prljavo, i) => {
      if (!prljavo) return;
      const [s, r] = [i % STUPACA, Math.floor(i / STUPACA)];
      const [x, y] = [STAKLO.x + s * POLJE, STAKLO.y + r * POLJE];
      const sorta = (s * 7 + r * 13 + s * r) % 4;
      this.blato.fillStyle(boja(PRLJAVSTINA[sorta]!), 0.9).fillRect(x, y, POLJE, POLJE);
      this.blato.fillStyle(boja(PRLJAVSTINA[(sorta + 1) % 4]!), 0.9).fillRect(x + ((s * 3 + r) % 5), y + ((r * 5 + s) % 6), 3, 2);
      if ((s * 5 + r * 3) % 23 === 0) this.blato.fillStyle(boja('#f4f1fa')).fillRect(x + 1, y + 1, 5, 4).fillRect(x + 2, y + 5, 2, 3);
    });
  }
}
