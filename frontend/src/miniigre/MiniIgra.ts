import Phaser from 'phaser';
import tekstovi from '../podaci/miniigre.json';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { ponudi } from '../sucelje/ponudi';
import { PRIKAZ_RAZLIKE, TrakaStanja } from '../sucelje/TrakaStanja';
import { igraSeDodirom, type Gumb } from '../sustavi/dodir';
import { Kontrole } from '../sustavi/kontrole';
import type { ImeMjesta } from '../sustavi/mjesto';
import { postavke } from '../sustavi/postavke';
import { ucinakOcjene, type Ocjena } from '../sustavi/pravila';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { imaVoznju } from '../sustavi/voznje';
import { glazbaMjesta, glazbaZadatka, sviraj } from '../sustavi/zvuk';

const { zajednicko } = tekstovi;
export type ImeMiniIgre = Exclude<keyof typeof tekstovi, 'zajednicko'>;

export const kljucMiniIgre = (ime: ImeMiniIgre) => `mini-${ime}`;

/**
 * Tekstovi i brojke jedne igre. Blaže brojke iz njezina odjeljka vrijede uz "Lakše mini igre" (`lakse`)
 * i kad se igra prstima (`prstima`), a tamo može biti i zasebno `lakse`.
 */
export function podaciMiniIgre<I extends ImeMiniIgre>(ime: I, lakse: boolean, prstima = false): (typeof tekstovi)[I] {
  const osnovni = tekstovi[ime];
  const dodir: { lakse?: object } = prstima && 'prstima' in osnovni ? osnovni.prstima : {};
  return { ...osnovni, ...(lakse && osnovni.lakse), ...dodir, ...(lakse && dodir.lakse) };
}

/**
 * Zajednički tijek svih mini igara: upute, igra, ocjena i njezin učinak, pa karta.
 * Pojedina igra samo pripremi scenu i javi ocjenu.
 */
export abstract class MiniIgra<I extends ImeMiniIgre> extends Phaser.Scene {
  protected podaci!: (typeof tekstovi)[I];
  protected kontrole!: Kontrole;
  private lakse = false;
  private mjesto!: ImeMjesta;
  private tama!: Zatamnjenje;
  /** Igra je u tijeku, tj. nisu otvorene ni upute ni ocjena. */
  protected traje = false;
  private javiOcjenu: (ocjena: Ocjena) => void = () => {};

  /** @param postavkeScene Npr. fizika, ako je igra treba. */
  constructor(
    private readonly ime: I,
    postavkeScene: Phaser.Types.Scenes.SettingsConfig = {},
  ) {
    super({ ...postavkeScene, key: kljucMiniIgre(ime) });
  }

  /** Slaže scenu; igra još ne počinje. */
  protected abstract pripremi(): void;
  /** Jedan kadar, i dok su otvorene upute ili ocjena. */
  protected abstract odigraj(dt: number): void;

  create({ mjesto }: { mjesto: ImeMjesta }): void {
    this.mjesto = mjesto;
    this.traje = false;
    // Postavka vrijedi od početka igre, da se težina ne promijeni usred nje.
    this.lakse = postavke().lakseMiniIgre;
    this.podaci = podaciMiniIgre(this.ime, this.lakse, igraSeDodirom());
    this.kontrole = new Kontrole(this, this.podaci.gumbi as Gumb[]);
    glazbaMjesta(mjesto);
    this.pripremi();
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    void this.vodi();
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    this.odigraj(Math.min(delta, 50) / 1000);
  }

  /** Natpis s preostalim vremenom, npr. "Još 12 s". */
  protected jos(sekundi: number): string {
    return popuni(zajednicko.preostalo, { sekundi: Math.ceil(sekundi) });
  }

  protected zavrsi(ocjena: Ocjena): void {
    this.traje = false;
    this.javiOcjenu(ocjena);
  }

  private async vodi(): Promise<void> {
    const { naziv, upute, uputeDodir, komentari } = this.podaci;
    await ponudi(this, this.kontrole, {
      naslov: this.lakse ? popuni(zajednicko.lakse, { naziv }) : naziv,
      tekst: popuni(igraSeDodirom() ? uputeDodir : upute, this.podaci),
      mogucnosti: [{ id: 'kreni', natpis: zajednicko.kreni }],
    });
    this.kontrole.otpusti();
    this.traje = true;
    glazbaZadatka(this.ime);
    const ocjena = await new Promise<Ocjena>((gotovo) => (this.javiOcjenu = gotovo));

    // Napetost popusti čim je gotovo; "Orgulje" su cijelo vrijeme bez glazbe.
    glazbaMjesta(this.mjesto);
    await cekaj(this, 500);
    sviraj(ocjena === 'lose' ? 'neuspjeh' : 'uspjeh');
    const ucinak = ucinakOcjene(ocjena);
    await ponudi(this, this.kontrole, {
      naslov: zajednicko.ocjene[ocjena],
      tekst: komentari[ocjena],
      mogucnosti: [{ id: 'dalje', natpis: zajednicko.dalje, ucinak }],
    });
    igra.ocijeni(this.mjesto, ocjena);
    const zaspao = igra.obavi(ucinak);
    await cekaj(this, PRIKAZ_RAZLIKE);

    if (zaspao) {
      await this.tama.zatamni();
      const budiJozo = igra.zaspi();
      if (budiJozo) sviraj('pijetao');
      await ponudi(this, this.kontrole, {
        naslov: naziv,
        tekst: zajednicko.zaspao[budiJozo ? 'jozo' : 'prespavao'],
        mogucnosti: [{ id: 'dalje', natpis: zajednicko.dalje }],
      });
    }
    spremiIgru({ mjesto: this.mjesto, gotovaMiniIgra: true, stanje: igra.sada });
    await this.tama.zatamni();
    // U Splitu nema više vožnje, nego trk do crkve.
    if (imaVoznju(this.mjesto)) this.scene.start('Karta', { iz: this.mjesto });
    else this.scene.start('Trk');
  }
}
