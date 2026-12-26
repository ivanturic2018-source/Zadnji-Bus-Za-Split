import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { PLOCA_NASTAVKA as PLOCA } from '../grafika/registar';
import podaci from '../podaci/poziv.json';
import zavrsetak from '../podaci/zavrseci.json';
import { ponudi } from '../sucelje/ponudi';
import { PreklopniNaslov } from '../sucelje/PreklopniNaslov';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom, pokaziGumbe } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { slovaUSekundi } from '../sustavi/postavke';
import type { Redak } from '../sustavi/razgovori';
import type { PodaciPozornice } from '../sustavi/zavrsetak';
import { glazba, glazbaMjesta, sviraj } from '../sustavi/zvuk';
import { Prica } from './Prica';

const { kadrovi, naslov } = podaci;
const { kraj } = zavrsetak.spica;
/** Prostor za tekst na pismu. */
const LIST = { x: 60, y: 48, sirina: 196 };
const LISCA = 7;

interface Prozor {
  x: number;
  y: number;
  sirina: number;
  visina: number;
}

interface Kadar {
  mjesto: string;
  pozornica: object;
  kulen?: { x: number; y: number };
  prozor?: Prozor;
}

const redci = (r: object[]) => r as Redak[];

/** Pet mjeseci nakon svadbe: drugi kulen dobije poziv u Dublin, a zatim slijedi kartica "Kraj". */
export class Poziv extends Prica {
  /** Kulen je u ruksaku tek kad se spakira. */
  private spakiran = false;
  private kulenVisi?: Phaser.GameObjects.Image;
  private lisce: { slika: Phaser.GameObjects.Rectangle; brzina: number; pomak: number }[] = [];
  private prozor?: Prozor;
  private proslo = 0;
  /** Otvoreno pismo, koje se ispisuje slovo po slovo. */
  private list?: { natpis: Phaser.GameObjects.BitmapText; cijeli: string; ispisano: number; dalje: Phaser.GameObjects.Image; gotovo: () => void };
  private preskakanje: Phaser.GameObjects.GameObject[] = [];
  /** Prikazana je kartica "Kraj", pa Esc više ne preskače nego otvara pauzu. */
  private naKraju = false;

  constructor() {
    super('Poziv');
  }

  /** @param ulaz `samoKraj`: scena je preskočena, pa odmah dolazi zadnji natpis. */
  create({ samoKraj = false }: { samoKraj?: boolean }): void {
    this.pripremiKontrole();
    pokaziGumbe([]);
    this.naKraju = false;
    this.spakiran = false;
    this.list = undefined;
    this.proslo = 0;
    this.input.on('pointerdown', () => this.listaj());
    void (samoKraj ? this.pokaziKraj(true) : this.odigraj());
  }

  override update(vrijeme: number, delta: number): void {
    super.update(vrijeme, delta);
    const dt = Math.min(delta, 50) / 1000;
    this.proslo += dt;
    this.pusi(dt);
    this.pisi(dt);
  }

  protected override prekid(): boolean {
    if (this.naKraju) return super.prekid();
    if (this.kontrole.izlaz()) this.preskoci();
    return false;
  }

  protected override naRadnju(): void {
    super.naRadnju();
    this.listaj();
  }

  protected override kulenURuksaku(): number {
    return this.spakiran ? 100 : 0;
  }

  /** Scena se pokrene ispočetka, pa ništa od započetog ne nastavi svirati ni govoriti. */
  private preskoci(): void {
    this.naKraju = true;
    this.scene.restart({ samoKraj: true });
  }

  /* ---------- Tijek ---------- */

  private async odigraj(): Promise<void> {
    const { kuhinja, pismo, mobitel, kava, odlazak } = kadrovi;
    glazbaMjesta('split');
    this.prizor(kuhinja, podaci.natpis);
    await cekaj(this, 2200);
    await this.tama.razvedri();
    this.jozo.setFrame(0);
    await this.razgovor.prikazi(redci(kuhinja.redci));

    sviraj('zvono');
    this.jozo.setFrame(2);
    await cekaj(this, 1100);
    const omotnica = await this.uleti(pismo.omotnica);
    this.jozo.setFrame(0);
    await this.razgovor.prikazi(redci(pismo.prije));
    omotnica.destroy();
    await this.otvoriPismo(pismo.list);
    await this.razgovor.prikazi(redci(pismo.poslije));

    sviraj('mobitel');
    const uz = this.add.image(this.mate.x + 6, this.mate.y - 20, 'mobitel').setOrigin(0).setDepth(this.mate.y + 1);
    await cekaj(this, 900);
    await this.razgovor.prikazi(redci(mobitel.redci));
    uz.destroy();
    await this.tama.zatamni();

    this.prizor(kava);
    await cekaj(this, 500);
    await this.razgovor.prikazi(redci(kava.redci));
    await this.tama.zatamni();

    this.prizor(odlazak);
    await this.spakiraj(odlazak.kutija);
    await this.razgovor.prikazi(redci(odlazak.redci));
    await cekaj(this, 400);
    await this.tama.zatamni();
    await this.pokaziKraj(false);
  }

  /** Slaže idući kadar; stari se u mraku ukloni. */
  private prizor({ mjesto, pozornica, kulen, prozor }: Kadar, natpis = ''): void {
    this.ocisti();
    this.slozi(pozornica as PodaciPozornice);
    if (kulen) {
      this.kulenVisi = this.add.image(kulen.x, kulen.y, 'kulen-visi').setOrigin(0.5, 0).setDepth(20);
      this.add.image(kulen.x, kulen.y + 4, 'ne-dirati').setOrigin(0.5, 0).setDepth(21);
    }
    this.prozor = prozor;
    if (prozor && !manjePokreta()) {
      this.lisce = Array.from({ length: LISCA }, (_, i) => ({
        slika: this.add.rectangle(0, 0, 2, 1, i % 2 ? 0xe9b84a : 0xb9653f).setOrigin(0).setDepth(1),
        brzina: 70 + ((i * 37) % 50),
        pomak: i * 23,
      }));
    }
    this.add.image(0, 0, 'traka').setOrigin(0).setDepth(520);
    napisi(this, 6, 0, mjesto, OSNOVNE.zlatna).setDepth(521);
    this.tama = new Zatamnjenje(this, true, natpis);
    this.dodajPreskakanje();
  }

  private ocisti(): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.kulenVisi = undefined;
    this.lisce = [];
    this.prozor = undefined;
  }

  private dodajPreskakanje(): void {
    const natpis = napisi(this, 0, 0, igraSeDodirom() ? podaci.preskociDodir : podaci.preskoci, OSNOVNE.plocaTekst).setDepth(521);
    natpis.x = SIRINA - 6 - natpis.width;
    // Polje je veće od natpisa, da ga prst lako pogodi.
    const polje = this.add.zone(natpis.x - 12, 0, natpis.width + 18, 20).setOrigin(0).setDepth(522);
    polje.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.preskoci());
    this.preskakanje = [natpis, polje];
  }

  /* ---------- Kuhinja ---------- */

  /** Bura nosi lišće ispred prozora, a kulen se od propuha jedva njiše. */
  private pusi(dt: number): void {
    if (this.kulenVisi?.active && !manjePokreta() && !this.tweens.isTweening(this.kulenVisi)) {
      this.kulenVisi.setAngle(0).setX(kadrovi.kuhinja.kulen.x + Math.round(Math.sin(this.proslo * 1.3) * 0.8));
    }
    if (!this.prozor) return;
    const { x, y, sirina, visina } = this.prozor;
    for (const list of this.lisce) {
      list.pomak = (list.pomak + list.brzina * dt) % (sirina - 2);
      const visinaLeta = (list.brzina * 7 + Math.sin(this.proslo * 5 + list.brzina) * 4 + list.pomak * 0.15) % (visina - 1);
      list.slika.setPosition(Math.round(x + list.pomak), Math.round(y + Math.abs(visinaLeta)));
    }
  }

  /** Omotnica izleti kroz otvor za poštu i u luku sleti pred Matu. */
  private async uleti({ od, do: kamo }: { od: { x: number; y: number }; do: { x: number; y: number } }): Promise<Phaser.GameObjects.Image> {
    const omotnica = this.add.image(od.x, od.y, 'omotnica').setDepth(180);
    this.tweens.add({ targets: omotnica, x: kamo.x, duration: 800 });
    await this.klizi({ targets: omotnica, y: od.y - 18, duration: 260, ease: 'Quad.easeOut' });
    await this.klizi({ targets: omotnica, y: kamo.y, duration: 540, ease: 'Quad.easeIn' });
    sviraj('korak', 1.6);
    await cekaj(this, 400);
    return omotnica;
  }

  private async otvoriPismo(tekst: string): Promise<void> {
    await this.tama.zatamni();
    const papir = this.add.image(0, 0, 'pismo').setOrigin(0).setDepth(480);
    const natpis = napisi(this, LIST.x, LIST.y, tekst, OSNOVNE.obrub).setDepth(481).setLineSpacing(2).setMaxWidth(LIST.sirina);
    const cijeli = natpis.getTextBounds().wrappedText;
    natpis.setMaxWidth(0).setText('');
    const dalje = this.add.image(SIRINA / 2, 150, 'dalje').setDepth(481).setTint(Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color).setVisible(false);
    await this.tama.razvedri();
    await new Promise<void>((gotovo) => (this.list = { natpis, cijeli, ispisano: 0, dalje, gotovo }));
    this.list = undefined;
    await this.tama.zatamni();
    for (const dio of [papir, natpis, dalje]) dio.destroy();
    await this.tama.razvedri();
  }

  private pisi(dt: number): void {
    const { list } = this;
    if (!list || list.ispisano >= list.cijeli.length) return;
    list.ispisano = Math.min(list.cijeli.length, list.ispisano + slovaUSekundi() * dt);
    list.natpis.setText(list.cijeli.slice(0, Math.floor(list.ispisano)));
    list.dalje.setVisible(list.ispisano === list.cijeli.length);
  }

  /** Prvi pritisak ispiše cijelo pismo, drugi ga zatvori. */
  private listaj(): void {
    const { list } = this;
    if (!list) return;
    if (list.ispisano >= list.cijeli.length) {
      list.gotovo();
      return;
    }
    list.ispisano = list.cijeli.length;
    list.natpis.setText(list.cijeli);
    list.dalje.setVisible(true);
  }

  /** Kulen u ruksak, Jozina putovnica na sunce, a mama straga puni kutiju i vadi svoju. */
  private async spakiraj(kutija: { x: number; y: number }): Promise<void> {
    const rucak = this.add.image(kutija.x, kutija.y, 'kutija', 0).setOrigin(0.5, 1).setDepth(158);
    await cekaj(this, 700);
    this.mate.setFlipX(false);
    await this.klizi({ targets: this.kulenVisi!, x: this.mate.x - 6, y: this.mate.y - 46, scale: 0.4, duration: 520, ease: 'Quad.easeIn' });
    this.kulenVisi!.setVisible(false);
    this.spakiran = true;
    sviraj('korak', 0.7);
    await cekaj(this, 500);

    const { x, y } = this.jozo;
    this.jozo.setFrame(3);
    await this.izvadiPutovnicu(x + 12, y - 8);
    this.jozo.setFrame(0);
    await cekaj(this, 500);

    for (const kadar of [1, 2]) {
      rucak.setFrame(kadar);
      sviraj('korak', 1.3 + kadar * 0.2);
      await cekaj(this, 420);
    }
    const mama = this.gdje('mama')!;
    const njezina = await this.izvadiPutovnicu(mama + 12, 146);
    await cekaj(this, 600);
    // Mate se okrene prema njoj, a putovnica nestane iza leđa.
    this.mate.play('mate-stoji');
    this.okreni('mama', true);
    await this.klizi({ targets: njezina, x: mama + 4, alpha: 0, duration: 200 });
  }

  private async izvadiPutovnicu(x: number, y: number): Promise<Phaser.GameObjects.Image> {
    const putovnica = this.add.image(x, y + 6, 'putovnica').setDepth(181).setAlpha(0);
    await this.klizi({ targets: putovnica, y, alpha: 1, duration: 240, ease: 'Back.easeOut' });
    sviraj('pogodak');
    return putovnica;
  }

  private klizi(prijelaz: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((gotovo) => this.tweens.add({ ...prijelaz, onComplete: () => gotovo() }));
  }

  /* ---------- Zadnji natpis i kartica "Kraj" ---------- */

  /** @param odmah Bez okretanja i aviona, kad je scena preskočena. */
  private async pokaziKraj(odmah: boolean): Promise<void> {
    this.ocisti();
    this.razgovor = this.napraviRazgovor();
    this.add.image(0, 0, 'nebo-noc').setOrigin(0);
    this.add.image(0, 0, 'more-daleko').setOrigin(0).setTint(0x8f8fd8);
    const x = (SIRINA - PLOCA.sirina) / 2;
    this.add.image(x, 0, 'ploca-nastavka').setOrigin(0).setDepth(10);
    const ploca = new PreklopniNaslov(this, x + 14, PLOCA.nosac + 7, [odmah ? naslov.poslije : naslov.prije], naslov.prije.length, true).setDepth(11);
    const natpis = napisi(this, SIRINA / 2, PLOCA.nosac + 29, naslov.natpis, OSNOVNE.krema)
      .setOrigin(0.5, 0)
      .setCenterAlign()
      .setLineSpacing(1)
      .setDepth(11)
      .setVisible(odmah);
    this.tama = new Zatamnjenje(this, true);

    if (!odmah) {
      this.dodajPreskakanje();
      glazba(null);
      await cekaj(this, 1300);
      this.proleti();
      await cekaj(this, 1100);
      const okreceSe = ploca.okreni([naslov.poslije]);
      for (let i = 0; i < 5; i++) this.time.delayedCall(i * 150, () => sviraj('korak', 1.7));
      await okreceSe;
      await cekaj(this, 300);
      natpis.setVisible(true);
      await cekaj(this, 2400);
    }
    glazbaMjesta('split');
    await this.pokaziKarticu();
  }

  /** Zadnji let u bojama zadnjeg busa. */
  private proleti(): void {
    sviraj('avion');
    const avion = this.add.sprite(-90, 74, 'avion').setOrigin(0).setDepth(9).play('avion-leti');
    this.tweens.add({ targets: avion, x: SIRINA + 20, y: 22, duration: 3600, ease: 'Sine.easeIn', onComplete: () => avion.destroy() });
  }

  private async pokaziKarticu(): Promise<void> {
    this.naKraju = true;
    for (const dio of this.preskakanje.splice(0)) dio.destroy();
    this.kontrole.otpusti();
    const adresa = podaci.nastavakAdresa;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: kraj.naslov,
      // Treći redak stane samo bez teksta.
      tekst: adresa ? undefined : kraj.tekst,
      bezGumba: true,
      mogucnosti: [
        ...(adresa ? [{ id: 'nastavak', natpis: podaci.nastavak } as const] : []),
        { id: 'upis', natpis: kraj.upis },
        { id: 'izbornik', natpis: kraj.gumb },
      ],
    });
    await this.tama.zatamni();
    if (odabir === 'nastavak') window.location.assign(adresa);
    else this.scene.start(odabir === 'upis' ? 'Upis' : 'Izbornik');
  }
}
