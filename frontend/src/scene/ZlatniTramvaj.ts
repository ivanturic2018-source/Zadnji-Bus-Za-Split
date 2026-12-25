import Phaser from 'phaser';
import { uskladiKulen } from '../grafika/likovi';
import { SVJETLO } from '../grafika/palete';
import { TRAMVAJ_ZLATNI, VRATA_ZLATNOG } from '../grafika/varazdin';
import varazdin from '../podaci/varazdin.json';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { Redak } from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, zapamti } from '../sustavi/tajna';
import { dodajKorake, glazbaMjesta, sviraj } from '../sustavi/zvuk';

const { tramvaj: t } = varazdin;
/** Stanica je spuštena, da okvir razgovora ne sakrije što na tramvaju piše. */
const SPUST = 28;
const TRACNICE = 112 + SPUST;
const PERON = 168;
const STAJE_NA = 70;
const MATE_X = 96;
const JOZO_X = MATE_X - 24;

/** Zagrebačka stanica u gluho doba: ovamo dolazi i ovamo vraća tramvaj broj 0. */
export class ZlatniTramvaj extends Phaser.Scene {
  private kontrole!: Kontrole;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private tramvaj!: Phaser.GameObjects.Sprite;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;

  constructor() {
    super('ZlatniTramvaj');
  }

  create({ smjer }: { smjer: 'odlazak' | 'povratak' }): void {
    const odlazak = smjer === 'odlazak';
    this.kontrole = new Kontrole(this);
    glazbaMjesta('zagreb');
    // U ovaj tramvaj ulazi se samo noću, ma kad Mate stigao na stanicu.
    const svjetlo = SVJETLO.noc;
    this.add.image(0, 0, 'nebo-noc').setOrigin(0);
    this.add.image(-60, SPUST - 46, 'zagreb-sredina').setOrigin(0).setTint(svjetlo);
    this.add.image(0, SPUST, 'stanica').setOrigin(0).setTint(svjetlo);
    this.tramvaj = this.add
      .sprite(odlazak ? -TRAMVAJ_ZLATNI.sirina - 20 : STAJE_NA, TRACNICE, 'tramvaj-zlatni', odlazak ? 0 : 1)
      .setOrigin(0, 1);

    this.jozo = this.add.sprite(JOZO_X, PERON + 4, 'jozo').setOrigin(0.5, 1).setDepth(PERON + 4);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(PERON).setTint(svjetlo);
    this.mate = this.add.sprite(MATE_X, PERON, 'mate').setOrigin(0.5, 1).setDepth(PERON).setTint(svjetlo).play('mate-stoji');
    dodajKorake(this.mate);
    if (!odlazak) this.add.sprite(188, PERON, 'lik-bozo').setOrigin(0.5, 1).setFlipX(true).setTint(svjetlo).setDepth(PERON).play('bozo-stoji');

    this.razgovor = new OkvirRazgovora(this, (tko) => (tko === 'mate' ? this.mate.x : tko === 'bozo' ? 188 : undefined));
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    void (odlazak ? this.dodi() : this.vrati());
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    this.razgovor.osvjezi(Math.min(delta, 50));
    if (this.mate.visible) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  private async dodi(): Promise<void> {
    await cekaj(this, 900);
    sviraj('mobitel');
    await this.klizi(this.tramvaj, STAJE_NA, 2600, 'Quad.easeOut');
    this.tramvaj.setFrame(1);
    await cekaj(this, 400);
    const vrata = STAJE_NA + VRATA_ZLATNOG[0]!;
    await this.razgovor.prikazi(t.dolazi.slice(0, 2) as Redak[]);
    this.jozo.setVisible(false);
    await this.razgovor.prikazi(t.dolazi.slice(2) as Redak[]);

    const odabir = await ponudi(this, this.kontrole, {
      naslov: t.pitanje,
      mogucnosti: [
        { id: 'udi', natpis: t.udi },
        { id: 'odbij', natpis: t.odbij },
      ],
    });
    if (odabir === 'odbij') {
      this.jozo.setVisible(true);
      this.tramvaj.setFrame(0);
      void this.klizi(this.tramvaj, SIRINA + 30, 2400, 'Quad.easeIn');
      await this.razgovor.prikazi(t.odbijen as Redak[]);
      await this.nastaviPut();
      return;
    }

    zapamti('usao');
    spremiIgru({ mjesto: 'zagreb', gotovaMiniIgra: true, stanje: igra.sada });
    this.mate.play('mate-hoda');
    await this.klizi(this.mate, vrata, 700, 'Linear', TRACNICE + 2);
    this.mate.setVisible(false);
    this.kulen.setVisible(false);
    this.tramvaj.setFrame(0);
    await this.klizi(this.tramvaj, SIRINA + 30, 2200, 'Quad.easeIn');
    await this.tama.zatamni(t.put);
    await cekaj(this, 4200);
    this.tama.opisi('');
    this.scene.start('Varazdin', { stize: true });
  }

  private async vrati(): Promise<void> {
    await cekaj(this, 900);
    this.tramvaj.setFrame(0);
    void this.klizi(this.tramvaj, SIRINA + 30, 2600, 'Quad.easeIn');
    await cekaj(this, 1200);
    await this.razgovor.prikazi(t.bozo as Redak[]);
    await this.nastaviPut();
  }

  private async nastaviPut(): Promise<void> {
    // Tko je bio u Varaždinu to je već zabilježio; tko je odbio tramvaj, drugi put ga neće vidjeti.
    if (!ima('usao')) zapamti('odbio');
    spremiIgru({ mjesto: 'zagreb', gotovaMiniIgra: true, stanje: igra.sada });
    await this.tama.zatamni();
    this.scene.start('Karta', { iz: 'zagreb' });
  }

  private klizi(targets: Phaser.GameObjects.Sprite, x: number, duration: number, ease: string, y = targets.y): Promise<void> {
    return new Promise((gotovo) => this.tweens.add({ targets, x, y, duration, ease, onComplete: () => gotovo() }));
  }
}
