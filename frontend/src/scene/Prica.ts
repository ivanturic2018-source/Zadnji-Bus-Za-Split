import Phaser from 'phaser';
import { uskladiKulen } from '../grafika/likovi';
import { SVJETLO } from '../grafika/palete';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { Zatamnjenje } from '../sucelje/Zatamnjenje';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { likovi, type ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import type { PodaciPozornice } from '../sustavi/zavrsetak';
import { glazbaMjesta, sviraj } from '../sustavi/zvuk';

const BOJE_KONFETA = ['#e8392f', '#ffc247', '#74b345', '#2ba7b8', '#ff9ab0', '#ffffff'];
/** Tko ne može biti među gostima: teta Kata šalje paket, Stipe još vozi, a gosti iz 1776. dolaze zasebno. */
const NISU_DOSLI = ['mate', 'kata', 'stipe', 'leopold', 'eleonora', 'franc', 'ignac'];

/** Scena bez hodanja: likovi stoje na pozornici i razgovaraju. */
export abstract class Prica extends Phaser.Scene {
  protected kontrole!: Kontrole;
  protected razgovor!: OkvirRazgovora;
  protected tama!: Zatamnjenje;
  protected svjetlo = 0xffffff;
  protected mate!: Phaser.GameObjects.Sprite;
  protected jozo!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private glumci = new Map<string, Phaser.GameObjects.Sprite>();

  /**
   * Slaže scenu; poziva se jednom, na početku.
   * @param natpis Scena s natpisom ostaje u mraku dok se ne razvedri.
   */
  protected postavi(p: PodaciPozornice, natpis = ''): void {
    this.pripremiKontrole();
    glazbaMjesta('split');
    this.slozi(p);
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true, natpis);
  }

  protected pripremiKontrole(): void {
    this.kontrole = new Kontrole(this);
  }

  /** Pozadina, likovi i okvir za razgovor. */
  protected slozi(p: PodaciPozornice): void {
    this.svjetlo = p.svjetlo ? SVJETLO[p.svjetlo] : 0xffffff;
    this.glumci = new Map();

    for (const sloj of p.slojevi) {
      const slika = this.add.image(0, 0, sloj).setOrigin(0);
      if (!sloj.startsWith('nebo')) slika.setTint(this.svjetlo);
    }
    if (p.svi) this.dodajSve(p);
    for (const { slika, x, y } of p.predmeti) {
      this.add.image(x, y, slika).setOrigin(0, 1).setDepth(y).setTint(this.svjetlo);
    }
    for (const { lik, kao = lik, x, y, lijevo } of p.glumci) this.dodajGlumca(lik, kao, x, y, lijevo);
    for (const { slika, x, y } of p.ispred ?? []) {
      this.add.image(x, y, slika).setOrigin(0, 1).setDepth(200).setTint(this.svjetlo);
    }

    this.jozo = this.add.sprite(p.jozo.x, p.jozo.y, 'jozo', 0).setOrigin(0.5, 1).setDepth(p.jozo.y);
    this.jozo.setFlipX(Boolean(p.jozo.lijevo)).setTint(this.svjetlo);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(p.mate.y).setTint(this.svjetlo);
    this.mate = this.add.sprite(p.mate.x, p.mate.y, 'mate').setOrigin(0.5, 1).setDepth(p.mate.y);
    this.mate.setFlipX(Boolean(p.mate.lijevo)).setTint(this.svjetlo).play('mate-stoji');

    this.razgovor = this.napraviRazgovor();
  }

  protected napraviRazgovor(): OkvirRazgovora {
    return new OkvirRazgovora(this, (tko) => this.gdje(tko));
  }

  protected dodajGlumca(lik: string, kao: string, x: number, y: number, lijevo = false): Phaser.GameObjects.Sprite {
    const slika = this.add
      .sprite(x, y, `lik-${kao}`)
      .setOrigin(0.5, 1)
      .setDepth(y)
      .setFlipX(lijevo)
      .setTint(this.svjetlo)
      .play(`${kao}-stoji`);
    this.glumci.set(lik, slika);
    return slika;
  }

  /** Svi s puta u dva reda, iza onih koji već stoje sprijeda. */
  private dodajSve(p: PodaciPozornice): void {
    const sprijeda = new Set(p.glumci.map(({ lik }) => lik));
    const ostali = Object.keys(likovi).filter((ime) => !NISU_DOSLI.includes(ime) && !sprijeda.has(ime));
    const uRedu = Math.ceil(ostali.length / 2);
    const naStrani = Math.ceil(uRedu / 2);
    ostali.forEach((ime, i) => {
      const straga = i < uRedu;
      const stupac = i % uRedu;
      // Sredina ostaje prazna, da se vidi spomenik.
      const desno = stupac >= naStrani;
      const x = (desno ? 200 : 12) + (straga ? 0 : 8) + (stupac % naStrani) * (112 / naStrani);
      const kao = ime === 'sime' ? 'sime-kapa' : ime;
      this.dodajGlumca(ime, kao, Math.round(x), straga ? 141 : 148, x > SIRINA / 2);
    });
  }

  protected gdje(tko: ImeLika): number | undefined {
    return tko === 'mate' ? this.mate.x : this.glumci.get(tko)?.x;
  }

  protected okreni(tko: ImeLika, lijevo: boolean): void {
    this.glumci.get(tko)?.setFlipX(lijevo);
  }

  /** Koliko kulena viri iz ruksaka, u postocima. */
  protected kulenURuksaku(): number {
    return igra.sada.kulen;
  }

  /** Vraća true ako je scena stala, npr. zbog pauze. */
  protected prekid(): boolean {
    return this.kontrole.pauziraj();
  }

  protected naRadnju(): void {
    this.razgovor.dalje();
  }

  /** Svi poskakuju, Mate diže ruku, a s neba pada konfet. */
  protected slavi(): void {
    sviraj('uspjeh');
    this.mate.play('mate-slavi');
    if (manjePokreta()) return;
    let i = 0;
    for (const slika of [...this.glumci.values(), this.jozo]) {
      this.tweens.add({
        targets: slika,
        y: slika.y - 4,
        duration: 170,
        delay: (i++ % 5) * 60,
        yoyo: true,
        repeat: -1,
        repeatDelay: 130,
        ease: 'Quad.easeOut',
      });
    }
    for (let k = 0; k < 46; k++) {
      const boja = Phaser.Display.Color.HexStringToColor(Phaser.Utils.Array.GetRandom(BOJE_KONFETA)).color;
      const x = Phaser.Math.Between(4, SIRINA - 4);
      const papiric = this.add.rectangle(x, 10, 2, k % 3 ? 2 : 3, boja).setDepth(210);
      this.tweens.add({
        targets: papiric,
        y: 184,
        x: x + Phaser.Math.Between(-18, 18),
        duration: Phaser.Math.Between(2600, 4600),
        delay: Phaser.Math.Between(0, 2600),
        repeat: -1,
      });
    }
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.prekid()) return;
    const dt = Math.min(delta, 50) / 1000;
    if (this.mate?.active) uskladiKulen(this.kulen, this.mate, this.kulenURuksaku());
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.naRadnju();
  }
}
