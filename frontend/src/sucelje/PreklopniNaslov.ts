import Phaser from 'phaser';
import { KADAR_OKRET, PLOCICA, REDOSLIJED } from '../grafika/ploca';
import { manjePokreta } from '../sustavi/ekran';

const RAZMAK = 1;
const TRAJANJE_KADRA = 40;
const kadarSlova = (slovo: string) => Math.max(0, REDOSLIJED.indexOf(slovo));

/** Naslov od preklopnih pločica koje se izvrte do pravog slova, pri otvaranju ili kad se natpis promijeni. */
export class PreklopniNaslov extends Phaser.GameObjects.Container {
  private readonly plocice: Phaser.GameObjects.Image[][];

  /** @param odmah Natpis već stoji, bez okretanja. */
  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    private redovi: string[],
    private readonly stupaca: number,
    odmah = false,
  ) {
    super(scena, x, y);
    scena.add.existing(this);
    const stoji = odmah || manjePokreta();
    this.plocice = redovi.map((red, j) =>
      [...red.padEnd(stupaca)].map((slovo, i) => {
        const cilj = kadarSlova(slovo);
        const plocica = scena.add
          .image(i * (PLOCICA.sirina + RAZMAK), j * (PLOCICA.visina + RAZMAK), 'plocica', stoji ? cilj : 0)
          .setOrigin(0);
        this.add(plocica);
        if (!stoji && cilj !== 0) void this.zavrti(plocica, cilj, 5 + i + j * 3);
        return plocica;
      }),
    );
  }

  /** Novi natpis: okrenu se samo pločice koje se mijenjaju. */
  async okreni(novi: string[]): Promise<void> {
    const stari = this.redovi;
    this.redovi = novi;
    const okreti = novi.flatMap((red, j) =>
      [...red.padEnd(this.stupaca)].flatMap((slovo, i) => {
        if (slovo === (stari[j] ?? '').padEnd(this.stupaca)[i]) return [];
        const plocica = this.plocice[j]![i]!;
        if (!manjePokreta()) return [this.zavrti(plocica, kadarSlova(slovo), 5 + i)];
        plocica.setFrame(kadarSlova(slovo));
        return [];
      }),
    );
    await Promise.all(okreti);
  }

  private zavrti(plocica: Phaser.GameObjects.Image, cilj: number, okretaja: number): Promise<void> {
    let n = 0;
    return new Promise((gotovo) =>
      this.scene.time.addEvent({
        delay: TRAJANJE_KADRA,
        startAt: -150,
        repeat: okretaja * 2,
        callback: () => {
          // Naizmjence slovo i pločica u okretu; zadnji korak je pravo slovo.
          const ostalo = okretaja - n / 2;
          const kadar = n % 2 ? KADAR_OKRET : (cilj - ostalo + REDOSLIJED.length * 4) % REDOSLIJED.length;
          plocica.setFrame(kadar);
          if (n++ === okretaja * 2) gotovo();
        },
      }),
    );
  }
}
