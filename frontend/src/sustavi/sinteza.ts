import type { Glazbalo, Nota, Udaraljka } from './melodija';

export type Zvuk = 'korak' | 'razgovor' | 'novac' | 'kulen' | 'mobitel' | 'uspjeh' | 'neuspjeh' | 'pijetao' | 'pogodak' | 'promasaj' | 'zvono' | 'avion';

interface Ton {
  od: number;
  /** Visina do koje ton klizi. */
  do?: number;
  kada: number;
  trajanje: number;
  glasnoca: number;
  val?: OscillatorType;
  /** Prigušuje sve iznad ove visine, da kvadratni val ne reže uho. */
  prigusi?: number;
  /** Trajanje početka tona; dulje zvuči mekše. */
  napad?: number;
  /** Ton drži glasnoću do kraja, umjesto da zamire kao trznuta žica. */
  drzi?: boolean;
}

/** Jedan ton s početkom i zamiranjem. */
function ton(zvuk: BaseAudioContext, cilj: AudioNode, t: Ton): void {
  const { od, do: kraj = od, kada, trajanje, glasnoca, val = 'square', prigusi, napad = 0.005, drzi } = t;
  const izvor = zvuk.createOscillator();
  izvor.type = val;
  izvor.frequency.setValueAtTime(od, kada);
  if (kraj !== od) izvor.frequency.exponentialRampToValueAtTime(kraj, kada + trajanje);

  const pojacalo = zvuk.createGain();
  pojacalo.gain.setValueAtTime(0, kada);
  pojacalo.gain.linearRampToValueAtTime(glasnoca, kada + napad);
  if (drzi) pojacalo.gain.setValueAtTime(glasnoca, kada + Math.max(napad, trajanje * 0.75));
  pojacalo.gain.exponentialRampToValueAtTime(0.0008, kada + Math.max(trajanje, napad + 0.02));

  if (prigusi) {
    const sito = zvuk.createBiquadFilter();
    sito.type = 'lowpass';
    sito.frequency.value = prigusi;
    izvor.connect(sito).connect(pojacalo);
  } else {
    izvor.connect(pojacalo);
  }
  pojacalo.connect(cilj);
  izvor.start(kada);
  izvor.stop(kada + trajanje + 0.05);
}

let sum: AudioBuffer | undefined;

/** Kratak šum: korak, zalogaj. */
function sustaj(zvuk: BaseAudioContext, cilj: AudioNode, kada: number, trajanje: number, visina: number, glasnoca: number): void {
  if (sum?.sampleRate !== zvuk.sampleRate) {
    sum = zvuk.createBuffer(1, zvuk.sampleRate / 2, zvuk.sampleRate);
    const uzorci = sum.getChannelData(0);
    for (let i = 0; i < uzorci.length; i++) uzorci[i] = Math.random() * 2 - 1;
  }
  const izvor = zvuk.createBufferSource();
  izvor.buffer = sum;
  const sito = zvuk.createBiquadFilter();
  sito.type = 'bandpass';
  sito.frequency.value = visina;
  const pojacalo = zvuk.createGain();
  pojacalo.gain.setValueAtTime(glasnoca, kada);
  pojacalo.gain.exponentialRampToValueAtTime(0.0008, kada + trajanje);
  izvor.connect(sito).connect(pojacalo).connect(cilj);
  izvor.start(kada, Math.random() * 0.2, trajanje);
}

/** @param visina Množi visinu tona, npr. da svaki lik govori svojim glasom. */
export function odsvirajZvuk(zvuk: BaseAudioContext, cilj: AudioNode, ime: Zvuk, kada: number, visina = 1): void {
  const t = (podaci: Omit<Ton, 'kada'> & { nakon?: number }) => {
    const { nakon = 0, ...ostalo } = podaci;
    ton(zvuk, cilj, { ...ostalo, kada: kada + nakon });
  };
  switch (ime) {
    case 'korak':
      sustaj(zvuk, cilj, kada, 0.06, 420 * visina, 1.15);
      break;
    case 'razgovor':
      t({ od: 260 * visina, do: 230 * visina, trajanje: 0.045, glasnoca: 0.25, prigusi: 1800 });
      break;
    case 'novac':
      t({ od: 1760, trajanje: 0.1, glasnoca: 0.19, val: 'triangle' });
      t({ od: 2217, trajanje: 0.12, glasnoca: 0.19, val: 'triangle', nakon: 0.07 });
      t({ od: 1865, trajanje: 0.3, glasnoca: 0.16, val: 'triangle', nakon: 0.15 });
      break;
    case 'kulen':
      // Tri zalogaja pa tužan silazak
      for (const i of [0, 1, 2]) sustaj(zvuk, cilj, kada + i * 0.11, 0.08, 1100 - i * 150, 1.4);
      t({ od: 392, do: 185, trajanje: 0.4, glasnoca: 0.3, val: 'triangle', nakon: 0.36 });
      break;
    case 'mobitel':
      for (const zvono of [0, 0.75]) {
        for (let i = 0; i < 10; i++) {
          t({ od: i % 2 ? 1175 : 988, trajanje: 0.05, glasnoca: 0.19, prigusi: 3200, nakon: zvono + i * 0.05 });
        }
      }
      break;
    case 'uspjeh':
      [523.3, 659.3, 784, 1046.5].forEach((od, i) =>
        t({ od, trajanje: i === 3 ? 0.4 : 0.12, glasnoca: 0.16, prigusi: 3000, nakon: i * 0.09 }),
      );
      break;
    case 'neuspjeh':
      [349.2, 329.6, 311.1].forEach((od, i) =>
        t({ od, do: i === 2 ? od * 0.8 : od, trajanje: i === 2 ? 0.55 : 0.18, glasnoca: 0.21, prigusi: 1500, nakon: i * 0.2 }),
      );
      break;
    case 'pogodak':
      t({ od: 784, trajanje: 0.06, glasnoca: 0.13, val: 'triangle' });
      t({ od: 1175, trajanje: 0.11, glasnoca: 0.13, val: 'triangle', nakon: 0.05 });
      break;
    case 'promasaj':
      t({ od: 210, do: 120, trajanje: 0.16, glasnoca: 0.22, prigusi: 900 });
      break;
    case 'zvono':
      // Ding-dong
      for (const [nakon, od] of [[0, 659.3], [0.42, 523.3]] as const) {
        t({ od, trajanje: 1.1, glasnoca: 0.22, val: 'sine', nakon });
        t({ od: od * 2.76, trajanje: 0.35, glasnoca: 0.05, val: 'sine', nakon });
      }
      break;
    case 'avion':
      // Brujanje koje naraste i ode, a iznad njega zviždi zrak.
      t({ od: 78, do: 122, trajanje: 3.8, glasnoca: 0.26, val: 'sawtooth', prigusi: 420, napad: 1.5, drzi: true });
      t({ od: 81, do: 126, trajanje: 3.8, glasnoca: 0.2, val: 'sawtooth', prigusi: 420, napad: 1.5, drzi: true });
      for (let i = 0; i < 18; i++) sustaj(zvuk, cilj, kada + i * 0.2, 0.4, 500 + i * 55, 0.32 * Math.sin((Math.PI * (i + 1)) / 20));
      break;
    case 'pijetao':
      // Ku-ku-ri-kuuu
      for (const [nakon, od, doVisine, trajanje] of [
        [0, 520, 660, 0.12],
        [0.15, 640, 720, 0.12],
        [0.3, 860, 980, 0.2],
        [0.52, 1020, 620, 0.65],
      ] as const) {
        t({ od, do: doVisine, trajanje, glasnoca: 0.16, val: 'sawtooth', prigusi: 2600, napad: 0.02, drzi: true, nakon });
      }
      break;
  }
}

/** Kako zvuči pojedino glazbalo; trznuta zamiru, a puhačka drže ton. */
const GLAZBALA: Record<Exclude<Glazbalo, Udaraljka>, Pick<Ton, 'val' | 'prigusi' | 'napad' | 'drzi' | 'glasnoca'> & { zamire?: number }> = {
  tamburica: { val: 'sawtooth', prigusi: 3200, glasnoca: 0.11, zamire: 0.22 },
  mandolina: { val: 'square', prigusi: 2600, glasnoca: 0.08, zamire: 0.32 },
  cembalo: { val: 'sawtooth', prigusi: 4200, glasnoca: 0.09, zamire: 0.42 },
  klarinet: { val: 'square', prigusi: 1500, glasnoca: 0.09, napad: 0.03, drzi: true },
  frula: { val: 'sine', glasnoca: 0.16, napad: 0.07, drzi: true },
  bas: { val: 'triangle', glasnoca: 0.2, zamire: 0.5 },
  pratnja: { val: 'triangle', glasnoca: 0.06, zamire: 0.35 },
};
/** Tamburica i mandolina dugi ton drže brzim ponavljanjem trzaja. */
const TREMOLO: Partial<Record<Glazbalo, number>> = { tamburica: 0.085, mandolina: 0.1 };

/** Bubanj je ton koji brzo potone, a doboš i činela su kratak šum. */
function udari(zvuk: BaseAudioContext, cilj: AudioNode, sto: Udaraljka, kada: number): void {
  if (sto === 'bubanj') ton(zvuk, cilj, { od: 150, do: 46, kada, trajanje: 0.13, glasnoca: 0.34, val: 'sine' });
  else if (sto === 'dobos') sustaj(zvuk, cilj, kada, 0.09, 1900, 0.34);
  else sustaj(zvuk, cilj, kada, 0.03, 7500, 0.12);
}

export function odsvirajNotu(zvuk: BaseAudioContext, cilj: AudioNode, nota: Nota, kada: number): void {
  const { glazbalo } = nota;
  if (glazbalo === 'bubanj' || glazbalo === 'dobos' || glazbalo === 'cinela') {
    udari(zvuk, cilj, glazbalo, kada);
    return;
  }
  const { zamire, ...boja } = GLAZBALA[glazbalo];
  const razmak = TREMOLO[glazbalo];
  const trzaja = razmak && nota.trajanje > 0.3 ? Math.floor(nota.trajanje / razmak) : 1;
  for (let i = 0; i < trzaja; i++) {
    ton(zvuk, cilj, {
      ...boja,
      od: nota.frekvencija,
      kada: kada + i * (razmak ?? 0),
      trajanje: zamire ? Math.min(zamire, nota.trajanje + 0.1) : nota.trajanje,
      glasnoca: boja.glasnoca * (i ? 0.6 : 1),
    });
  }
}

/** Dubok, mek ton morskih orgulja. */
export function odsvirajOrgulje(zvuk: BaseAudioContext, cilj: AudioNode, visina: number, trajanje: number, kada: number): void {
  for (const [val, puta] of [['sine', 1], ['triangle', 0.5]] as const) {
    ton(zvuk, cilj, { od: visina * puta, val, kada, trajanje: trajanje + 0.35, glasnoca: 0.28, napad: 0.05 });
  }
}
