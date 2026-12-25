import Phaser from 'phaser';
import { greskaNadimka, ljestvica, rezultatIz } from '../api/ljestvica';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { PLOCA_POSTAVKI as PLOCA } from '../grafika/registar';
import tekstovi from '../podaci/ljestvica.json';
import { PoljeZaUnos } from '../sucelje/PoljeZaUnos';
import { Popis } from '../sucelje/Popis';
import { izracunajBodove } from '../sustavi/bodovi';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { igra } from '../sustavi/stanje';
import { glazbaMjesta, sviraj } from '../sustavi/zvuk';

const { upis } = tekstovi;

/** Nakon špice igrač može upisati nadimak i poslati rezultat, ili to preskočiti. */
export class Upis extends Phaser.Scene {
  private polje!: PoljeZaUnos;
  private poruka!: Phaser.GameObjects.BitmapText;
  private salje = false;

  constructor() {
    super('Upis');
  }

  create(): void {
    this.salje = false;
    pokaziGumbe([]);
    glazbaMjesta('split');
    this.add.image(0, 0, 'nebo-noc').setOrigin(0);
    for (const sloj of ['more-daleko', 'split-sredina', 'split-tlo']) {
      this.add.image(0, 0, sloj).setOrigin(0).setTint(SVJETLO.noc);
    }

    const x = (SIRINA - PLOCA.sirina) / 2;
    const y = PLOCA.nosac;
    this.add.image(x, 0, 'ploca-postavki').setOrigin(0);
    napisi(this, x + 24, y + 5, upis.naslov, OSNOVNE.zlatna);
    const bodovi = `${izracunajBodove(igra.sada).ukupno}`;
    napisi(this, x + 24, y + 18, upis.bodova.replace('{bodovi}', bodovi), OSNOVNE.krema);
    this.poruka = napisi(this, x + 24, y + 87, upis.uputa, OSNOVNE.plocaTekst)
      .setLineSpacing(-1)
      .setMaxWidth(PLOCA.sirina - 34);

    const stavke = [
      { id: 'posalji', natpis: upis.posalji },
      { id: 'preskoci', natpis: upis.preskoci },
    ];
    const popis = new Popis(this, x + 4, y + 56, PLOCA.sirina - 8, stavke, ({ id }) => {
      if (id === 'posalji') void this.posalji();
      else this.preskoci();
    });
    this.polje = new PoljeZaUnos(this, x + 24, y + 35, PLOCA.sirina - 48, tekstovi.nadimak.do, upis.polje, () =>
      popis.potvrdi(),
    );
    this.input.keyboard!.on('keydown-ESC', (dogadaj: KeyboardEvent) => {
      if (!dogadaj.repeat && preuzmi(dogadaj)) this.preskoci();
    });
  }

  private async posalji(): Promise<void> {
    // Dok jedan upit traje, drugi se ne šalje, da se rezultat ne upiše dvaput.
    if (this.salje) return;
    const nadimak = this.polje.vrijednost;
    const greska = greskaNadimka(nadimak);
    if (greska) {
      this.reci(greska, true);
      return;
    }
    this.salje = true;
    this.reci(upis.salje);
    const odgovor = await ljestvica.posalji(rezultatIz(igra.sada, nadimak));
    this.salje = false;
    // Igrač je u međuvremenu mogao preskočiti.
    if (!this.scene.isActive()) return;
    if (odgovor.vrsta === 'ok') {
      sviraj('uspjeh');
      this.scene.start('Ljestvica', { moj: odgovor.podaci });
    } else {
      this.reci(odgovor.vrsta === 'odbijeno' ? odgovor.greska : upis.nedostupno, true);
    }
  }

  private reci(tekst: string, greska = false): void {
    const hex = greska ? '#ffb3a0' : OSNOVNE.plocaTekst;
    this.poruka.setText(tekst).setTint(Phaser.Display.Color.HexStringToColor(hex).color);
  }

  private preskoci(): void {
    this.scene.start('Izbornik');
  }
}
