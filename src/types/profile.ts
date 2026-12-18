export interface PersonalData {
  name: string;
  email: string;
  /** Lokales Datum im Format YYYY-MM-DD, damit keine Zeitzonenverschiebung entsteht. */
  birthDate: string;
}
