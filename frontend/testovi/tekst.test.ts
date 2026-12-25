/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { popuni, prelomi } from '../src/sustavi/tekst';

const kod = import.meta.glob<string>(
  ['../src/{miniigre,scene,sucelje}/*.ts', '../src/sustavi/{vrijeme,pravila,razgovori,bodovi}.ts'],
  { query: '?raw', import: 'default', eager: true },
);

/** Nizovi znakova iz koda, bez komentara, poruka o pogreškama u kodu, CSS izbornika i umetnutih izraza. */
function nizovi(izvor: string): string[] {
  const bezKomentara = izvor
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/new Error\(.*\)/g, '');
  return [...bezKomentara.matchAll(/'([^'\n]*)'|`([^`]*)`/g)]
    .map((m) => (m[1] ?? m[2]!).replace(/\$\{[^}]*\}/g, ''))
    .filter((niz) => !niz.startsWith('#'));
}

/** Naša slova, "Riječ:" ili "Riječ nešto", ili dvije riječi zaredom. */
const izgledaKaoTekst = (niz: string) =>
  /[čćžšđ]/i.test(niz) || /[A-Z][a-z]+[ :!?]/.test(niz) || /[a-z]{3,} [a-z]{2,}/.test(niz);

describe('tekstovi', () => {
  it('nisu zapisani u kodu, nego u podacima', () => {
    expect(Object.keys(kod).length).toBeGreaterThan(30);
    const uKodu = Object.entries(kod).flatMap(([datoteka, izvor]) =>
      nizovi(izvor).filter(izgledaKaoTekst).map((niz) => `${datoteka}: ${niz}`),
    );
    expect(uKodu).toEqual([]);
  });

  it('predložak se popuni, a nepoznata oznaka ostane vidljiva', () => {
    expect(popuni('Pokušaj {broj}/{ukupno}', { broj: 1, ukupno: 3 })).toBe('Pokušaj 1/3');
    expect(popuni('Bove: {broj}', { broj: 0 })).toBe('Bove: 0');
    expect(popuni('{nema}', {})).toBe('{nema}');
  });

  it('upute mini igara uzimaju brojke iz istih podataka, i u lakšoj inačici', () => {
    const { zajednicko: _, ...igre } = miniigre;
    for (const [ime, igra] of Object.entries(igre)) {
      for (const podaci of [igra, { ...igra, ...igra.lakse }]) {
        for (const upute of [podaci.upute, podaci.uputeDodir]) expect(popuni(upute, podaci), ime).not.toMatch(/[{}]/);
      }
    }
    expect(popuni(igre.ovce.upute, { ...igre.ovce, ...igre.ovce.lakse })).toContain('Imaš 90 sekundi za svih 12.');
  });

  it('prelama se između riječi, a predugačka riječ bilo gdje', () => {
    const redci = (tekst: string) => prelomi(tekst, 6, (t) => [...t].length).map(({ tekst, od }) => [od, tekst]);
    expect(redci('')).toEqual([[0, '']]);
    expect(redci('kulen')).toEqual([[0, 'kulen']]);
    expect(redci('Mate i Jozo')).toEqual([[0, 'Mate i '], [7, 'Jozo']]);
    expect(redci('da kulenijada')).toEqual([[0, 'da '], [3, 'kuleni'], [9, 'jada']]);
    // Ništa se ne izgubi, ni razmaci na kraju retka.
    const dugo = 'Kad  Jozo zapjeva,   cijeli Vukovar zna.  ';
    expect(redci(dugo).map(([, t]) => t).join('')).toBe(dugo);
  });
});
