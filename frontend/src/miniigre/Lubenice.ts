import Phaser from 'phaser';
import { DNO_PRIKOLICE } from '../grafika/brod';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

const SREDINA = SIRINA / 2;
/** Visina dna prikolice; oko sredine dna prikolica se njiše. */
const DNO_Y = 142;
const ZEMLJA_Y = 174;
const POCETAK_Y = 34;
/** Dopušteno pomicanje lijevo i desno od sredine. */
const DOSEG = 84;

const VELICINE = [
  { slika: 'lubenica-mala', polumjer: 6 },
  { slika: 'lubenica-srednja', polumjer: 7 },
  { slika: 'lubenica-velika', polumjer: 9 },
];
const TVAR = { friction: 0.8, frictionStatic: 1.2, frictionAir: 0.012, restitution: 0.02, density: 0.002 };

interface Lubenica<S extends Phaser.GameObjects.Image = Phaser.GameObjects.Image> {
  ime: string;
  polumjer: number;
  slika: S;
}

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Lubenice padaju jedna po jedna na prikolicu koja se njiše sve jače. */
export class Lubenice extends MiniIgra<'lubenice'> {
  private krajolik!: Krajolik;
  private prikolica!: Phaser.GameObjects.Image;
  private tijeloPrikolice!: MatterJS.BodyType;
  private slozene: Lubenica<Phaser.Physics.Matter.Image>[] = [];
  /** Lubenica kojom igrač upravlja; fizika je preuzme tek kad nešto dotakne. */
  private pada?: Lubenica;
  private brzo = false;
  private iduca = 0;
  private vrijeme = 0;
  private nagib = 0;
  private kraj = 0;
  private natpis!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('lubenice', { physics: { default: 'matter', matter: { gravity: { x: 0, y: 1 } } } });
  }

  protected pripremi(): void {
    this.slozene = [];
    this.pada = undefined;
    this.iduca = 0;
    this.vrijeme = 0;
    this.nagib = this.podaci.nagib.od;
    // Nakon zadnje lubenice hrpa se smiri prije brojanja.
    this.kraj = this.podaci.smirivanje;

    this.krajolik = new Krajolik(this, igra.sada.minute, [
      { slika: 'brod-daleko', brzina: 0 },
      { slika: 'brod-sredina', brzina: 0 },
      { slika: 'brod-tlo', brzina: 0 },
    ]);
    const { svjetlo } = this.krajolik;
    this.add.sprite(34, ZEMLJA_Y, 'lik-djuro').setOrigin(0.5, 1).setTint(svjetlo).play('djuro-stoji');
    const kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    const mate = this.add.sprite(286, ZEMLJA_Y, 'mate').setOrigin(0.5, 1).setFlipX(true).setTint(svjetlo);
    uskladiKulen(kulen, mate.play('mate-stoji'), igra.sada.kulen);
    this.add.image(SREDINA, ZEMLJA_Y - 23, 'podvozak').setOrigin(0.5, 0).setTint(svjetlo);
    this.napraviPrikolicu(svjetlo);

    const natpis = (x: number) =>
      napisi(this, x, 16, '', OSNOVNE.krema)
        .setDropShadow(1, 1, boja(OSNOVNE.obrub), 1)
        .setDepth(DUBINA.oznake);
    this.natpis = natpis(8);
    this.natpisBroj = natpis(SIRINA - 82);
  }

  protected odigraj(dt: number): void {
    this.zanjisi(dt);
    if (!this.traje) return;

    this.makniPobjegle();
    if (this.pada) this.pomakniPadajucu(this.pada, dt);
    else if (this.iduca < this.podaci.imena.length) this.baciIducu();
    else this.kraj -= dt;

    this.natpisBroj.setText(popuni(this.podaci.natpisi.slozeno, { broj: this.slozene.length }));
    if (this.kraj <= 0) this.zavrsi(ocjenaPoBroju(this.slozene.length, this.podaci.slozenih));
  }

  /** Dno i dvije niske stranice jedno su čvrsto tijelo. */
  private napraviPrikolicu(svjetlo: number): void {
    const { sirina, visina, stranica } = DNO_PRIKOLICE;
    const dio = (x: number, y: number, w: number, h: number) =>
      this.matter.bodies.rectangle(SREDINA + x, DNO_Y + y, w, h, { friction: 0.9 });
    this.tijeloPrikolice = this.matter.body.create({
      parts: [
        dio(0, 7, sirina, 14),
        dio(-sirina / 2 + 2, -stranica / 2, 5, stranica),
        dio(sirina / 2 - 2, -stranica / 2, 5, stranica),
      ],
      friction: 0.9,
      isStatic: true,
    });
    this.matter.world.add(this.tijeloPrikolice);
    this.prikolica = this.add
      .image(SREDINA, DNO_Y, 'dno-prikolice')
      .setOrigin(0.5, stranica / visina)
      .setTint(svjetlo);
  }

  private zanjisi(dt: number): void {
    this.vrijeme += dt;
    const { nagib, trajanjeNjihaja } = this.podaci;
    const { od, do: najvise } = nagib;
    const cilj = od + (najvise - od) * (this.iduca / this.podaci.imena.length);
    this.nagib += (cilj - this.nagib) * Math.min(1, dt);
    const kut = Phaser.Math.DegToRad(Math.sin((this.vrijeme / trajanjeNjihaja) * Math.PI * 2) * this.nagib);
    // Treći argument je točka okretanja; Phaserovi tipovi ga pogrešno opisuju kao boolean.
    const os = { x: SREDINA, y: DNO_Y } as unknown as boolean;
    this.matter.body.rotate(this.tijeloPrikolice, kut - this.prikolica.rotation, os);
    this.prikolica.setRotation(kut);
  }

  private baciIducu(): void {
    const ime = this.podaci.imena[this.iduca]!;
    this.iduca++;
    this.brzo = false;
    const { slika, polumjer } = Phaser.Utils.Array.GetRandom(VELICINE);
    this.pada = {
      ime,
      polumjer,
      slika: this.add.image(SREDINA + Phaser.Math.Between(-DOSEG, DOSEG), POCETAK_Y, slika).setTint(this.krajolik.svjetlo),
    };
    this.natpis.setText(this.podaci.pada.replace('{ime}', ime));
  }

  private pomakniPadajucu(lubenica: Lubenica, dt: number): void {
    const { slika } = lubenica;
    const { brzinaPada, brzinaSpustanja, brzinaPomicanja } = this.podaci;
    if (this.kontrole.radnja() || this.kontrole.okomito() > 0) this.brzo = true;

    const prst = this.input.activePointer;
    const premaPrstu = prst.isDown && Math.abs(prst.x - slika.x) > 2 ? Math.sign(prst.x - slika.x) : 0;
    const pomak = (this.kontrole.smjer || premaPrstu) * brzinaPomicanja * dt;
    slika.x = Phaser.Math.Clamp(slika.x + pomak, SREDINA - DOSEG, SREDINA + DOSEG);
    slika.y += (this.brzo ? brzinaSpustanja : brzinaPada) * dt;
    if (this.dodiruje(lubenica)) this.predajFizici(lubenica);
  }

  private dodiruje({ slika: { x, y }, polumjer }: Lubenica): boolean {
    const druga = this.slozene.some(
      (l) => Phaser.Math.Distance.Between(x, y, l.slika.x, l.slika.y) <= polumjer + l.polumjer,
    );
    if (druga) return true;
    const pola = DNO_PRIKOLICE.sirina / 2;
    const odSredine = Math.abs(x - SREDINA);
    if (odSredine > pola + polumjer) return y > DNO_Y;
    const iznadStranice = odSredine > pola - 5 - polumjer;
    const vrh = DNO_Y + Math.tan(this.prikolica.rotation) * (x - SREDINA) - (iznadStranice ? DNO_PRIKOLICE.stranica : 0);
    return y + polumjer >= vrh;
  }

  private predajFizici({ ime, polumjer, slika }: Lubenica): void {
    const tijelo = this.matter.add
      .image(slika.x, slika.y, slika.texture.key)
      .setCircle(polumjer, TVAR)
      .setTint(this.krajolik.svjetlo);
    slika.destroy();
    this.slozene.push({ ime, polumjer, slika: tijelo });
    this.pada = undefined;
  }

  private makniPobjegle(): void {
    this.slozene = this.slozene.filter(({ ime, slika }) => {
      const naPrikolici = slika.y < DNO_Y + 6 && Math.abs(slika.x - SREDINA) < DNO_PRIKOLICE.sirina / 2 + 10;
      if (naPrikolici) return true;
      this.natpis.setText(this.podaci.pobjegla.replace('{ime}', ime));
      this.otkotrljaj(slika);
      return false;
    });
  }

  /** Pobjegla lubenica više ne smeta fizici, samo se otkotrlja s ekrana. */
  private otkotrljaj(slika: Phaser.Physics.Matter.Image): void {
    const { x, y, width } = slika;
    const smjer = x < SREDINA ? -1 : 1;
    const kopija = this.add.image(x, y, slika.texture.key).setTint(this.krajolik.svjetlo);
    slika.destroy();
    this.tweens.add({ targets: kopija, y: ZEMLJA_Y - width / 2, duration: 220, ease: 'Quad.easeIn' });
    this.tweens.add({
      targets: kopija,
      x: x + smjer * SIRINA,
      angle: smjer * 1080,
      duration: 2600,
      onComplete: () => kopija.destroy(),
    });
  }
}
