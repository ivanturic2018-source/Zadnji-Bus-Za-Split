import Phaser from 'phaser';
import type { ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { uskladiKulen } from './likovi';
import type { Vozilo } from './Vozilo';

/** Kadar u kojem Mate drži oči zatvorene. */
const KADAR_ZMIRI = 1;

interface Raspored {
  /** Slika s prozirnim prozorima; likovi stoje iza nje. */
  slika: string;
  vozac: ImeLika;
  /** Vodoravna mjesta, u pikselima od donjeg lijevog kuta. */
  vozacX: number;
  mateX: number;
  /** Visina na kojoj su noge putnika, skrivene iza karoserije. */
  putniciY: number;
  /** Suvozač, ako ga ima. */
  uz?: { lik: ImeLika; x: number };
  jozo: { x: number; y: number };
}

export const RASPOREDI = {
  auto: { slika: 'auto', vozac: 'dario', vozacX: 45, mateX: 27, putniciY: -6, jozo: { x: 32, y: -33 } },
  kamion: { slika: 'kamion', vozac: 'djuro', vozacX: 133, mateX: 118, putniciY: -31, jozo: { x: 50, y: -56 } },
  kombi: { slika: 'kombi', vozac: 'stef', vozacX: 85, mateX: 63, putniciY: -17, jozo: { x: 30, y: -49 } },
  pcelar: {
    slika: 'kombi-pcelar',
    vozac: 'joso',
    vozacX: 90,
    mateX: 76,
    putniciY: -20,
    jozo: { x: 34, y: -39 },
  },
  terenac: { slika: 'terenac', vozac: 'manda', vozacX: 48, mateX: 25, putniciY: -13, jozo: { x: 30, y: -39 } },
  kamper: {
    slika: 'kamper',
    vozac: 'klaus',
    vozacX: 88,
    mateX: 62,
    putniciY: -16,
    uz: { lik: 'helga', x: 79 },
    jozo: { x: 40, y: -59 },
  },
  brod: { slika: 'brod', vozac: 'sime', vozacX: 85, mateX: 52, putniciY: -19, jozo: { x: 111, y: -27 } },
} satisfies Record<string, Raspored>;

/** Auto ili kamion: vozač i Mate vide se kroz prozor, a Jozo je na krovu. */
export class ZatvorenoVozilo extends Phaser.GameObjects.Container implements Vozilo {
  private readonly tijelo: Phaser.GameObjects.Container;
  private readonly mate: Phaser.GameObjects.Sprite;
  private readonly kulen: Phaser.GameObjects.Image;
  private readonly jozo: Phaser.GameObjects.Sprite;
  private vrijeme = 0;

  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    svjetlo: number,
    private readonly raspored: Raspored,
  ) {
    super(scena, x, y);
    scena.add.existing(this);

    const { slika, vozac, vozacX, mateX, putniciY, uz, jozo } = raspored;
    const likovi = [...(uz ? [uz] : []), { lik: vozac, x: vozacX }].map(({ lik, x: likX }) =>
      scena.add.sprite(likX, putniciY, `lik-${lik}`).setOrigin(0.5, 1).play(`${lik}-stoji`),
    );
    this.mate = scena.add.sprite(mateX, putniciY, 'mate', 0).setOrigin(0.5, 1);
    this.kulen = scena.add.image(0, 0, 'kulen-ruksak');
    this.jozo = scena.add.sprite(jozo.x, jozo.y, 'jozo', 0).setOrigin(0.5, 1);
    const karoserija = scena.add.image(0, 0, slika).setOrigin(0, 1);
    this.tijelo = scena.add.container(0, 0, [this.kulen, this.mate, ...likovi, karoserija, this.jozo]);
    this.tijelo.each((dio: Phaser.GameObjects.Image) => dio.setTint(svjetlo));
    this.add(this.tijelo);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  gdje(tko: ImeLika): number | undefined {
    const { vozac, vozacX, mateX, uz } = this.raspored;
    const mjesto = tko === 'mate' ? mateX : tko === vozac ? vozacX : tko === uz?.lik ? uz.x : undefined;
    return mjesto === undefined ? undefined : this.x + mjesto - this.scene.cameras.main.scrollX;
  }

  uspavajMatu(): void {
    this.mate.setFrame(KADAR_ZMIRI);
  }

  bezPutnika(): this {
    for (const dio of [this.mate, this.kulen, this.jozo]) dio.setVisible(false);
    return this;
  }

  osvjezi(dt: number): void {
    this.vrijeme += dt;
    this.tijelo.y = this.vrijeme % 0.36 < 0.08 ? -1 : 0;
    if (this.mate.visible) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }
}
