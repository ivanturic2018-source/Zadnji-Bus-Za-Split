import { describe, expect, it } from 'vitest';
import karta from '../src/podaci/karta.json';
import likovi from '../src/podaci/likovi.json';
import krajevi from '../src/podaci/melodije.json';
import zadaci from '../src/podaci/melodije-zadataka.json';
import miniigre from '../src/podaci/miniigre.json';
import mjesta from '../src/podaci/mjesta.json';
import trk from '../src/podaci/trk.json';
import varazdin from '../src/podaci/varazdin.json';
import voznje from '../src/podaci/voznje.json';
import zavrseci from '../src/podaci/zavrseci.json';
import zbirka from '../src/podaci/zbirka.json';
import { boljaOcjena } from '../src/sustavi/pravila';
import { duljinaZapisa, frekvencija, KRAJEVI, sloziMelodiju, ZADACI } from '../src/sustavi/melodija';
import { opciTekstovi, tekstoviMjesta, type Redak } from '../src/sustavi/razgovori';
import type { ImeMjesta } from '../src/sustavi/mjesto';

const imena = karta.ruta.map((m) => m.mjesto as ImeMjesta);
const { zajednicko: _, ...igre } = miniigre;

/** Sve rečenice iz podataka, ma koliko duboko bile. */
function recenice(podaci: unknown): Redak[] {
  if (typeof podaci !== 'object' || podaci === null) return [];
  if ('tko' in podaci && 'tekst' in podaci) return [podaci as Redak];
  return Object.values(podaci).flatMap(recenice);
}
const sve = recenice([imena.map(tekstoviMjesta), opciTekstovi, voznje, zavrseci, trk, miniigre, varazdin]);

describe('mjesta', () => {
  it('svako ima mini igru, a u svakom osim u Splitu mama zove', () => {
    expect(Object.keys(mjesta).sort()).toEqual([...imena].sort());
    for (const ime of imena) {
      expect(Object.keys(igre)).toContain(mjesta[ime].miniigra);
      expect('mamaZoveX' in mjesta[ime]).toBe(ime !== 'split');
      expect(tekstoviMjesta(ime).mama !== undefined).toBe(ime !== 'split');
    }
  });

  it('svako ima suvenir sa slikom i imenom za vitrinu', () => {
    for (const ime of imena) {
      expect(tekstoviMjesta(ime).tocke.suvenir.poslije[0]).toMatchObject({
        slika: expect.stringMatching(/^suvenir-/),
        naslov: expect.stringContaining('Suvenir'),
      });
    }
  });

  it('svaka vožnja vodi u iduće mjesto na ruti', () => {
    imena.slice(0, -1).forEach((ime, i) => {
      expect(voznje[ime as keyof typeof voznje].do).toBe(imena[i + 1]);
    });
  });
});

describe('razgovori', () => {
  it('govore samo likovi koji postoje', () => {
    for (const { tko } of sve) if (tko !== null) expect(Object.keys(likovi)).toContain(tko);
  });

  it('svaki lik ima barem tri rečenice', () => {
    for (const lik of Object.keys(likovi)) {
      expect(sve.filter(({ tko }) => tko === lik).length, lik).toBeGreaterThanOrEqual(3);
    }
  });

  it('odgovor u vožnji mijenja najviše 5 i nikad vrijeme', () => {
    for (const { odgovori } of Object.values(voznje)) {
      expect(odgovori.length).toBeGreaterThanOrEqual(2);
      for (const { ucinak } of odgovori) {
        expect(Object.keys(ucinak)).not.toContain('minute');
        for (const promjena of Object.values(ucinak)) expect(Math.abs(promjena)).toBeLessThanOrEqual(5);
      }
    }
  });
});

describe('mini igre', () => {
  it('lakša inačica mijenja samo ono što igra već ima, i nikad pragove za ocjenu', () => {
    const pragovi = ['udaraca', 'slozenih', 'posto', 'utjeranih', 'tonova', 'sekundi', 'pokusaja'];
    for (const [ime, igra] of Object.entries(igre)) {
      const promjene = Object.keys(igra.lakse);
      expect(promjene.length, ime).toBeGreaterThan(0);
      for (const promjena of promjene) {
        expect(Object.keys(igra), ime).toContain(promjena);
        expect(pragovi, ime).not.toContain(promjena);
      }
    }
  });
});

describe('tajni Varaždin', () => {
  it('ne spada među obična mjesta, a sve njegove slike i uvjeti postoje', () => {
    expect(imena).not.toContain('varazdin');
    expect(varazdin.sat.pozdravi).toHaveLength(3);
    // Knjiga s tragom mora biti baš ona iz Slavonskog Broda.
    expect(zbirka.stranica.mjesto).toBe('slavonski-brod');
    for (const { ako } of sve as (Redak & { ako?: string })[]) if (ako) expect(ako).toBe('tajna/glavni-grad');
    expect(sve.filter((r) => 'ako' in r).length).toBeGreaterThanOrEqual(2);
  });

  it('nagrade njegove mini igre samo daju energiju', () => {
    expect(igre.kante.nagrade).toEqual({ odlicno: { energija: 20 }, prolaz: { energija: 10 }, lose: {} });
  });

  it('pero uvijek ostavi bolji rezultat', () => {
    expect(boljaOcjena('lose', 'prolaz')).toBe('prolaz');
    expect(boljaOcjena('prolaz', 'lose')).toBe('prolaz');
    expect(boljaOcjena('odlicno', 'odlicno')).toBe('odlicno');
  });
});

describe('brojke za igru prstima', () => {
  /** Prstima se ovce tjeraju jednako dugo kao tipkama. */
  const podaciTrajanje = (lakse: boolean) => {
    const { prstima, ...ovce } = igre.ovce;
    return { ...ovce, ...(lakse && ovce.lakse), ...prstima, ...(lakse && prstima.lakse) }.trajanje;
  };

  it('olakšavaju igru, ali ne mijenjaju pragove ni broj ovaca', () => {
    const { prstima, ...ovce } = igre.ovce;
    expect(podaciTrajanje(false)).toBe(60);
    expect(podaciTrajanje(true)).toBe(90);
    expect(prstima.panika).toBe(0);
    for (const polje of ['utjeranih', 'ovaca']) expect(prstima).not.toHaveProperty(polje);
    for (const polje of Object.keys(prstima)) expect(Object.keys(ovce)).toContain(polje);
  });
});

describe('melodije', () => {
  it('svaki kraj na ruti ima svoju', () => {
    expect([...new Set(karta.ruta.map((m) => m.kraj))].sort()).toEqual([...KRAJEVI].sort());
  });

  it('svaki zadatak ima svoju, bržu od glazbe kraja, osim orgulja koje se pamte po sluhu', () => {
    expect([...ZADACI, 'orgulje'].sort()).toEqual(Object.keys(igre).sort());
    expect(new Set(Object.values(zadaci).map((m) => m.note)).size).toBe(ZADACI.length);
    for (const { mjesto, kraj } of karta.ruta) {
      const { miniigra } = mjesta[mjesto as ImeMjesta];
      if (miniigra === 'orgulje') continue;
      expect(zadaci[miniigra as keyof typeof zadaci].tempo, miniigra).toBeGreaterThan(krajevi[kraj as keyof typeof krajevi].tempo);
      const glazbala = new Set(sloziMelodiju(miniigra as (typeof ZADACI)[number]).note.map((n) => n.glazbalo));
      expect([...glazbala]).toEqual(expect.arrayContaining(['bubanj', 'dobos', 'cinela']));
    }
    // Zadatak i kraj istog imena pregazili bi jedan drugoga.
    expect(KRAJEVI.filter((k) => (ZADACI as string[]).includes(k))).toEqual([]);
  });

  it.each([...KRAJEVI, ...ZADACI])('%s: note točno popune taktove i sve su u dosegu', (kraj) => {
    const { note, akordi } = duljinaZapisa(kraj);
    expect(note).toBe(akordi);
    expect(akordi).toBe({ ...krajevi, ...zadaci }[kraj].akordi.length * 8);
    const slozena = sloziMelodiju(kraj);
    for (const nota of slozena.note) {
      expect(nota.pocetak).toBeGreaterThanOrEqual(0);
      expect(nota.pocetak).toBeLessThan(slozena.trajanje);
      expect(nota.frekvencija).toBeGreaterThan(50);
      expect(nota.frekvencija).toBeLessThan(1400);
    }
  });

  it('A4 je 440 Hz, a oktava više dvostruko', () => {
    expect(frekvencija('A4')).toBeCloseTo(440);
    expect(frekvencija('A5')).toBeCloseTo(880);
    expect(frekvencija('Bb4')).toBeCloseTo(frekvencija('A#4'));
    expect(() => frekvencija('H4')).toThrow();
  });
});
