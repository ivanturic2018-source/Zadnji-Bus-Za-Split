import podaci from '../podaci/zavrseci.json';
import { ponudi } from '../sucelje/ponudi';
import { cekaj } from '../sucelje/Zatamnjenje';
import { igra } from '../sustavi/stanje';
import { dodajUZbirku } from '../sustavi/zbirka';
import { mamaPamti, odaberiZavrsetak, type Zavrsetak as PodaciZavrsetka } from '../sustavi/zavrsetak';
import { Prica } from './Prica';

/** Jedan od šest završetaka, prema tome kad je Mate stigao i s koliko kulena. */
export class Zavrsetak extends Prica {
  constructor() {
    super('Zavrsetak');
  }

  create(): void {
    const kraj = odaberiZavrsetak(igra.sada);
    dodajUZbirku('zavrseci', kraj.id);
    this.postavi(kraj.pozornica);
    void this.odigraj(kraj);
  }

  private async odigraj({ naziv, dijelovi, kartica }: PodaciZavrsetka): Promise<void> {
    await cekaj(this, 900);
    for (const { slavlje, redci } of dijelovi) {
      if (slavlje) this.slavi();
      await this.razgovor.prikazi(redci);
    }
    const mama = mamaPamti(igra.sada);
    if (mama.length) await this.razgovor.prikazi(mama);

    await ponudi(this, this.kontrole, {
      naslov: podaci.kartica.naslov.replace('{naziv}', naziv),
      tekst: kartica,
      mogucnosti: [{ id: 'dalje', natpis: podaci.kartica.gumb }],
    });
    await this.tama.zatamni();
    this.scene.start('Obrat');
  }
}
