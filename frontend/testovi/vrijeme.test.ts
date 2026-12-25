import { describe, expect, it } from 'vitest';
import voznje from '../src/podaci/voznje.json';
import { ucinak, zbroji } from '../src/sustavi/pravila';
import { danISat, dobaDana, doSvadbe, naVrijeme, sat, trajanje } from '../src/sustavi/vrijeme';

const ROK = 1380;

describe('sat u igri', () => {
  it('kreće u petak u 18:00', () => {
    expect(danISat(0)).toBe('pet 18:00');
    expect(sat(0)).toEqual({ sati: 18, minute: 0 });
  });

  it('u ponoć prelazi u subotu', () => {
    expect(danISat(359)).toBe('pet 23:59');
    expect(danISat(360)).toBe('sub 00:00');
  });

  it('rok je subota u 17:00', () => {
    expect(danISat(ROK)).toBe('sub 17:00');
  });

  it('zna i dane nakon svadbe, sve do idućeg petka', () => {
    expect(danISat(ROK + 24 * 60)).toBe('ned 17:00');
    expect(danISat(7 * 24 * 60)).toBe('pet 18:00');
  });
});

describe('trajanje', () => {
  it.each([
    [0, '0 min'],
    [45, '45 min'],
    [60, '1 h'],
    [75, '1 h 15 min'],
    [180, '3 h'],
    [ROK, '23 h'],
  ])('%i minuta piše se "%s"', (minute, tekst) => {
    expect(trajanje(minute)).toBe(tekst);
  });
});

describe('rok svadbe', () => {
  it('točno 1380 minuta još je na vrijeme, a minuta više nije', () => {
    expect(naVrijeme(ROK)).toBe(true);
    expect(naVrijeme(ROK + 1)).toBe(false);
  });

  it('traka pokazuje koliko je ostalo ili koliko Mate kasni', () => {
    expect(doSvadbe(0)).toBe('svadba za 23 h');
    expect(doSvadbe(ROK - 1)).toBe('svadba za 1 min');
    expect(doSvadbe(ROK)).toBe('svadba za 0 min');
    expect(doSvadbe(ROK + 90)).toBe('kasniš 1 h 30 min');
  });
});

describe('doba dana', () => {
  // Zalazak 18-21 h, noć 21-5 h, zora 5-7 h, dan 7-18 h; minute su od petka u 18:00.
  it.each([
    [0, 'zalazak'],
    [179, 'zalazak'],
    [180, 'noc'],
    [360, 'noc'],
    [659, 'noc'],
    [660, 'zora'],
    [779, 'zora'],
    [780, 'dan'],
    [1439, 'dan'],
    [1440, 'zalazak'],
  ])('nakon %i minuta je %s', (minute, doba) => {
    expect(dobaDana(minute)).toBe(doba);
  });
});

describe('zlatno popodne u Splitu', () => {
  it.each([
    [1079, 'dan'],
    [1080, 'zlatno'],
    [ROK, 'zlatno'],
    [1439, 'zlatno'],
    [1440, 'zalazak'],
    [1620, 'noc'],
  ])('nakon %i minuta je %s', (minute, doba) => {
    expect(dobaDana(minute, 'split')).toBe(doba);
  });

  it('u drugim mjestima tada je običan dan', () => {
    expect(dobaDana(1200, 'sibenik')).toBe('dan');
    expect(dobaDana(1200)).toBe('dan');
  });
});

describe('cijeli put', () => {
  it('ne može biti brži od 1050 minuta', () => {
    const naPutu = Object.values(voznje).reduce((zbroj, { minute }) => zbroj + minute, 0);
    const uMjestu = zbroji(ucinak('osnovno'), ucinak('A')).minute!;
    expect(naPutu).toBe(690);
    expect(naPutu + 9 * uMjestu).toBe(1050);
  });
});
