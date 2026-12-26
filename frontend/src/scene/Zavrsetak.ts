import { presvuciMatu } from '../grafika/registar';
import tekstoviOdjece from '../podaci/odjeca.json';
import varazdin from '../podaci/varazdin.json';
import podaci from '../podaci/zavrseci.json';
import { ponudi } from '../sucelje/ponudi';
import { cekaj } from '../sucelje/Zatamnjenje';
import { odjecaZa, zapamtiOdjecu } from '../sustavi/odjeca';
import { igra } from '../sustavi/stanje';
import type { Redak } from '../sustavi/razgovori';
import { ima } from '../sustavi/tajna';
import { popuni } from '../sustavi/tekst';
import { dodajUZbirku, ucitajZbirku } from '../sustavi/zbirka';
import { mamaPamti, odaberiZavrsetak, type Zavrsetak as PodaciZavrsetka } from '../sustavi/zavrsetak';
import { sviraj } from '../sustavi/zvuk';
import { Prica } from './Prica';

/** Jedan od šest završetaka, prema tome kad je Mate stigao i s koliko kulena. */
export class Zavrsetak extends Prica {
  private prviPut = false;

  constructor() {
    super('Zavrsetak');
  }

  create(): void {
    const kraj = odaberiZavrsetak(igra.sada);
    this.prviPut = !ucitajZbirku().zavrseci.includes(kraj.id);
    dodajUZbirku('zavrseci', kraj.id);
    this.postavi(kraj.pozornica);
    void this.odigraj(kraj);
  }

  /** Kapetan Leopold i garda, dvjesto i kusur godina kasnije. */
  private async udeGarda(naOtvorenom: boolean): Promise<void> {
    sviraj('uspjeh');
    // U zatvorenom stanu ispred gostiju i stolova, da ih se stvarno vidi.
    const y = naOtvorenom ? this.mate.y : 178;
    const straza = [0, 1, 2].map((i) => {
      const kao = this.dodajGlumca(i ? `garda-${i}` : 'leopold', 'leopold', -14 - i * 15, y).setDepth(naOtvorenom ? y : 205);
      this.tweens.add({ targets: kao, x: 46 - i * 15, duration: 1300, ease: 'Quad.easeOut' });
      return kao;
    });
    await cekaj(this, 1500);
    await this.razgovor.prikazi(varazdin.svadba as Redak[]);
    for (const vojnik of straza) this.tweens.add({ targets: vojnik, y: y - 3, duration: 140, yoyo: true });
  }

  /** Prvi put viđen završetak otključa odjeću, a može se i odmah obući. */
  private async otkljucajOdjecu(zavrsetak: string): Promise<void> {
    const odjeca = this.prviPut && odjecaZa(zavrsetak);
    if (!odjeca) return;
    sviraj('uspjeh');
    const { naslov, tekst, obuci, kasnije } = tekstoviOdjece.nova;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: popuni(naslov, odjeca),
      tekst,
      mogucnosti: [
        { id: 'obuci', natpis: obuci },
        { id: 'kasnije', natpis: kasnije },
      ],
    });
    if (odabir === 'kasnije') return;
    zapamtiOdjecu(odjeca.id);
    presvuciMatu(this);
    this.slavi();
    await cekaj(this, 1200);
  }

  private async odigraj({ id, naziv, pozornica, dijelovi, kartica }: PodaciZavrsetka): Promise<void> {
    await cekaj(this, 900);
    for (const { slavlje, redci } of dijelovi) {
      if (slavlje) this.slavi();
      await this.razgovor.prikazi(redci);
    }
    if (ima('gotovo')) await this.udeGarda(Boolean(pozornica.svi));
    const mama = mamaPamti(igra.sada);
    if (mama.length) await this.razgovor.prikazi(mama);

    await ponudi(this, this.kontrole, {
      naslov: podaci.kartica.naslov.replace('{naziv}', naziv),
      tekst: kartica,
      mogucnosti: [{ id: 'dalje', natpis: podaci.kartica.gumb }],
    });
    await this.otkljucajOdjecu(id);
    await this.tama.zatamni();
    this.scene.start('Obrat');
  }
}
