import "./load-env";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { appointments, users } from "./schema";
import { addDays, berlinDay, berlinToDate, weekStart } from "../lib/time";

// Demo-Daten für Vorführungen. Alle Namen sind erfunden.
const PASSWORD = process.env.DEMO_PASSWORD ?? "demo-passwort-1";

const team = [
  { name: "Chefin Beispiel", email: "chefin@demo.example", role: "chefin" as const },
  { name: "Anna Beispiel", email: "anna@demo.example", role: "mitarbeiter" as const },
  { name: "Ben Beispiel", email: "ben@demo.example", role: "mitarbeiter" as const },
  { name: "Clara Beispiel", email: "clara@demo.example", role: "mitarbeiter" as const },
];

const patients = [
  "Familie Muster", "Max Mustermann", "Erika Musterfrau", "Lena Test",
  "Paul Probe", "Sophie Demo", "Jonas Beispiel", "Mia Platzhalter",
];

// [Wochentag 0=Mo, Uhrzeit, Mitarbeiter-Index, Dauer, Bericht schon geschrieben?]
const slots: [number, string, number, number, boolean][] = [
  [0, "08:00", 1, 45, true], [0, "09:00", 1, 45, false], [0, "10:00", 2, 60, true],
  [0, "11:30", 3, 45, false], [1, "08:30", 1, 45, true], [1, "09:30", 2, 45, true],
  [1, "13:00", 3, 45, false], [1, "14:00", 2, 60, false], [2, "08:00", 3, 45, true],
  [2, "10:00", 1, 45, false], [2, "11:00", 2, 45, false], [3, "09:00", 1, 60, false],
  [3, "10:30", 3, 45, false], [3, "14:00", 2, 45, false], [4, "08:30", 2, 45, false],
  [4, "09:30", 1, 45, false], [4, "11:00", 3, 45, false],
];

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);
  const hash = await bcrypt.hash(PASSWORD, 12);

  const ids: string[] = [];
  for (const t of team) {
    const [row] = await db
      .insert(users)
      .values({ ...t, passwordHash: hash })
      .onConflictDoUpdate({ target: users.email, set: { name: t.name } })
      .returning({ id: users.id });
    ids.push(row.id);
  }

  const monday = weekStart(berlinDay(new Date()));
  const now = new Date();
  let i = 0;
  for (const [dow, time, who, dur, done] of slots) {
    const startsAt = berlinToDate(addDays(monday, dow), time);
    // Nur Termine in der Vergangenheit können einen Bericht haben.
    const past = startsAt < now;
    await db.insert(appointments).values({
      userId: ids[who],
      startsAt,
      durationMin: dur,
      patientName: patients[i++ % patients.length],
      reportWritten: past && done,
      reportWrittenAt: past && done ? now : null,
      reportWrittenBy: past && done ? ids[who] : null,
      createdBy: ids[0],
    });
  }
  await pool.end();
  console.log(`Demo-Daten angelegt. Login z. B. chefin@demo.example / ${PASSWORD}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
