import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { OKVIR, POLICA } from '../grafika/vitrina';
import karta from '../podaci/karta.json';
import tekstovi from '../podaci/zbirka.json';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import type { ImeMjesta } from '../sustavi/mjesto';
import { tekstoviMjesta } from '../sustavi/razgovori';
import { ucitajZbirku } from '../sustavi/zbirka';
import { zavrseci } from '../sustavi/zavrsetak';

/** Nešto na što se može stati: suvenir, slika na zidu ili povratak. */
interface Izlozak {
  x: number;
  y: number;
  sirina: number;
  visina: number;
  naslov: string;
  tekst: string;
}

const SMJEROVI: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
};
const POTVRDE = ['Enter', 'Space', 'KeyE'];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const popuni = (predlozak: string, broj: number, ukupno: number) =>
  predlozak.replace('{broj}', String(broj)).replace('{ukupno}', String(ukupno));

/** Mamina vitrina: pronađeni suveniri na policama i otključani završeci na zidu. */
export class Zbirka extends Phaser.Scene {
  private izlosci: Izlozak[] = [];
  private odabran = 0;
  private isticanje!: Phaser.GameObjects.Graphics;
  private natpisNatrag!: Phaser.GameObjects.BitmapText;
  private naslov!: Phaser.GameObjects.BitmapText;
  private tekst!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('Zbirka');
  }

  create(): void {
    pokaziGumbe([]);
    const { suveniri, zavrseci: otkljucani } = ucitajZbirku();
    this.add.image(0, 0, 'soba').setOrigin(0);
    this.add.image(0, 0, 'traka').setOrigin(0);
    napisi(this, 6, 0, tekstovi.naslov, OSNOVNE.zlatna);

    this.izlosci = [];
    const pronadeno = karta.ruta.filter(({ mjesto }) => suveniri.includes(mjesto)).length;
    napisi(this, 6, 67, popuni(tekstovi.suveniri, pronadeno, karta.ruta.length), OSNOVNE.krema);
    karta.ruta.forEach(({ mjesto, naziv }, i) => this.dodajSuvenir(mjesto as ImeMjesta, naziv, i, suveniri.includes(mjesto)));

    const otkljucano = zavrseci.filter(({ id }) => otkljucani.includes(id)).length;
    napisi(this, 6, 15, popuni(tekstovi.zavrseci, otkljucano, zavrseci.length), OSNOVNE.obrub);
    zavrseci.forEach(({ id, naziv, kartica, trag }, i) => {
      const ima = otkljucani.includes(id);
      this.dodajSliku(ima ? id : 'nepoznato', i, {
        naslov: ima ? naziv : tekstovi.prazanOkvir.naslov,
        tekst: ima ? kartica : trag,
      });
    });

    this.natpisNatrag = napisi(this, 0, 0, tekstovi.natrag.natpis, OSNOVNE.krema);
    this.natpisNatrag.x = SIRINA - 8 - this.natpisNatrag.width;
    const { naslov, tekst } = tekstovi.natrag;
    this.dodajIzlozak({ x: this.natpisNatrag.x - 5, y: 1, sirina: this.natpisNatrag.width + 10, visina: 12, naslov, tekst });

    this.isticanje = this.add.graphics();
    this.naslov = napisi(this, 10, 126, '', OSNOVNE.zlatna);
    this.tekst = napisi(this, 10, 139, '', OSNOVNE.krema).setLineSpacing(-1).setMaxWidth(300);
    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => this.naTipku(dogadaj));
    // Prvo se pokaže nešto što je igrač stvarno pronašao, ako takvo postoji.
    this.odaberi(Math.max(0, karta.ruta.findIndex(({ mjesto }) => suveniri.includes(mjesto))));
  }

  private dodajSuvenir(mjesto: ImeMjesta, naziv: string, i: number, ima: boolean): void {
    const x = POLICA.prva + i * POLICA.korak;
    const { slika, naslov, tekst } = tekstoviMjesta(mjesto).tocke.suvenir.poslije[0]!;
    this.add.image(x, POLICA.y, ima ? slika! : 'suvenir-nepoznat').setOrigin(0);
    this.dodajIzlozak({
      x,
      y: POLICA.y,
      sirina: POLICA.velicina,
      visina: POLICA.velicina,
      naslov: ima ? naslov! : tekstovi.praznaPolica.naslov.replace('{mjesto}', naziv),
      tekst: ima ? tekst : tekstovi.praznaPolica.tekst,
    });
  }

  private dodajSliku(ime: string, i: number, opis: Pick<Izlozak, 'naslov' | 'tekst'>): void {
    const { sirina, visina, y } = OKVIR;
    const x = OKVIR.prvi + i * OKVIR.korak;
    this.add.image(x, y, `slika-${ime}`).setOrigin(0);
    this.dodajIzlozak({ x, y, sirina, visina, ...opis });
  }

  private dodajIzlozak(izlozak: Izlozak): void {
    const { x, y, sirina, visina } = izlozak;
    const i = this.izlosci.push(izlozak) - 1;
    const zona = this.add.zone(x, y, sirina, visina).setOrigin(0).setInteractive({ useHandCursor: true });
    zona.on('pointerover', () => this.odaberi(i));
    zona.on('pointerdown', () => {
      this.odaberi(i);
      if (this.jeNatrag(i)) this.natrag();
    });
  }

  /** Povratak je uvijek zadnji dodan. */
  private jeNatrag(i: number): boolean {
    return i === this.izlosci.length - 1;
  }

  private naTipku(dogadaj: KeyboardEvent): void {
    const smjer = SMJEROVI[dogadaj.code];
    const potvrda = POTVRDE.includes(dogadaj.code) && !dogadaj.repeat;
    const izlaz = dogadaj.code === 'Escape' && !dogadaj.repeat;
    if ((!smjer && !potvrda && !izlaz) || !preuzmi(dogadaj)) return;
    if (smjer) this.pomakni(...smjer);
    else if (izlaz || this.jeNatrag(this.odabran)) this.natrag();
  }

  /** Najbliži izložak u zadanom smjeru; onaj u istom redu ima prednost. */
  private pomakni(dx: number, dy: number): void {
    const sredina = ({ x, y, sirina, visina }: Izlozak) => [x + sirina / 2, y + visina / 2] as const;
    const [odX, odY] = sredina(this.izlosci[this.odabran]!);
    let najbolji = this.odabran;
    let najmanje = Infinity;
    this.izlosci.forEach((izlozak, i) => {
      const [x, y] = sredina(izlozak);
      const naprijed = (x - odX) * dx + (y - odY) * dy;
      const ustranu = Math.abs((x - odX) * dy) + Math.abs((y - odY) * dx);
      const udaljenost = naprijed + ustranu * 3;
      if (naprijed < 4 || udaljenost >= najmanje) return;
      [najbolji, najmanje] = [i, udaljenost];
    });
    this.odaberi(najbolji);
  }

  private odaberi(i: number): void {
    this.odabran = i;
    const { x, y, sirina, visina, naslov, tekst } = this.izlosci[i]!;
    const natrag = this.jeNatrag(i);
    this.natpisNatrag.setTint(boja(natrag ? OSNOVNE.obrub : OSNOVNE.krema));
    this.isticanje.clear().fillStyle(boja(OSNOVNE.zlatna));
    if (natrag) {
      this.isticanje.fillRect(x, y, sirina, visina);
      this.children.bringToTop(this.natpisNatrag);
    } else {
      // Zlatni rub debljine dva piksela oko slike
      for (const [rx, ry, w, h] of [
        [x - 2, y - 2, sirina + 4, 2],
        [x - 2, y + visina, sirina + 4, 2],
        [x - 2, y, 2, visina],
        [x + sirina, y, 2, visina],
      ] as const) {
        this.isticanje.fillRect(rx, ry, w, h);
      }
    }
    this.naslov.setText(naslov);
    this.tekst.setText(tekst);
  }

  private natrag(): void {
    this.scene.start('Izbornik');
  }
}
