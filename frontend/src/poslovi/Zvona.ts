import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { SIRINA } from '../sustavi/ekran';
import { boja, Posao, type Okruzenje } from './Posao';

const PLOCA = { x: 86, y: 30, sirina: 148, visina: 70 };
const LICE = { x: PLOCA.x + 10, y: PLOCA.y + 16 };
const MJERAC = { x: PLOCA.x + 54, sirina: 84, visina: 9 };
const MATE = { x: 160, y: 170 };
/** Svakih nekoliko sekundi doleti pero i škaklja jače. */
const PERO = { svakih: 2.7, prije: 0.8, skaklja: 0.9 };

/** Rijeka: drži nos da ne kihneš, ali ni zraka nema zauvijek. */
export class Zvona extends Posao<'rijeka'> {
  private lice!: Phaser.GameObjects.Image;
  private mate!: Phaser.GameObjects.Sprite;
  private zvona!: Phaser.GameObjects.Image;
  private pero!: Phaser.GameObjects.Image;
  private prsti!: Phaser.GameObjects.Image;
  private mjeraci!: Phaser.GameObjects.Graphics;
  private nos = 0;
  private zrak = 1;
  private bezZraka = false;
  private proslo = 0;
  private trese = 0;

  constructor(okruzenje: Okruzenje) {
    super('rijeka', okruzenje);
  }

  protected pripremi(): void {
    const okvir = this.crtez();
    const { x, y, sirina, visina } = PLOCA;
    okvir.fillStyle(boja(OSNOVNE.obrub)).fillRect(x, y, sirina, visina).fillStyle(boja(OSNOVNE.ploca)).fillRect(x + 1, y + 1, sirina - 2, visina - 2);
    okvir.fillStyle(boja(OSNOVNE.obrub)).fillRect(LICE.x - 1, LICE.y - 1, 34, 34);
    this.lice = this.slika(LICE.x, LICE.y, 'portret-mate', 0);
    this.prsti = this.slika(LICE.x + 12, LICE.y + 13, 'prsti').setVisible(false);
    this.pero = this.slika(0, 0, 'perje').setVisible(false);
    const { nos, zrak } = this.podaci.natpisi;
    this.natpis(MJERAC.x, y + 11, OSNOVNE.krema).setText(nos);
    this.natpis(MJERAC.x, y + 38, OSNOVNE.krema).setText(zrak);
    this.mjeraci = this.crtez();
    this.mate = this.dodajMatu(MATE.x, MATE.y);
    this.zvona = this.slika(MATE.x + 3, MATE.y - 13, 'zvona').setTint(this.svjetlo);
    this.nacrtaj(false);
  }

  /** Ovdje se broje kihanja, pa ih mora biti što manje. */
  protected override uspio(): boolean {
    return this.broj <= this.podaci.cilj;
  }

  protected odigraj(dt: number): void {
    this.trese = Math.max(0, this.trese - dt);
    const nemir = this.trese ? Phaser.Math.Between(-2, 2) : 0;
    this.zvona.x = MATE.x + 3 + nemir;
    if (!this.traje) return;
    this.proslo += dt;
    const { trosi, puni, predah } = this.podaci.zrak;
    const zeli = this.kontrole.drziRadnju || this.scena.input.activePointer.isDown;
    if (this.zrak === 0) this.bezZraka = true;
    else if (this.zrak >= predah) this.bezZraka = false;
    const drzi = zeli && !this.bezZraka;

    const uKrugu = this.proslo % PERO.svakih;
    const skaklja = uKrugu > PERO.prije && uKrugu < PERO.prije + PERO.skaklja && this.proslo > PERO.prije;
    const { smirivanje, perje, skakljanje } = this.podaci;
    this.nos = Phaser.Math.Clamp(this.nos + (drzi ? -smirivanje : skaklja ? perje : skakljanje) * dt, 0, 1);
    this.zrak = Phaser.Math.Clamp(this.zrak + (drzi ? -trosi : puni) * dt, 0, 1);

    // Pero lebdi do nosa, zadrži se i odleti.
    const put = Math.min(1, uKrugu / PERO.prije);
    this.pero.setVisible(uKrugu < PERO.prije + PERO.skaklja);
    this.pero.setPosition(LICE.x + 24 + (1 - put) * 60, LICE.y + 14 - (1 - put) * 22 + Math.round(Math.sin(this.proslo * 14) * 2));
    if (this.nos === 1) this.kihni();
    this.nacrtaj(drzi);
  }

  private kihni(): void {
    this.broj++;
    this.nos = 0;
    this.trese = 0.6;
    this.promasi();
    this.iskoci(SIRINA / 2, MATE.y - 28, this.podaci.natpisi.kihanje, '#ffb3a0');
    if (!this.uspio()) this.zavrsi(false);
  }

  private nacrtaj(drzi: boolean): void {
    const nemir = this.nos > 0.6 ? Phaser.Math.Between(-1, 1) : 0;
    this.lice.setX(LICE.x).setFrame(this.nos > 0.75 && !drzi ? 1 : 0).setTint(this.zrak < 0.35 ? 0xb8b8ff : this.nos > 0.6 ? 0xffb8a8 : 0xffffff);
    this.prsti.setVisible(drzi).setX(LICE.x + 12 + nemir);
    this.mate.setTint(this.svjetlo);
    const mjerac = (y: number, dio: number, hex: string) => {
      const { x, sirina, visina } = MJERAC;
      this.mjeraci.fillStyle(boja(OSNOVNE.obrub)).fillRect(x, y, sirina, visina).fillStyle(boja(OSNOVNE.plocaTamna)).fillRect(x + 1, y + 1, sirina - 2, visina - 2);
      this.mjeraci.fillStyle(boja(hex)).fillRect(x + 1, y + 1, Math.round((sirina - 2) * dio), visina - 2);
    };
    this.mjeraci.clear();
    mjerac(PLOCA.y + 25, this.nos, this.nos > 0.7 ? '#e8392f' : '#ff8a62');
    mjerac(PLOCA.y + 52, this.zrak, this.bezZraka ? '#8f8fd8' : '#6fd0c0');
  }
}
