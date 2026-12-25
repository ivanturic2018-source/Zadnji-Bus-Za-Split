import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { ocjenaPoVremenu } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake } from '../sustavi/zvuk';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

const POCETAK_Y = 140;

interface Skala {
  x: number;
  y: number;
  sirina: number;
}

interface Smetnja {
  slika: Phaser.GameObjects.Sprite;
  vrsta: 'macka' | 'galeb';
  /** Skala na kojoj je mačka, odnosno iznad koje kruži galeb. */
  skala: Skala;
  faza: number;
}

/** Platformer: uz skale do vrha, preko mačaka i ispod galebova. */
export class Skale extends MiniIgra<'skale'> {
  private skale: Skala[] = [];
  private smetnje: Smetnja[] = [];
  private slojevi: { slika: Phaser.GameObjects.TileSprite; brzina: number }[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private polozaj = { x: 0, y: 0, vx: 0, vy: 0 };
  private naTlu = true;
  private odRuba = 0;
  private odPritiska = 1;
  private posrce = 0;
  private zastita = 0;
  private proteklo = 0;
  /** Zadnja skala na kojoj je Mate stajao; tu se vraća ako padne. */
  private zadnja!: Skala;
  private kameraY = 0;
  private dodir = false;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisVrh!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('skale');
  }

  protected pripremi(): void {
    const doba = dobaDana(igra.sada.minute);
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0).setScrollFactor(0);
    this.slojevi = [
      { ime: 'more-daleko', brzina: 0.1 },
      { ime: 'dalmacija-sredina', brzina: 0.3 },
    ].map(({ ime, brzina }) => ({
      slika: this.add.tileSprite(0, 0, SIRINA, VISINA, ime).setOrigin(0).setScrollFactor(0).setTint(svjetlo),
      brzina,
    }));

    this.sloziSkale(svjetlo);
    this.zadnja = this.skale[0]!;
    this.polozaj = { x: 40, y: POCETAK_Y, vx: 0, vy: 0 };
    this.naTlu = true;
    this.odRuba = 0;
    this.odPritiska = 1;
    this.posrce = 0;
    this.zastita = 0;
    this.proteklo = 0;
    this.dodir = false;

    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setTint(svjetlo).play('mate-stoji');
    dodajKorake(this.mate, () => this.naTlu);

    const natpis = (x: number) =>
      napisi(this, x, 16, '', OSNOVNE.krema)
        .setDropShadow(1, 1, Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color, 1)
        .setScrollFactor(0)
        .setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(6);
    this.natpisVrh = natpis(130);
    this.input.on('pointerdown', () => (this.dodir = this.traje));

    this.kameraY = 0;
    this.cameras.main.setScroll(0, 0);
    this.postavi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { trajanje, sekundi, natpisi } = this.podaci;
    this.proteklo += dt;
    this.zastita = Math.max(0, this.zastita - dt);
    this.posrce = Math.max(0, this.posrce - dt);

    this.pomakniMatu(dt);
    for (const smetnja of this.smetnje) this.pomakniSmetnju(smetnja, dt);
    this.postavi();

    const vrh = this.skale.at(-1)!;
    const ostalo = Math.max(0, Math.round((100 * this.polozaj.x) / (vrh.x + 40)));
    this.natpisVrijeme.setText(popuni(natpisi.vrijeme, { sekundi: this.proteklo.toFixed(1).replace('.', ',') }));
    this.natpisVrh.setText(popuni(natpisi.doVrha, { posto: Math.max(0, 100 - ostalo) }));

    if (this.naTlu && this.polozaj.x > vrh.x + 40) {
      this.mate.play('mate-stoji');
      this.zavrsi(ocjenaPoVremenu(this.proteklo, sekundi));
    } else if (this.proteklo >= trajanje) {
      this.zavrsi('lose');
    }
  }

  /* ---------- Građenje razine ---------- */

  /** Skale idu gore udesno; razmaci i visine uvijek su unutar jednog skoka. */
  private sloziSkale(svjetlo: number): void {
    this.skale = [{ x: -40, y: POCETAK_Y, sirina: 170 }];
    this.smetnje = [];
    const { skala: ukupno, sirinaSkale, uspon, rupa: rupe, smetnjaSvakih } = this.podaci;
    for (let i = 1; i <= ukupno; i++) {
      const prije = this.skale.at(-1)!;
      const rupa = i > 2 && Math.random() < rupe.sansa ? Phaser.Math.Between(rupe.od, rupe.do) : 0;
      const skala = {
        x: prije.x + prije.sirina + rupa,
        y: prije.y - Phaser.Math.Between(uspon.od, rupa ? uspon.uzRupu : uspon.do),
        sirina: Phaser.Math.Between(sirinaSkale.od, sirinaSkale.do),
      };
      this.skale.push(skala);
      if (i > 3 && i % smetnjaSvakih === 0) this.dodajSmetnju(i % 2 ? 'macka' : 'galeb', skala, svjetlo);
    }
    const zadnja = this.skale.at(-1)!;
    this.skale.push({ x: zadnja.x + zadnja.sirina, y: zadnja.y - 12, sirina: 260 });

    for (const { x, y, sirina } of this.skale) {
      const h = 260;
      this.add.rectangle(x, y, sirina, h, 0x2a1a38).setOrigin(0);
      this.add.tileSprite(x + 1, y + 1, sirina - 2, h, 'kamen-skala').setOrigin(0).setTint(svjetlo);
      this.add.rectangle(x + 1, y + 1, sirina - 2, 3, svjetlo).setOrigin(0);
    }
    const vrh = this.skale.at(-1)!;
    this.add.image(vrh.x + 92, vrh.y + 1, 'galeb-lopov').setOrigin(0.5, 1).setFlipX(true).setTint(svjetlo);
  }

  private dodajSmetnju(vrsta: Smetnja['vrsta'], skala: Skala, svjetlo: number): void {
    // Mački treba mjesta za šetnju.
    if (vrsta === 'macka') skala.sirina = Math.max(skala.sirina, 72);
    const slika = this.add
      .sprite(skala.x, skala.y, vrsta)
      .setOrigin(0.5, 1)
      .setTint(svjetlo)
      .setDepth(2)
      .play(`${vrsta}-ide`);
    this.smetnje.push({ slika, vrsta, skala, faza: Math.random() * 6 });
  }

  /* ---------- Kretanje ---------- */

  private pomakniMatu(dt: number): void {
    const { brzina, skok, gravitacija, najbrziPad, milost } = this.podaci;
    const p = this.polozaj;
    const prst = this.input.activePointer;
    const naEkranu = p.x - this.cameras.main.scrollX;
    const premaPrstu = prst.isDown && Math.abs(prst.x - naEkranu) > 12 ? Math.sign(prst.x - naEkranu) : 0;
    const smjer = this.posrce > 0 ? 0 : this.kontrole.smjer || premaPrstu;

    const radnja = this.kontrole.radnja();
    const gore = this.kontrole.okomito() < 0;
    this.odPritiska = radnja || gore || this.dodir ? 0 : this.odPritiska + dt;
    this.dodir = false;
    this.odRuba = this.naTlu ? 0 : this.odRuba + dt;
    // Skok vrijedi i malo nakon ruba, odnosno malo prije doskoka.
    if (this.odPritiska < milost && this.odRuba < milost && this.posrce === 0) {
      p.vy = -skok;
      this.naTlu = false;
      this.odPritiska = 1;
      this.odRuba = 1;
    }

    if (this.posrce === 0) p.vx = smjer * brzina;
    const prijeY = p.y;
    p.vy = Math.min(p.vy + gravitacija * dt, najbrziPad);
    this.pomakniVodoravno(p.vx * dt);
    p.y += p.vy * dt;
    this.naTlu = false;
    const tlo = this.tloIspod(p.x);
    if (tlo && p.vy >= 0 && prijeY <= tlo.y + 4 && p.y >= tlo.y) {
      p.y = tlo.y;
      p.vy = 0;
      this.naTlu = true;
      this.zadnja = tlo;
    }
    if (p.y > this.zadnja.y + 90) this.vratiNaSkalu();

    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(!this.naTlu ? 'mate-trci' : smjer ? 'mate-trci' : 'mate-stoji', true);
  }

  /** Niske stepenice Mate prekorači u trku, a više su zid koji treba preskočiti. */
  private pomakniVodoravno(pomak: number): void {
    const p = this.polozaj;
    const novi = Math.max(8, p.x + pomak);
    const tlo = this.tloIspod(novi);
    if (tlo && p.y > tlo.y + 9) return;
    p.x = novi;
    if (tlo && this.naTlu && p.y > tlo.y) p.y = tlo.y;
  }

  private tloIspod(x: number): Skala | undefined {
    return this.skale.find((s) => x >= s.x - 3 && x <= s.x + s.sirina + 3);
  }

  private vratiNaSkalu(): void {
    this.polozaj = { x: this.zadnja.x + Math.min(24, this.zadnja.sirina / 2), y: this.zadnja.y, vx: 0, vy: 0 };
    this.posrce = this.podaci.posrtanje;
    this.zastita = this.podaci.zastita;
  }

  /* ---------- Mačke i galebovi ---------- */

  private pomakniSmetnju(smetnja: Smetnja, dt: number): void {
    const { slika, vrsta, skala } = smetnja;
    smetnja.faza += dt;
    const sredina = skala.x + skala.sirina / 2;
    if (vrsta === 'macka') {
      const doseg = skala.sirina / 2 - 14;
      slika.setPosition(sredina + Math.sin(smetnja.faza) * doseg, skala.y).setFlipX(Math.cos(smetnja.faza) < 0);
    } else {
      // Galeb kruži i povremeno se spusti do visine glave.
      slika.setPosition(sredina + Math.sin(smetnja.faza * 0.9) * 46, skala.y - 38 + Math.sin(smetnja.faza * 1.8) * 24);
      slika.setFlipX(Math.cos(smetnja.faza * 0.9) < 0);
    }
    const p = this.polozaj;
    const dx = Math.abs(slika.x - p.x);
    const dy = Math.abs(slika.y - 6 - (p.y - 11));
    if (this.zastita > 0 || dx > 11 || dy > (vrsta === 'macka' ? 13 : 14)) return;
    this.zastita = this.podaci.zastita;
    this.posrce = this.podaci.posrtanje;
    p.vx = -70;
    p.vy = -120;
    this.naTlu = false;
  }

  private postavi(): void {
    const { x, y } = this.polozaj;
    const kamera = this.cameras.main;
    // Kamera prati Matu, okomito mekše da skok ne trese sliku.
    this.kameraY += (this.zadnja.y - POCETAK_Y - this.kameraY) * 0.08;
    kamera.setScroll(Math.max(0, Math.round(x) - 120), Math.round(this.kameraY));
    for (const { slika, brzina } of this.slojevi) slika.tilePositionX = Math.floor(kamera.scrollX * brzina);

    this.mate.setPosition(Math.round(x), Math.round(y)).setDepth(3);
    this.mate.setAlpha(this.zastita > 0 && this.zastita % 0.2 < 0.1 ? 0.5 : 1);
    uskladiKulen(this.kulen.setDepth(2.9), this.mate, igra.sada.kulen);
  }
}
