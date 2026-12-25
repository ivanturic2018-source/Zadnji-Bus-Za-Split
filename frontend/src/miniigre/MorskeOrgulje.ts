import Phaser from 'phaser';
import { STEPENICA } from '../grafika/dalmacija';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { Krajolik } from '../sustavi/krajolik';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { glazba, svirajOrgulje } from '../sustavi/zvuk';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

const TONOVA = 5;

const TIPKE: Record<string, number> = Object.fromEntries(
  Array.from({ length: TONOVA }, (_, i) => [
    [`Digit${i + 1}`, i],
    [`Numpad${i + 1}`, i],
  ]).flat(),
);

/** Igra pamćenja: more odsvira melodiju, a Mate je ponovi hodajući po stepenicama. */
export class MorskeOrgulje extends MiniIgra<'orgulje'> {
  private stepenice: Phaser.GameObjects.Sprite[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private natpis!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;
  private melodija: number[] = [];
  private faza: 'svira' | 'ponavlja' = 'svira';
  /** U fazi "svira" sljedeći ton mora, a u fazi "ponavlja" sljedeći ton igrača. */
  private redni = 0;
  private cekanje = 0;
  /** Najdulja melodija koju je igrač točno ponovio. */
  private ponovljeno = 0;
  /** Koliko se puta još smije pogriješiti; more tada istu melodiju odsvira ponovno. */
  private oprosta = 0;
  private mjesto_ = 2;

  constructor() {
    super('orgulje');
  }

  protected pripremi(): void {
    const { svjetlo } = new Krajolik(this, igra.sada.minute, [{ slika: 'more-daleko', brzina: 0 }]);
    this.melodija = Array.from({ length: this.podaci.prvaDuljina }, () => this.noviTon());
    this.faza = 'svira';
    this.redni = 0;
    this.cekanje = this.podaci.stanka;
    this.ponovljeno = 0;
    this.oprosta = this.podaci.oprosta;
    this.mjesto_ = 2;
    // Glazba bi smetala pamćenju; vraća se na karti.
    glazba(null);

    this.stepenice = Array.from({ length: TONOVA }, (_, i) => {
      const slika = this.add
        .sprite(STEPENICA.prva + i * STEPENICA.sirina, STEPENICA.y, `ton-${i}`, 0)
        .setOrigin(0)
        .setTint(svjetlo)
        .setInteractive({ useHandCursor: true });
      return slika.on('pointerdown', () => this.pritisni(i));
    });
    const publika = [
      { lik: 'helga', x: 292 },
      { lik: 'klaus', x: 308 },
    ];
    for (const { lik, x } of publika) {
      this.add.sprite(x, 112, `lik-${lik}`).setOrigin(0.5, 1).setFlipX(true).setTint(svjetlo).play(`${lik}-stoji`);
    }
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.mate = this.add.sprite(0, STEPENICA.y + 8, 'mate').setOrigin(0.5, 1).setTint(svjetlo).play('mate-stoji');
    this.mate.x = this.sredina(this.mjesto_);

    const obrub = Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color;
    const natpis = (x: number, hex: string) =>
      napisi(this, x, 17, '', hex).setDropShadow(1, 1, obrub, 1).setDepth(DUBINA.oznake);
    this.natpis = natpis(SIRINA / 2, OSNOVNE.krema).setOrigin(0.5, 0);
    this.natpisBroj = natpis(6, OSNOVNE.krema);

    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => this.naTipku(dogadaj));
  }

  protected odigraj(dt: number): void {
    // Mate dokliže do stepenice na koju je krenuo.
    const cilj = this.sredina(this.mjesto_);
    const razlika = cilj - this.mate.x;
    this.mate.x += Math.sign(razlika) * Math.min(Math.abs(razlika), 330 * dt);
    if (razlika) this.mate.setFlipX(razlika < 0);
    this.mate.play(Math.abs(razlika) > 1 ? 'mate-trci' : 'mate-stoji', true);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);

    if (!this.traje) return;
    this.osvjeziBroj();
    if (this.kontrole.radnja()) this.pritisni(this.mjesto_);
    if (this.faza === 'ponavlja') return;
    this.cekanje -= dt;
    if (this.cekanje <= 0) this.odsvirajIduci();
  }

  private osvjeziBroj(): void {
    this.natpisBroj.setText(popuni(this.podaci.natpisi.tonova, { broj: this.ponovljeno }));
  }

  private sredina(i: number): number {
    return STEPENICA.prva + (i + 0.5) * STEPENICA.sirina;
  }

  private noviTon(): number {
    return Phaser.Math.Between(0, TONOVA - 1);
  }

  private naTipku(dogadaj: KeyboardEvent): void {
    if (!this.traje || dogadaj.repeat) return;
    const ton = TIPKE[dogadaj.code];
    const korak = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[dogadaj.code];
    if ((ton === undefined && !korak) || !preuzmi(dogadaj)) return;
    if (ton !== undefined) this.pritisni(ton);
    else if (korak) this.mjesto_ = Phaser.Math.Clamp(this.mjesto_ + korak, 0, TONOVA - 1);
  }

  /** More svira ton po ton, sve brže što je melodija dulja. */
  private odsvirajIduci(): void {
    this.natpis.setText(this.podaci.slusaj);
    const ton = this.melodija[this.redni];
    if (ton === undefined) {
      this.faza = 'ponavlja';
      this.redni = 0;
      this.natpis.setText(this.podaci.ponovi);
      return;
    }
    const { najdulji, kraceZa, najkraci, razmak } = this.podaci.ton;
    const trajanje = Math.max(najkraci, najdulji - this.melodija.length * kraceZa);
    this.zasvijetli(ton, trajanje);
    this.redni++;
    this.cekanje = trajanje + razmak;
  }

  private zasvijetli(ton: number, trajanje: number): void {
    const stepenica = this.stepenice[ton]!;
    svirajOrgulje(this.podaci.frekvencije[ton]!, trajanje);
    stepenica.setFrame(1);
    this.time.delayedCall(trajanje * 1000, () => stepenica.setFrame(0));
  }

  private pritisni(ton: number): void {
    if (!this.traje || this.faza !== 'ponavlja') return;
    this.mjesto_ = ton;
    this.zasvijetli(ton, this.podaci.ton.pritisak);
    if (ton !== this.melodija[this.redni]) {
      if (this.oprosta > 0) {
        this.oprosta--;
        this.natpis.setText(this.podaci.opet);
        this.sviraIspocetka();
        return;
      }
      this.natpis.setText(this.podaci.krivo);
      this.zavrsiIgru();
      return;
    }
    this.redni++;
    if (this.redni < this.melodija.length) return;

    this.ponovljeno = this.melodija.length;
    this.natpis.setText(this.podaci.tocno);
    if (this.ponovljeno >= this.podaci.najvise) {
      this.zavrsiIgru();
      return;
    }
    this.melodija.push(this.noviTon());
    this.sviraIspocetka();
  }

  private sviraIspocetka(): void {
    this.faza = 'svira';
    this.redni = 0;
    this.cekanje = this.podaci.stanka;
  }

  private zavrsiIgru(): void {
    this.osvjeziBroj();
    this.zavrsi(ocjenaPoBroju(this.ponovljeno, this.podaci.tonova));
  }
}
