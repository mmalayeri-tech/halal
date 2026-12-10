// Supabase-Zugang für Login & Bewertungen.
// Leer lassen = Demo-Modus (Bewertungen nur auf diesem Gerät gespeichert).
// Der "anon/publishable key" ist für den Browser gedacht und darf öffentlich sein –
// die Sicherheit kommt aus den Row-Level-Security-Regeln in supabase/schema.sql.
window.HM_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  GOOGLE_LOGIN: false, // auf true setzen, wenn Google in Supabase unter Authentication → Providers aktiviert ist
};
