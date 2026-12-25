/** Umjesto "{ime}" u predlošku iz podataka upiše vrijednost tog imena. */
export function popuni(predlozak: string, vrijednosti: object): string {
  const po = vrijednosti as Record<string, unknown>;
  return predlozak.replace(/\{(\w+)\}/g, (oznaka, ime: string) => String(po[ime] ?? oznaka));
}
