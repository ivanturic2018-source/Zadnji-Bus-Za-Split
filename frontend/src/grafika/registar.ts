import type Phaser from 'phaser';
import slike from 'virtual:slike';
import likovi from '../podaci/likovi.json';
import { odabrana } from '../sustavi/odjeca';
import * as brod from './brod';
import * as dalmacija from './dalmacija';
import * as gospic from './gospic';
import * as karlovac from './karlovac';
import { nacrtajKartu } from './karta';
import {
  BROJ_KADROVA_MATE,
  nacrtajJozu,
  nacrtajKokos,
  nacrtajKulen,
  nacrtajKulenURuksaku,
  nacrtajMatu,
  nacrtajPortretJoze,
} from './likovi';
import { nacrtajNebo } from './nebo';
import { nacrtajOsobu, nacrtajPortret, type Izgled } from './osobe';
import { nacrtajPortretMate, STILOVI } from './odjeca';
import * as osijek from './osijek';
import { KADAR_OKRET, PLOCICA, nacrtajPlocicu, nacrtajPlocu } from './ploca';
import { Platno } from './platno';
import * as poslovi from './poslovi';
import * as poziv from './poziv';
import * as putem from './putem';
import * as rijeka from './rijeka';
import * as split from './split';
import * as sucelje from './sucelje';
import { AUTO, BUS, TRAKTOR, nacrtajAuto, nacrtajBusSNatpisom, nacrtajTraktor } from './vozila';
import * as uvod from './uvod';
import * as varazdin from './varazdin';
import * as vitrina from './vitrina';
import * as vukovar from './vukovar';
import * as zagreb from './zagreb';

interface Slika {
  sirina: number;
  visina: number;
  /** Kadrovi stoje u jednom redu, slijeva nadesno. */
  kadrova?: number;
  crtaj: (p: Platno, kadar: number) => void;
}

export const PLOCA_IZBORNIKA = { sirina: 168, visina: 138, nosac: 6 };
export const PLOCA_PAUZE = { sirina: 128, visina: 67, nosac: 52 };
export const PLOCA_POSTAVKI = { sirina: 216, visina: 118, nosac: 24 };
export const PLOCA_RAZGOVORA = { sirina: 304, visina: 50, nosac: 3 };
export const PLOCA_IZBORA = { sirina: 304, visina: 74, nosac: 3 };
export const PLOCA_KOMENTARA = { sirina: 304, visina: 138, nosac: 3 };
/** Visi nisko, da iznad nje stane kartica "Kraj". */
export const PLOCA_NASTAVKA = { sirina: 167, visina: 58, nosac: 100 };
export const PLOCA_KARTE = { sirina: 128, visina: 64, nosac: 3 };
export const PLOCA_SPICE = { sirina: 138, visina: 74, nosac: 12 };

/** Viseća ploča, ista kao u izborniku, u zadanoj veličini. */
function ploca({ sirina, visina, nosac }: { sirina: number; visina: number; nosac: number }): Slika {
  return { sirina, visina: visina + nosac, crtaj: (p) => nacrtajPlocu(p, sirina, visina, nosac) };
}

/** Zgrada ili lampa i zasebna slika njezinih svjetala, koja se pali navečer. */
function saSvjetlima(
  ime: string,
  sirina: number,
  visina: number,
  crtaj: Slika['crtaj'],
  svjetla: Slika['crtaj'],
): Record<string, Slika> {
  return { [ime]: { sirina, visina, crtaj }, [`${ime}-svjetla`]: { sirina, visina, crtaj: svjetla } };
}

/**
 * Sve slike u igri. Ključ je ujedno ime PNG datoteke: kad u public/slike postoji
 * npr. "mate.png" istih dimenzija, igra koristi nju umjesto crteža iz koda.
 */
const SLIKE: Record<string, Slika> = {
  mate: { sirina: 16, visina: 24, kadrova: BROJ_KADROVA_MATE, crtaj: (p, kadar) => nacrtajMatu(p, kadar, STILOVI[odabrana()]) },
  jozo: { sirina: 16, visina: 16, kadrova: 4, crtaj: nacrtajJozu },
  'portret-jozo': { sirina: 32, visina: 32, crtaj: nacrtajPortretJoze },
  kokos: { sirina: 12, visina: 11, kadrova: 3, crtaj: nacrtajKokos },
  kulen: { sirina: 12, visina: 6, crtaj: nacrtajKulen },
  'kulen-ruksak': { sirina: 4, visina: 9, crtaj: nacrtajKulenURuksaku },

  bus: { ...BUS, kadrova: 5, crtaj: nacrtajBusSNatpisom },
  traktor: { ...TRAKTOR, crtaj: nacrtajTraktor },
  auto: { ...AUTO, crtaj: nacrtajAuto },

  'nebo-zalazak': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'zalazak') },
  'nebo-noc': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'noc') },
  'nebo-zora': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'zora') },
  'nebo-dan': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'dan') },
  'nebo-zlatno': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'zlatno') },
  'nebo-kisa': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'kisa') },
  oblak: { sirina: 48, visina: 20, kadrova: 2, crtaj: vukovar.nacrtajOblak },

  'vukovar-daleko': { sirina: 480, visina: 180, crtaj: (p) => vukovar.nacrtajDaleko(p, 480) },
  'vukovar-sredina': { sirina: 720, visina: 180, crtaj: (p) => vukovar.nacrtajSredinu(p, 720) },
  'vukovar-tlo': { sirina: 1120, visina: 180, crtaj: (p) => vukovar.nacrtajTlo(p, 1120) },

  kolodvor: { sirina: 106, visina: 66, crtaj: vukovar.nacrtajKolodvor },
  'kuca-kate': { sirina: 122, visina: 68, crtaj: vukovar.nacrtajKucuKate },
  ograda: { sirina: 64, visina: 21, crtaj: vukovar.nacrtajOgradu },
  bala: { sirina: 27, visina: 27, crtaj: vukovar.nacrtajBalu },
  klupa: { sirina: 30, visina: 16, crtaj: vukovar.nacrtajKlupu },
  putokaz: { sirina: 58, visina: 44, crtaj: vukovar.nacrtajPutokaz },
  stablo: { sirina: 48, visina: 62, crtaj: vukovar.nacrtajStablo },
  prikolica: { sirina: 49, visina: 35, crtaj: vukovar.nacrtajPrikolicu },
  automat: { sirina: 18, visina: 32, crtaj: vukovar.nacrtajAutomat },
  kosara: { sirina: 14, visina: 12, crtaj: vukovar.nacrtajKosaru },
  sjaj: { sirina: 9, visina: 9, kadrova: 3, crtaj: vukovar.nacrtajSjaj },
  'suvenir-vukovar': { sirina: 32, visina: 32, crtaj: vukovar.nacrtajGolubicu },

  'osijek-daleko': { sirina: 480, visina: 180, crtaj: (p) => osijek.nacrtajDaleko(p, 480) },
  'osijek-sredina': { sirina: 720, visina: 180, crtaj: (p) => osijek.nacrtajSredinu(p, 720) },
  'osijek-tlo': { sirina: 1120, visina: 180, crtaj: (p) => osijek.nacrtajTlo(p, 1120) },
  ...saSvjetlima('secesija-zuta', 79, 90, (p) => osijek.nacrtajSecesiju(p, '#ffd98c', '#3f9a72'), osijek.nacrtajSvjetlaSecesije),
  ...saSvjetlima('secesija-zelena', 79, 90, (p) => osijek.nacrtajSecesiju(p, '#a8d4b0', '#c9669f'), osijek.nacrtajSvjetlaSecesije),
  ...saSvjetlima('kafic', 96, 64, osijek.nacrtajKafic, osijek.nacrtajSvjetlaKafica),
  ...saSvjetlima('pekara', 40, 48, osijek.nacrtajPekaru, osijek.nacrtajSvjetlaPekare),
  ...saSvjetlima('kuca-marice', 108, 69, osijek.nacrtajKucuMarice, osijek.nacrtajSvjetlaMarice),
  ...saSvjetlima('lampa', 30, 60, osijek.nacrtajLampu, osijek.nacrtajSvjetloLampe),
  kapija: { sirina: 74, visina: 68, crtaj: osijek.nacrtajKapiju },
  suncobran: { sirina: 34, visina: 42, crtaj: osijek.nacrtajSuncobran },
  pladanj: { sirina: 14, visina: 18, crtaj: osijek.nacrtajPladanj },
  ...saSvjetlima('kotao', 31, 36, osijek.nacrtajKotao, osijek.nacrtajVatru),
  drva: { sirina: 33, visina: 23, crtaj: osijek.nacrtajDrva },
  'suvenir-osijek': { sirina: 32, visina: 32, crtaj: osijek.nacrtajKotlic },
  kuhinja: { sirina: 320, visina: 180, crtaj: osijek.nacrtajKuhinju },
  'stol-kuhinja': { sirina: 320, visina: 64, crtaj: osijek.nacrtajStol },
  tanjur: { sirina: 80, visina: 18, kadrova: 12, crtaj: osijek.nacrtajTanjur },
  zlica: { sirina: 13, visina: 26, kadrova: 2, crtaj: osijek.nacrtajZlicu },

  'brod-daleko': { sirina: 480, visina: 180, crtaj: (p) => brod.nacrtajDaleko(p, 480) },
  'brod-sredina': { sirina: 720, visina: 180, crtaj: (p) => brod.nacrtajSredinu(p, 720) },
  'brod-tlo': { sirina: 1120, visina: 180, crtaj: (p) => brod.nacrtajTlo(p, 1120) },
  ...saSvjetlima('trgovina', 160, 64, brod.nacrtajTrgovinu, brod.nacrtajSvjetlaTrgovine),
  ...saSvjetlima('pumpa', 144, 75, brod.nacrtajPumpu, brod.nacrtajSvjetlaPumpe),
  ...saSvjetlima('grill', 42, 48, brod.nacrtajGrill, brod.nacrtajSvjetlaGrilla),
  orkestar: { sirina: 45, visina: 31, crtaj: brod.nacrtajOrkestar },
  kanta: { sirina: 14, visina: 16, crtaj: brod.nacrtajKantu },
  prosute: { sirina: 184, visina: 18, crtaj: brod.nacrtajProsute },
  'tabla-zagreb': { sirina: 70, visina: 62, crtaj: brod.nacrtajTablu },
  'suvenir-brod': { sirina: 32, visina: 32, crtaj: brod.nacrtajKnjigu },
  kamion: { ...brod.KAMION, crtaj: (p) => brod.nacrtajKamion(p, true) },
  'kamion-prazan': { ...brod.KAMION, crtaj: (p) => brod.nacrtajKamion(p, false) },
  lubenica: { sirina: 17, visina: 17, kadrova: 4, crtaj: (p, kadar) => brod.nacrtajLubenicu(p, 8, kadar * -0.6) },
  'lubenica-mala': { sirina: 13, visina: 13, crtaj: (p) => brod.nacrtajLubenicu(p, 6) },
  'lubenica-srednja': { sirina: 15, visina: 15, crtaj: (p) => brod.nacrtajLubenicu(p, 7) },
  'lubenica-velika': { sirina: 19, visina: 19, crtaj: (p) => brod.nacrtajLubenicu(p, 9) },
  'dno-prikolice': { ...brod.DNO_PRIKOLICE, crtaj: brod.nacrtajDnoPrikolice },
  podvozak: { sirina: 120, visina: 24, crtaj: brod.nacrtajPodvozak },

  'zagreb-daleko': { sirina: 480, visina: 180, crtaj: (p) => zagreb.nacrtajDaleko(p, 480) },
  'zagreb-sredina': { sirina: 720, visina: 180, crtaj: (p) => zagreb.nacrtajSredinu(p, 720) },
  'zagreb-tlo': { sirina: 1120, visina: 180, crtaj: (p) => zagreb.nacrtajTlo(p, 1120) },
  ...saSvjetlima('zgrada-siva', 79, 90, (p) => osijek.nacrtajSecesiju(p, '#c3d0e4', '#6f82a8'), osijek.nacrtajSvjetlaSecesije),
  ...saSvjetlima('zgrada-plava', 79, 90, (p) => osijek.nacrtajSecesiju(p, '#8fa9cf', '#d9e0ec'), osijek.nacrtajSvjetlaSecesije),
  ...saSvjetlima('burek', 42, 48, zagreb.nacrtajBurek, zagreb.nacrtajSvjetlaBureka),
  ...saSvjetlima('stajaliste', 96, 58, zagreb.nacrtajStajaliste, zagreb.nacrtajSvjetlaStajalista),
  kip: { sirina: 60, visina: 75, crtaj: zagreb.nacrtajKip },
  zdenac: { sirina: 44, visina: 24, crtaj: zagreb.nacrtajZdenac },
  letci: { sirina: 18, visina: 14, crtaj: zagreb.nacrtajLetke },
  folkloras: { sirina: 22, visina: 24, crtaj: zagreb.nacrtajFolklorasa },
  'suvenir-zagreb': { sirina: 32, visina: 32, crtaj: zagreb.nacrtajSrce },
  tramvaj: { ...zagreb.TRAMVAJ, kadrova: 2, crtaj: zagreb.nacrtajTramvaj },
  stanica: { sirina: 320, visina: 180, crtaj: zagreb.nacrtajStanicu },
  kombi: { ...zagreb.KOMBI, crtaj: zagreb.nacrtajKombi },
  'brezuljci-sredina': { sirina: putem.KRUG, visina: 180, crtaj: zagreb.nacrtajBrezuljke },

  'karlovac-daleko': { sirina: 480, visina: 180, crtaj: (p) => karlovac.nacrtajDaleko(p, 480) },
  'karlovac-sredina': { sirina: 720, visina: 180, crtaj: (p) => karlovac.nacrtajSredinu(p, 720) },
  'karlovac-tlo': { sirina: 1120, visina: 180, crtaj: (p) => karlovac.nacrtajTlo(p, 1120) },
  vrba: { sirina: 74, visina: 74, crtaj: karlovac.nacrtajVrbu },
  most: { sirina: 150, visina: 42, crtaj: karlovac.nacrtajMost },
  vrece: { sirina: 24, visina: 20, crtaj: karlovac.nacrtajVrece },
  pecanje: { sirina: 34, visina: 26, crtaj: karlovac.nacrtajPecanje },
  kosnice: { sirina: 82, visina: 33, crtaj: karlovac.nacrtajKosnice },
  'kanu-obala': { ...karlovac.KANU, crtaj: karlovac.nacrtajKanu },
  'suvenir-karlovac': { sirina: 32, visina: 32, crtaj: karlovac.nacrtajZvijezdu },
  rijeka: { sirina: putem.KRUG, visina: 180, crtaj: karlovac.nacrtajRijeku },
  kamen: { sirina: 26, visina: 18, crtaj: karlovac.nacrtajKamen },
  grana: { sirina: 39, visina: 17, crtaj: karlovac.nacrtajGranu },
  bova: { sirina: 16, visina: 16, crtaj: karlovac.nacrtajBovu },
  kljuc: { sirina: 23, visina: 11, crtaj: karlovac.nacrtajKljuc },
  'kombi-pcelar': { ...karlovac.KOMBI_PCELAR, crtaj: karlovac.nacrtajKombiPcelar },
  pcela: { sirina: 14, visina: 12, kadrova: 2, crtaj: karlovac.nacrtajPcelu },

  'rijeka-daleko': { sirina: 480, visina: 180, crtaj: (p) => rijeka.nacrtajDaleko(p, 480) },
  'rijeka-sredina': { sirina: 720, visina: 180, crtaj: (p) => rijeka.nacrtajSredinu(p, 720) },
  'rijeka-tlo': { sirina: 1120, visina: 180, crtaj: (p) => rijeka.nacrtajTlo(p, 1120) },
  'kvarner-daleko': { sirina: putem.KRUG, visina: 180, crtaj: rijeka.nacrtajKvarnerDaleko },
  'kvarner-sredina': { sirina: putem.KRUG, visina: 180, crtaj: rijeka.nacrtajKvarnerSredinu },
  'tabla-rijeka': { sirina: 52, visina: 44, crtaj: rijeka.nacrtajTablu },
  'toranj-rijeka': { sirina: 48, visina: 114, crtaj: rijeka.nacrtajToranj },
  trznica: { sirina: 76, visina: 50, crtaj: rijeka.nacrtajTrznicu },
  kisobrani: { sirina: 60, visina: 42, crtaj: rijeka.nacrtajKisobrane },
  setaci: { sirina: 36, visina: 24, crtaj: rijeka.nacrtajSetace },
  zvoncari: { sirina: 34, visina: 25, crtaj: rijeka.nacrtajZvoncare },
  zvona: { sirina: 23, visina: 15, crtaj: rijeka.nacrtajZvona },
  skladiste: { sirina: 80, visina: 54, crtaj: rijeka.nacrtajSkladiste },
  'dizalica-luka': { sirina: 110, visina: 120, crtaj: rijeka.nacrtajDizalicu },
  motor: { ...rijeka.MOTOR, crtaj: rijeka.nacrtajMotor },
  'motor-prikolica': { ...rijeka.PRIKOLICA, crtaj: rijeka.nacrtajPrikolicu },
  'jozo-naocale': { sirina: 16, visina: 16, crtaj: varazdin.nacrtajJozuSNaocalama },
  'suvenir-rijeka': { sirina: 32, visina: 32, crtaj: rijeka.nacrtajZvono },
  luka: { sirina: 320, visina: 180, crtaj: rijeka.nacrtajLuku },
  nosac: { sirina: 320, visina: 9, crtaj: rijeka.nacrtajNosac },
  kolica: { sirina: 22, visina: 12, crtaj: rijeka.nacrtajKolica },
  kuka: { sirina: 11, visina: 9, crtaj: rijeka.nacrtajKuku },

  'sat-trg': { sirina: 22, visina: 60, crtaj: varazdin.nacrtajSatNaTrgu },
  'tramvaj-zlatni': { ...varazdin.TRAMVAJ_ZLATNI, kadrova: 2, crtaj: varazdin.nacrtajTramvaj },
  'varazdin-daleko': { sirina: 480, visina: 180, crtaj: (p) => varazdin.nacrtajDaleko(p, 480) },
  'varazdin-sredina': { sirina: 720, visina: 180, crtaj: (p) => varazdin.nacrtajSredinu(p, 720) },
  'varazdin-tlo': { sirina: 1120, visina: 180, crtaj: (p) => varazdin.nacrtajTlo(p, 1120) },
  'gradska-vrata': { sirina: 90, visina: 100, crtaj: varazdin.nacrtajVrata },
  bacve: { sirina: 43, visina: 23, crtaj: varazdin.nacrtajBacve },
  bunar: { sirina: 36, visina: 40, crtaj: varazdin.nacrtajBunar },
  lampion: { sirina: 15, visina: 47, crtaj: varazdin.nacrtajLampion },
  kocija: { sirina: 84, visina: 46, crtaj: varazdin.nacrtajKociju },
  stafelaj: { sirina: 24, visina: 35, kadrova: 2, crtaj: varazdin.nacrtajStafelaj },
  sijeno: { sirina: 44, visina: 38, kadrova: 2, crtaj: varazdin.nacrtajSijeno },
  'toranj-varazdin': { sirina: 62, visina: 128, crtaj: varazdin.nacrtajToranj },
  krmaca: { sirina: 32, visina: 18, kadrova: 2, crtaj: varazdin.nacrtajKrmacu },
  'okvir-barok': { ...varazdin.OKVIR_BAROK, crtaj: varazdin.nacrtajOkvir },
  'jozo-perika': { sirina: 16, visina: 16, kadrova: 4, crtaj: varazdin.nacrtajJozuSPerikom },
  'portret-jozo-perika': { sirina: 32, visina: 32, crtaj: varazdin.nacrtajPortretJozeSPerikom },
  'kapa-garde': { sirina: 10, visina: 11, crtaj: varazdin.nacrtajKapu },
  'suvenir-varazdin': { sirina: 32, visina: 32, crtaj: varazdin.nacrtajPero },
  'slika-1776': { ...varazdin.SLIKA_1776, crtaj: varazdin.nacrtajSliku },
  'trg-varazdin': { sirina: 320, visina: 180, crtaj: varazdin.nacrtajTrg },
  'kuca-kante': { ...varazdin.KUCA, kadrova: 4, crtaj: varazdin.nacrtajKucu },
  'kanta-voda': { sirina: 9, visina: 9, kadrova: 2, crtaj: varazdin.nacrtajKantu },
  iskra: { sirina: 5, visina: 7, crtaj: varazdin.nacrtajIskru },
  mlaz: { sirina: 12, visina: 14, crtaj: varazdin.nacrtajMlaz },
  zvjezdica: { sirina: 9, visina: 9, crtaj: sucelje.nacrtajZvjezdicu },

  'velebit-daleko': { sirina: putem.KRUG, visina: 180, crtaj: gospic.nacrtajVelebit },
  'lika-sredina': { sirina: putem.KRUG, visina: 180, crtaj: gospic.nacrtajLiku },
  'velebit-sredina': { sirina: putem.KRUG, visina: 180, crtaj: gospic.nacrtajKamenjar },
  'gospic-sredina': { sirina: 720, visina: 180, crtaj: (p) => gospic.nacrtajSredinu(p, 720) },
  'gospic-tlo': { sirina: 1120, visina: 180, crtaj: (p) => gospic.nacrtajTlo(p, 1120) },
  stog: { sirina: 46, visina: 44, crtaj: gospic.nacrtajStog },
  'ograda-drvena': { sirina: 64, visina: 22, crtaj: gospic.nacrtajOgradu },
  stala: { sirina: 92, visina: 62, crtaj: gospic.nacrtajStalu },
  'kuca-mande': { sirina: 106, visina: 66, crtaj: gospic.nacrtajKucuMande },
  'stol-sir': { sirina: 34, visina: 27, crtaj: gospic.nacrtajStolSira },
  kosa: { sirina: 14, visina: 31, crtaj: gospic.nacrtajKosu },
  pas: { sirina: 20, visina: 14, crtaj: gospic.nacrtajPsa },
  ovca: { sirina: 16, visina: 11, kadrova: 2, crtaj: gospic.nacrtajOvcu },
  stado: { sirina: 120, visina: 24, crtaj: gospic.nacrtajStado },
  'suvenir-gospic': { sirina: 32, visina: 32, crtaj: gospic.nacrtajKapu },
  kapa: { sirina: 16, visina: 9, kadrova: 2, crtaj: gospic.nacrtajLetecuKapu },
  pasnjak: { sirina: 320, visina: 180, crtaj: gospic.nacrtajPasnjak },
  terenac: { ...gospic.TERENAC, crtaj: gospic.nacrtajTerenac },

  'more-daleko': { sirina: putem.KRUG, visina: 180, crtaj: dalmacija.nacrtajMore },
  'more-sredina': { sirina: putem.KRUG, visina: 180, crtaj: dalmacija.nacrtajOtocice },
  'more-valovi': { sirina: putem.KRUG, visina: 180, crtaj: dalmacija.nacrtajValove },
  'dalmacija-sredina': { sirina: putem.KRUG, visina: 180, crtaj: dalmacija.nacrtajObalu },
  'dalmacija-tlo': { sirina: 1120, visina: 180, crtaj: (p) => dalmacija.nacrtajTlo(p, 1120) },
  'zadar-sredina': { sirina: 720, visina: 180, crtaj: (p) => dalmacija.nacrtajZadar(p, 720) },
  'sibenik-sredina': { sirina: 720, visina: 180, crtaj: (p) => dalmacija.nacrtajSibenik(p, 720) },
  palma: { sirina: 53, visina: 75, crtaj: dalmacija.nacrtajPalmu },
  'kamena-kuca': { sirina: 92, visina: 96, crtaj: (p) => dalmacija.nacrtajKucu(p) },
  'kuca-nona': { sirina: 92, visina: 96, crtaj: dalmacija.nacrtajKucuNone },
  donat: { sirina: 102, visina: 99, crtaj: dalmacija.nacrtajDonat },
  'stand-zorka': { sirina: 60, visina: 48, crtaj: dalmacija.nacrtajStand },
  gajbe: { sirina: 24, visina: 24, crtaj: dalmacija.nacrtajGajbe },
  sladoled: { sirina: 34, visina: 50, crtaj: dalmacija.nacrtajSladoled },
  kofer: { sirina: 34, visina: 22, crtaj: dalmacija.nacrtajKofer },
  'stepenice-orgulje': { sirina: 104, visina: 25, crtaj: dalmacija.nacrtajStepenice },
  'katedrala-sibenik': { sirina: 128, visina: 100, crtaj: dalmacija.nacrtajKatedralu },
  'stol-konoba': { sirina: 34, visina: 31, crtaj: dalmacija.nacrtajStolKonobe },
  mreza: { sirina: 36, visina: 20, crtaj: dalmacija.nacrtajMrezu },
  'klapa-pjeva': { sirina: 50, visina: 24, crtaj: dalmacija.nacrtajKlapu },
  skale: { sirina: 158, visina: 80, crtaj: dalmacija.nacrtajSkale },
  galeb: { sirina: 24, visina: 16, kadrova: 2, crtaj: dalmacija.nacrtajGaleba },
  'galeb-lopov': { sirina: 26, visina: 22, crtaj: dalmacija.nacrtajGalebaLopova },
  macka: { sirina: 19, visina: 13, kadrova: 2, crtaj: dalmacija.nacrtajMacku },
  'suvenir-zadar': { sirina: 32, visina: 32, crtaj: dalmacija.nacrtajBocicu },
  'suvenir-sibenik': { sirina: 32, visina: 32, crtaj: dalmacija.nacrtajBotun },
  'kamen-skala': { sirina: 32, visina: 24, crtaj: dalmacija.nacrtajKamenSkala },
  kamper: { ...dalmacija.KAMPER, crtaj: dalmacija.nacrtajKamper },
  brod: { ...dalmacija.BROD, crtaj: dalmacija.nacrtajBrod },
  hrid: { sirina: 60, visina: 28, crtaj: dalmacija.nacrtajHrid },

  'split-sredina': { sirina: 720, visina: 180, crtaj: (p) => split.nacrtajSredinu(p, 720) },
  'split-tlo': { sirina: 1120, visina: 180, crtaj: (p) => split.nacrtajTlo(p, 1120) },
  zvonik: { sirina: 36, visina: 132, crtaj: split.nacrtajZvonik },
  palaca: { sirina: 236, visina: 100, crtaj: split.nacrtajPalacu },
  'kava-riva': { sirina: 48, visina: 48, crtaj: split.nacrtajKavu },
  stolice: { sirina: 27, visina: 27, crtaj: split.nacrtajStolice },
  'klupa-dide': { sirina: 66, visina: 30, crtaj: split.nacrtajKlupuDida },
  'ekipa-picigin': { sirina: 94, visina: 24, crtaj: split.nacrtajEkipu },
  'suvenir-split': { sirina: 32, visina: 32, crtaj: split.nacrtajSuvenir },
  loptica: { sirina: 7, visina: 7, crtaj: split.nacrtajLopticu },
  plicak: { sirina: 320, visina: 62, crtaj: split.nacrtajPlicak },
  prsten: { sirina: 28, visina: 7, crtaj: split.nacrtajPrsten },
  pljusak: { sirina: 29, visina: 16, kadrova: 3, crtaj: split.nacrtajPljusak },
  'palaca-put': { sirina: split.PUT.sirina, visina: 180, crtaj: split.nacrtajPut },
  'crkva-unutra': { sirina: 320, visina: 180, crtaj: split.nacrtajCrkvu },
  gosti: { sirina: 320, visina: 34, crtaj: split.nacrtajGoste },
  sala: { sirina: 320, visina: 180, crtaj: split.nacrtajSalu },
  'stol-sala': { sirina: 264, visina: 42, crtaj: split.nacrtajStolSale },
  sudopernica: { sirina: 320, visina: 180, crtaj: split.nacrtajSudopernicu },
  'pult-sudje': { sirina: 260, visina: 114, crtaj: split.nacrtajPult },
  spomenik: { sirina: 49, visina: 84, crtaj: split.nacrtajSpomenik },
  'jastuk-kulen': { sirina: 30, visina: 18, crtaj: (p) => split.nacrtajJastuk(p, false) },
  'jastuk-spaga': { sirina: 30, visina: 18, crtaj: (p) => split.nacrtajJastuk(p, true) },
  paket: { sirina: 32, visina: 32, crtaj: split.nacrtajPaket },

  'slavonija-daleko': { sirina: putem.KRUG, visina: 180, crtaj: putem.nacrtajSlavonijuDaleko },
  'slavonija-sredina': { sirina: putem.KRUG, visina: 180, crtaj: putem.nacrtajSlavonijuSredinu },
  cesta: { sirina: putem.KRUG, visina: 180, crtaj: putem.nacrtajCestu },
  'cesta-tri-trake': { sirina: putem.KRUG, visina: 180, crtaj: putem.nacrtajTriTrake },
  rupa: { sirina: 26, visina: 9, crtaj: putem.nacrtajRupu },
  bundeva: { sirina: 16, visina: 15, kadrova: 2, crtaj: putem.nacrtajBundevu },
  bicikl: { sirina: 36, visina: 34, kadrova: 2, crtaj: putem.nacrtajBicikl },
  puz: { sirina: 18, visina: 12, kadrova: 2, crtaj: putem.nacrtajPuza },
  dim: { sirina: 7, visina: 7, crtaj: putem.nacrtajDim },
  karta: { sirina: 320, visina: 180, crtaj: nacrtajKartu },

  'uvod-stol': { ...uvod.UVOD_STOL, crtaj: uvod.nacrtajUvodStol },
  'uvod-misao': { ...uvod.UVOD_MISAO, crtaj: uvod.nacrtajUvodMisao },

  kokosinjac: { sirina: 320, visina: 180, crtaj: poslovi.nacrtajKokosinjac },
  jaje: { sirina: 7, visina: 9, crtaj: poslovi.nacrtajJaje },
  'jaje-razbijeno': { sirina: 16, visina: 6, crtaj: poslovi.nacrtajRazbijenoJaje },
  salica: { sirina: 9, visina: 7, crtaj: poslovi.nacrtajSalicu },
  prolivena: { sirina: 9, visina: 7, crtaj: poslovi.nacrtajProlivenu },
  soferka: { sirina: 320, visina: 180, crtaj: poslovi.nacrtajSoferku },
  spuzva: { sirina: 26, visina: 18, crtaj: poslovi.nacrtajSpuzvu },
  letak: { sirina: 8, visina: 10, crtaj: poslovi.nacrtajLetak },
  vreca: { sirina: 20, visina: 11, crtaj: poslovi.nacrtajVrecu },
  strelica: { sirina: 15, visina: 15, kadrova: 8, crtaj: poslovi.nacrtajStrelicu },
  busen: { sirina: 26, visina: 22, kadrova: 5, crtaj: poslovi.nacrtajBusen },
  rajcica: { sirina: 13, visina: 14, crtaj: poslovi.nacrtajRajcicu },
  smokva: { sirina: 13, visina: 15, crtaj: poslovi.nacrtajSmokvu },
  gajba: { sirina: 48, visina: 24, crtaj: poslovi.nacrtajGajbu },
  'mreza-velika': { sirina: 200, visina: 104, crtaj: poslovi.nacrtajVelikuMrezu },
  'rupa-mreza': { sirina: 31, visina: 31, crtaj: poslovi.nacrtajRupuUMrezi },
  zakrpa: { sirina: 31, visina: 31, crtaj: poslovi.nacrtajZakrpu },
  igla: { sirina: 15, visina: 15, crtaj: poslovi.nacrtajIglu },
  ribica: { sirina: 13, visina: 7, crtaj: poslovi.nacrtajRibicu },
  prsti: { sirina: 11, visina: 9, crtaj: poslovi.nacrtajPrste },
  perje: { sirina: 16, visina: 10, crtaj: poslovi.nacrtajPerje },
  stolac: { sirina: 18, visina: 25, kadrova: 2, crtaj: poslovi.nacrtajStolac },
  'oznaka-stolice': { sirina: 22, visina: 7, crtaj: poslovi.nacrtajOznakuStolice },

  'kuhinja-mama': { sirina: 320, visina: 180, crtaj: poziv.nacrtajKuhinju },
  'stol-mama': { sirina: 60, visina: 28, crtaj: poziv.nacrtajStolMame },
  'kulen-visi': { sirina: 15, visina: 48, crtaj: poziv.nacrtajKulenVisi },
  'ne-dirati': { sirina: 66, visina: 14, crtaj: poziv.nacrtajNeDirati },
  omotnica: { sirina: 18, visina: 12, crtaj: poziv.nacrtajOmotnicu },
  pismo: { sirina: 320, visina: 180, crtaj: poziv.nacrtajPismo },
  'stol-knjiga': { sirina: 72, visina: 55, crtaj: poziv.nacrtajStolSKnjigom },
  mobitel: { sirina: 5, visina: 8, crtaj: poziv.nacrtajMobitel },
  putovnica: { sirina: 9, visina: 11, crtaj: poziv.nacrtajPutovnicu },
  kutija: { sirina: 20, visina: 13, kadrova: 3, crtaj: poziv.nacrtajKutiju },
  avion: { ...poziv.AVION, kadrova: 2, crtaj: poziv.nacrtajAvion },

  soba: { sirina: 320, visina: 180, crtaj: vitrina.nacrtajSobu },
  polica: { sirina: vitrina.POLICA.sirina, visina: vitrina.POLICA.visina, crtaj: vitrina.nacrtajPolicu },
  'suvenir-nepoznat': { sirina: 32, visina: 32, crtaj: vitrina.nacrtajPraznuPolicu },

  plocica: { ...PLOCICA, kadrova: KADAR_OKRET + 1, crtaj: nacrtajPlocicu },
  'ploca-izbornika': ploca(PLOCA_IZBORNIKA),
  'ploca-pauze': ploca(PLOCA_PAUZE),
  'ploca-postavki': ploca(PLOCA_POSTAVKI),
  'ploca-razgovora': ploca(PLOCA_RAZGOVORA),
  'ploca-izbora': ploca(PLOCA_IZBORA),
  'ploca-komentara': ploca(PLOCA_KOMENTARA),
  'ploca-nastavka': ploca(PLOCA_NASTAVKA),
  'ploca-karte': ploca(PLOCA_KARTE),
  'ploca-spice': ploca(PLOCA_SPICE),

  traka: { ...sucelje.TRAKA, crtaj: sucelje.nacrtajTraku },
  ikone: { sirina: 9, visina: 9, kadrova: 4, crtaj: sucelje.nacrtajIkonu },
  'kulen-mjerac': { ...sucelje.KULEN_DUGI, kadrova: 2, crtaj: sucelje.nacrtajDugiKulen },
  'kulen-rez': { sirina: 4, visina: 9, crtaj: sucelje.nacrtajRez },
  oblacic: { sirina: 13, visina: 13, crtaj: sucelje.nacrtajOblacic },
  'rep-razgovora': { sirina: 11, visina: 6, crtaj: sucelje.nacrtajRep },
  dalje: { sirina: 7, visina: 4, crtaj: sucelje.nacrtajDalje },
};

/** Isti likovi u drugoj odjeći; u podacima se zovu npr. "portret-sime-kapa". */
export const VARIJANTE: Record<string, Izgled> = {
  // Nakon što mu Mate vrati kapu
  'sime-kapa': {
    ...(likovi.sime.izgled as Izgled),
    pokrivalo: 'silterica',
    bojaPokrivala: dalmacija.BOJA_SIMINE_KAPE,
  },
  // Kum na brzinu: sako preko kupaćih
  'toni-sako': { ...(likovi.toni.izgled as Izgled), gore: '#33334f', tregeri: '#ffffff' },
};

// Svaki lik iz likovi.json dobije tijelo za mapu i portret za razgovor.
const izgledi = Object.entries(likovi).map(([ime, lik]) => [ime, lik.izgled as Izgled] as const);
for (const [ime, izgled] of [...izgledi, ...Object.entries(VARIJANTE)]) {
  SLIKE[`portret-${ime}`] = {
    sirina: 32,
    visina: 32,
    kadrova: 2,
    crtaj: (p, kadar) => nacrtajPortret(p, izgled, kadar),
  };
  if (ime !== 'mate') {
    SLIKE[`lik-${ime}`] = {
      sirina: 16,
      visina: 24,
      kadrova: 4,
      crtaj: (p, kadar) => nacrtajOsobu(p, izgled, kadar),
    };
  }
}

// Mate u razgovoru nosi isto što i na mapi.
SLIKE['portret-mate']!.crtaj = (p, kadar) => nacrtajPortretMate(p, kadar, odabrana());

for (const [ime, { naStriku }] of Object.entries(STILOVI)) {
  SLIKE[`odjeca-${ime}`] = { sirina: 22, visina: 26, crtaj: naStriku };
}

dalmacija.BOJE_TONOVA.forEach((_, i) => {
  const { sirina, visina } = dalmacija.STEPENICA;
  SLIKE[`ton-${i}`] = { sirina, visina, kadrova: 2, crtaj: (p, kadar) => dalmacija.nacrtajTon(p, kadar, i) };
});

rijeka.TERETI.forEach(({ sirina, visina }, i) => {
  SLIKE[`teret-${i}`] = { sirina, visina, crtaj: (p) => rijeka.nacrtajTeret(p, i) };
});

for (const ime of vitrina.IMENA_SLIKA) {
  const { sirina, visina } = vitrina.OKVIR;
  SLIKE[`slika-${ime}`] = { sirina, visina, crtaj: (p) => vitrina.nacrtajUokvireno(p, ime) };
}

split.EKIPA.forEach((izgled, i) => {
  SLIKE[`igrac-${i}`] = {
    sirina: 16,
    visina: 24,
    kadrova: 4,
    crtaj: (p, kadar) => nacrtajOsobu(p, izgled, kadar),
  };
});

zagreb.PROLAZNICI.forEach((izgled, i) => {
  SLIKE[`prolaznik-${i}`] = {
    sirina: 16,
    visina: 24,
    kadrova: 2,
    crtaj: (p, kadar) => nacrtajOsobu(p, izgled, kadar),
  };
});

/** Učitava PNG zamjene koje postoje u public/slike. */
export function ucitajZamjene(scena: Phaser.Scene): void {
  for (const ime of slike) {
    const slika = SLIKE[ime];
    if (!slika) {
      console.warn(`Slika "${ime}.png" se ne koristi: igra nema sliku s tim imenom.`);
      continue;
    }
    const putanja = `slike/${ime}.png`;
    if (slika.kadrova) {
      scena.load.spritesheet(ime, putanja, { frameWidth: slika.sirina, frameHeight: slika.visina });
    } else {
      scena.load.image(ime, putanja);
    }
  }
}

/** Crta kodom sve slike za koje nije učitan PNG. */
export function nacrtajOstale(scena: Phaser.Scene): void {
  for (const [ime, slika] of Object.entries(SLIKE)) {
    if (scena.textures.exists(ime)) continue;
    const kadrova = slika.kadrova ?? 1;
    const tekstura = scena.textures.createCanvas(ime, slika.sirina * kadrova, slika.visina)!;
    for (let i = 0; slika.kadrova && i < kadrova; i++) tekstura.add(i, 0, i * slika.sirina, 0, slika.sirina, slika.visina);
    nacrtajKadrove(tekstura, slika);
  }
}

function nacrtajKadrove(tekstura: Phaser.Textures.CanvasTexture, slika: Slika): void {
  const platno = new Platno(tekstura.context);
  tekstura.context.clearRect(0, 0, tekstura.width, tekstura.height);
  for (let i = 0; i < (slika.kadrova ?? 1); i++) platno.pomaknuto(i * slika.sirina, 0, (p) => slika.crtaj(p, i));
  tekstura.refresh();
}

/** Nakon presvlačenja: ista slika, pa se Mate promijeni odmah i svugdje. PNG zamjena ostaje kakva jest. */
export function presvuciMatu(scena: Phaser.Scene): void {
  for (const ime of ['mate', 'portret-mate']) {
    const tekstura = scena.textures.get(ime);
    if ('context' in tekstura) nacrtajKadrove(tekstura as Phaser.Textures.CanvasTexture, SLIKE[ime]!);
  }
}
