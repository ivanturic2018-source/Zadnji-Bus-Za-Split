import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { LUKA, TERETI } from '../grafika/rijeka';
import { DUBINA } from '../sucelje/dubine';
import { Kisa } from '../sucelje/Kisa';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

/** Visina s koje visi uže i visina kuke ispod njega. */
const VRH_UZETA = LUKA.tracnica + 11;
const KUKA = 8;
const POCETAK = 160;
const VODA = 158;
const DODATAK_UZETU = 70;
/** Koliko dugo stoji poruka o promašaju. */
const PORUKA = 1.8;

type Faza = 'prazna' | 'nosi' | 'ceka';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Teret visi na užetu kao klatno, pa ga treba prenijeti s broda na označeno mjesto na obali. */
export class Dizalica extends MiniIgra<'dizalica'> {
  private kisa!: Kisa;
  private x = 0;
  private brzina = 0;
  private uze = 0;
  private kut = 0;
  private kutnaBrzina = 0;
  private preostalo = 0;
  private redni = 0;
  private preneseno = 0;
  private gresaka = 0;
  private faza: Faza = 'prazna';
  private cekanje = 0;
  private porukaJos = 0;
  private tereti: Phaser.GameObjects.Image[] = [];
  private kolica!: Phaser.GameObjects.Image;
  private kuka!: Phaser.GameObjects.Image;
  private crte!: Phaser.GameObjects.Graphics;
  private oznaka!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisZadatak!: Phaser.GameObjects.BitmapText;
  private natpisGreske!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('dizalica');
  }

  protected pripremi(): void {
    const svjetlo = SVJETLO.kisa;
    this.x = POCETAK;
    this.brzina = 0;
    this.uze = this.podaci.uze.najkrace;
    this.kut = 0;
    this.kutnaBrzina = 0;
    this.preostalo = this.podaci.trajanje;
    this.redni = 0;
    this.preneseno = 0;
    this.gresaka = 0;
    this.faza = 'prazna';
    this.porukaJos = 0;

    this.add.image(0, 0, 'luka').setOrigin(0).setTint(svjetlo);
    this.oznaka = this.add.graphics();
    this.tereti = this.podaci.tereti.map(({ polazak }, i) =>
      this.add.image(polazak, LUKA.paluba, `teret-${i}`).setOrigin(0.5, 1).setTint(svjetlo),
    );
    this.crte = this.add.graphics().setDepth(4);
    this.kuka = this.add.image(0, 0, 'kuka').setOrigin(0.5, 0).setDepth(5);
    this.add.image(0, LUKA.tracnica, 'nosac').setOrigin(0).setDepth(5);
    this.kolica = this.add.image(0, LUKA.tracnica + 1, 'kolica').setOrigin(0.5, 0).setDepth(6);
    this.kisa = new Kisa(this, 7, VODA);

    const natpis = (x: number, y: number) =>
      napisi(this, x, y, '', OSNOVNE.krema).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(6, 16);
    this.natpisZadatak = natpis(SIRINA / 2, 16).setOrigin(0.5, 0);
    this.natpisGreske = natpis(SIRINA - 58, 16);
    this.postavi();
  }

  protected odigraj(dt: number): void {
    this.kisa.osvjezi(dt);
    if (!this.traje) return;
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.pomakni(dt);
    if (this.faza === 'ceka') this.cekaj(dt);
    else if (this.faza === 'nosi') this.nosi();
    else this.trazi();
    this.porukaJos -= dt;
    this.postavi();

    const { tereti, tereta, gresakaZaOdlicno } = this.podaci;
    if (this.preneseno < tereti.length && this.preostalo > 0) return;
    this.pomoziAkoTreba();
    const ocjena = ocjenaPoBroju(this.preneseno, tereta);
    this.zavrsi(ocjena === 'odlicno' && this.gresaka > gresakaZaOdlicno ? 'prolaz' : ocjena);
  }

  /* ---------- Dizalica i klatno ---------- */

  private pomakni(dt: number): void {
    const { brzinaKolica, ubrzanje, brzinaUzeta, uze, sila, prigusenje, njihanje } = this.podaci;
    const cilj = this.kontrole.smjer * brzinaKolica;
    const prije = this.brzina;
    this.brzina += Phaser.Math.Clamp(cilj - this.brzina, -ubrzanje * dt, ubrzanje * dt);
    const x = Phaser.Math.Clamp(this.x + this.brzina * dt, 14, SIRINA - 14);
    if (x === this.x) this.brzina = 0;
    this.x = x;

    const najdulje = this.najduljeUze(uze.najdulje);
    this.uze = Phaser.Math.Clamp(this.uze + this.kontrole.smjerOkomito * brzinaUzeta * dt, uze.najkrace, najdulje);

    // Klatno čije se objesište ubrzava: naglo kretanje i kočenje jače zanjišu teret.
    // Dodatak ublažava kratko uže, koje bi inače divljalo i na najmanji pokret.
    const duljina = this.uze + DODATAK_UZETU;
    const ubrzanjeKolica = dt > 0 ? (this.brzina - prije) / dt : 0;
    const kutno = (-sila * Math.sin(this.kut) - ubrzanjeKolica * njihanje * Math.cos(this.kut)) / duljina;
    this.kutnaBrzina += (kutno - prigusenje * this.kutnaBrzina) * dt;
    this.kut = Phaser.Math.Clamp(this.kut + this.kutnaBrzina * dt, -1, 1);
  }

  private get vrhKuke(): { x: number; y: number } {
    return { x: this.x + this.uze * Math.sin(this.kut), y: VRH_UZETA + this.uze * Math.cos(this.kut) };
  }

  /** Ni kuka ni teret ne mogu kroz palubu ili obalu, pa se uže na vrijeme zaustavi. */
  private najduljeUze(najvise: number): number {
    const { x } = this.vrhKuke;
    const visina = this.faza === 'nosi' ? TERETI[this.redni]!.visina : 0;
    return Math.min(najvise, (this.podloga(x) - KUKA - visina - VRH_UZETA) / Math.cos(this.kut) + 0.5);
  }

  private podloga(x: number): number {
    if (x < LUKA.brodDo) return LUKA.paluba;
    return x > LUKA.obalaOd ? LUKA.obala : VODA + 14;
  }

  /* ---------- Teret ---------- */

  /** Prazna kuka zahvati teret čim ga dotakne odozgo. */
  private trazi(): void {
    const teret = this.tereti[this.redni]!;
    const { x, y } = this.vrhKuke;
    const vrh = teret.y - teret.height;
    if (Math.abs(x - teret.x) > this.podaci.dohvatKuke || y + KUKA < vrh || y > vrh + 8) return;
    this.faza = 'nosi';
    this.uze = Math.min(this.uze, vrh - KUKA - VRH_UZETA + 1);
    sviraj('korak', 0.7);
  }

  private nosi(): void {
    const { x, y } = this.vrhKuke;
    const teret = this.tereti[this.redni]!;
    const dno = y + KUKA + teret.height;
    teret.setPosition(x, dno);
    // Teret se odloži tek kad ga igrač stvarno spušta.
    if (this.kontrole.smjerOkomito <= 0 || dno < this.podloga(x) - 1.5 || x < LUKA.brodDo) return;

    const { cilj, rub } = this.podaci.tereti[this.redni]!;
    if (x > LUKA.obalaOd && Math.abs(x - cilj) <= rub) this.odlozi(teret, cilj);
    else this.promasi(teret, x > LUKA.obalaOd);
  }

  private odlozi(teret: Phaser.GameObjects.Image, cilj: number): void {
    this.preneseno++;
    this.redni++;
    this.faza = 'prazna';
    teret.setPosition(cilj, LUKA.obala);
    sviraj('novac');
    // Radnici teret odmah odvezu, da ima mjesta za idući.
    this.tweens.add({ targets: teret, x: SIRINA + 40, delay: 500, duration: 1100, ease: 'Quad.easeIn', onComplete: () => teret.setVisible(false) });
  }

  private promasi(teret: Phaser.GameObjects.Image, naObali: boolean): void {
    this.gresaka++;
    this.faza = 'ceka';
    this.cekanje = 0.9;
    const { promasaj, voda } = this.podaci.natpisi;
    this.natpisZadatak.setText(naObali ? promasaj : voda);
    this.porukaJos = PORUKA;
    sviraj('neuspjeh');
    this.tweens.add({ targets: teret, alpha: 0, duration: 350, delay: 300 });
  }

  private cekaj(dt: number): void {
    this.cekanje -= dt;
    if (this.cekanje > 0) return;
    this.faza = 'prazna';
    this.tereti[this.redni]!.setPosition(this.podaci.tereti[this.redni]!.polazak, LUKA.paluba).setAlpha(1);
  }

  /** Bez prikolice nema vožnje, pa je Berto na kraju skine sam. */
  private pomoziAkoTreba(): void {
    if (this.preneseno === this.podaci.tereti.length) return;
    this.natpisZadatak.setText(this.podaci.natpisi.berto);
    this.porukaJos = Infinity;
    const prikolica = this.tereti.at(-1)!.setAlpha(1);
    this.tweens.add({ targets: prikolica, x: this.podaci.tereti.at(-1)!.cilj, y: LUKA.obala, duration: 900, ease: 'Sine.easeInOut' });
  }

  /* ---------- Prikaz ---------- */

  private postavi(): void {
    const { x, y } = this.vrhKuke;
    this.kolica.x = Math.round(this.x);
    this.kuka.setPosition(Math.round(x), Math.round(y));
    this.crte.clear().fillStyle(boja(OSNOVNE.obrub));
    const n = Math.ceil(this.uze);
    for (let i = 0; i <= n; i++) {
      this.crte.fillRect(Math.round(this.x + ((x - this.x) * i) / n), Math.round(VRH_UZETA + ((y - VRH_UZETA) * i) / n), 1, 1);
    }

    this.oznaka.clear();
    const podaci = this.podaci.tereti[this.redni];
    if (podaci) {
      const nosi = this.faza === 'nosi';
      // Zlatna oznaka na obali i strelica iznad onoga što je sada na redu.
      const pola = Math.round(TERETI[this.redni]!.sirina / 2 + podaci.rub);
      this.oznaka.fillStyle(boja(OSNOVNE.zlatna));
      this.oznaka.fillRect(podaci.cilj - pola, LUKA.obala + 1, pola * 2, 3);
      for (const rub of [podaci.cilj - pola, podaci.cilj + pola - 2]) this.oznaka.fillRect(rub, LUKA.obala - 7, 2, 8);
      const [sx, sy] = nosi ? [podaci.cilj, LUKA.obala - 16] : [podaci.polazak, LUKA.paluba - TERETI[this.redni]!.visina - 9];
      const skok = Math.floor(this.time.now / 300) % 2;
      for (let i = 0; i < 4; i++) this.oznaka.fillRect(sx - 3 + i, sy + i + skok, 7 - i * 2, 1);
      if (this.porukaJos <= 0) {
        const { spusti, teret } = this.podaci.natpisi;
        this.natpisZadatak.setText(popuni(nosi ? spusti : teret, podaci));
      }
    }
    this.natpisVrijeme.setText(this.jos(this.preostalo));
    this.natpisGreske.setText(popuni(this.podaci.natpisi.greske, { broj: this.gresaka }));
  }
}
