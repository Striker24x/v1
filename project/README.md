# XWerkstatt - Werkstatt Management System

Eine moderne Werkstatt-Verwaltungsanwendung mit React Frontend und MongoDB Backend.

## 🚀 Features

- ✅ Kundenverwaltung mit MongoDB
- ✅ Fahrzeugverwaltung
- ✅ Automatische NFC-ID Generierung
- ✅ Mock-Authentifizierung
- ✅ RESTful API mit Express.js

## 📋 Voraussetzungen

- Node.js (v18 oder höher)
- MongoDB-Datenbankzugriff
- npm oder yarn

## 🔧 Installation

1. Abhängigkeiten installieren:
```bash
npm install
```

2. Umgebungsvariablen konfigurieren:
Die `.env`-Datei wurde bereits mit dem MongoDB Connection String konfiguriert.

## 🏃 Anwendung starten

### Backend-Server starten:
```bash
npm run server
```
Der Server läuft auf: http://localhost:3001

### Frontend starten (in neuem Terminal):
```bash
npm run dev
```
Das Frontend läuft auf: http://localhost:5173

### Beide gleichzeitig starten:
```bash
npm run dev:all
```

## 📡 API Endpoints

- `GET /health` - Health Check
- `GET /api/customers` - Alle Kunden abrufen
- `GET /api/customers/:id` - Einzelnen Kunden abrufen
- `POST /api/customers` - Neuen Kunden erstellen
- `PUT /api/customers/:id` - Kunden aktualisieren
- `DELETE /api/customers/:id` - Kunden löschen

## 🔐 Demo-Anmeldedaten

- **Admin:**
  - Email: admin@workshop.de
  - Passwort: admin123

- **Mechaniker:**
  - Email: mechaniker@workshop.de
  - Passwort: mechaniker123

- **Serviceberater:**
  - Email: berater@workshop.de
  - Passwort: berater123

## 🗂️ Projektstruktur

```
project/
├── src/                      # Frontend React-Anwendung
│   ├── components/          # React-Komponenten
│   ├── contexts/            # React Contexts (Auth)
│   ├── lib/                 # Utility-Funktionen und API-Client
│   ├── pages/               # Seiten-Komponenten
│   └── types/               # TypeScript-Typen
├── server/                  # Backend Express.js-Server
│   ├── config/              # Datenbank-Konfiguration
│   ├── models/              # MongoDB Mongoose-Modelle
│   └── routes/              # API-Routen
└── .env                     # Umgebungsvariablen
```

## 🔄 Migration von Supabase zu MongoDB

Das Projekt wurde erfolgreich von Supabase auf MongoDB migriert:
- ✅ Supabase-Client entfernt
- ✅ MongoDB mit Mongoose integriert
- ✅ Express.js Backend implementiert
- ✅ RESTful API für Kundenverwaltung
- ✅ Frontend aktualisiert für neue API

## 📝 Kunden erstellen

1. Navigiere zur Kundenverwaltung
2. Klicke auf "Neuer Kunde"
3. Fülle die Kundendaten aus
4. Füge Fahrzeugdaten hinzu
5. Speichern - Der Kunde wird in der MongoDB-Datenbank gespeichert

## 🛠️ Technologie-Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide Icons

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose
- TypeScript

## 📞 Support

Bei Fragen oder Problemen erstellen Sie bitte ein Issue im Repository.