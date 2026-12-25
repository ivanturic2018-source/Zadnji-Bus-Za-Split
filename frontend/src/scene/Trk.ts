import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { PUT } from '../grafika/split';
import podaci from '../podaci/trk.json';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { likovi, type ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { dobaDana, naVrijeme } from '../sustavi/vrijeme';
import { dodajKorake, glazbaMjesta } from '../sustavi/zvuk';

const TLO = 154;
/** Koliko prije susreta se pojavi što lik govori. */
const NAJAVA = 105;

interface Susret {
  x: number;
  likovi: string[];
  tekst: string;
  /** Kad Mate kasni na svadbu. */
  tekstKasno?: string;
}

/** Trk kroz Palaču do crkve, bez izazova. Usput stoje likovi iz ranijih mjesta. */
export class Trk extends Phaser.Scene {
  private kontrole!: Kontrole;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private toni!: Phaser.GameObjects.Sprite;
  private jozo!: Phaser.GameObjects.Sprite;
  private ime!: Phaser.GameObjects.BitmapText;
  private tekst!: Phaser.GameObjects.BitmapText;
  private susreti: Susret[] = [];
  private x = 0;
  private stigao = false;

  constructor() {
    super('Trk');
  }

  create(): void {
    this.kontrole = new Kontrole(this);
    glazbaMjesta('split');
    this.x = -10;
    this.stigao = false;
    this.susreti = [...podaci.susreti];

    const doba = dobaDana(igra.sada.minute, 'split');
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0).setScrollFactor(0);
    this.add.image(0, 0, 'palaca-put').setOrigin(0).setTint(svjetlo);
    this.cameras.main.setBounds(0, 0, PUT.sirina, VISINA).setScroll(0, 0);

    for (const susret of this.susreti) {
      susret.likovi.forEach((lik, i) => {
        this.add
          .sprite(susret.x + i * 17, TLO - 5, `lik-${lik}`)
          .setOrigin(0.5, 1)
          .setFlipX(true)
          .setTint(svjetlo)
          .play(`${lik}-stoji`);
      });
    }

    this.jozo = this.add.sprite(0, TLO + 1, 'jozo').setOrigin(0.5, 1).setTint(svjetlo).play('jozo-trci');
    this.toni = this.add.sprite(0, TLO, 'lik-toni-sako').setOrigin(0.5, 1).setTint(svjetlo).play('toni-sako-trci');
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.mate = this.add.sprite(0, TLO, 'mate').setOrigin(0.5, 1).setTint(svjetlo).play('mate-trci');
    dodajKorake(this.mate);

    // Uska traka pri dnu, da razgovor ne zaustavlja trk
    const ploca = Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color;
    this.add.rectangle(0, 157, SIRINA, 23, ploca).setOrigin(0).setScrollFactor(0);
    this.ime = napisi(this, 8, 156, '', OSNOVNE.zlatna).setScrollFactor(0);
    this.tekst = napisi(this, 8, 167, '', OSNOVNE.krema).setScrollFactor(0);
    this.reci(podaci.pocetak.tko, podaci.pocetak.tekst);

    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    this.input.on('pointerdown', () => void this.stigni());
    this.postavi();
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    if (this.kontrole.radnja()) void this.stigni();
    this.x = Math.min(this.x + (podaci.brzina * Math.min(delta, 50)) / 1000, PUT.vrata);

    const susret = this.susreti[0];
    if (susret && this.x > susret.x - NAJAVA) {
      this.susreti.shift();
      const kasni = !naVrijeme(igra.sada.minute);
      this.reci(susret.likovi[0]!, (kasni && susret.tekstKasno) || susret.tekst);
    }
    this.postavi();
    if (this.x === PUT.vrata) void this.stigni();
  }

  private reci(tko: string, tekst: string): void {
    this.ime.setText(likovi[tko as ImeLika].ime);
    this.tekst.setText(tekst);
  }

  private postavi(): void {
    this.mate.x = Math.round(this.x);
    this.toni.x = Math.round(Math.min(this.x + 24, PUT.vrata));
    this.jozo.x = Math.round(this.x - 24);
    this.toni.setVisible(this.x + 24 < PUT.vrata);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - 130, 0, PUT.sirina - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  /** Pred crkvom, ili ranije ako igrač pritisne E. */
  private async stigni(): Promise<void> {
    if (this.stigao) return;
    this.stigao = true;
    await this.tama.zatamni();
    await cekaj(this, 350);
    this.scene.start('Zavrsetak');
  }
}
