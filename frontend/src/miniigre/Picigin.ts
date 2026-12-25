import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { KADAR_SLAVI } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { dodajKorake } from '../sustavi/zvuk';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

/** Površina plićaka u kojem ekipa stoji. */
const MORE = 154;
const RUB = 62;
/** Visina s koje suigrači udaraju lopticu. */
const RUKA = MORE - 24;

interface Let {
  odX: number;
  doX: number;
  odY: number;
  doY: number;
  trajanje: number;
  proslo: number;
  /** Kome loptica leti. */
  prima: 'mate' | Suigrac;
}

interface Suigrac {
  slika: Phaser.GameObjects.Sprite;
  animacija: string;
}

/** Picigin: loptica leti od suigrača do Mate i natrag, a ne smije pasti u more. */
export class Picigin extends MiniIgra<'picigin'> {
  private mate!: Phaser.GameObjects.Sprite;
  private krugovi!: Phaser.GameObjects.Image;
  private suigraci: Suigrac[] = [];
  private loptica!: Phaser.GameObjects.Image;
  /** Pokazuje gdje će loptica pasti. */
  private prsten!: Phaser.GameObjects.Image;
  private zalihe: Phaser.GameObjects.Image[] = [];
  private natpisBroj!: Phaser.GameObjects.BitmapText;
  private poruka!: Phaser.GameObjects.BitmapText;
  private svjetlo = 0xffffff;

  private x = SIRINA / 2;
  private let_?: Let;
  private stanka = 0;
  /** Koliko dugo zamah još vrijedi. */
  private zamah = 0;
  /** Koliko se čeka do idućeg zamaha, da nabadanje tipke ne pomaže. */
  private predah = 0;
  private bacak?: { smjer: number; proslo: number };
  private udaraca = 0;
  private loptica_ = 0;
  private dodir = false;

  constructor() {
    super('picigin');
  }

  protected pripremi(): void {
    const more = [{ slika: 'more-daleko', brzina: 0 }];
    this.svjetlo = new Krajolik(this, igra.sada.minute, more, 'split').svjetlo;
    this.add.image(0, 118, 'plicak').setOrigin(0).setTint(this.svjetlo);
    this.prsten = this.add.image(0, MORE, 'prsten').setVisible(false);
    this.prsten.setTint(Phaser.Display.Color.HexStringToColor(OSNOVNE.zlatna).color);

    const suigrac = (x: number, slika: string, animacija = ''): Suigrac => {
      this.add.image(x, MORE - 3, 'prsten').setTint(this.svjetlo).setAlpha(0.7);
      const lik = this.add.sprite(x, MORE + 2, slika).setOrigin(0.5, 1).setCrop(0, 0, 16, 20).setTint(this.svjetlo);
      if (animacija) lik.play(animacija);
      return { slika: lik.setFlipX(x > SIRINA / 2), animacija };
    };
    // Lijevo Toni, desno ostatak ekipe
    this.suigraci = [suigrac(26, 'lik-toni', 'toni-stoji'), suigrac(296, 'igrac-0'), suigrac(48, 'igrac-1')];

    this.krugovi = this.add.image(0, MORE - 3, 'prsten').setTint(this.svjetlo).setAlpha(0.7);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setTint(this.svjetlo);
    dodajKorake(this.mate);
    this.loptica = this.add.image(0, 0, 'loptica').setVisible(false);
    // Jozo na šugamanu čuva kulen
    this.add.sprite(306, 178, 'jozo', 0).setOrigin(0.5, 1).setFlipX(true).setTint(this.svjetlo);
    if (igra.sada.kulen > 0) this.add.image(286, 175, 'kulen').setOrigin(0.5, 1).setTint(this.svjetlo);

    const obrub = Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color;
    const natpis = (x: number, y: number, boja: string) =>
      napisi(this, x, y, '', boja).setDropShadow(1, 1, obrub, 1).setDepth(DUBINA.oznake);
    this.natpisBroj = natpis(6, 16, OSNOVNE.krema);
    this.poruka = natpis(SIRINA / 2, 30, OSNOVNE.zlatna).setOrigin(0.5, 0);
    this.loptica_ = this.podaci.loptica;
    this.zalihe = Array.from({ length: this.loptica_ }, (_, i) =>
      this.add.image(SIRINA - 10 - i * 11, 23, 'loptica').setDepth(DUBINA.oznake),
    );

    this.x = SIRINA / 2;
    this.let_ = undefined;
    this.stanka = this.podaci.stanka.prva;
    this.zamah = 0;
    this.predah = 0;
    this.bacak = undefined;
    this.udaraca = 0;
    this.dodir = false;
    this.input.on('pointerdown', () => (this.dodir = this.traje));
    this.postaviMatu();
  }

  protected odigraj(dt: number): void {
    if (this.traje) {
      this.natpisBroj.setText(popuni(this.podaci.natpisi.udaraca, { broj: this.udaraca }));
      this.pomakniMatu(dt);
      if (this.let_) this.pomakniLopticu(this.let_, dt);
      else if ((this.stanka -= dt) <= 0) this.serviraj();
    }
    this.postaviMatu();
  }

  /* ---------- Mate ---------- */

  private pomakniMatu(dt: number): void {
    this.zamah = Math.max(0, this.zamah - dt);
    this.predah = Math.max(0, this.predah - dt);

    const { bacak, dohvat } = this.podaci;
    if (this.bacak) {
      this.bacak.proslo += dt;
      if (this.bacak.proslo < bacak.trajanje) this.x += this.bacak.smjer * bacak.brzina * dt;
      else if (this.bacak.proslo > bacak.trajanje + bacak.ustajanje) this.bacak = undefined;
      this.x = Phaser.Math.Clamp(this.x, RUB, SIRINA - RUB);
      this.kontrole.radnja();
      this.dodir = false;
      return;
    }

    const prst = this.input.activePointer;
    const premaPrstu = prst.isDown && Math.abs(prst.x - this.x) > 10 ? Math.sign(prst.x - this.x) : 0;
    const smjer = this.kontrole.smjer || premaPrstu;
    this.x = Phaser.Math.Clamp(this.x + smjer * this.podaci.brzina * dt, RUB, SIRINA - RUB);
    if (smjer) this.mate.setFlipX(smjer < 0);

    const pritisak = this.kontrole.radnja() || this.dodir;
    this.dodir = false;
    if (!pritisak || this.predah > 0) return;
    this.predah = this.podaci.predah;
    // U trku prema loptici koja je predaleko za ruku Mate se baci.
    const daleko = Math.abs(this.loptica.x - this.x) > dohvat.sirina;
    if (smjer && daleko && this.let_?.prima === 'mate') this.bacak = { smjer, proslo: 0 };
    else this.zamah = this.podaci.zamah;
  }

  private get uBacaku(): boolean {
    return this.bacak !== undefined && this.bacak.proslo < this.podaci.bacak.trajanje;
  }

  private postaviMatu(): void {
    const x = Math.round(this.x);
    this.krugovi.setX(x);
    if (this.bacak) {
      const strana = this.bacak.smjer;
      // Leti ispružen, pa se osovi na noge.
      this.mate.stop().setFrame(KADAR_SLAVI).setFlipX(strana < 0).setCrop();
      this.mate.setAngle(strana * (this.uBacaku ? 70 : 82)).setPosition(x - strana * 12, this.uBacaku ? MORE - 8 : MORE - 2);
      return;
    }
    this.mate.setAngle(0).setPosition(x, MORE + 2);
    if (this.zamah > 0) this.mate.stop().setFrame(KADAR_SLAVI);
    else this.mate.play(this.traje && this.kontrole.smjer ? 'mate-trci' : 'mate-stoji', true);
    this.mate.setCrop(0, 0, 16, 20);
  }

  /* ---------- Loptica ---------- */

  /** Brzina raste s brojem udaraca, do praga za najbolju ocjenu. */
  private trajanjeLeta(): number {
    const { od, do: najkrace } = this.podaci.let;
    return Phaser.Math.Linear(od, najkrace, Math.min(1, this.udaraca / this.podaci.udaraca.odlicno));
  }

  private serviraj(): void {
    this.poruka.setText('');
    this.dodajMati(this.suigraci[0]!);
  }

  /** Loptica uvijek padne tamo gdje Mate trkom može stići. */
  private dodajMati(od: Suigrac): void {
    const trajanje = this.trajanjeLeta();
    const doseg = this.podaci.brzina * trajanje * 0.82;
    let doX: number;
    do {
      doX = Phaser.Math.Between(
        Math.max(RUB + 4, Math.round(this.x - doseg)),
        Math.min(SIRINA - RUB - 4, Math.round(this.x + doseg)),
      );
    } while (Math.abs(doX - this.x) < 18);
    this.baci(od.slika.x, doX, MORE, trajanje, 'mate');
    this.udari(od);
  }

  private baci(odX: number, doX: number, doY: number, trajanje: number, prima: Let['prima']): void {
    this.let_ = { odX, doX, odY: RUKA, doY, trajanje, proslo: 0, prima };
    this.loptica.setVisible(true).setPosition(odX, RUKA);
    this.prsten.setVisible(prima === 'mate').setPosition(doX, MORE);
  }

  private pomakniLopticu(l: Let, dt: number): void {
    l.proslo += dt;
    const t = Math.min(1, l.proslo / l.trajanje);
    this.loptica.setPosition(
      Math.round(Phaser.Math.Linear(l.odX, l.doX, t)),
      Math.round(Phaser.Math.Linear(l.odY, l.doY, t) - 4 * this.podaci.visinaLeta * t * (1 - t)),
    );
    this.prsten.setScale(1.5 - t * 0.7);

    if (l.prima !== 'mate') {
      if (t === 1) this.dodajMati(l.prima);
    } else if (this.mateDohvaca(t)) {
      this.odbij();
    } else if (t === 1) {
      this.padni();
    }
  }

  private mateDohvaca(t: number): boolean {
    const { dohvat } = this.podaci;
    const blizu = Math.abs(this.loptica.x - this.x) <= dohvat.sirina;
    return t > 0.5 && blizu && this.loptica.y >= MORE - dohvat.visina && (this.zamah > 0 || this.uBacaku);
  }

  private odbij(): void {
    const { natpisi, let: brzine, najvise, bacak } = this.podaci;
    this.udaraca += this.uBacaku ? bacak.bodova : 1;
    this.poruka.setText(this.uBacaku ? natpisi.bacak : '');
    if (this.uBacaku) this.pljusni(this.x);
    this.natpisBroj.setText(popuni(natpisi.udaraca, { broj: this.udaraca }));
    if (this.udaraca >= najvise) {
      this.gotovo();
      return;
    }
    const prima = Phaser.Utils.Array.GetRandom(this.suigraci);
    this.baci(this.loptica.x, prima.slika.x, RUKA, brzine.dodavanje, prima);
  }

  private padni(): void {
    this.pljusni(this.loptica.x);
    this.loptica_--;
    this.zalihe[this.loptica_]?.setVisible(false);
    if (this.loptica_ === 0) {
      this.gotovo();
      return;
    }
    this.poruka.setText(this.podaci.natpisi.pala);
    this.skloni();
    this.stanka = this.podaci.stanka.nakonPada;
  }

  private skloni(): void {
    this.let_ = undefined;
    this.loptica.setVisible(false);
    this.prsten.setVisible(false);
  }

  private gotovo(): void {
    this.skloni();
    this.poruka.setText(this.podaci.natpisi.kraj);
    this.zavrsi(ocjenaPoBroju(this.udaraca, this.podaci.udaraca));
  }

  private udari({ slika, animacija }: Suigrac): void {
    // Kratak poskok umjesto zamaha; svi suigrači udaraju s mjesta.
    this.tweens.add({ targets: slika, y: MORE - 4, duration: 110, yoyo: true });
    if (animacija) slika.play(animacija);
  }

  private pljusni(x: number): void {
    const pljusak = this.add.sprite(x, MORE + 2, 'pljusak').setOrigin(0.5, 1).setTint(this.svjetlo);
    pljusak.play('pljusak').once('animationcomplete', () => pljusak.destroy());
  }
}
