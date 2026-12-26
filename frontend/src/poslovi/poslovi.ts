import type { ImeMjesta } from '../sustavi/mjesto';
import { Gajbe } from './Gajbe';
import { Jaja } from './Jaja';
import { Kosnja } from './Kosnja';
import { Letci } from './Letci';
import { Mreza } from './Mreza';
import { Pladanj } from './Pladanj';
import type { Okruzenje, Posao } from './Posao';
import { Stakla } from './Stakla';
import { Stolice } from './Stolice';
import { Vrece } from './Vrece';
import { Zvona } from './Zvona';

const POSLOVI: Record<ImeMjesta, new (okruzenje: Okruzenje) => Posao> = {
  vukovar: Jaja,
  osijek: Pladanj,
  'slavonski-brod': Stakla,
  zagreb: Letci,
  karlovac: Vrece,
  rijeka: Zvona,
  gospic: Kosnja,
  zadar: Gajbe,
  sibenik: Mreza,
  split: Stolice,
};

export const napraviPosao = (mjesto: ImeMjesta, okruzenje: Okruzenje): Posao => new POSLOVI[mjesto](okruzenje).postavi();
