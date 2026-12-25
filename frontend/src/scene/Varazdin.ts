import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { kljucMiniIgre } from '../miniigre/MiniIgra';
import pravila from '../podaci/pravila.json';
import tekstovi from '../podaci/varazdin.json';
import opcenito from '../podaci/razgovori/opcenito.json';
import { DUBINA } from '../sucelje/dubine';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { PRIKAZ_RAZLIKE, TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { ImeLika, Redak } from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, zapamti, type Oznaka } from '../sustavi/tajna';
import { dodajUZbirku } from '../sustavi/zbirka';
import { dodajKorake, glazbaMjesta, sviraj } from '../sustavi/zvuk';

const MAPA = 1120;
const TLO = 154;
const RUB = 18;
const DOSEG = 22;
/** Dokle Mate smije dok ga Kapetan ne pusti, i gdje shvati koji je datum. */
const VRATA_X = 292;
const SPOZNAJA_X = 858;
const MAMA_X = 560;
const STAFELAJ_X = 452;
/** Slikar slika svakoga tko ovako dugo stoji mirno, u sekundama. */
const MIRNO = 3;
/** Cijene vrijede samo ovdje; vrijeme u Varaždinu ne postoji. */
const KULEN = -5;
const BACVE = -10;
const NAJMANJE_ENERGIJE = 1;

interface Osoba {
  lik: ImeLika;
  x: number;
  slika: Phaser.GameObjects.Sprite;
}

interface Meta {
  x: number;
  vrh: number;
  uputa: string;
  radnja: () => Promise<void>;
}

const razgovori = { eleonora: tekstovi.eleonora, ignac: tekstovi.ignac } as Record<
  string,
  { uputa: string; prvi: unknown; poslije: unknown }
>;
const kao = (redci: unknown) => redci as Redak[];

/** Tajni level: Varaždin 1776, glavni grad, večer uoči požara. Tu ništa ne troši vrijeme. */
export class Varazdin extends Phaser.Scene {
  private kontrole!: Kontrole;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private stafelaj!: Phaser.GameObjects.Sprite;
  private sijeno!: Phaser.GameObjects.Sprite;
  private osobe: Osoba[] = [];
  private uputa!: Phaser.GameObjects.BitmapText;
  private podloga!: Phaser.GameObjects.Rectangle;
  private oblacic!: Phaser.GameObjects.Image;
  private x = 0;
  private zauzet = false;
  private stoji = 0;
  private hodao = 0;

  constructor() {
    super('Varazdin');
  }

  /** @param ulaz `stize`: Mate je upravo izašao iz tramvaja. */
  create({ stize = false }: { stize?: boolean }): void {
    const ugaseno = ima('ugaseno');
    this.kontrole = new Kontrole(this, ['lijevo', 'desno', 'trk', 'radnja']);
    this.zauzet = false;
    this.stoji = 0;
    this.hodao = 0;
    glazbaMjesta('varazdin');
    this.cameras.main.setBounds(0, 0, MAPA, VISINA);

    this.add.image(0, 0, 'nebo-noc').setOrigin(0).setScrollFactor(0);
    this.add.image(0, 0, 'varazdin-daleko').setOrigin(0).setScrollFactor(0.2, 0);
    this.add.image(0, 0, 'varazdin-sredina').setOrigin(0).setScrollFactor(0.5, 0);
    this.add.image(0, 0, 'varazdin-tlo').setOrigin(0);
    this.dodajPredmete(ugaseno);
    this.dodajOsobe();

    this.x = ugaseno ? SPOZNAJA_X + 20 : ima('pusten') ? VRATA_X + 60 : 70;
    this.jozo = this.add.sprite(ugaseno ? 966 : 150, TLO - 2, 'jozo-perika').setOrigin(0.5, 1).setDepth(TLO - 2);
    this.time.addEvent({ delay: 2900, loop: true, callback: () => this.trepniJozo() });
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(TLO);
    this.mate = this.add.sprite(this.x, TLO, 'mate').setOrigin(0.5, 1).setDepth(TLO).play('mate-stoji');
    dodajKorake(this.mate);
    this.dodajSucelje();
    if (ugaseno && !ima('pero')) void this.zauzmi(() => this.nakonPozara());
    else if (stize) void this.zauzmi(() => this.pozdravi());
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    const dt = Math.min(delta, 50) / 1000;
    if (this.zauzet) {
      this.razgovor.osvjezi(dt * 1000);
      if (this.kontrole.radnja()) this.razgovor.dalje();
    } else {
      this.hodaj(dt);
    }
    this.mate.x = Math.round(this.x);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - SIRINA / 2, 0, MAPA - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    for (const { slika } of this.osobe) slika.setFlipX(this.x < slika.x);
    this.jozo.setFlipX(this.x < this.jozo.x);
  }

  /* ---------- Postavljanje ---------- */

  private dodajPredmete(ugaseno: boolean): void {
    const slika = (ime: string, x: number, y = 150) => this.add.sprite(x, y, ime).setOrigin(0, 1).setDepth(y - 30);
    for (const x of [30, 410, 520, 690, 800, 1080]) slika('lampion', x);
    slika('bunar', 180);
    slika('bacve', 224);
    slika('gradska-vrata', 296, 151);
    slika('kocija', 610);
    slika('toranj-varazdin', 900);
    this.stafelaj = slika('stafelaj', STAFELAJ_X - 12, 152).setFrame(ima('naslikan') ? 1 : 0);
    this.sijeno = slika('sijeno', 760).setVisible(!ugaseno);
    if (ugaseno) this.add.sprite(972, 158, 'tramvaj-zlatni', 1).setOrigin(0, 1).setDepth(TLO - 4).setScale(1);
  }

  private dodajOsobe(): void {
    const ugaseno = ima('ugaseno');
    const mjesta: [ImeLika, number][] = [
      ['leopold', ugaseno ? 850 : 268],
      ['ignac', ugaseno ? 822 : 482],
      ['eleonora', ugaseno ? 794 : 590],
      ['franc', ugaseno ? 768 : 736],
    ];
    this.osobe = mjesta.map(([lik, x]) => ({
      lik,
      x,
      slika: this.add.sprite(x, TLO - 1, `lik-${lik}`).setOrigin(0.5, 1).setDepth(TLO - 1).play(`${lik}-stoji`),
    }));
    // Krznena kapa viša je od slike lika, pa stoji zasebno na njegovoj glavi.
    const { slika } = this.osobe[0]!;
    this.add.image(slika.x, TLO - 22, 'kapa-garde').setOrigin(0.5, 1).setDepth(TLO);
  }

  private dodajSucelje(): void {
    this.add.image(0, 15, 'okvir-barok').setOrigin(0).setScrollFactor(0).setDepth(DUBINA.oznake - 1);
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    this.razgovor = new OkvirRazgovora(this, (tko) => {
      const x = tko === 'mate' ? this.mate.x : this.osobe.find((o) => o.lik === tko)?.x;
      return x === undefined ? undefined : x - this.cameras.main.scrollX;
    });
    const x = igraSeDodirom() ? 70 : 20;
    this.podloga = this.add
      .rectangle(x - 5, 151, 10, 23, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DUBINA.oznake)
      .setVisible(false);
    this.uputa = napisi(this, x, 151, '', OSNOVNE.krema).setLineSpacing(-1).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.oblacic = this.add.image(0, 0, 'oblacic').setOrigin(0.5, 1).setDepth(DUBINA.oznake).setVisible(false);
  }

  /* ---------- Kretanje ---------- */

  private hodaj(dt: number): void {
    const { smjer, trci } = this.kontrole;
    const { hod, trk } = pravila.hodanje;
    const granica = ima('pusten') ? MAPA - RUB : VRATA_X;
    const novi = Phaser.Math.Clamp(this.x + smjer * (trci ? trk : hod) * dt, RUB, granica);
    const krece = novi !== this.x;
    this.x = novi;
    this.stoji = krece ? 0 : this.stoji + dt;
    if (krece) this.hodao += dt;
    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(!krece ? 'mate-stoji' : trci ? 'mate-trci' : 'mate-hoda', true);

    if (!ima('ugaseno')) {
      if (this.x >= MAMA_X && !ima('mama')) {
        void this.zauzmi(() => this.mamaZove());
        return;
      }
      if (this.x >= SPOZNAJA_X) {
        void this.zauzmi(() => this.shvati());
        return;
      }
      if (this.stoji > MIRNO && Math.abs(this.x - STAFELAJ_X) < 46 && ima('ignac') && !ima('naslikan')) {
        void this.zauzmi(() => this.naslikaj());
        return;
      }
    }
    const meta = this.mete()
      .filter((m) => Math.abs(m.x - this.x) <= DOSEG)
      .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
    this.pokaziUputu(meta);
    if (meta && this.kontrole.radnja()) void this.zauzmi(meta.radnja);
  }

  private mete(): Meta[] {
    const vrh = TLO - 34;
    if (ima('ugaseno')) {
      const { opet, uputa } = tekstovi.poslije;
      return [
        ...this.osobe.map(({ x }) => ({ x, vrh, uputa: tekstovi.kapetan.uputa, radnja: () => this.razgovor.prikazi(kao(opet)) })).slice(0, 1),
        { x: 972 + 55, vrh: TLO - 50, uputa, radnja: () => this.vratiSe() },
      ];
    }
    return this.osobe.map(({ lik, x }) => {
      if (lik === 'leopold') return { x, vrh, uputa: tekstovi.kapetan.uputa, radnja: () => this.kodVrata() };
      if (lik === 'franc') return { x, vrh, uputa: tekstovi.franc.uputa, radnja: () => this.shvati(true) };
      return { x, vrh, uputa: razgovori[lik]!.uputa, radnja: () => this.popricaj(lik as 'ignac' | 'eleonora') };
    });
  }

  private pokaziUputu(meta?: Meta): void {
    this.oblacic.setVisible(meta !== undefined);
    if (meta) this.oblacic.setPosition(meta.x, meta.vrh);
    const { uputa, poslije } = tekstovi;
    this.postaviUputu(meta?.uputa ?? (ima('ugaseno') ? poslije.obavijest : this.hodao < 1.5 ? uputa : ''));
  }

  private postaviUputu(tekst: string): void {
    if (this.uputa.text === tekst) return;
    this.uputa.setText(tekst);
    this.podloga.setVisible(tekst !== '').setSize(this.uputa.width + 10, tekst.includes('\n') ? 23 : 13);
  }

  private async zauzmi(radnja: () => Promise<void>): Promise<void> {
    this.zauzet = true;
    this.stoji = 0;
    this.oblacic.setVisible(false);
    this.postaviUputu('');
    this.mate.play('mate-stoji', true);
    await radnja();
    if (!this.scene.isActive()) return;
    this.spremi();
    this.kontrole.otpusti();
    this.zauzet = false;
  }

  /** Igra se sprema kao da je Mate u Zagrebu, nakon tramvaja; oznake znaju dokle je stigao ovdje. */
  private spremi(): void {
    spremiIgru({ mjesto: 'zagreb', gotovaMiniIgra: true, stanje: igra.sada });
  }

  /* ---------- Događaji ---------- */

  private async pozdravi(): Promise<void> {
    await cekaj(this, 700);
    await this.razgovor.prikazi(kao(tekstovi.dolazak));
  }

  private async popricaj(lik: 'ignac' | 'eleonora'): Promise<void> {
    const { prvi, poslije } = razgovori[lik]!;
    await this.razgovor.prikazi(kao(ima(lik) ? poslije : prvi));
    zapamti(lik);
  }

  /** Kapetan pušta za kulen ili za rad, a euri su mu samo sumnjivi. */
  private async kodVrata(): Promise<void> {
    const k = tekstovi.kapetan;
    if (ima('pusten')) {
      await this.razgovor.prikazi(kao(k.poslije));
      return;
    }
    await this.razgovor.prikazi(kao(ima('kapetan') ? k.podsjetnik : k.prvi));
    zapamti('kapetan');
    let bezNovca = false;
    while (!ima('pusten')) {
      const energija = Math.max(BACVE, NAJMANJE_ENERGIJE - igra.sada.energija);
      const odabir = await ponudi(this, this.kontrole, {
        naslov: k.zaglavlje,
        mogucnosti: [
          { id: 'A', natpis: k.A.natpis, ucinak: { kulen: KULEN } },
          { id: 'B', natpis: k.B.natpis, ucinak: { energija } },
          ...(bezNovca ? [] : [{ id: 'C', natpis: k.C.natpis }]),
        ],
      });
      if (odabir === 'C') {
        bezNovca = true;
        await this.razgovor.prikazi(kao(k.C.poslije));
        continue;
      }
      zapamti('pusten');
      if (odabir === 'A') {
        igra.obavi({ kulen: KULEN });
        await cekaj(this, PRIKAZ_RAZLIKE);
      } else {
        await this.tama.zatamni(k.B.prizor);
        igra.obavi({ energija });
        await cekaj(this, 2400);
        await this.tama.razvedri();
      }
      await this.razgovor.prikazi(kao(odabir === 'A' ? k.A.poslije : k.B.poslije));
    }
  }

  private async mamaZove(): Promise<void> {
    zapamti('mama');
    sviraj('mobitel');
    const { javiSe, neJaviSe, propusteno } = opcenito.mama;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: tekstovi.mama.zaglavlje,
      mogucnosti: [
        { id: 'javiSe', natpis: javiSe },
        { id: 'neJaviSe', natpis: neJaviSe },
      ],
    });
    await this.razgovor.prikazi(kao(odabir === 'javiSe' ? tekstovi.mama.poslije : propusteno));
  }

  private async naslikaj(): Promise<void> {
    zapamti('naslikan');
    this.stafelaj.setFrame(1);
    sviraj('novac');
    await this.razgovor.prikazi(kao(tekstovi.ignac.naslikan));
  }

  /** Mate pita za datum, a Barbara odgovori umjesto povijesti. */
  private async shvati(uzFranca = false): Promise<void> {
    if (!uzFranca) {
      // Tko je prošao pokraj Franca, vrati se nekoliko koraka.
      this.x = 760;
      this.mate.setFlipX(true);
    }
    await this.razgovor.prikazi(kao([...tekstovi.franc.prvi, ...tekstovi.spoznaja]));
    await this.barbaraTrci();
    await this.razgovor.prikazi(kao(tekstovi.pozar));
    this.spremi();
    await this.tama.zatamni();
    this.scene.start(kljucMiniIgre('kante'), { mjesto: 'varazdin' });
  }

  private async barbaraTrci(): Promise<void> {
    const { scrollX } = this.cameras.main;
    const barbara = this.add.sprite(scrollX - 24, TLO + 8, 'krmaca').setOrigin(0.5, 1).setDepth(TLO + 8).play('krmaca-trci');
    sviraj('razgovor', 0.5);
    const trci = (x: number, duration: number) =>
      new Promise<void>((gotovo) => this.tweens.add({ targets: barbara, x, duration, onComplete: () => gotovo() }));
    await trci(782, 1500);
    this.sijeno.setFrame(1);
    sviraj('neuspjeh');
    if (!this.cameras.main.shakeEffect.isRunning) this.cameras.main.shake(180, 0.006);
    await trci(scrollX + SIRINA + 40, 900);
    barbara.destroy();
  }

  private async nakonPozara(): Promise<void> {
    const { odlicno, ostalo, pero, zvono } = tekstovi.poslije;
    await cekaj(this, 800);
    await this.razgovor.prikazi(kao(ima('glavni-grad') ? odlicno : ostalo));
    await this.razgovor.prikazi(kao(pero));
    zapamti('pero');
    dodajUZbirku('suveniri', 'varazdin');
    await this.razgovor.prikazi(kao(zvono));
  }

  private async vratiSe(): Promise<void> {
    zapamti('gotovo' satisfies Oznaka);
    this.spremi();
    this.mate.setVisible(false);
    this.kulen.setVisible(false);
    await this.tama.zatamni(tekstovi.tramvaj.povratak);
    await cekaj(this, 3400);
    this.tama.opisi('');
    this.scene.start('ZlatniTramvaj', { smjer: 'povratak' });
  }

  private trepniJozo(): void {
    this.jozo.setFrame(1);
    this.time.delayedCall(130, () => this.jozo.setFrame(0));
  }
}
