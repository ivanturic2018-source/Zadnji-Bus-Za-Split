import Phaser from 'phaser';
import { napraviVozilo } from '../grafika/napraviVozilo';
import { Motor } from '../grafika/Motor';
import type { Vozilo, VrstaVozila } from '../grafika/Vozilo';
import { Kisa } from '../sucelje/Kisa';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { PRIKAZ_RAZLIKE, TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { Krajolik } from '../sustavi/krajolik';
import { ucinakVoznje } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import {
  voznjaIz,
  type DogadajVoznje,
  type PosebanDogadaj,
  type PocetakVoznje,
  type Voznja as PodaciVoznje,
} from '../sustavi/voznje';

/** Tko pretječe: trajanje prolaska i dio puta nakon kojeg ga netko komentira. */
const PROLAZNICI: Record<
  Exclude<DogadajVoznje, PosebanDogadaj>,
  {
    trajanje: number;
    komentar: number;
    animacija?: string;
    /** Visina, za one koji lete ili stoje u daljini. */
    y?: number;
    /** Ne pretječe, nego ostaje iza vozila. */
    ostaje?: boolean;
  }
> = {
  hrid: { trajanje: 14000, komentar: 0.18, y: 158, ostaje: true },
  pcela: { trajanje: 5000, komentar: 0.5, animacija: 'pcela-ide', y: 126 },
  kapa: { trajanje: 1900, komentar: 0.7, animacija: 'kapa-ide', y: 122 },
  bicikl: { trajanje: 5200, komentar: 0.45, animacija: 'bicikl-ide' },
  puz: { trajanje: 9000, komentar: 0.3, animacija: 'puz-ide' },
  bus: { trajanje: 5600, komentar: 0.45, animacija: 'bus-mase' },
  lubenica: { trajanje: 4200, komentar: 0.45, animacija: 'lubenica-ide' },
};
/** Najudaljeniji sloj iza pojedinog krajolika. */
const DALJINA: Record<NonNullable<PodaciVoznje['krajolik']>, string> = {
  slavonija: 'slavonija-daleko',
  brezuljci: 'slavonija-daleko',
  lika: 'velebit-daleko',
  velebit: 'velebit-daleko',
  dalmacija: 'more-daleko',
  more: 'more-daleko',
  kvarner: 'kvarner-daleko',
};
/** Donji lijevi kut vozila, tako da svako stoji otprilike na sredini ekrana. */
const MJESTO_VOZILA: Record<VrstaVozila, { x: number; y: number }> = {
  zaprega: { x: 96, y: 170 },
  auto: { x: 118, y: 168 },
  kamion: { x: 76, y: 170 },
  kombi: { x: 98, y: 169 },
  pcelar: { x: 98, y: 169 },
  terenac: { x: 114, y: 169 },
  kamper: { x: 98, y: 169 },
  brod: { x: 92, y: 176 },
  motor: { x: 106, y: 170 },
};
/** Pretječu bliže kameri, da ih vozilo ne sakrije. */
const TRAKA_ZA_PRETJECANJE = 178;

/** Vožnja između dva mjesta: krajolik prolazi, likovi razgovaraju i igrač bira odgovor. */
export class Voznja extends Phaser.Scene {
  private kontrole!: Kontrole;
  private krajolik!: Krajolik;
  private vozilo!: Vozilo;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private brzina = 0;
  private kisa?: Kisa;

  constructor() {
    super('Voznja');
  }

  create({ iz }: { iz: PocetakVoznje }): void {
    const voznja = voznjaIz(iz);
    this.brzina = voznja.brzina;
    this.kontrole = new Kontrole(this);
    const krajolik = voznja.krajolik ?? 'slavonija';
    this.krajolik = this.slozi(krajolik, voznja.kisa);
    this.kisa = voznja.kisa ? new Kisa(this, 200, 176) : undefined;
    const { x, y } = MJESTO_VOZILA[voznja.vozilo];
    this.vozilo = napraviVozilo(this, voznja.vozilo, x, y, this.krajolik.svjetlo).setDepth(170);
    this.razgovor = new OkvirRazgovora(this, (tko) => this.vozilo.gdje(tko));
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    void this.vozi(voznja);
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    const dt = Math.min(delta, 50) / 1000;
    this.krajolik.pomakni(this.brzina * dt);
    this.vozilo.osvjezi(dt);
    this.kisa?.osvjezi(dt);
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  private async vozi(voznja: PodaciVoznje): Promise<void> {
    await cekaj(this, 900);
    for (const { dogadaj, redci } of voznja.dijelovi) {
      const kasnije = dogadaj && (await this.dogodi(dogadaj));
      await this.razgovor.prikazi(redci);
      kasnije?.();
    }

    const odabir = await ponudi(this, this.kontrole, {
      naslov: voznja.pitanje,
      mogucnosti: voznja.odgovori.map(({ natpis, ucinak }, i) => ({ id: String(i), natpis, ucinak })),
    });
    const odgovor = voznja.odgovori[Number(odabir)]!;
    igra.obavi(odgovor.ucinak);
    await cekaj(this, PRIKAZ_RAZLIKE);
    await this.razgovor.prikazi(odgovor.poslije);

    this.vozilo.uspavajMatu();
    await cekaj(this, 1200);
    await this.tama.zatamni(voznja.dolazak);
    igra.obavi(ucinakVoznje(voznja.minute));
    await cekaj(this, 3000);
    this.tama.opisi('');
    this.scene.start('Mjesto', { ime: voznja.do });
  }

  private slozi(krajolik: NonNullable<PodaciVoznje['krajolik']>, kisa = false): Krajolik {
    const slojevi = [
      { slika: DALJINA[krajolik], brzina: 0.15 },
      { slika: `${krajolik}-sredina`, brzina: 0.45 },
      { slika: krajolik === 'more' ? 'more-valovi' : 'cesta', brzina: 1 },
    ];
    return new Krajolik(this, igra.sada.minute, slojevi, kisa ? 'rijeka' : undefined);
  }

  /** Vraća ono što se treba dogoditi nakon razgovora, ako takvo što postoji. */
  private async dogodi(sto: DogadajVoznje): Promise<(() => void) | void> {
    if (sto === 'kraj-kise') return this.zavrsiKisu();
    if (sto === 'brda') {
      this.krajolik = this.slozi('lika').zamijeni(this.krajolik, 1800);
      await cekaj(this, 1500);
      return;
    }
    if (sto === 'prikolica') {
      const motor = this.vozilo as Motor;
      await motor.prestigni(true);
      return () => void motor.prestigni(false);
    }
    await this.pretekni(sto);
  }

  /** Tabla na izlazu iz grada prođe ekranom, a iza nje kiše više nema. */
  private async zavrsiKisu(): Promise<void> {
    const tabla = this.add.image(SIRINA + 24, 152, 'tabla-rijeka').setOrigin(0.5, 1).setDepth(1).setTint(this.krajolik.svjetlo);
    this.krajolik = this.slozi('kvarner').zamijeni(this.krajolik, 2600);
    this.tweens.add({
      targets: tabla,
      x: -50,
      duration: 3000,
      onUpdate: () => (this.kisa!.granica = tabla.x),
      onComplete: () => {
        tabla.destroy();
        this.kisa!.granica = -100;
      },
    });
    await cekaj(this, 2300);
  }

  /** Netko pretekne vozilo; razgovor se nastavlja kad je već dobro vidljiv. */
  private async pretekni(tko: Exclude<DogadajVoznje, PosebanDogadaj>): Promise<void> {
    const { trajanje, komentar, animacija, y = TRAKA_ZA_PRETJECANJE, ostaje } = PROLAZNICI[tko];
    const slika = this.add
      .sprite(0, y, tko)
      .setOrigin(0.5, 1)
      .setDepth(ostaje ? 1 : TRAKA_ZA_PRETJECANJE)
      .setTint(this.krajolik.svjetlo);
    if (animacija) slika.play(animacija);
    const izvan = slika.width / 2 + 6;
    const [od, doX] = ostaje ? [SIRINA + izvan, -izvan] : [-izvan, SIRINA + izvan];
    slika.x = od;
    this.tweens.add({ targets: slika, x: doX, duration: trajanje, onComplete: () => slika.destroy() });
    await cekaj(this, trajanje * komentar);
  }
}
