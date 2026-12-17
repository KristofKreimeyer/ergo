# Ergo Terminkalender

Terminverwaltung für die Ergotherapie-Praxis: eigener Kalender pro Mitarbeiter/in, die Chefin sieht alle, an jedem Termin lässt sich abhaken, ob der Bericht geschrieben ist.

Stack: Next.js (App Router), TypeScript, Tailwind, Postgres mit Drizzle.

## Lokal starten

1. Postgres bereitstellen und `.env.local` nach `.env.example` anlegen (`DATABASE_URL`, `SESSION_SECRET`).
2. `npm install`
3. `npm run db:migrate`
4. Erste Chefin anlegen: `SEED_ADMIN_EMAIL=… SEED_ADMIN_PASSWORD=… npm run db:seed`
5. `npm run dev`

Weitere Benutzer legt die Chefin unter „Benutzer“ an. Tests: `npm test`, Typen: `npm run typecheck`.

## Stand

- Schritt 2: Login, Rollen (Mitarbeiter/in, Chefin), Benutzerverwaltung.
- Schritt 3: Kalender (Woche/Tag, am Handy als Liste), Termine anlegen/ändern/löschen, Haken „Bericht geschrieben“, Liste „Berichte offen“, Personenfilter für die Chefin.

## Demo vorführen

Mit Beispieldaten (alle Namen erfunden), die jeweils auf die aktuelle Woche gelegt werden:

1. Datenbank starten: `docker compose up -d` (oder eine eigene Postgres und `DATABASE_URL` anpassen)
2. `cp .env.example .env.local` und darin `SESSION_SECRET=` eintragen (mindestens 32 beliebige Zeichen, z. B. `demo-geheimnis-demo-geheimnis-1234`). `DATABASE_URL` passt schon zur `docker-compose.yml` (Benutzer, Passwort und Datenbank `ergo`, Port 5432).
3. `npm install && npm run db:migrate && npm run db:seed-demo`
4. `npm run dev` und `http://localhost:3000` öffnen

Logins (Passwort jeweils `demo-passwort-1`): `chefin@demo.example`, `anna@demo.example`, `ben@demo.example`, `clara@demo.example`.
Mehrfaches Ausführen von `db:seed-demo` legt die Termine erneut an; für einen frischen Stand die Datenbank zurücksetzen (`docker compose down -v`).
