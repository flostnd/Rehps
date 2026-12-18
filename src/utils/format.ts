const numberFormat = new Intl.NumberFormat('de-AT', { maximumFractionDigits: 2 });

const inputFormat = new Intl.NumberFormat('de-AT', { maximumFractionDigits: 2, useGrouping: false });

/** Ohne Tausenderpunkte, damit der Wert in Eingabefeldern wieder eingelesen werden kann. */
export function formatInputNumber(value: number): string {
  return inputFormat.format(value);
}

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
