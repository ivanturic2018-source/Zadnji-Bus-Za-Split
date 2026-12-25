import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { TRAKE } from '../grafika/putem';
import { Zaprega } from '../grafika/Zaprega';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA, manjePokreta } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

const TRAKTOR_X = 12;
/** Dio zaprege koji može udariti: samo prednji dio traktora, da igra bude poštena. */
const SUDAR = { od: TRAKTOR_X + 66, do: TRAKTOR_X + 100 };

const VRSTE = ['rupa', 'kokos', 'bundeva'] as const;

interface Prepreka {
  vrsta: (typeof VRSTE)[number];
  slika: Phaser.GameObjects.Sprite;
  traka: number;
  udarena: boolean;
}

/** Tri trake, 45 sekundi, i sve što jedna slavonska cesta može ponuditi. */
export class Traktor extends MiniIgra<'traktor'> {
  private krajolik!: Krajolik;
  private zaprega!: Zaprega;
  private prepreke: Prepreka[] = [];
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;
  private traka = 1;
  private preostalo = 0;
  private udaraca = 0;
  private zastita = 0;
  /** Koliko još piksela do idućeg reda prepreka. */
  private doIduce = 0;
  /** Traka kojom se sigurno može proći. */
  private prolaz = 1;

  constructor() {
    super('traktor');
  }

  protected pripremi(): void {
    this.krajolik = new Krajolik(this, igra.sada.minute, [
      { slika: 'slavonija-daleko', brzina: 0.1, y: -34 },
      { slika: 'slavonija-sredina', brzina: 0.35, y: -34 },
      { slika: 'cesta-tri-trake', brzina: 1 },
    ]);
    this.prepreke = [];
    this.traka = 1;
    this.preostalo = this.podaci.trajanje;
    this.udaraca = 0;
    this.zastita = 0;
    this.doIduce = 60;
    this.prolaz = 1;

    this.zaprega = new Zaprega(this, TRAKTOR_X, TRAKE[1]!, this.krajolik.svjetlo, true).setDepth(TRAKE[1]!);
    const natpis = (x: number) =>
      napisi(this, x, 16, '', OSNOVNE.krema)
        .setDropShadow(1, 1, Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color, 1)
        .setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(6);
    this.natpisUdarci = natpis(SIRINA - 56);

    this.input.on('pointerdown', (prst: Phaser.Input.Pointer) => {
      if (this.traje) this.promijeniTraku(prst.y < this.zaprega.y - 12 ? -1 : 1);
    });
  }

  protected odigraj(dt: number): void {
    this.zaprega.osvjezi(dt);
    if (!this.traje) return;

    const { trajanje, brzina, udaraca } = this.podaci;
    this.preostalo = Math.max(0, this.preostalo - dt);
    const napredak = 1 - this.preostalo / trajanje;
    const pomak = (brzina.od + (brzina.do - brzina.od) * napredak) * dt;

    this.krajolik.pomakni(pomak);
    this.promijeniTraku(this.kontrole.okomito());
    this.dodajPrepreke(pomak, napredak);
    this.pomakniPrepreke(pomak);

    this.zastita = Math.max(0, this.zastita - dt);
    this.zaprega.setAlpha(this.zastita > 0 && this.zastita % 0.2 < 0.1 ? 0.55 : 1);
    this.natpisVrijeme.setText(this.jos(this.preostalo));
    this.natpisUdarci.setText(popuni(this.podaci.natpisi.udarci, { broj: this.udaraca }));

    if (this.preostalo === 0) {
      this.zaprega.setAlpha(1);
      this.zavrsi(ocjenaPoUdarcima(this.udaraca, udaraca));
    }
  }

  private promijeniTraku(smjer: number): void {
    const nova = Phaser.Math.Clamp(this.traka + smjer, 0, TRAKE.length - 1);
    if (nova === this.traka) return;
    this.traka = nova;
    const y = TRAKE[nova]!;
    this.zaprega.setDepth(y);
    this.tweens.add({ targets: this.zaprega, y, duration: 140, ease: 'Quad.easeOut' });
  }

  /** Novi red prepreka, osim zadnjih sekundi; traka `prolaz` u njemu je uvijek slobodna. */
  private dodajPrepreke(pomak: number, napredak: number): void {
    this.doIduce -= pomak;
    const { razmak, mirniKraj, sansaDvijePrepreke: dvije, sansaZaokreta } = this.podaci;
    if (this.doIduce > 0 || this.preostalo < mirniKraj) return;
    this.doIduce += razmak.od + (razmak.do - razmak.od) * napredak;

    // Prolaz se miče najviše za jednu traku i bježi od Mate, da stajanje na mjestu ne pomaže.
    const susjedne = [this.prolaz - 1, this.prolaz + 1].filter((t) => t >= 0 && t < TRAKE.length);
    if (this.prolaz === this.traka || Math.random() < sansaZaokreta) this.prolaz = Phaser.Utils.Array.GetRandom(susjedne);

    const koliko = Math.random() < dvije.od + (dvije.do - dvije.od) * napredak ? 2 : 1;
    const zatvorene = Phaser.Utils.Array.Shuffle([0, 1, 2])
      .filter((t) => t !== this.prolaz)
      .sort((a, b) => Number(b === this.traka) - Number(a === this.traka));
    for (const traka of zatvorene.slice(0, koliko)) this.dodajPrepreku(traka);
  }

  private dodajPrepreku(traka: number): void {
    const vrsta = Phaser.Utils.Array.GetRandom([...VRSTE]);
    const y = TRAKE[traka]! - (vrsta === 'rupa' ? 2 : 3);
    const slika = this.add
      .sprite(SIRINA + 20, y, vrsta, 0)
      .setOrigin(0.5, 1)
      .setTint(this.krajolik.svjetlo)
      // Rupa je u cesti, pa traktor uvijek prolazi preko nje.
      .setDepth(vrsta === 'rupa' ? 1 : y);
    if (vrsta === 'kokos') slika.play('kokos-kljuca').setFlipX(true);
    this.prepreke.push({ vrsta, slika, traka, udarena: false });
  }

  private pomakniPrepreke(pomak: number): void {
    for (const prepreka of this.prepreke) {
      const { slika, traka } = prepreka;
      slika.x -= pomak;
      const pola = slika.width / 2 - 2;
      const dodir = slika.x + pola > SUDAR.od && slika.x - pola < SUDAR.do;
      if (dodir && traka === this.traka && !prepreka.udarena && this.zastita === 0) this.udari(prepreka);
    }
    this.prepreke = this.prepreke.filter(({ slika }) => {
      if (slika.x > -30) return true;
      slika.destroy();
      return false;
    });
  }

  private udari(prepreka: Prepreka): void {
    prepreka.udarena = true;
    this.udaraca++;
    this.zastita = this.podaci.zastita;
    this.zaprega.tresni();
    if (!manjePokreta()) this.cameras.main.shake(120, 0.008);

    const { vrsta, slika } = prepreka;
    if (vrsta === 'bundeva') slika.setFrame(1);
    if (vrsta === 'kokos') {
      // Kokoš uvrijeđeno odleti, ništa joj nije.
      slika.play('kokos-bjezi').setDepth(DUBINA.oznake);
      this.tweens.add({ targets: slika, y: slika.y - 130, angle: 360, duration: 900, ease: 'Quad.easeOut' });
    }
  }
}
