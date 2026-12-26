import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { PROLAZNICI, TRAMVAJ, VRATA_TRAMVAJA } from '../grafika/zagreb';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { ocjenaPoPokusaju } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { dodajKorake } from '../sustavi/zvuk';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

/** Rubovi perona po kojem se hoda. */
const PERON = { lijevo: 10, desno: SIRINA - 10, gore: 122, dolje: 176 };
const POCETAK = { x: 22, y: 168 };
const TRAMVAJ_Y = 111;
const STANICA_X = (SIRINA - TRAMVAJ.sirina) / 2;

interface Linija {
  natpis: string;
  prava: boolean;
}

interface Hodac {
  slika: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
  brzina: number;
}

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Kroz gužvu, pokraj kontrolora i u pravi od tri tramvaja. */
export class NocniTramvaj extends MiniIgra<'tramvaj'> {
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private bozo!: Phaser.GameObjects.Sprite;
  private povik!: Phaser.GameObjects.BitmapText;
  private ljudi: Hodac[] = [];
  private tramvaj!: Phaser.GameObjects.Container;
  private vagon!: Phaser.GameObjects.Sprite;
  private tabla!: Phaser.GameObjects.BitmapText;
  private linije: Linija[] = [];
  /** Tramvaji koji tek dolaze; kad se potroše, krug kreće ispočetka drugim redom. */
  private red: Linija[] = [];
  private linija!: Linija;
  /** Koliko dugo traje trenutni posjet tramvaja stanici. */
  private posjet = 0;
  private polozaj = { ...POCETAK };
  private setnja = { x: 0, y: 0 };
  private preostalo = 0;
  private pokusaj = 1;
  /** Nakon vraćanja na početak Mate kratko ne može biti uhvaćen. */
  private zastita = 0;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisPokusaj!: Phaser.GameObjects.BitmapText;
  private poruka!: Phaser.GameObjects.BitmapText;
  private porukaDo = 0;

  constructor() {
    super('tramvaj');
  }

  protected pripremi(): void {
    const { linije, trajanje, trazi, brzinaLjudi, natpisi } = this.podaci;
    this.preostalo = trajanje;
    this.pokusaj = 1;
    this.zastita = this.podaci.zastita;
    this.polozaj = { ...POCETAK };
    this.porukaDo = 0;

    // Varke dijele s pravom linijom ili broj ili smjer, pa treba pročitati oboje.
    const l = Phaser.Utils.Array.GetRandom(linije);
    this.linije = [
      { natpis: `${l.broj} ${l.smjer}`, prava: true },
      { natpis: `${l.broj} ${l.drugiSmjer}`, prava: false },
      { natpis: `${l.drugiBroj} ${l.smjer}`, prava: false },
    ];

    const { svjetlo } = new Krajolik(this, igra.sada.minute, [
      { slika: 'zagreb-daleko', brzina: 0, y: -40 },
      { slika: 'zagreb-sredina', brzina: 0, y: -44 },
      { slika: 'stanica', brzina: 0 },
    ]);
    this.vagon = this.add.sprite(0, 0, 'tramvaj', 0).setOrigin(0, 1);
    const ploca = this.add.rectangle(86, -52, 82, 13, boja('#1c1129')).setStrokeStyle(1, boja(OSNOVNE.obrub));
    this.tabla = napisi(this, 86, -52, '', OSNOVNE.zlatna).setOrigin(0.5);
    this.tramvaj = this.add.container(SIRINA + 10, TRAMVAJ_Y, [this.vagon, ploca, this.tabla]).setDepth(TRAMVAJ_Y);
    // Prvi tramvaj nikad nije pravi, inače bi igra znala završiti za dvije sekunde.
    const [prava, ...varke] = this.linije as [Linija, ...Linija[]];
    const prva = Phaser.Utils.Array.GetRandom(varke);
    const ostale = Phaser.Utils.Array.Shuffle([prava, ...varke.filter((v) => v !== prva)]);
    this.red = [...ostale, prva];
    this.pozoviTramvaj();

    this.ljudi = Array.from({ length: this.podaci.ljudi }, (_, i) => {
      const x = Phaser.Math.Between(60, PERON.desno);
      const y = PERON.gore + 6 + ((i * 17) % (PERON.dolje - PERON.gore - 6));
      const slika = this.add.sprite(x, y, `prolaznik-${i % PROLAZNICI.length}`).setOrigin(0.5, 1).setTint(svjetlo);
      return { slika, x, y, brzina: (i % 2 ? 1 : -1) * Phaser.Math.Between(brzinaLjudi.od, brzinaLjudi.do) };
    });
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setTint(svjetlo).play('mate-stoji');
    dodajKorake(this.mate);
    this.bozo = this.add.sprite(280, 136, 'lik-bozo').setOrigin(0.5, 1).setTint(svjetlo).play('bozo-stoji');
    this.setnja = { x: 200, y: 150 };

    const natpis = (x: number, y: number, hex: string) =>
      napisi(this, x, y, '', hex).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.povik = natpis(0, 0, '#ffb3a0').setOrigin(0.5, 1).setText(natpisi.povik).setVisible(false);
    this.natpisVrijeme = natpis(6, 16, OSNOVNE.krema);
    this.natpisPokusaj = natpis(SIRINA - 66, 16, OSNOVNE.krema);
    this.poruka = natpis(SIRINA / 2, 34, '#ffb3a0').setOrigin(0.5, 0);
    natpis(SIRINA / 2, 16, OSNOVNE.zlatna).setOrigin(0.5, 0).setText(trazi.replace('{linija}', this.linije[0]!.natpis));
    this.postaviLikove();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.zastita = Math.max(0, this.zastita - dt);
    this.porukaDo = Math.max(0, this.porukaDo - dt);

    this.voziTramvaj(dt);
    this.pomakniMatu(dt);
    this.progurajSe(dt);
    const uhvacen = this.pomakniBozu(dt);
    this.postaviLikove();

    this.natpisVrijeme.setText(this.jos(this.preostalo));
    this.natpisPokusaj.setText(popuni(this.podaci.natpisi.pokusaj, { broj: this.pokusaj, ukupno: this.podaci.pokusaja }));
    if (this.porukaDo === 0) this.poruka.setText('');

    if (this.naVratima()) this.udi();
    else if (uhvacen) this.vratiSe(this.podaci.uhvacen);
    if (this.traje && this.preostalo === 0) this.zavrsi('lose');
  }

  /* ---------- Tramvaji ---------- */

  private pozoviTramvaj(): void {
    if (!this.red.length) this.red = Phaser.Utils.Array.Shuffle([...this.linije]);
    this.linija = this.red.pop()!;
    this.posjet = 0;
    this.tabla.setText(this.linija.natpis);
  }

  private get stoji(): boolean {
    const { dolazak, stajanje } = this.podaci;
    return this.posjet >= dolazak && this.posjet < dolazak + stajanje;
  }

  /** Tramvaj uspori do stanice, stoji otvorenih vrata, pa ode ulijevo. */
  private voziTramvaj(dt: number): void {
    this.posjet += dt;
    const { dolazak, stajanje } = this.podaci;
    const ulaz = Math.min(1, this.posjet / dolazak);
    const izlaz = Phaser.Math.Clamp((this.posjet - dolazak - stajanje) / dolazak, 0, 1);
    this.tramvaj.x =
      STANICA_X + (1 - ulaz) ** 2 * (SIRINA + 10 - STANICA_X) - izlaz ** 2 * (STANICA_X + TRAMVAJ.sirina + 10);
    this.vagon.setFrame(this.stoji ? 1 : 0);
    if (izlaz === 1) this.pozoviTramvaj();
  }

  private naVratima(): boolean {
    const { x, y } = this.polozaj;
    return (
      this.stoji && y <= PERON.gore + 1 && VRATA_TRAMVAJA.some((vrata) => Math.abs(STANICA_X + vrata - x) <= 8)
    );
  }

  private udi(): void {
    if (!this.linija.prava) {
      this.vratiSe(this.podaci.krivi);
      return;
    }
    this.mate.setVisible(false).play('mate-stoji');
    this.kulen.setVisible(false);
    this.zavrsi(ocjenaPoPokusaju(this.pokusaj));
  }

  /** Neuspjeli pokušaj: Mate kreće ispočetka, a nakon zadnjeg igra završava. */
  private vratiSe(tekst: string): void {
    this.poruka.setText(tekst);
    this.porukaDo = this.podaci.trajanjePoruke;
    if (this.pokusaj === this.podaci.pokusaja) {
      this.zavrsi('lose');
      return;
    }
    this.pokusaj++;
    this.polozaj = { ...POCETAK };
    this.zastita = this.podaci.zastita;
    this.bozo.setPosition(280, 136);
    this.postaviLikove();
  }

  /* ---------- Hodanje ---------- */

  private pomakniMatu(dt: number): void {
    const smjer = new Phaser.Math.Vector2(this.kontrole.smjer, this.kontrole.smjerOkomito);
    const prst = this.input.activePointer;
    if (!smjer.lengthSq() && prst.isDown) {
      smjer.set(prst.x - this.polozaj.x, prst.y - this.polozaj.y);
      if (smjer.length() < 4) smjer.set(0, 0);
    }
    smjer.normalize();
    this.polozaj.x += smjer.x * this.podaci.brzinaMate * dt;
    this.polozaj.y += smjer.y * this.podaci.brzinaMate * dt;
    if (smjer.x) this.mate.setFlipX(smjer.x < 0);
    this.mate.play(smjer.lengthSq() ? 'mate-hoda' : 'mate-stoji', true);
  }

  /** Prolaznici hodaju svojim putem i odguraju Matu ako im stane na put. */
  private progurajSe(dt: number): void {
    for (const osoba of this.ljudi) {
      osoba.x += osoba.brzina * dt;
      if (osoba.x < PERON.lijevo || osoba.x > PERON.desno) osoba.brzina *= -1;
      osoba.x = Phaser.Math.Clamp(osoba.x, PERON.lijevo, PERON.desno);

      const dx = this.polozaj.x - osoba.x;
      // Likovi su viši nego dublji, pa se po dubini lakše mimoići.
      const dy = (this.polozaj.y - osoba.y) * 1.8;
      const razmak = Math.hypot(dx, dy) || 0.01;
      if (razmak >= 10) continue;
      this.polozaj.x += (dx / razmak) * (10 - razmak);
      this.polozaj.y += ((dy / razmak) * (10 - razmak)) / 1.8;
    }
    this.polozaj.x = Phaser.Math.Clamp(this.polozaj.x, PERON.lijevo, PERON.desno);
    this.polozaj.y = Phaser.Math.Clamp(this.polozaj.y, PERON.gore, PERON.dolje);
  }

  /** Božo šeće peronom, a kad nanjuši kulen, krene za Matom. Vraća true ako ga je uhvatio. */
  private pomakniBozu(dt: number): boolean {
    const { setnja, potjera, vidi } = this.podaci.bozo;
    const doMate = Phaser.Math.Distance.BetweenPoints(this.bozo, this.polozaj);
    const juri = this.zastita === 0 && doMate < vidi;
    const cilj = juri ? this.polozaj : this.setnja;
    const kut = Phaser.Math.Angle.BetweenPoints(this.bozo, cilj);
    const korak = Math.min((juri ? potjera : setnja) * dt, Phaser.Math.Distance.BetweenPoints(this.bozo, cilj));
    this.bozo.x += Math.cos(kut) * korak;
    this.bozo.y += Math.sin(kut) * korak;
    this.bozo.setFlipX(Math.cos(kut) < 0);
    if (!juri && Phaser.Math.Distance.BetweenPoints(this.bozo, this.setnja) < 3) {
      this.setnja = {
        x: Phaser.Math.Between(70, PERON.desno),
        y: Phaser.Math.Between(PERON.gore + 6, PERON.dolje),
      };
    }
    this.povik.setVisible(juri).setPosition(Math.round(this.bozo.x), Math.round(this.bozo.y) - 24);
    return juri && doMate < this.podaci.dohvatBoze;
  }

  private postaviLikove(): void {
    const { x, y } = this.polozaj;
    this.mate.setPosition(Math.round(x), Math.round(y)).setDepth(y);
    this.mate.setAlpha(this.traje && this.zastita % 0.3 > 0.15 ? 0.5 : 1);
    uskladiKulen(this.kulen.setDepth(y - 0.1), this.mate, igra.sada.kulen);
    this.bozo.setDepth(this.bozo.y);
    for (const osoba of this.ljudi) {
      osoba.slika.setPosition(Math.round(osoba.x), osoba.y).setDepth(osoba.y).setFlipX(osoba.brzina < 0);
    }
  }
}
