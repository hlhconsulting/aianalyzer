# EMPOWER AI – KI-Risikobewertungsplattform

Full-Stack-MVP zur Risikobewertung von KI-Tools in Unternehmen.

---

## Tech Stack

| Bereich | Technologie |
|---------|-------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express, TypeScript |
| Datenbank | SQLite mit Prisma ORM |
| Auth | JWT in httpOnly Cookie |
| KI | Anthropic Claude API (claude-sonnet-4-6) |
| Export | SheetJS (xlsx + csv) |

---

## Setup

### Voraussetzungen
- Node.js 18+ und npm 9+

### 1. Umgebungsvariablen einrichten

```bash
cp .env.example .env
```

Bearbeiten Sie `.env`:
- `ANTHROPIC_API_KEY` – Ihren Anthropic API-Schlüssel
- `JWT_SECRET` – Ein sicherer, langer String

### 2. Server einrichten

```bash
cd server
npm install
npx prisma migrate dev --name init
npm run seed
```

### 3. Client einrichten

```bash
cd ../client
npm install
```

---

## Starten

**Terminal 1 – Server:**
```bash
cd server
npm run dev
```
→ http://localhost:3001

**Terminal 2 – Client:**
```bash
cd client
npm run dev
```
→ http://localhost:5173

---

## Zugangsdaten (nach Seed)

| Rolle | Benutzername | Passwort |
|-------|-------------|---------|
| Admin | `admin` | `admin123` |
| Verantwortlicher | `demo` | `demo123` |

---

## Benutzerrollen

### ADMIN (`/admin`)
- Mandanten anlegen (generiert automatisch Login-Daten)
- Status überblicken, Mandanten finalisieren

### RESPONSIBLE (`/dashboard`)
**Schritt 1:** KI-Tools in der Tabelle erfassen, alle 5 Skalen bewerten, speichern.
**Schritt 2:** „Jetzt analysieren" → Claude API bewertet jeden Tool.
**Schritt 3:** Ergebnisse prüfen/bearbeiten, als Excel/CSV exportieren.

---

## Gewichtungsformel

**Σ(Wert²) / Σ(Wert)** über alle 5 Skalen pro Tool.

Ampelfarben:
- ≤ 2.0: Grün (geringes Risiko)
- 2.1–3.5: Gelb (mittleres Risiko)
- > 3.5: Rot (hohes Risiko)

---

## Datenbank verwalten

```bash
cd server
npx prisma studio        # GUI unter http://localhost:5555
npx prisma migrate reset # Zurücksetzen
npm run seed             # Neu befüllen
```
