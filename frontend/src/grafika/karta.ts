import karta from '../podaci/karta.json';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
/** Sjeverozapadni kut karte i koliko piksela ima jedan stupanj zemljopisne širine. */
const KUT = { lon: 13.4, lat: 46.62, x: 152, y: 19 };
const MJERILO = 37;
/** Stupanj dužine je na ovoj širini kraći od stupnja širine. */
const SUZENJE = 0.713;

const KRAJEVI: Record<string, [string, string]> = {
  slavonija: ['#f2b632', '#ffd662'],
  zagreb: ['#8fa9cf', '#a9c0e0'],
  kvarner: ['#6f93a8', '#93b4c4'],
  lika: ['#4b8a45', '#6aa652'],
  dalmacija: ['#f3e2c0', '#fff4dc'],
};

export function naKarti(lon: number, lat: number): { x: number; y: number } {
  return {
    x: Math.round(KUT.x + (lon - KUT.lon) * SUZENJE * MJERILO),
    y: Math.round(KUT.y + (KUT.lat - lat) * MJERILO),
  };
}

type Tocka = [number, number];
const uTocke = (niz: number[][]): Tocka[] =>
  niz.map(([lon, lat]) => {
    const { x, y } = naKarti(lon!, lat!);
    return [x, y];
  });

/** Karta Hrvatske, s bojama krajeva kroz koje Mate prolazi. */
export function nacrtajKartu(p: Platno): void {
  const rnd = sijac(41);
  const obala = uTocke(karta.obala);
  const hrvatska = [...obala, ...uTocke(karta.granica)];

  // More, pa susjedi kao mirna podloga
  p.r(0, 0, 320, 180, '#3f7fc4');
  for (let i = 0; i < 90; i++) p.r(rnd() * 320, rnd() * 180, 3 + rnd() * 5, 1, rnd() < 0.5 ? '#5a98d8' : '#3570b0');
  p.poligon([[142, 0], [142, 52], ...obala, [340, 178], [340, 0]], () => '#5d6a94');

  // Svaki piksel dobije boju kraja kojem pripada najbliže mjesto; Istra nije na ruti.
  const gradovi = [...karta.ruta, karta.istra].map((m) => ({ ...naKarti(m.lon, m.lat), kraj: m.kraj }));
  p.poligon(hrvatska, (x, y) => {
    let kraj = '';
    let najmanje = Infinity;
    for (const g of gradovi) {
      const d = (g.x - x) ** 2 + (g.y - y) ** 2;
      if (d < najmanje) [najmanje, kraj] = [d, g.kraj];
    }
    const [osnovna, svijetla] = KRAJEVI[kraj]!;
    return rnd() < 0.12 ? svijetla : osnovna;
  });
  hrvatska.forEach(([x, y], i) => {
    const [x2, y2] = hrvatska[(i + 1) % hrvatska.length]!;
    p.linija(x, y, x2, y2, O);
  });
  for (const [lon, lat, w, h] of karta.otoci) {
    const { x, y } = naKarti(lon!, lat!);
    p.okvir(x - Math.floor(w! / 2) - 1, y - Math.floor(h! / 2) - 1, w! + 2, h! + 2, KRAJEVI.dalmacija![0], O);
  }
}
