import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { KUCA, KUCE_X } from '../grafika/varazdin';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoUdarcima, type Ocjena, type Ucinak } from '../sustavi/pravila';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { zapamti } from '../sustavi/tajna';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const TLO = 166;
const DNO_KUCA = 146;
const KROV_Y = DNO_KUCA - KUCA.visina + 24;
const BUNAR_X = 160;
/** Koliko blizu bunaru ili kući treba stati. */
const DOSEG = 15;
const IZGUBLJEN = 3;
const PORUKA = 1.3;

interface Kuca {
  slika: Phaser.GameObjects.Sprite;
  x: number;
  stupanj: number;
  /** Koliko se dugo krov već sam zagrijava, u sekundama. */
  tinja: number;
}

/** Varaždin, 25. travnja 1776. Šest krovova, jedan bunar i jedna krmača. */
export class Kante extends MiniIgra<'kante'> {
  private kuce: Kuca[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private kanta!: Phaser.GameObjects.Image;
  private barbara!: Phaser.GameObjects.Sprite;
  private x = 0;
  private puna = false;
  private preostalo = 0;
  private doIskre = 0;
  private doBarbare = 0;
  /** Smjer kojim trči; 0 dok je nema na trgu. */
  private smjerBarbare = 0;
  private najavljena = false;
  private porukaJos = 0;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisKrovovi!: Phaser.GameObjects.BitmapText;
  private natpisPoruka!: Phaser.GameObjects.BitmapText;
  private podlogaPoruke!: Phaser.GameObjects.Rectangle;

  constructor() {
    super('kante');
  }

  protected override nagrada(ocjena: Ocjena): Ucinak {
    return this.podaci.nagrade[ocjena];
  }

  /** U Varaždinu se ništa ne upisuje među obične rezultate. */
  protected override zapisi(ocjena: Ocjena): void {
    zapamti('ugaseno');
    if (ocjena === 'odlicno') zapamti('glavni-grad');
    spremiIgru({ mjesto: 'zagreb', gotovaMiniIgra: true, stanje: igra.sada });
  }

  protected override kamoDalje(): [string] {
    return ['Varazdin'];
  }

  protected pripremi(): void {
    this.x = BUNAR_X - 24;
    this.puna = false;
    this.preostalo = this.podaci.trajanje;
    this.doIskre = 0.6;
    this.doBarbare = this.podaci.barbara.svakih * 0.7;
    this.smjerBarbare = 0;
    this.najavljena = false;
    this.porukaJos = 0;

    this.add.image(0, 0, 'trg-varazdin').setOrigin(0);
    this.kuce = KUCE_X.map((x) => ({
      x,
      slika: this.add.sprite(x, DNO_KUCA, 'kuca-kante', 0).setOrigin(0.5, 1),
      stupanj: 0,
      tinja: 0,
    }));
    this.add.image(BUNAR_X, DNO_KUCA + 6, 'bunar').setOrigin(0.5, 1);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(TLO);
    this.mate = this.add.sprite(this.x, TLO, 'mate').setOrigin(0.5, 1).setDepth(TLO).play('mate-stoji');
    dodajKorake(this.mate);
    this.kanta = this.add.image(0, 0, 'kanta-voda', 0).setOrigin(0.5, 1).setDepth(TLO + 1);
    this.barbara = this.add.sprite(-40, TLO + 6, 'krmaca').setOrigin(0.5, 1).setDepth(TLO + 6).setVisible(false).play('krmaca-trci');
    this.add.image(0, 15, 'okvir-barok').setOrigin(0).setDepth(DUBINA.oznake - 1);

    const natpis = (x: number, y: number) =>
      napisi(this, x, y, '', OSNOVNE.krema)
        .setDropShadow(1, 1, Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color, 1)
        .setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(24, 21);
    this.natpisKrovovi = natpis(SIRINA - 86, 21);
    this.podlogaPoruke = this.add
      .rectangle(SIRINA / 2, 34, 10, 13, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color)
      .setOrigin(0.5, 0)
      .setDepth(DUBINA.oznake)
      .setVisible(false);
    this.natpisPoruka = natpis(SIRINA / 2, 34).setOrigin(0.5, 0);
    this.postavi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.pomakniMatu(dt);
    this.pomakniBarbaru(dt);
    this.zagrijavaj(dt);
    this.porukaJos -= dt;
    if (this.porukaJos <= 0) {
      this.natpisPoruka.setText('');
      this.podlogaPoruke.setVisible(false);
    }
    this.postavi();
    if (this.preostalo > 0 && this.izgubljenih < this.kuce.length) return;
    this.mate.play('mate-stoji');
    this.zavrsi(ocjenaPoUdarcima(this.izgubljenih, this.podaci.izgubljenih));
  }

  private get izgubljenih(): number {
    return this.kuce.filter(({ stupanj }) => stupanj === IZGUBLJEN).length;
  }

  /* ---------- Mate ---------- */

  private pomakniMatu(dt: number): void {
    const { smjer } = this.kontrole;
    this.x = Phaser.Math.Clamp(this.x + smjer * this.podaci.brzinaMate * dt, 12, SIRINA - 12);
    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(smjer ? 'mate-trci' : 'mate-stoji', true);

    if (!this.puna && Math.abs(this.x - BUNAR_X) < DOSEG) {
      this.puna = true;
      sviraj('korak', 0.6);
    }
    if (this.kontrole.radnja()) this.baci();
  }

  private baci(): void {
    if (!this.puna) {
      this.reci(this.podaci.natpisi.prazna);
      return;
    }
    const kuca = this.kuce.reduce((a, b) => (Math.abs(b.x - this.x) < Math.abs(a.x - this.x) ? b : a));
    // Pokraj kuće se voda ne baca, da se kanta ne potroši uzalud.
    if (Math.abs(kuca.x - this.x) > DOSEG + 8) return;
    this.puna = false;
    const mlaz = this.add.image(this.x, TLO - 16, 'mlaz').setDepth(TLO);
    this.tweens.add({
      targets: mlaz,
      x: kuca.x,
      y: KROV_Y,
      duration: 260,
      ease: 'Quad.easeOut',
      onComplete: () => {
        mlaz.destroy();
        if (kuca.stupanj === IZGUBLJEN) return;
        if (kuca.stupanj) sviraj('novac');
        kuca.stupanj = 0;
        kuca.tinja = 0;
      },
    });
  }

  /* ---------- Vatra ---------- */

  private zagrijavaj(dt: number): void {
    const { iskre, trajanje, samoSeZagrije } = this.podaci;
    for (const kuca of this.kuce) {
      if (kuca.stupanj === 0 || kuca.stupanj === IZGUBLJEN) continue;
      kuca.tinja += dt;
      if (kuca.tinja >= samoSeZagrije) this.zagrij(kuca);
    }
    this.doIskre -= dt;
    if (this.doIskre > 0 || this.preostalo < this.podaci.padanje) return;
    const proslo = 1 - this.preostalo / trajanje;
    this.doIskre = Phaser.Math.Linear(iskre.od, iskre.do, proslo) * Phaser.Math.FloatBetween(0.85, 1.15);
    const cijele = this.kuce.filter(({ stupanj }) => stupanj < IZGUBLJEN);
    if (cijele.length) this.pustiIskru(Phaser.Utils.Array.GetRandom(cijele));
  }

  private pustiIskru(kuca: Kuca): void {
    const iskra = this.add.image(kuca.x + Phaser.Math.Between(-70, 70), 18, 'iskra').setDepth(TLO - 2);
    this.tweens.add({
      targets: iskra,
      x: kuca.x + Phaser.Math.Between(-8, 8),
      y: KROV_Y,
      duration: this.podaci.padanje * 1000,
      ease: 'Sine.easeIn',
      onComplete: () => {
        iskra.destroy();
        if (this.traje) this.zagrij(kuca);
      },
    });
  }

  private zagrij(kuca: Kuca): void {
    if (kuca.stupanj === IZGUBLJEN) return;
    kuca.stupanj++;
    kuca.tinja = 0;
    if (kuca.stupanj === IZGUBLJEN) sviraj('neuspjeh');
  }

  /* ---------- Barbara ---------- */

  private pomakniBarbaru(dt: number): void {
    const { svakih, brzina, najava } = this.podaci.barbara;
    if (!this.smjerBarbare) {
      this.doBarbare -= dt;
      if (!this.najavljena && this.doBarbare < najava) {
        this.najavljena = true;
        this.reci(this.podaci.natpisi.barbara);
        sviraj('razgovor', 0.5);
      }
      if (this.doBarbare > 0) return;
      this.smjerBarbare = Math.random() < 0.5 ? 1 : -1;
      this.barbara.setVisible(true).setFlipX(this.smjerBarbare < 0).setX(this.smjerBarbare > 0 ? -20 : SIRINA + 20);
    }
    this.barbara.x += this.smjerBarbare * brzina * dt;
    if (this.puna && this.podaci.barbaraProlijeva && Math.abs(this.barbara.x - this.x) < 13) {
      this.puna = false;
      this.reci(this.podaci.natpisi.prolila);
      sviraj('kulen');
    }
    if (this.barbara.x > -30 && this.barbara.x < SIRINA + 30) return;
    this.smjerBarbare = 0;
    this.najavljena = false;
    this.doBarbare = svakih;
    this.barbara.setVisible(false);
  }

  /* ---------- Prikaz ---------- */

  private reci(tekst: string): void {
    this.natpisPoruka.setText(tekst);
    this.podlogaPoruke.setVisible(true).setSize(this.natpisPoruka.width + 12, 13).setOrigin(0.5, 0);
    this.porukaJos = PORUKA;
  }

  private postavi(): void {
    this.mate.x = Math.round(this.x);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    this.kanta.setPosition(this.mate.x + (this.mate.flipX ? -8 : 8), TLO - 4).setFrame(this.puna ? 1 : 0);
    for (const { slika, stupanj } of this.kuce) slika.setFrame(stupanj);
    this.natpisVrijeme.setText(this.jos(this.preostalo));
    const ukupno = this.kuce.length;
    this.natpisKrovovi.setText(popuni(this.podaci.natpisi.krovovi, { broj: ukupno - this.izgubljenih, ukupno }));
  }
}
