const DAY_MS = 24 * 60 * 60 * 1000;

// Formateurs créés une seule fois (coûteux à construire).
const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeZone: "UTC",
});
const relativeFormatter = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

function parseIsoDate(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`);
}

/** "2026-12-09" -> "9 décembre 2026" (UTC : pas de décalage de jour). */
export function formatDate(iso: string): string {
  return dateFormatter.format(parseIsoDate(iso));
}

/** Nombre de jours entiers entre aujourd'hui (date locale) et la date ISO. */
export function daysUntil(iso: string, today: Date = new Date()): number {
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((parseIsoDate(iso) - todayUtc) / DAY_MS);
}

export function formatDueIn(iso: string, today: Date = new Date()): string {
  return relativeFormatter.format(daysUntil(iso, today), "day");
}

/** Renvoie une NOUVELLE date. */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Composantes LOCALES (toISOString passerait par UTC et décalerait le jour). */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
