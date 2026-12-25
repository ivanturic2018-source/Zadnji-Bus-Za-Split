import express, { Router, type RequestHandler } from 'express';
import type { Baza } from '../baza/baza.ts';
import { izracunajBodove } from '../bodovi.ts';
import pravila from '../pravila.json' with { type: 'json' };
import { provjeriRezultat } from '../provjere/rezultat.ts';

/** Slanje rezultata i deset najboljih. */
export function ruteRezultata(baza: Baza, ogranicenje: RequestHandler): Router {
  const rute = Router();

  rute.get('/', (_zahtjev, odgovor) => {
    odgovor.json(baza.najbolji(pravila.naLjestvici));
  });

  // Ograničenje je prvo, pa se previše zahtjeva odbije prije čitanja sadržaja.
  rute.post('/', ogranicenje, express.json({ limit: '2kb' }), (zahtjev, odgovor) => {
    const provjera = provjeriRezultat(zahtjev.body);
    if ('greska' in provjera) {
      odgovor.status(400).json(provjera);
      return;
    }
    const bodovi = izracunajBodove(provjera.rezultat);
    const mjesto = baza.spremi(provjera.rezultat, bodovi);
    odgovor.status(201).json({ bodovi, mjesto });
  });

  return rute;
}
