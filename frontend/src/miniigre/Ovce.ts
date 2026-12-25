import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { TOR } from '../grafika/gospic';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake } from '../sustavi/zvuk';
import { popuni } from '../sustavi/tekst';
import { MiniIgra } from './MiniIgra';

const POLJE = { lijevo: 10, desno: 246, gore: 34, dolje: 174 };
const SREDINA_VRATA = (TOR.vrataOd + TOR.vrataDo) / 2;

interface Ovca {
  slika: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Kut u kojem luta dok je nitko ne tjera. */
  kut: number;
  uToru: boolean;
}

/** Pogled odozgo: ovce bježe od Mate, a treba ih stjerati u tor. */
export class Ovce extends MiniIgra<'ovce'> {
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private polozaj = { x: 0, y: 0 };
  private ovce: Ovca[] = [];
  private preostalo = 0;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('ovce');
  }

  protected pripremi(): void {
    const svjetlo = SVJETLO[dobaDana(igra.sada.minute)];
    this.add.image(0, 0, 'pasnjak').setOrigin(0).setTint(svjetlo);
    this.preostalo = this.podaci.trajanje;
    this.polozaj = { x: 24, y: 104 };

    this.ovce = Array.from({ length: this.podaci.ovaca }, () => {
      const x = Phaser.Math.Between(50, 228);
      const y = Phaser.Math.Between(POLJE.gore + 8, POLJE.dolje - 6);
      const slika = this.add.sprite(x, y, 'ovca').setOrigin(0.5, 1).setTint(svjetlo).play('ovca-hoda');
      return { slika, x, y, vx: 0, vy: 0, kut: Math.random() * Math.PI * 2, uToru: false };
    });
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setTint(svjetlo).play('mate-stoji');
    dodajKorake(this.mate);

    const natpis = (x: number) =>
      napisi(this, x, 16, '', OSNOVNE.krema)
        .setDropShadow(1, 1, Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color, 1)
        .setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(6);
    this.natpisBroj = natpis(SIRINA - 74);
    this.postavi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.pomakniMatu(dt);
    for (const ovca of this.ovce) this.pomakniOvcu(ovca, dt);
    this.postavi();

    const utjerano = this.ovce.filter((o) => o.uToru).length;
    this.natpisVrijeme.setText(this.jos(this.preostalo));
    this.natpisBroj.setText(popuni(this.podaci.natpisi.uToru, { broj: utjerano, ukupno: this.ovce.length }));
    if (this.preostalo === 0 || utjerano === this.ovce.length) {
      this.mate.play('mate-stoji');
      this.zavrsi(ocjenaPoBroju(utjerano, this.podaci.utjeranih));
    }
  }

  private pomakniMatu(dt: number): void {
    const smjer = new Phaser.Math.Vector2(this.kontrole.smjer, this.kontrole.smjerOkomito);
    const prst = this.input.activePointer;
    if (!smjer.lengthSq() && prst.isDown) {
      smjer.set(prst.x - this.polozaj.x, prst.y - this.polozaj.y);
      if (smjer.length() < 4) smjer.set(0, 0);
    }
    smjer.normalize().scale(this.podaci.brzinaMate * dt);
    // Mate ne ulazi u tor, da ovce unutra ostanu mirne.
    this.polozaj.x = Phaser.Math.Clamp(this.polozaj.x + smjer.x, POLJE.lijevo - 2, POLJE.desno);
    this.polozaj.y = Phaser.Math.Clamp(this.polozaj.y + smjer.y, POLJE.gore - 2, POLJE.dolje + 4);
    if (smjer.x) this.mate.setFlipX(smjer.x < 0);
    this.mate.play(smjer.lengthSq() ? 'mate-trci' : 'mate-stoji', true);
  }

  private pomakniOvcu(ovca: Ovca, dt: number): void {
    const cilj = ovca.uToru ? this.mirnoUToru(ovca) : this.kamo(ovca);
    const promjena = Math.min(1, this.podaci.okretnost * dt);
    ovca.vx += (cilj.x - ovca.vx) * promjena;
    ovca.vy += (cilj.y - ovca.vy) * promjena;
    ovca.x += ovca.vx * dt;
    ovca.y += ovca.vy * dt;

    if (ovca.uToru) {
      ovca.x = Phaser.Math.Clamp(ovca.x, TOR.lijevo + 14, TOR.desno - 10);
      ovca.y = Phaser.Math.Clamp(ovca.y, TOR.gore + 14, TOR.dolje - 4);
      return;
    }
    const kodVrata = ovca.y > TOR.vrataOd + 4 && ovca.y < TOR.vrataDo;
    ovca.x = Phaser.Math.Clamp(ovca.x, POLJE.lijevo, kodVrata ? SIRINA : POLJE.desno);
    ovca.y = Phaser.Math.Clamp(ovca.y, POLJE.gore, POLJE.dolje);
    if (ovca.x > TOR.lijevo + 8) ovca.uToru = true;
  }

  /** Željena brzina: bijeg od Mate, društvo drugih ovaca i odmak od ruba. */
  private kamo(ovca: Ovca): Phaser.Math.Vector2 {
    const { brzinaOvce, strah, panika, pomoc, vrata } = this.podaci;
    ovca.kut += (Math.random() - 0.5) * 0.3;
    const v = new Phaser.Math.Vector2(Math.cos(ovca.kut), Math.sin(ovca.kut)).scale(6);

    const odMate = new Phaser.Math.Vector2(ovca.x - this.polozaj.x, ovca.y - this.polozaj.y);
    const razmak = odMate.length() || 1;
    const bjezi = razmak < strah;
    if (bjezi) v.add(odMate.scale((brzinaOvce * (1.35 - razmak / strah)) / razmak));
    // Gumbima je teško stati točno iza ovce, pa na mobitelu preplašena ovca i sama vuče prema vratima.
    const doVrata = new Phaser.Math.Vector2(TOR.lijevo + 12 - ovca.x, SREDINA_VRATA + 4 - ovca.y);
    const daljinaVrata = doVrata.length();
    doVrata.normalize();
    if (bjezi) v.add(doVrata.clone().scale(pomoc * brzinaOvce));
    // Izbliza se uspaniči i jurne u stranu, pa se isplati prilaziti polako.
    if (razmak < panika) v.add(new Phaser.Math.Vector2(Math.cos(ovca.kut), Math.sin(ovca.kut)).scale(brzinaOvce));

    for (const druga of this.ovce) {
      if (druga === ovca || druga.uToru) continue;
      const d = new Phaser.Math.Vector2(druga.x - ovca.x, druga.y - ovca.y);
      const daljina = d.length() || 0.1;
      if (daljina < 14) v.subtract(d.scale(((14 - daljina) * 3) / daljina));
      else if (bjezi && daljina < 50) v.add(d.scale(4 / daljina));
    }

    // Uz ogradu skrene, da se ne zaglavi u kutu.
    if (ovca.x < POLJE.lijevo + 12) v.x += 34;
    if (ovca.y < POLJE.gore + 12) v.y += 30;
    if (ovca.y > POLJE.dolje - 12) v.y -= 30;
    // Otvorena vrata privuku ovcu koja im je već blizu.
    if (bjezi && daljinaVrata < vrata.blizina) v.add(doVrata.scale(vrata.privlacnost));
    return v.limit(brzinaOvce * 1.2);
  }

  private mirnoUToru(ovca: Ovca): Phaser.Math.Vector2 {
    ovca.kut += (Math.random() - 0.5) * 0.5;
    const v = new Phaser.Math.Vector2(Math.cos(ovca.kut), Math.sin(ovca.kut)).scale(7);
    for (const druga of this.ovce) {
      if (druga === ovca || !druga.uToru) continue;
      const d = new Phaser.Math.Vector2(druga.x - ovca.x, druga.y - ovca.y);
      const daljina = d.length() || 0.1;
      if (daljina < 13) v.subtract(d.scale(((13 - daljina) * 4) / daljina));
    }
    if (ovca.x < TOR.lijevo + 22) v.x += 20;
    return v;
  }

  private postavi(): void {
    const { x, y } = this.polozaj;
    this.mate.setPosition(Math.round(x), Math.round(y)).setDepth(y);
    uskladiKulen(this.kulen.setDepth(y - 0.1), this.mate, igra.sada.kulen);
    for (const { slika, vx, vy, ...ovca } of this.ovce) {
      slika.setPosition(Math.round(ovca.x), Math.round(ovca.y)).setDepth(ovca.y);
      if (Math.abs(vx) > 4) slika.setFlipX(vx < 0);
      slika.anims.timeScale = Math.min(2.5, Math.hypot(vx, vy) / 20);
    }
  }
}
