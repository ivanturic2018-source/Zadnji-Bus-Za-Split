import Phaser from 'phaser';
import { napisi, sirinaTeksta, uFontu } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA as SIRINA_SLIKE } from '../sustavi/ekran';

const VISINA = 15;
const TREPTAJ = 500;
/** Ove tipke ne mijenjaju tekst, pa idu dalje igri: biranje na popisu i odustajanje. */
const ZA_IGRU = ['ArrowUp', 'ArrowDown', 'Escape'];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/**
 * Polje za tekst u fontu igre. Piše se u pravo, nevidljivo polje preglednika iznad slike,
 * jer samo ono otvara tipkovnicu na mobitelu i zna za kvačice.
 */
export class PoljeZaUnos extends Phaser.GameObjects.Container {
  private readonly unos = document.createElement('input');
  private readonly natpis: Phaser.GameObjects.BitmapText;
  private readonly kursor: Phaser.GameObjects.Rectangle;

  /** @param naEnter Potvrda s tipkovnice, i one na mobitelu. */
  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    private readonly sirina: number,
    najvise: number,
    private readonly uputa: string,
    naEnter: () => void,
  ) {
    super(scena, x, y);
    scena.add.existing(this);
    this.natpis = napisi(scena, 5, 0, '', OSNOVNE.krema);
    this.kursor = scena.add.rectangle(5, 3, 1, 9, boja(OSNOVNE.zlatna)).setOrigin(0);
    this.add([
      scena.add.rectangle(0, 0, sirina, VISINA, boja(OSNOVNE.zlatna)).setOrigin(0),
      scena.add.rectangle(1, 1, sirina - 2, VISINA - 2, boja(OSNOVNE.plocaTamna)).setOrigin(0),
      this.natpis,
      this.kursor,
    ]);

    const { unos } = this;
    Object.assign(unos, { type: 'text', maxLength: najvise, autocomplete: 'off', spellcheck: false, enterKeyHint: 'send' });
    unos.setAttribute('aria-label', uputa);
    // Font od 16 px sprječava da iPhone poveća stranicu pri pisanju.
    unos.style.cssText = 'position:fixed;z-index:1;opacity:0;font-size:16px;border:0;padding:0;margin:0';
    unos.addEventListener('keydown', (dogadaj) => {
      if (!ZA_IGRU.includes(dogadaj.key)) dogadaj.stopPropagation();
      if (dogadaj.key !== 'Enter' || dogadaj.repeat || dogadaj.isComposing) return;
      dogadaj.preventDefault();
      naEnter();
    });
    // Na računalu polje uvijek čeka slova, da "e" u nadimku ne postane potvrda.
    unos.addEventListener('blur', () => {
      if (!igraSeDodirom()) window.setTimeout(() => unos.isConnected && unos.focus());
    });
    document.body.append(unos);
    this.namjesti();
    unos.focus();

    const namjesti = () => requestAnimationFrame(() => this.namjesti());
    const osvjezi = (vrijeme: number) => this.osvjezi(vrijeme);
    window.addEventListener('resize', namjesti);
    scena.events.on('update', osvjezi);
    this.once(Phaser.GameObjects.Events.DESTROY, () => {
      window.removeEventListener('resize', namjesti);
      scena.events.off('update', osvjezi);
      unos.remove();
    });
  }

  get vrijednost(): string {
    return this.unos.value.normalize('NFC').trim();
  }

  /** Nevidljivo polje stoji točno preko nacrtanog. */
  private namjesti(): void {
    const { left, top, width } = this.scene.game.canvas.getBoundingClientRect();
    const uvecanje = width / SIRINA_SLIKE;
    Object.assign(this.unos.style, {
      left: `${left + this.x * uvecanje}px`,
      top: `${top + this.y * uvecanje}px`,
      width: `${this.sirina * uvecanje}px`,
      height: `${VISINA * uvecanje}px`,
    });
  }

  private osvjezi(vrijeme: number): void {
    const { value, selectionEnd } = this.unos;
    this.natpis.setText(value ? uFontu(value) : this.uputa).setTint(boja(value ? OSNOVNE.krema : OSNOVNE.plocaTekst));
    const ispred = uFontu(value.slice(0, selectionEnd ?? value.length));
    this.kursor.x = 5 + (ispred ? sirinaTeksta(ispred) + 1 : -1);
    this.kursor.setVisible(document.activeElement === this.unos && vrijeme % (TREPTAJ * 2) < TREPTAJ);
  }
}
