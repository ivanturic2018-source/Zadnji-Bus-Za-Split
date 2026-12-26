import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { napraviVozilo } from '../grafika/napraviVozilo';
import type { Vozilo } from '../grafika/Vozilo';
import { Zaprega } from '../grafika/Zaprega';
import { kljucMiniIgre, type ImeMiniIgre } from '../miniigre/MiniIgra';
import tekstoviPoslova from '../podaci/poslovi.json';
import pravila from '../podaci/pravila.json';
import varazdin from '../podaci/varazdin.json';
import type { Posao } from '../poslovi/Posao';
import { napraviPosao } from '../poslovi/poslovi';
import { DUBINA } from '../sucelje/dubine';
import { Kisa } from '../sucelje/Kisa';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { opisUcinka, ponudi } from '../sucelje/ponudi';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom, pokaziGumbe, prikazaniGumbi } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { Prizor, podaciMjesta, type ImeMjesta, type PodaciMjesta } from '../sustavi/mjesto';
import { postavke } from '../sustavi/postavke';
import { nedostaje, ucinak, zbroji, type Nacin, type Ucinak } from '../sustavi/pravila';
import {
  opciTekstovi,
  razgovorS,
  tekstoviMjesta,
  type GlavniRazgovor,
  type ImeLika,
  type Redak,
  type SporedniRazgovor,
  type TekstoviMjesta,
} from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, imaKnjigu, pozdrava, zapamti } from '../sustavi/tajna';
import { PORUKA_O_ROKU, trajanje } from '../sustavi/vrijeme';
import { dodajUZbirku } from '../sustavi/zbirka';
import { dodajKorake, glazbaMjesta, sviraj } from '../sustavi/zvuk';

const BRZINA_HODA = pravila.hodanje.hod;
const BRZINA_TRKA = pravila.hodanje.trk;
/** Mate ostaje barem ovoliko udaljen od ruba mape. */
const RUB = 10;
/** Koliko blizu treba stati da bi se moglo nešto učiniti. */
const DOSEG = 22;
const RAZMAK_U_RAZGOVORU = 14;
/** Uputa pri dnu ekrana; na mobitelu je pomaknuta, da je ne prekriju gumbi za hodanje. */
const UPUTA_X = { tipke: 10, dodir: 64 };

interface Ulaz {
  ime: ImeMjesta;
  /** Bus odlazi pred nosom, a Mate dotrči prekasno. */
  uvod?: boolean;
  /** Nastavak usred mjesta: Mate stoji ovdje, bez uvoda i dolaska. */
  x?: number;
}

interface Osoba {
  lik: ImeLika;
  slika: Phaser.GameObjects.Sprite;
}

/** Lik ili stvar uz koju Mate može nešto učiniti pritiskom na E. */
interface Meta {
  x: number;
  /** Visina na kojoj stoji oblačić. */
  vrh: number;
  uputa: string;
  cijena: string;
  radnja: () => Promise<void>;
}

interface Kokos {
  slika: Phaser.GameObjects.Sprite;
  /** Dokad bježi, u milisekundama scene. */
  bjeziDo: number;
  smjer: number;
}

/** Jedno mjesto: hodanje, razgovori, glavni problem i polazak. */
export class Mjesto extends Phaser.Scene {
  private ime!: ImeMjesta;
  private mjesto!: PodaciMjesta;
  private tekstovi!: TekstoviMjesta;
  private kontrole!: Kontrole;
  private prizor!: Prizor;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private kisa?: Kisa;
  /** Matine noge naopako, vide se samo iznad lokve. */
  private odraz?: Phaser.GameObjects.Image;
  private sjaj?: Phaser.GameObjects.Sprite;
  private osobe: Osoba[] = [];
  private kokosi: Kokos[] = [];
  private uputa!: Phaser.GameObjects.BitmapText;
  private podloga?: Phaser.GameObjects.Rectangle;
  private oblacic!: Phaser.GameObjects.Image;
  private uvod?: { bus: Phaser.GameObjects.Sprite; brzina: number; stao: boolean };
  private polazak?: { zaprega: Zaprega; brzina: number; vozi: boolean };
  /** Vozilo kojim je Mate stigao, dok ne ode s ekrana. */
  private dostava?: Vozilo;
  /** Bus koji čeka da mu Mate priđe pa da ode. */
  private bus?: Phaser.GameObjects.Sprite;
  /** Kratka igra dok Mate radi sitan posao. */
  private posao?: { igra: Posao; odX: number };
  /** Točan položaj; lik se crta na cijelim pikselima. */
  private x = 0;
  /** Traje razgovor ili neka radnja, pa Mate ne može hodati. */
  private zauzet = false;
  /** Koliko dugo je Mate već hodao, u sekundama; nakon toga početna uputa nestaje. */
  private hodao = 0;

  constructor() {
    super('Mjesto');
  }

  create({ ime, uvod, x: nastavak }: Ulaz): void {
    this.ime = ime;
    this.mjesto = podaciMjesta(ime);
    this.tekstovi = tekstoviMjesta(ime);
    this.kontrole = new Kontrole(this, ['lijevo', 'desno', 'trk', 'radnja']);
    this.zauzet = false;
    this.hodao = 0;
    this.uvod = undefined;
    this.polazak = undefined;
    this.dostava = undefined;
    this.posao = undefined;
    glazbaMjesta(ime);
    if (nastavak === undefined) spremiIgru({ mjesto: ime, gotovaMiniIgra: false, stanje: igra.sada });

    this.prizor = new Prizor(this, this.ime, igra.sada.minute);
    this.cameras.main.setBounds(0, 0, this.mjesto.sirina, VISINA);

    const { bus, tlo, pocetakX } = this.mjesto;
    this.dodajZivotinje();
    this.osobe = this.mjesto.likovi.map(({ lik, x, y = tlo - 1, doKoljena }) => {
      const slika = this.add.sprite(x, y, `lik-${lik}`).setOrigin(0.5, 1).setDepth(y);
      this.prizor.dodaj(slika).play(`${lik}-stoji`);
      if (doKoljena) slika.setCrop(0, 0, 16, 19);
      return { lik: lik as ImeLika, slika };
    });
    this.dodajSuvenir();
    this.dodajBus();
    if (igra.obavljeno(ime, 'posao')) this.prizor.sakrij(this.mjesto.tocke.posaoSlika);
    if (ime in igra.sada.odluke) this.prizor.sakrij(...(this.mjesto.sakrijKadRijeseno ?? []));

    this.x = uvod ? -14 : Phaser.Math.Clamp(nastavak ?? pocetakX, RUB, this.mjesto.sirina - RUB);
    this.kulen = this.prizor.dodaj(this.add.image(0, 0, 'kulen-ruksak').setDepth(tlo));
    this.mate = this.prizor.dodaj(this.add.sprite(this.x, tlo, 'mate').setOrigin(0.5, 1).setDepth(tlo));
    dodajKorake(this.mate);

    const { kisa, lokve } = this.mjesto;
    this.kisa = kisa ? new Kisa(this, DUBINA.oznake - 10) : undefined;
    this.odraz = lokve
      ? this.add.image(0, tlo + 5, 'mate').setOrigin(0.5, 0).setFlipY(true).setAlpha(0.4).setTint(0x9fb6d0).setDepth(1)
      : undefined;
    this.dodajSucelje(!uvod);

    if (uvod && bus) {
      const slika = this.add.sprite(bus.x, bus.y, 'bus').setOrigin(0, 1).setDepth(bus.y);
      slika.play('bus-mase');
      this.uvod = { bus: slika, brzina: 0, stao: false };
      this.mate.play('mate-trci');
    } else {
      this.mate.play('mate-stoji');
      if (this.mjesto.dolazak && nastavak === undefined) void this.zauzmi(() => this.stigni());
    }
  }

  override update(vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    // Nakon povratka iz druge kartice delta zna biti golema.
    const dt = Math.min(delta, 50) / 1000;

    if (this.uvod) this.odigrajUvod(dt);
    else if (this.posao) this.radi(dt);
    else if (this.zauzet) this.vodiRazgovor(dt);
    else this.hodaj(dt);

    if (this.polazak) this.vozi(dt);
    this.dostava?.osvjezi(dt);
    this.kisa?.osvjezi(dt);
    this.postaviMatu();
    for (const { slika } of this.osobe) slika.setFlipX(this.x < slika.x);
    this.jozo.setFlipX(this.x < this.jozo.x);
    this.pomakniKokosi(vrijeme, dt);
  }

  /* ---------- Postavljanje scene ---------- */

  private dodajZivotinje(): void {
    const { jozo, kokosi } = this.mjesto;
    this.jozo = this.prizor.dodaj(this.add.sprite(jozo.x, jozo.y, 'jozo', 0).setOrigin(0.5, 1));
    this.time.addEvent({ delay: 2900, loop: true, callback: () => this.trepniJozo() });

    this.kokosi = kokosi.map(({ x, y }, i) => {
      const slika = this.prizor.dodaj(this.add.sprite(x, y, 'kokos').setOrigin(0.5, 1).setDepth(y));
      slika.play({ key: 'kokos-kljuca', delay: i * 430, showBeforeDelay: true });
      return { slika, bjeziDo: 0, smjer: 1 };
    });
  }

  /** Suvenir je skriven: vidi se samo povremeni odsjaj. */
  private dodajSuvenir(): void {
    this.sjaj = undefined;
    if (igra.sada.suveniri.includes(this.ime)) return;
    const { tocke, tlo } = this.mjesto;
    this.sjaj = this.add.sprite(tocke.suvenir, tlo - 8, 'sjaj').play('sjaj');
  }

  private dodajBus(): void {
    this.bus = undefined;
    const { busCeka } = this.mjesto;
    if (!busCeka || igra.obavljeno(this.ime, 'bus')) return;
    const bus = this.add.sprite(busCeka.x, busCeka.y, 'bus', 0).setOrigin(0, 1).setDepth(busCeka.y);
    this.bus = this.prizor.dodaj(bus);
  }

  private dodajSucelje(izMraka: boolean): void {
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, izMraka);
    this.razgovor = new OkvirRazgovora(this, (tko) => this.naEkranu(tko));
    const x = igraSeDodirom() ? UPUTA_X.dodir : UPUTA_X.tipke;
    this.podloga = this.mjesto.svijetloTlo
      ? this.add
          .rectangle(x - 4, 156, 10, 23, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color)
          .setOrigin(0)
          .setScrollFactor(0)
          .setDepth(DUBINA.oznake)
          .setVisible(false)
      : undefined;
    this.uputa = napisi(this, x, 156, '', OSNOVNE.krema)
      .setLineSpacing(-1)
      .setScrollFactor(0)
      .setDepth(DUBINA.oznake);
    this.oblacic = this.add.image(0, 0, 'oblacic').setOrigin(0.5, 1).setDepth(DUBINA.oznake).setVisible(false);
  }

  /* ---------- Kretanje ---------- */

  private hodaj(dt: number): void {
    const { smjer, trci } = this.kontrole;
    const pomak = smjer * (trci ? BRZINA_TRKA : BRZINA_HODA) * dt;
    const novi = Phaser.Math.Clamp(this.x + pomak, RUB, this.mjesto.sirina - RUB);
    const krece = novi !== this.x;
    this.x = novi;
    if (krece) this.hodao += dt;

    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(!krece ? 'mate-stoji' : trci ? 'mate-trci' : 'mate-hoda', true);

    if (this.x >= (this.mjesto.mamaZoveX ?? Infinity) && !igra.obavljeno(this.ime, 'mama')) {
      void this.zauzmi(() => this.mamaZove());
      return;
    }
    const { bus } = this;
    if (bus && this.x >= this.mjesto.busCeka!.bjeziOdX) {
      void this.zauzmi(() => this.busOdlazi(bus));
      return;
    }
    const meta = this.najblizaMeta();
    this.pokaziUputu(meta);
    if (this.kontrole.radnja() && meta) void this.zauzmi(meta.radnja);
  }

  private postaviMatu(): void {
    this.mate.x = Math.round(this.x);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - SIRINA / 2, 0, this.mjesto.sirina - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (!this.mate.visible) this.kulen.setVisible(false);
    if (!this.odraz) return;
    const uLokvi = this.mjesto.lokve!.some(([x, sirina]) => this.x > x! + 6 && this.x < x! + sirina! - 6);
    this.odraz
      .setVisible(uLokvi)
      .setPosition(this.mate.x, this.mjesto.tlo + 5)
      .setFrame(this.mate.frame.name)
      .setFlipX(this.mate.flipX)
      // Lokva je plića od Mate, pa se vidi samo 14 redaka, od stopala naviše.
      .setCrop(0, 0, 16, 14);
  }

  /* ---------- Što se može učiniti ---------- */

  private najblizaMeta(): Meta | undefined {
    const udaljenost = (meta: Meta) => Math.abs(meta.x - this.x);
    return this.mete()
      .filter((meta) => udaljenost(meta) <= DOSEG)
      .sort((a, b) => udaljenost(a) - udaljenost(b))[0];
  }

  private mete(): Meta[] {
    const { tocke, tlo } = this.mjesto;
    const { hrana, posao, suvenir } = this.tekstovi.tocke;
    const mete: Meta[] = this.osobe.map((osoba) => {
      const razgovor = razgovorS(this.ime, osoba.lik);
      const kosta = !('izbor' in razgovor) && !igra.obavljeno(this.ime, osoba.lik);
      return {
        x: osoba.slika.x,
        vrh: osoba.slika.y - 25,
        uputa: razgovor.uputa,
        cijena: kosta ? opisUcinka(ucinak('razgovor')) : '',
        radnja: () => this.razgovaraj(osoba),
      };
    });
    if (!igra.obavljeno(this.ime, 'hrana')) {
      mete.push({
        x: tocke.hrana,
        vrh: tlo - 40,
        uputa: hrana.uputa,
        cijena: opisUcinka(ucinak('hrana')),
        radnja: () => this.pojedi(),
      });
    }
    if (!igra.obavljeno(this.ime, 'posao')) {
      mete.push({
        x: tocke.posao,
        vrh: tlo - 17,
        uputa: posao.uputa,
        cijena: opisUcinka(ucinak('posao')),
        radnja: () => this.zaradi(),
      });
    }
    if (this.sjaj) {
      mete.push({
        x: tocke.suvenir,
        vrh: tlo - 25,
        uputa: suvenir.uputa,
        cijena: '',
        radnja: () => this.uzmiSuvenir(),
      });
    }
    if (this.ime === 'zagreb') {
      mete.push({
        x: this.mjesto.sat!.x,
        vrh: tlo - 66,
        uputa: varazdin.sat.uputa,
        cijena: '',
        radnja: () => this.pozdraviSat(),
      });
    }
    return mete;
  }

  /** Uputa na cesti: što se može učiniti i koliko to košta. */
  private pokaziUputu(meta?: Meta): void {
    this.oblacic.setVisible(meta !== undefined);
    if (meta) {
      this.oblacic.setPosition(meta.x, meta.vrh);
      this.postaviUputu([meta.uputa, meta.cijena && `${meta.cijena}.`].filter(Boolean).join('\n'));
      return;
    }
    const { uputa, uputaDodir = uputa } = this.mjesto;
    if (this.ime in igra.sada.odluke) this.postaviUputu(this.obavijest());
    else this.postaviUputu(this.hodao > 1.2 ? '' : igraSeDodirom() ? uputaDodir : uputa);
  }

  private postaviUputu(tekst: string): void {
    if (this.uputa.text === tekst) return;
    this.uputa.setText(tekst);
    this.podloga?.setVisible(tekst !== '').setSize(this.uputa.width + 8, tekst.includes('\n') ? 23 : 13);
  }

  /** Što dalje kad je glavni problem riješen. */
  private obavijest(): string {
    const glavni = this.osobe
      .map(({ lik }) => razgovorS(this.ime, lik))
      .find((razgovor): razgovor is GlavniRazgovor => 'izbor' in razgovor);
    return glavni?.obavijest ?? '';
  }

  /* ---------- Razgovori i radnje ---------- */

  private vodiRazgovor(dt: number): void {
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  /** Dok radnja traje, Mate stoji i upute su skrivene. */
  private async zauzmi(radnja: () => Promise<void>): Promise<void> {
    this.zauzet = true;
    this.oblacic.setVisible(false);
    this.postaviUputu('');
    this.mate.play('mate-stoji', true);
    await radnja();
    // U polasku scena završava, pa Mate više ne preuzima kontrolu.
    if (this.polazak) return;
    // Tek kad je radnja gotova, da se nikad ne spremi napola obavljena.
    spremiIgru({ mjesto: this.ime, gotovaMiniIgra: false, x: Math.round(this.x), stanje: igra.sada });
    this.kontrole.otpusti();
    this.zauzet = false;
  }

  private async razgovaraj({ lik, slika }: Osoba): Promise<void> {
    // Korak u stranu, da se dva lika ne crtaju jedan preko drugoga.
    const strana = this.x < slika.x ? -1 : 1;
    if (Math.abs(this.x - slika.x) < RAZMAK_U_RAZGOVORU) this.x = slika.x + strana * RAZMAK_U_RAZGOVORU;
    this.mate.setFlipX(strana > 0);

    const razgovor = razgovorS(this.ime, lik);
    if (!('izbor' in razgovor)) await this.popricaj(lik, razgovor);
    else if (this.ime in igra.sada.odluke) await this.krenimo(razgovor);
    else await this.rijesiProblem(lik, razgovor);
  }

  private async popricaj(lik: ImeLika, { prvi, poslije }: SporedniRazgovor): Promise<void> {
    if (igra.obavljeno(this.ime, lik)) {
      await this.razgovor.prikazi(poslije);
      return;
    }
    await this.razgovor.prikazi(prvi);
    igra.zabiljezi(this.ime, lik);
    await this.obavi(ucinak('razgovor'));
  }

  private async rijesiProblem(lik: ImeLika, { prvi, podsjetnik, izbor }: GlavniRazgovor): Promise<void> {
    await this.razgovor.prikazi(igra.obavljeno(this.ime, lik) ? podsjetnik : prvi);
    igra.zabiljezi(this.ime, lik);

    const nacini: Nacin[] = ['A', 'B', 'C'];
    const odabir = await ponudi<Nacin | 'odustani'>(this, this.kontrole, {
      naslov: izbor.zaglavlje.replace('{osnovno}', trajanje(ucinak('osnovno').minute ?? 0)),
      mogucnosti: [
        ...nacini.map((id) => ({ id, natpis: izbor[id].natpis, ucinak: ucinak(id) })),
        { id: 'odustani', natpis: izbor.odustani.natpis },
      ],
    });
    if (odabir === 'odustani') {
      await this.razgovor.prikazi(izbor.odustani.poslije);
      return;
    }
    igra.odluci(this.ime, odabir);
    await this.obavi(zbroji(ucinak('osnovno'), ucinak(odabir)), izbor[odabir].prizor, this.mjesto.sakrijKadRijeseno);
    await this.razgovor.prikazi(izbor[odabir].poslije);
  }

  /** Nešto za pojesti, jednom po mjestu. */
  private async pojedi(): Promise<void> {
    const manjak = nedostaje(igra.sada, ucinak('hrana'));
    if (manjak) {
      await this.razgovor.prikazi([{ tko: null, tekst: opciTekstovi.nedostaje[manjak] }]);
      return;
    }
    const { prizor, poslije } = this.tekstovi.tocke.hrana;
    igra.zabiljezi(this.ime, 'hrana');
    await this.obavi(ucinak('hrana'), prizor);
    if (poslije.length) await this.razgovor.prikazi(poslije);
  }

  /** Sitan posao je kratka igra; tko ne uspije, dobije pola plaće. */
  private async zaradi(): Promise<void> {
    const uspjeh = await this.igrajPosao();
    if (uspjeh === undefined) return;
    const { prizor, poslije } = uspjeh ? this.tekstovi.tocke.posao : (tekstoviPoslova[this.ime].neuspjeh as { prizor: string; poslije: Redak[] });
    igra.zabiljezi(this.ime, 'posao');
    // Ostaje mrak iz igre, pa se samo ispiše kako je prošlo.
    await this.obavi(ucinak(uspjeh ? 'posao' : 'posaoLose'), prizor);
    await this.razgovor.prikazi(poslije);
  }

  /** Vraća je li uspio, ili ništa ako je igrač odustao prije početka. */
  private async igrajPosao(): Promise<boolean | undefined> {
    const { kreni, kasnije } = tekstoviPoslova.zajednicko;
    await this.tama.zatamni();
    this.mate.setVisible(false);
    const posao = napraviPosao(this.ime, {
      scena: this,
      kontrole: this.kontrole,
      lakse: postavke().lakseMiniIgre,
      svjetlo: this.prizor.svjetlo,
    });
    const { posaoSlika } = this.mjesto.tocke;
    const glumac = this.osobe.find(({ lik }) => lik === posao.glumi)?.slika.setVisible(false);
    this.prizor.sakrij(posaoSlika);
    const odX = this.x;
    const gumbi = prikazaniGumbi();
    pokaziGumbe(posao.gumbi);
    this.posao = { igra: posao, odX };
    await this.tama.razvedri();

    const odabir = await ponudi(this, this.kontrole, {
      naslov: this.tekstovi.tocke.posao.uputa,
      tekst: posao.upute,
      mogucnosti: [
        { id: 'kreni', natpis: kreni },
        { id: 'kasnije', natpis: kasnije },
      ],
    });
    this.kontrole.otpusti();
    let uspjeh: boolean | undefined;
    if (odabir === 'kreni') {
      uspjeh = await posao.igraj();
      await cekaj(this, 1000);
    }
    await this.tama.zatamni();
    posao.unisti();
    this.posao = undefined;
    this.x = odX;
    this.mate.setVisible(true);
    glumac?.setVisible(true);
    pokaziGumbe(gumbi);
    if (uspjeh === undefined) {
      this.prizor.pokazi(posaoSlika);
      await this.tama.razvedri();
    }
    return uspjeh;
  }

  private radi(dt: number): void {
    const { igra: posao, odX } = this.posao!;
    posao.osvjezi(dt);
    this.x = Phaser.Math.Clamp(odX + posao.pomak, RUB, this.mjesto.sirina - RUB);
  }

  private async uzmiSuvenir(): Promise<void> {
    this.sjaj?.destroy();
    this.sjaj = undefined;
    igra.nasaoSuvenir(this.ime);
    dodajUZbirku('suveniri', this.ime);
    sviraj('uspjeh');
    await this.razgovor.prikazi(this.tekstovi.tocke.suvenir.poslije);
  }

  /** Prvi trag prema Varaždinu; tko nema knjigu bajki, dobije samo točno vrijeme. */
  private async pozdraviSat(): Promise<void> {
    const { bezKnjige, pozdravi, stoji } = varazdin.sat;
    const redni = pozdrava();
    let tekst = stoji;
    if (!imaKnjigu()) tekst = bezKnjige;
    else if (!ima('sat-3')) {
      zapamti((['sat-1', 'sat-2', 'sat-3'] as const)[redni]!);
      tekst = pozdravi[redni]!;
    }
    await this.razgovor.prikazi([{ tko: null, tekst, ...(redni === 2 && imaKnjigu() && { zvuk: 'mobitel' as const }) }]);
  }

  /** Mama zove jednom u svakom mjestu i uvijek pita isto, osim ako po kiši već zna odgovor. */
  private async mamaZove(): Promise<void> {
    igra.zabiljezi(this.ime, 'mama');
    sviraj('mobitel');
    const { zaglavlje, javiSe, neJaviSe, pitanje, propusteno } = opciTekstovi.mama;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'javiSe', natpis: javiSe, ucinak: ucinak('mama') },
        { id: 'neJaviSe', natpis: neJaviSe },
      ],
    });
    if (odabir === 'neJaviSe') {
      await this.razgovor.prikazi(propusteno);
      return;
    }
    igra.javioSeMami(this.ime);
    const mama = this.tekstovi.mama!;
    const odgovor = mama[igra.sada.kulen === 100 ? 'citav' : 'nacet'];
    await this.razgovor.prikazi([mama.pitanje ?? pitanje, ...odgovor]);
    await this.obavi(ucinak('mama'));
  }

  /**
   * Provodi radnju; dulje radnje prođu u mraku, uz opis i sat koji juri.
   * @param nestaje Predmeti kojih nakon radnje više nema na mapi.
   */
  private async obavi(promjena: Ucinak, opis?: string, nestaje: string[] = []): Promise<void> {
    if (opis) await this.tama.zatamni(opis);
    this.prizor.sakrij(...nestaje);
    const zaspao = igra.obavi(promjena);
    this.prizor.postaviVrijeme(igra.sada.minute);
    if (opis) {
      await cekaj(this, 2400);
      await this.tama.razvedri();
    }
    if (zaspao) await this.zaspi();
  }

  private async zaspi(): Promise<void> {
    this.mate.play('mate-spava');
    await cekaj(this, 900);
    if (igra.zaspi()) {
      this.jozo.setFrame(2);
      this.mate.play('mate-stoji');
      await this.razgovor.prikazi(opciTekstovi.san.jozo);
      return;
    }
    await this.tama.zatamni();
    this.prizor.postaviVrijeme(igra.sada.minute);
    await cekaj(this, 1400);
    await this.tama.razvedri();
    this.mate.play('mate-stoji');
    await this.razgovor.prikazi(opciTekstovi.san.prespavao);
  }

  /** Vodoravni položaj lika na ekranu, ako je u ovom mjestu. */
  private naEkranu(tko: ImeLika): number | undefined {
    const naZaprezi = this.polazak?.zaprega.gdje(tko);
    if (naZaprezi !== undefined) return naZaprezi;
    const uVozilu = tko === 'mate' ? undefined : this.dostava?.gdje(tko);
    if (uVozilu !== undefined) return uVozilu;
    const x = tko === 'mate' ? this.mate.x : this.osobe.find((o) => o.lik === tko)?.slika.x;
    return x === undefined ? undefined : x - this.cameras.main.scrollX;
  }

  /* ---------- Dolazak i polazak ---------- */

  /** Uvod u mjesto: pozdrav s vozačem, koji se zatim vraća kući. */
  private async stigni(): Promise<void> {
    const { x, y, vozilo: vrsta } = this.mjesto.dolazak!;
    const vozilo = napraviVozilo(this, vrsta, x, y, this.prizor.svjetlo).setDepth(y).bezPutnika();
    this.dostava = vozilo;
    await cekaj(this, 700);
    await this.razgovor.prikazi(this.tekstovi.uvod);
    if (this.ime === PORUKA_O_ROKU[0]) igra.zabiljezi(...PORUKA_O_ROKU);
    this.tweens.add({
      targets: vozilo,
      x: x + SIRINA * 1.5,
      duration: 6500,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.dostava = undefined;
        vozilo.destroy();
      },
    });
  }

  /** Bus stoji, sve dok mu Mate ne priđe. */
  private async busOdlazi(bus: Phaser.GameObjects.Sprite): Promise<void> {
    igra.zabiljezi(this.ime, 'bus');
    this.bus = undefined;
    const { prolazi, ulijevo } = this.mjesto.busCeka!;
    if (prolazi) bus.x = this.cameras.main.scrollX - bus.width;
    this.tweens.add({
      targets: bus.play('bus-mase'),
      x: bus.x + SIRINA * (ulijevo ? -2 : 1.5),
      duration: prolazi ? 5200 : 3800,
      ease: prolazi ? 'Linear' : 'Quad.easeIn',
      onComplete: () => bus.destroy(),
    });
    await cekaj(this, 900);
    await this.razgovor.prikazi(this.tekstovi.bus ?? []);
  }

  private async krenimo({ rijeseno }: GlavniRazgovor): Promise<void> {
    await this.razgovor.prikazi(rijeseno);
    const { zaglavlje, kreni, scena } = this.tekstovi.polazak;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'kreni', natpis: kreni },
        { id: 'ostani', natpis: opciTekstovi.polazak.ostani },
      ],
    });
    if (odabir === 'ostani') return;

    if (this.mjesto.polazak) await this.odveziSe(this.mjesto.polazak, scena);
    else await this.razgovor.prikazi(scena);
    await this.tama.zatamni();
    this.scene.start(kljucMiniIgre(this.mjesto.miniigra as ImeMiniIgre), { mjesto: this.ime });
  }

  private async odveziSe(
    { x, y, sakrij, vozac }: NonNullable<PodaciMjesta['polazak']>,
    scena: Redak[],
  ): Promise<void> {
    await this.tama.zatamni();
    this.prizor.sakrij(...sakrij);
    this.osobe.find(({ lik }) => lik === vozac)?.slika.setVisible(false);
    this.mate.setVisible(false);
    const zaprega = new Zaprega(this, x, y, this.prizor.svjetlo, true).setDepth(y).pokaziJozu(false);
    this.polazak = { zaprega, brzina: 0, vozi: false };
    await this.tama.razvedri();

    await this.jozoUskace(zaprega);
    await this.razgovor.prikazi(scena);
    this.polazak.vozi = true;
    await cekaj(this, 3600);
  }

  /** Kamera prati zapregu, koja polako ubrzava. */
  private vozi(dt: number): void {
    const { zaprega, vozi } = this.polazak!;
    if (vozi) this.polazak!.brzina = Math.min(this.polazak!.brzina + 45 * dt, 110);
    zaprega.x += this.polazak!.brzina * dt;
    zaprega.osvjezi(dt);
    this.x = Math.min(zaprega.x + Zaprega.SIRINA / 2, this.mjesto.sirina - RUB);
  }

  private async jozoUskace(zaprega: Zaprega): Promise<void> {
    const { krov } = zaprega;
    const skok = krov.x - 34;
    this.jozo
      .setPosition(this.cameras.main.scrollX - 12, zaprega.y + 2)
      .setDepth(zaprega.y + 1)
      .play('jozo-trci');
    await this.klizi({ targets: this.jozo, x: skok, duration: 1500 });
    sviraj('pijetao');
    // Skok u luku: vodoravno jednoliko, okomito gore pa malo dolje.
    this.tweens.add({ targets: this.jozo, x: krov.x, duration: 520 });
    await this.klizi({ targets: this.jozo, y: krov.y - 14, duration: 340, ease: 'Quad.easeOut' });
    await this.klizi({ targets: this.jozo, y: krov.y, duration: 180, ease: 'Quad.easeIn' });
    this.jozo.stop().setVisible(false);
    zaprega.pokaziJozu(true);
  }

  private klizi(prijelaz: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((gotovo) => this.tweens.add({ ...prijelaz, onComplete: () => gotovo() }));
  }

  /* ---------- Uvod i životinje ---------- */

  private odigrajUvod(dt: number): void {
    const uvod = this.uvod!;
    const cilj = this.mjesto.pocetakX;

    uvod.brzina = Math.min(uvod.brzina + 70 * dt, 190);
    uvod.bus.x += uvod.brzina * dt;

    if (!uvod.stao) {
      this.x = Math.min(this.x + BRZINA_TRKA * dt, cilj);
      if (this.x === cilj) {
        uvod.stao = true;
        this.mate.play('mate-stoji');
      }
    }

    const otisao = uvod.bus.x > SIRINA + 30;
    if (this.kontrole.radnja() || (uvod.stao && otisao)) {
      uvod.bus.destroy();
      this.x = cilj;
      this.uvod = undefined;
      this.kontrole.otpusti();
      void this.zauzmi(() => this.razgovor.prikazi(this.tekstovi.uvod));
    }
  }

  private pomakniKokosi(vrijeme: number, dt: number): void {
    for (const kokos of this.kokosi) {
      const { slika } = kokos;
      const razmak = slika.x - this.x;
      if (Math.abs(razmak) < 20 && vrijeme > kokos.bjeziDo) {
        // Bježi od Mate, ali ne predaleko od dvorišta.
        kokos.smjer = slika.x > 760 ? -1 : slika.x < 560 ? 1 : Math.sign(razmak) || 1;
        kokos.bjeziDo = vrijeme + 450;
        slika.setFlipX(kokos.smjer < 0).play('kokos-bjezi', true);
      }
      if (vrijeme < kokos.bjeziDo) {
        slika.x += kokos.smjer * 95 * dt;
      } else if (slika.anims.getName() !== 'kokos-kljuca') {
        slika.play('kokos-kljuca');
      }
    }
  }

  /** Jozo većinom gleda, a kad mu Mate priđe, polako ga procijeni. */
  private trepniJozo(): void {
    if (this.polazak) return;
    const blizu = Math.abs(this.x - this.jozo.x) < 45;
    this.jozo.setFrame(blizu ? 2 : 1);
    this.time.delayedCall(blizu ? 900 : 130, () => {
      if (!this.polazak) this.jozo.setFrame(0);
    });
  }
}
