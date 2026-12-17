// Lädt .env.local (wie Next.js), damit die Datenbank-Skripte DATABASE_URL kennen.
// Muss in jedem Skript als erster Import stehen. Bereits gesetzte Variablen bleiben unberührt.
try {
  process.loadEnvFile(".env.local");
} catch {
  // Datei fehlt: Variablen müssen dann in der Umgebung stehen.
}

if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL fehlt. Lege .env.local an (Vorlage: .env.example) oder setze die Variable im Terminal.",
  );
  process.exit(1);
}
