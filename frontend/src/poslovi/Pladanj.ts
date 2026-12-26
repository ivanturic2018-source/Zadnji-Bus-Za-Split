import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { boja, Posao, type Okruzenje } from './Posao';

const MATE = { x: 154, y: 172 };
/** Sredina pladnja, na vrhu podignute ruke. */
const PLADANJ = { x: 160, y: 146, pola: 30 };
/** Koliko se rub podigne kad je nagib najveći. */
const NAGIB = 11;
const SALICE = [-22, -11, 0, 11, 22];

/** Osijek: pladanj se ljulja kako Mate hoda, a prevelik nagib odnese jednu kavu. */
export class Pladanj extends Posao<'osijek'> {
  private plocica!: Phaser.GameObjects.Graphics;
  private salice: { slika: Phaser.GameObjects.Image; odmak: number }[] = [];
  private nagib = 0;
  private brzina = 0;
  private proslo = 0;
  private mir = 0.6;
  private faze = [0, 0];

  constructor(okruzenje: Okruzenje) {
    super('osijek', okruzenje);
  }

  protected pripremi(): void {
    this.faze = [Math.random() * 6, Math.random() * 6];
    this.dodajMatu(MATE.x, MATE.y).play('mate-slavi');
    this.plocica = this.crtez();
    this.salice = SALICE.map((odmak) => ({ slika: this.slika(0, 0, 'salica').setOrigin(0.5, 1), odmak }));
    this.broj = this.salice.length;
    this.nacrtaj();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.proslo += dt;
    this.pomak += this.podaci.hod * dt;
    this.mir = Math.max(0, this.mir - dt);
    const { pad, ruka, trzaj } = this.podaci;
    const [a, b] = this.faze as [number, number];
    // Neravan pod gura pladanj, a teža ga vuče na stranu na koju je već nagnut.
    const guranje = trzaj * (Math.sin(this.proslo * 2.3 + a) + 0.7 * Math.sin(this.proslo * 3.9 + b));
    const ubrzanje = this.nagib * pad + this.vuca(PLADANJ.x, 8) * ruka + (this.mir ? 0 : guranje);
    this.brzina = (this.brzina + ubrzanje * dt) * (1 - 1.4 * dt);
    this.nagib += this.brzina * dt;
    if (Math.abs(this.nagib) >= 1) this.prolij(Math.sign(this.nagib));
    this.nacrtaj();
    // Kad ih ostane premalo, nema smisla čekati kraj.
    if (this.broj < this.podaci.cilj) this.zavrsi(false);
  }

  private prolij(strana: number): void {
    this.salice.sort((x, y) => (x.odmak - y.odmak) * strana);
    const { slika } = this.salice.pop()!;
    this.broj--;
    this.promasi();
    this.scena.tweens.add({ targets: slika, x: slika.x + strana * 16, duration: 420 });
    this.scena.tweens.add({ targets: slika, y: MATE.y + 2, duration: 420, ease: 'Quad.easeIn', onComplete: () => slika.setTexture('prolivena') });
    this.nagib = strana * 0.2;
    this.brzina = 0;
    this.mir = 0.6;
  }

  private nacrtaj(): void {
    const { x, y, pola } = PLADANJ;
    const visina = (odmak: number) => y + Math.round((odmak / pola) * this.nagib * NAGIB);
    this.plocica.clear();
    for (let odmak = -pola; odmak <= pola; odmak++) {
      const rub = Math.abs(odmak) === pola;
      this.plocica.fillStyle(boja(OSNOVNE.obrub)).fillRect(x + odmak, visina(odmak) - 1, 1, 4);
      if (!rub) this.plocica.fillStyle(boja(Phaser.Math.Clamp(Math.abs(this.nagib), 0, 1) > 0.65 ? '#ff8a62' : '#dfe6f4')).fillRect(x + odmak, visina(odmak), 1, 2);
    }
    for (const { slika, odmak } of this.salice) slika.setPosition(x + odmak, visina(odmak));
  }
}
