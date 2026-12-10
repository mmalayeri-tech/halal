// Supabase-Zugang für Login & Bewertungen.
// Leer lassen = Demo-Modus (Bewertungen nur auf diesem Gerät gespeichert).
// Der "anon/publishable key" ist für den Browser gedacht und darf öffentlich sein –
// die Sicherheit kommt aus den Row-Level-Security-Regeln in supabase/schema.sql.
window.HM_CONFIG = {
  SUPABASE_URL: "https://qxqcjuwfgfvaydgmkdfr.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4cWNqdXdmZ2Z2YXlkZ21rZGZyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTA5NDMsImV4cCI6MjExMjQ2Njk0M30.eDLlIN_j6z950-vPa4O611Ss4SFO2WHP6KvjVSjnvUw",
  GOOGLE_LOGIN: false, // auf true setzen, wenn Google in Supabase unter Authentication → Providers aktiviert ist
};
