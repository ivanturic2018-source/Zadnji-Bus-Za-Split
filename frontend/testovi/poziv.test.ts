/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import { sirinaTeksta, uFontu } from '../src/grafika/font';
import { REDOSLIJED } from '../src/grafika/ploca';
import registar from '../src/grafika/registar.ts?raw';
import likovi from '../src/podaci/likovi.json';
import poziv from '../src/podaci/poziv.json';
import { prelomi } from '../src/sustavi/tekst';

// Font za mjerenje ne treba Phaser, a on bez preglednika ne radi.
vi.mock('phaser', () => ({ default: {} }));

const { kuhinja, pismo, mobitel, kava, odlazak } = poziv.kadrovi;
const recenice = [...kuhinja.redci, ...pismo.prije, ...pismo.poslije, ...mobitel.redci, ...kava.redci, ...odlazak.redci] as { tko: string | null; tekst: string }[];
const redaka = (tekst: string, sirina: number) => prelomi(tekst, sirina, sirinaTeksta).length;

describe('završna scena "Poziv iz Dublina"', () => {
  it('govore samo likovi koji postoje', () => {
    expect(recenice).toHaveLength(14);
    for (const { tko } of recenice) if (tko !== null) expect(Object.keys(likovi)).toContain(tko);
  });

  it('svaki tekst stane u svoj okvir i ima sva slova u fontu', () => {
    // Ploča razgovora je široka 304: uz portret tekst počinje na 48, bez njega na 12, a desno ostaje 10.
    for (const { tko, tekst } of recenice) expect(redaka(tekst, 304 - 10 - (tko ? 48 : 12)), tekst).toBeLessThanOrEqual(3);
    // Na pismu ispod teksta mora ostati mjesta za pečat.
    expect(redaka(pismo.list, 196)).toBeLessThanOrEqual(5);
    for (const red of poziv.naslov.natpis.split('\n')) expect(sirinaTeksta(red)).toBeLessThan(155);
    const svi = [...recenice.map((r) => r.tekst), pismo.list, poziv.natpis, poziv.naslov.natpis, poziv.nastavak, poziv.preskoci, kuhinja.mjesto, kava.mjesto, odlazak.mjesto];
    for (const tekst of svi) expect(uFontu(tekst.replace(/\n/g, ''))).toBe(tekst.replace(/\n/g, ''));
  });

  it('preklopna ploča ima sva slova oba naslova', () => {
    const { prije, poslije } = poziv.naslov;
    expect(poslije).toHaveLength(prije.length);
    for (const slovo of prije + poslije) expect(REDOSLIJED).toContain(slovo);
  });

  it('koristi samo slike i likove koji postoje', () => {
    for (const { pozornica } of [kuhinja, kava, odlazak]) {
      const { slojevi, predmeti, glumci, ispred = [] } = pozornica as typeof kava.pozornica;
      for (const slika of [...slojevi, ...predmeti.map((x) => x.slika), ...ispred.map((x) => x.slika)]) {
        expect(new RegExp(`^\\s*'?${slika}'?: \\{`, 'm').test(registar), slika).toBe(true);
      }
      for (const { lik } of glumci) expect(Object.keys(likovi)).toContain(lik);
    }
  });

  it('gumb za nastavak ima ispravnu adresu ili ga nema', () => {
    const { nastavakAdresa } = poziv;
    if (nastavakAdresa) expect(new URL(nastavakAdresa).protocol).toBe('https:');
  });
});
