import type Phaser from 'phaser';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import type { VrstaVozila } from '../grafika/Vozilo';
import mjestaJson from '../podaci/mjesta.json';
import { SIRINA, manjePokreta } from './ekran';
import { dobaDana, sat, type DobaDana } from './vrijeme';

export type ImeMjesta = keyof typeof mjestaJson;

interface Polozaj {
  x: number;
  y: number;
}

export interface PodaciMjesta {
  naziv: string;
  sirina: number;
  /** Visina na kojoj Mate hoda. */
  tlo: number;
  pocetakX: number;
  miniigra: string;
  slojevi: { slika: string; brzina: number }[];
  oblaci: (Polozaj & { kadar: number; brzina: number })[];
  /** `svjetla`: navečer se preko predmeta pali slika "<slika>-svjetla". */
  predmeti: (Polozaj & { slika: string; svjetla?: boolean })[];
  /** Javni sat čije kazaljke prate vrijeme. */
  sat?: Polozaj;
  /** `doKoljena`: noge se ne vide, jer je lik na prozoru, u plićaku ili sjedi. */
  likovi: { lik: string; x: number; y?: number; doKoljena?: boolean }[];
  tocke: { hrana: number; posao: number; posaoSlika: string; suvenir: number };
  /** Nema ga u Splitu: tamo mama stoji na Rivi. */
  mamaZoveX?: number;
  jozo: Polozaj;
  kokosi: Polozaj[];
  /** Bus koji na početku odlazi Mati pred nosom. */
  bus?: Polozaj;
  /** Bus koji stoji i ode čim Mate prijeđe zadanu točku. */
  busCeka?: Polozaj & { bjeziOdX: number; /** Ode unatrag, na krivu stranu. */ ulijevo?: boolean; /** Ne stoji, nego samo prođe cestom. */ prolazi?: boolean };
  kisa?: boolean;
  /** Lokve na cesti, [lijevi rub, širina]; Mate se u njima zrcali. */
  lokve?: number[][];
  /** Predmeti kojih više nema kad je glavni problem riješen. */
  sakrijKadRijeseno?: string[];
  /** Vozilo kojim je Mate stigao i koje nakon uvoda odlazi. */
  dolazak?: Polozaj & { vozilo: VrstaVozila };
  /** Odlazak zapregom; bez toga se odmah prelazi u mini igru. */
  polazak?: Polozaj & { sakrij: string[]; vozac: string };
  /** Ispod upute ide tamna podloga, jer se na pijesku ne bi vidjela. */
  svijetloTlo?: boolean;
  /** Stoji dok igrač ne krene; na mobitelu, ako postoji, ona za gumbe na ekranu. */
  uputa: string;
  uputaDodir?: string;
}

type Obojivo = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;

const mjesta: Record<ImeMjesta, PodaciMjesta> = mjestaJson as Record<ImeMjesta, PodaciMjesta>;

export function podaciMjesta(ime: ImeMjesta): PodaciMjesta {
  return mjesta[ime];
}

/** Kazaljke javnog sata; (x, y) je sredina brojčanika. */
export function nacrtajKazaljke(
  crtez: Phaser.GameObjects.Graphics,
  { x, y }: Polozaj,
  { sati, minute }: { sati: number; minute: number },
): void {
  const kazaljka = (krug: number, duljina: number) => {
    const kut = krug * Math.PI * 2;
    for (let i = 0; i <= duljina; i++) {
      crtez.fillRect(x + Math.round(Math.sin(kut) * i), y - Math.round(Math.cos(kut) * i), 1, 1);
    }
  };
  crtez.clear().fillStyle(Number(OSNOVNE.obrub.replace('#', '0x')));
  kazaljka(((sati % 12) + minute / 60) / 12, 3);
  kazaljka(minute / 60, 4);
}

/**
 * Pozadina i predmeti jednog mjesta u zadanom trenutku. Izbornik i igra koriste isti
 * prizor pa je prijelaz između njih neprimjetan.
 */
export class Prizor {
  private readonly slike: Obojivo[] = [];
  /** Predmeti po imenu slike; kod ponovljenih (npr. bala) ostaje zadnji. */
  private readonly predmeti = new Map<string, Phaser.GameObjects.Image>();
  /** Svjetla se ne zatamnjuju s ostatkom prizora. */
  private readonly svjetla: Phaser.GameObjects.Image[] = [];
  private readonly kazaljke:Phaser.GameObjects.Graphics;
  private nebo: Phaser.GameObjects.Image;
  private doba: DobaDana;
  private readonly mjesto: PodaciMjesta;

  constructor(
    private readonly scena: Phaser.Scene,
    private readonly ime: ImeMjesta,
    minute: number,
  ) {
    const mjesto = podaciMjesta(ime);
    this.mjesto = mjesto;
    this.doba = dobaDana(minute, ime);
    this.nebo = this.dodajNebo();
    this.dodajOblake();
    for (const { slika, brzina } of mjesto.slojevi) {
      this.dodaj(scena.add.image(0, 0, slika).setOrigin(0).setScrollFactor(brzina, 0));
    }
    for (const { slika, x, y, svjetla } of mjesto.predmeti) {
      this.predmeti.set(slika, this.dodaj(scena.add.image(x, y, slika).setOrigin(0, 1)));
      if (svjetla) this.svjetla.push(scena.add.image(x, y, `${slika}-svjetla`).setOrigin(0, 1));
    }
    this.upaliSvjetla();
    this.kazaljke = scena.add.graphics();
    this.postaviVrijeme(minute);
  }

  /** Predaje sliku prizoru, da dobije boju svjetla doba dana. */
  dodaj<T extends Obojivo>(slika: T): T {
    this.slike.push(slika);
    slika.setTint(SVJETLO[this.doba]);
    return slika;
  }

  get svjetlo(): number {
    return SVJETLO[this.doba];
  }

  /** Miče predmet s mape, npr. kad ga Mate uzme ili kad vozilo krene. */
  sakrij(...slike: string[]): void {
    for (const slika of slike) this.predmeti.get(slika)?.setVisible(false);
  }

  /** Vraća sakriveni predmet, npr. kad Mate ipak odustane od posla. */
  pokazi(slika: string): void {
    this.predmeti.get(slika)?.setVisible(true);
  }

  /** Pomiče kazaljke na satu i po potrebi mijenja nebo i svjetlo. */
  postaviVrijeme(minute: number): void {
    if (this.mjesto.sat) nacrtajKazaljke(this.kazaljke, this.mjesto.sat, sat(minute));
    const doba = dobaDana(minute, this.ime);
    if (doba === this.doba) return;

    this.doba = doba;
    for (const slika of this.slike) slika.setTint(SVJETLO[doba]);
    this.upaliSvjetla();
    const staro = this.nebo;
    this.nebo = this.dodajNebo().setAlpha(0);
    this.scena.tweens.add({
      targets: this.nebo,
      alpha: 1,
      duration: 1200,
      onComplete: () => staro.destroy(),
    });
  }

  private upaliSvjetla(): void {
    const vecer = this.doba === 'zalazak' || this.doba === 'noc';
    for (const svjetlo of this.svjetla) svjetlo.setVisible(vecer);
  }

  private dodajNebo(): Phaser.GameObjects.Image {
    return this.scena.add.image(0, 0, `nebo-${this.doba}`).setOrigin(0).setScrollFactor(0).setDepth(-10);
  }

  private dodajOblake(): void {
    const { scena } = this;
    const put = SIRINA + 48;
    const oblaci = this.mjesto.oblaci.map((oblak) => ({
      ...oblak,
      slika: this.dodaj(scena.add.image(0, oblak.y, 'oblak', oblak.kadar).setOrigin(0).setScrollFactor(0)),
    }));
    // Položaj ovisi o ukupnom vremenu, pa oblaci ne skoče kad se promijeni scena.
    const pomakni = () => {
      const sekunde = manjePokreta() ? 0 : scena.game.loop.time / 1000;
      for (const o of oblaci) o.slika.x = Math.round(((o.x + 48 + sekunde * o.brzina) % put) - 48);
    };
    pomakni();
    scena.events.on('update', pomakni);
    scena.events.once('shutdown', () => scena.events.off('update', pomakni));
  }
}
