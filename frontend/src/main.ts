import Phaser from 'phaser';
import { Kanu } from './miniigre/Kanu';
import { Lubenice } from './miniigre/Lubenice';
import { NocniTramvaj } from './miniigre/NocniTramvaj';
import { MorskeOrgulje } from './miniigre/MorskeOrgulje';
import { Ovce } from './miniigre/Ovce';
import { Picigin } from './miniigre/Picigin';
import { Skale } from './miniigre/Skale';
import { Traktor } from './miniigre/Traktor';
import { TriTanjura } from './miniigre/TriTanjura';
import { Izbornik } from './scene/Izbornik';
import { Karta } from './scene/Karta';
import { Ljestvica } from './scene/Ljestvica';
import { Mjesto } from './scene/Mjesto';
import { Obrat } from './scene/Obrat';
import { Pauza } from './scene/Pauza';
import { Postavke } from './scene/Postavke';
import { Priprema } from './scene/Priprema';
import { Spica } from './scene/Spica';
import { Trk } from './scene/Trk';
import { Upis } from './scene/Upis';
import { Voznja } from './scene/Voznja';
import { Zavrsetak } from './scene/Zavrsetak';
import { Zbirka } from './scene/Zbirka';
import { pripremiDodir } from './sucelje/gumbi';
import { SIRINA, VISINA } from './sustavi/ekran';
import { pripremiZvuk } from './sustavi/zvuk';

/** Najveće uvećanje pri kojem je svaki piksel igre cijeli broj piksela ekrana. */
function uvecanje(): number {
  const gustoca = window.devicePixelRatio || 1;
  const stane = Math.min(window.innerWidth / SIRINA, window.innerHeight / VISINA) * gustoca;
  return Math.max(1, Math.floor(stane)) / gustoca;
}

const igra = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'igra',
  width: SIRINA,
  height: VISINA,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#2a1a38',
  banner: false,
  // Zvuk ne ide kroz Phaser, nego ga generira sustavi/zvuk.ts.
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.NONE, zoom: uvecanje() },
  scene: [
    Priprema,
    Izbornik,
    Zbirka,
    Ljestvica,
    Mjesto,
    Traktor,
    TriTanjura,
    Lubenice,
    NocniTramvaj,
    Kanu,
    Ovce,
    MorskeOrgulje,
    Skale,
    Picigin,
    Karta,
    Voznja,
    Trk,
    Zavrsetak,
    Obrat,
    Spica,
    Upis,
    Pauza,
    Postavke,
  ],
});

window.addEventListener('resize', () => igra.scale.setZoom(uvecanje()));
pripremiZvuk();
pripremiDodir(igra);

if (import.meta.env.DEV) Object.assign(window, { igra });
