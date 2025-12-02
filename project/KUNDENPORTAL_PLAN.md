# 🚀 Kundenportal Architekturplan - XWerkstatt

## 📋 Übersicht

Ein modernes, benutzerfreundliches Kundenportal, das Kunden Zugriff auf alle ihre werkstattbezogenen Daten bietet - Angebote, Aufträge, Rechnungen, Termine, Fahrzeuge und direkte Kommunikation mit der Werkstatt.

---

## 🎯 Hauptziele

1. **Kundenregistrierung & Login**: Kunden können sich selbst registrieren
2. **Datentransparenz**: Kunden sehen alle ihre Dokumente und Daten
3. **Echtzeit-Kommunikation**: Chat mit der Werkstatt
4. **Moderne UX**: Professionelles, intuitives Design
5. **Sicherheit**: Rollbasierte Zugriffskontrolle (RBAC)
6. **Mobilfreundlich**: Responsive Design

---

## 🏛️ Systemarchitektur

### Benutzerrollen

```mermaid
graph TD
    A[Benutzer] --> B{Rolle}
    B -->|admin| C[Werkstatt-Admin]
    B -->|mechanic| D[Mechaniker]
    B -->|service_advisor| E[Serviceberater]
    B -->|customer| F[Kunde]
    
    C --> G[Vollzugriff]
    D --> H[Reparatur-Management]
    E --> I[Kunden-Management]
    F --> J[Read-Only Portal]
```

### Datenfluss

```mermaid
graph LR
    A[Kunde] -->|Login| B[Auth System]
    B -->|JWT/Session| C[API Gateway]
    C -->|Customer ID| D[Backend]
    D -->|Filter| E[(Database)]
    E -->|Eigene Daten| D
    D -->|JSON| C
    C -->|Response| A
```

---

## 🔐 Authentifizierung & Autorisierung

### 1. Erweiterte User Typen

**Aktuell:**
```typescript
type UserRole = 'admin' | 'mechanic' | 'service_advisor'
```

**Neu:**
```typescript
type UserRole = 'admin' | 'mechanic' | 'service_advisor' | 'customer'
```

### 2. Customer Account Model

```typescript
interface CustomerAccount {
  id: string;
  customer_id: string;  // Verweis auf Customer Collection
  email: string;
  password_hash: string;
  role: 'customer';
  is_verified: boolean;
  verification_token?: string;
  reset_token?: string;
  reset_token_expires?: Date;
  last_login?: Date;
  created_at: Date;
  updated_at: Date;
}
```

### 3. Registrierungsprozess

**Flow:**
1. Kunde gibt E-Mail + Persönliche Daten ein
2. System prüft ob Kunde bereits existiert (via E-Mail oder Telefon)
3. Falls ja: Account verknüpfen
4. Falls nein: Neuen Customer + Account erstellen
5. E-Mail mit Verifizierungslink senden
6. Nach Verifizierung: Zugang gewährt

**Sicherheitsfeatures:**
- Passwort-Stärke-Validierung (min. 8 Zeichen, Zahlen, Sonderzeichen)
- E-Mail-Verifizierung erforderlich
- Rate-Limiting für Login-Versuche
- 2FA optional (zukünftig)

---

## 💾 Datenbank-Schema-Erweiterungen

### 1. Neue Collection: `customer_accounts`

```javascript
{
  _id: ObjectId,
  customer_id: ObjectId,  // Ref -> customers
  email: String (unique),
  password_hash: String,
  role: 'customer',
  is_verified: Boolean,
  verification_token: String,
  reset_token: String,
  reset_token_expires: Date,
  last_login: Date,
  preferences: {
    language: 'de',
    notifications_email: Boolean,
    notifications_sms: Boolean
  },
  created_at: Date,
  updated_at: Date
}
```

### 2. Customer Collection - Erweiterung

```javascript
{
  // Bestehende Felder...
  account_id: ObjectId,  // Ref -> customer_accounts (optional)
  portal_access: Boolean,  // Hat Kunde Portalzugang?
  // ...
}
```

---

## 🎨 Frontend-Architektur

### 1. Routing-Struktur

```
/
├── /login                    # Login für Staff & Customer
├── /register                 # Kundenregistrierung
├── /forgot-password         # Passwort zurücksetzen
├── /verify-email/:token     # E-Mail-Verifizierung
│
├── /staff                   # STAFF BEREICH (geschützt)
│   ├── /dashboard
│   ├── /customers
│   ├── /vehicles
│   ├── /appointments
│   └── ...
│
└── /portal                  # KUNDEN BEREICH (geschützt)
    ├── /dashboard           # Übersicht
    ├── /vehicles            # Meine Fahrzeuge
    ├── /quotes              # Meine Angebote
    ├── /orders              # Meine Aufträge
    ├── /invoices            # Meine Rechnungen
    ├── /appointments        # Meine Termine
    ├── /documents           # Meine Dokumente
    ├── /messages            # Chat mit Werkstatt
    └── /profile             # Profil & Einstellungen
```

### 2. Layout-Komponenten

**StaffLayout.tsx** (bestehendes Layout)
- Header mit Logout
- Sidebar mit Navigation
- Vollzugriff auf alle Funktionen

**CustomerPortalLayout.tsx** (NEU)
- Modernes Header mit Logo & Profil
- Sidebar/Navigation
- Customer-freundliche Icons & Texte
- Chat-Bubble für schnellen Zugriff

### 3. Komponenten-Hierarchie

```
src/
├── layouts/
│   ├── StaffLayout.tsx          # Werkstatt-Mitarbeiter
│   └── CustomerPortalLayout.tsx # Kunden
│
├── pages/
│   ├── Auth/
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── ForgotPassword.tsx
│   │   └── VerifyEmail.tsx
│   │
│   ├── Staff/               # Bestehende Pages
│   │   ├── Dashboard.tsx
│   │   ├── Customers.tsx
│   │   └── ...
│   │
│   └── CustomerPortal/      # NEU
│       ├── Dashboard.tsx
│       ├── MyVehicles.tsx
│       ├── MyQuotes.tsx
│       ├── MyOrders.tsx
│       ├── MyInvoices.tsx
│       ├── MyAppointments.tsx
│       ├── MyDocuments.tsx
│       ├── Messages.tsx
│       └── Profile.tsx
│
└── components/
    └── CustomerPortal/
        ├── QuickStats.tsx
        ├── VehicleCard.tsx
        ├── QuoteCard.tsx
        ├── InvoiceCard.tsx
        ├── AppointmentCard.tsx
        └── DocumentViewer.tsx
```

---

## 🎨 UI/UX Design-Richtlinien

### Farbschema

**Werkstatt (Staff):**
- Primary: Blue #2563eb
- Secondary: Gray #6b7280
- Accent: Green #10b981

**Kundenportal:**
- Primary: Blue #3b82f6 (etwas heller, freundlicher)
- Secondary: Slate #64748b
- Accent: Emerald #10b981
- Background: Gradient from blue-50 to gray-50

### Typography
- Headlines: Inter/Poppins Bold
- Body: Inter Regular
- Mono: JetBrains Mono (für Codes/IDs)

### Design-Patterns

**Dashboard:**
- Hero-Section mit Willkommens-Nachricht
- Quick-Stats Cards (Offene Aufträge, Nächster Termin, etc.)
- Activity Timeline
- Schnellzugriff-Buttons

**Listen-Ansichten:**
- Card-basiert statt Tabellen (mobilfreundlicher)
- Filter & Suchfunktion
- Status-Badges
- Hover-Effekte

**Dokumente:**
- PDF-Vorschau-Modus
- Download-Button
- Share via E-Mail (optional)
- Print-friendly

---

## 🔒 Sicherheit & Datenschutz

### 1. Zugriffskontrolle

**Backend Middleware:**
```typescript
const requireAuth = (req, res, next) => {
  // Prüfe JWT/Session
}

const requireRole = (...roles) => (req, res, next) => {
  // Prüfe ob User die Rolle hat
}

const requireCustomerAccess = (req, res, next) => {
  // Kunde darf nur auf eigene Daten zugreifen
  if (req.user.role === 'customer') {
    req.filterBy = { customer_id: req.user.customer_id };
  }
}
```

**Route Protection:**
```typescript
// Nur für Kunden
router.get('/api/customer-portal/quotes', 
  requireAuth,
  requireRole('customer'),
  requireCustomerAccess,
  getQuotes
);

// Nur für Staff
router.post('/api/quotes',
  requireAuth,
  requireRole('admin', 'service_advisor'),
  createQuote
);
```

### 2. Datenfilterung

**Automatische Filter für Kunde:**
```typescript
// Backend Query Modifier
if (user.role === 'customer') {
  query.customer_id = user.customer_id;
}
```

**Beispiel:**
```typescript
// Customer ruft /api/quotes auf
// Backend modifiziert automatisch:
const quotes = await Quote.find({ 
  customer_id: req.user.customer_id  // AUTOMATISCH hinzugefügt
});
```

### 3. Datenschutz

- Kunden sehen NUR ihre eigenen Daten
- Keine Einsicht in andere Kunden
- Sensitive Daten (z.B. interne Notizen) werden gefiltert
- DSGVO-konforme Datenverarbeitung

---

## 📱 Kundenportal Features

### 1. Dashboard

**Hero-Bereich:**
```
┌─────────────────────────────────────────────────┐
│  Willkommen zurück, Max Mustermann! 👋          │
│  Alles im Blick für Ihre Fahrzeuge              │
└─────────────────────────────────────────────────┘
```

**Quick Stats:**
```
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
│  🚗 3   │ │  📋 2   │ │  📅 1   │ │  💶 0   │
│Fahrzeuge│ │ Aufträge│ │ Termin  │ │ Offen   │
└─────────┘ └─────────┘ └─────────┘ └─────────┘
```

**Nächster Termin:**
```
┌─────────────────────────────────────────────────┐
│  📅 Nächster Termin                             │
│  ──────────────────────────────────────────     │
│  15. Dezember 2024 um 10:00 Uhr                 │
│  Hauptuntersuchung - BMW 320d (B-AB 123)       │
│  [Termin Details] [Ändern]                     │
└─────────────────────────────────────────────────┘
```

**Letzte Aktivitäten:**
```
┌─────────────────────────────────────────────────┐
│  🔔 Aktivitäten                                 │
│  ──────────────────────────────────────────     │
│  • Rechnung #2024-045 erstellt (vor 2 Tagen)   │
│  • Auftrag #A-123 abgeschlossen (vor 5 Tagen)  │
│  • Termin bestätigt (vor 1 Woche)              │
└─────────────────────────────────────────────────┘
```

### 2. Meine Fahrzeuge

**Features:**
- Liste aller Fahrzeuge mit Fotos
- Kilometerstand
- Letzte Wartung
- Nächste Wartung fällig
- Service-Historie pro Fahrzeug
- TÜV/AU Status

**Card Design:**
```
┌────────────────────────────────────────────┐
│  [Fahrzeugfoto]                            │
│                                            │
│  BMW 320d                                  │
│  B-AB 123                                  │
│  ──────────────────────────────────        │
│  📊 125.450 km                             │
│  🔧 Letzte Wartung: 15.10.2024             │
│  ⚠️  TÜV fällig in 45 Tagen                │
│                                            │
│  [Details ansehen]                         │
└────────────────────────────────────────────┘
```

### 3. Angebote

**Liste:**
- Alle Angebote chronologisch
- Status-Filter (Offen, Angenommen, Abgelehnt, Abgelaufen)
- PDF-Download
- PDF-Vorschau

**Aktionen:**
- Angebot annehmen/ablehnen (wenn noch offen)
- Als Auftrag bestätigen
- Fragen stellen (Chat-Link)

### 4. Aufträge

**Features:**
- Alle Reparaturaufträge
- Status-Tracking (In Arbeit, Warten auf Teile, Abgeschlossen)
- Live-Updates
- Detailansicht mit Arbeitsschritten
- Kosten-Übersicht

**Status-Timeline:**
```
✓ Auftrag erstellt      15.11.2024 09:00
✓ In Arbeit            15.11.2024 10:30
⏳ Warten auf Teile     16.11.2024 14:00
○ Abgeschlossen        __.__.____ __:__
```

### 5. Rechnungen

**Features:**
- Alle Rechnungen
- Status (Offen, Bezahlt, Überfällig)
- PDF-Download
- Zahlungshistorie
- Online-Zahlung (optional, zukünftig)

**Card mit Payment Status:**
```
┌────────────────────────────────────────────┐
│  Rechnung #2024-045          📄            │
│  ──────────────────────────────────        │
│  Datum: 10.11.2024                         │
│  Fällig:17.11.2024        ✅ Bezahlt      │
│  Betrag: 450,00 €                          │
│                                            │
│  [PDF ansehen] [Download]                  │
└────────────────────────────────────────────┘
```

### 6. Termine

**Features:**
- Kalenderansicht
- Kommende & vergangene Termine
- Termin absagen/verschieben
- Neuen Termin anfragen
- Erinnerungen

**Termin-Anfrage-Flow:**
1. Fahrzeug auswählen
2. Service-Art wählen
3. Wunschtermin(e) angeben
4. Notizen hinzufügen
5. Anfrage senden
6. Werkstatt bestätigt/schlägt Alternativen vor

### 7. Dokumente

**Features:**
- Zentrale Dokumenten-Bibliothek
- Kategorien: Rechnungen, Angebote, Berichte, Fotos
- Vorschau-Funktion
- Download als ZIP (Mehrfachauswahl)
- Suche & Filter

### 8. Nachrichten/Chat

**Features:**
- Direkt-Chat mit Werkstatt
- Dateianhänge (Fotos, Dokumente)
- Push-Benachrichtigungen
- Chat-Historie
- Schnellantworten

**Design:**
- Ähnlich WhatsApp/iMessage
- Read-Receipts
- Typing-Indicator
- Zeitstempel

### 9. Profil & Einstellungen

**Profil:**
- Persönliche Daten bearbeiten
- Passwort ändern
- E-Mail-Adresse ändern (mit Verifizierung)
- Telefonnummer

**Einstellungen:**
- Benachrichtigungen (E-Mail, SMS)
- Sprache
- Datenschutz
- Account löschen

---

## 🔧 Backend API-Endpunkte

### Customer Portal Endpoints

```typescript
// Authentication
POST   /api/auth/register              // Kundenregistrierung
POST   /api/auth/login                 // Login (Staff + Customer)
POST   /api/auth/logout                // Logout
POST   /api/auth/forgot-password       // Passwort zurücksetzen
POST   /api/auth/reset-password        // Neues Passwort setzen
GET    /api/auth/verify-email/:token   // E-Mail verifizieren

// Customer Portal (Alle Protected, Auto-filtered by customer_id)
GET    /api/portal/dashboard            // Dashboard-Daten
GET    /api/portal/vehicles             // Meine Fahrzeuge
GET    /api/portal/vehicles/:id         // Fahrzeugdetails
GET    /api/portal/quotes               // Meine Angebote
PATCH  /api/portal/quotes/:id/accept    // Angebot annehmen
PATCH  /api/portal/quotes/:id/decline   // Angebot ablehnen
GET    /api/portal/orders               // Meine Aufträge
GET    /api/portal/orders/:id           // Auftragsdetails
GET    /api/portal/invoices             // Meine Rechnungen
GET    /api/portal/invoices/:id         // Rechnungsdetails
GET    /api/portal/appointments         // Meine Termine
POST   /api/portal/appointments         // Termin anfragen
PATCH  /api/portal/appointments/:id     // Termin ändern
DELETE /api/portal/appointments/:id     // Termin absagen
GET    /api/portal/documents            // Meine Dokumente
GET    /api/portal/documents/:id        // Dokument abrufen
GET    /api/portal/messages             // Chat-Konversationen
GET    /api/portal/profile              // Profil abrufen
PATCH  /api/portal/profile              // Profil aktualisieren
PATCH  /api/portal/password             // Passwort ändern
```

---

## 📊 Implementierungsplan

### Phase 1: Authentifizierung (Priorität: HOCH)
- [ ] Backend: CustomerAccount Model erstellen
- [ ] Backend: auth/register Route
- [ ] Backend: auth/verify-email Route
- [ ] Backend: Passwort-Hashing (bcrypt)
- [ ] Backend: JWT/Session Management erweitern
- [ ] Frontend: Registrierungsformular
- [ ] Frontend: E-Mail-Verifizierung-Seite
- [ ] Frontend: Passwort-Reset-Flow

### Phase 2: Portal-Grundstruktur (Priorität: HOCH)
- [ ] Frontend: CustomerPortalLayout komponente
- [ ] Frontend: Routing für /portal/*
- [ ] Frontend: Protected Routes mit Role-Check
- [ ] Frontend: Customer-Dashboard (Grundgerüst)
- [ ] Backend: Portal API-Endpunkte
- [ ] Backend: Auto-Filter Middleware

### Phase 3: Core Features (Priorität: MITTEL)
- [ ] Meine Fahrzeuge Seite
- [ ] Meine Angebote Seite
- [ ] Meine Aufträge Seite
- [ ] Meine Rechnungen Seite
- [ ] Meine Termine Seite
- [ ] PDF-Viewer-Komponente
- [ ] Download-Funktionalität

### Phase 4: Interaktive Features (Priorität: MITTEL)
- [ ] Chat-Integration für Kunden
- [ ] Termin-Anfrage-System
- [ ] Angebot Annehmen/Ablehnen
- [ ] Benachrichtigungen

### Phase 5: Polish & Optimierung (Priorität: NIEDRIG)
- [ ] Responsive Design verfeinern
- [ ] Loading States & Skeletons
- [ ] Error Handling
- [ ] Accessibility (WCAG 2.1)
- [ ] Performance-Optimierung
- [ ] SEO

### Phase 6: Erweiterte Features (Optional)
- [ ] Online-Zahlung Integration
- [ ] Service-Historie Timeline
- [ ] Wartungskalender
- [ ] Push-Notifications (PWA)
- [ ] App-Modus (installierbar)
- [ ] Dark Mode

---

## 🎨 Design Mockups

### Login/Register Screen (Dual-Purpose)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                    [Logo] WorkShop Pro                  │
│                                                         │
│   ┌─────────────┐  ┌─────────────┐                     │
│   │ Werkstatt   │  │   Kunde ✓   │                     │
│   └─────────────┘  └─────────────┘                     │
│                                                         │
│   ┌─────────────────────────────────────────────┐      │
│   │ E-Mail          ihre.email@example.com     │      │
│   └─────────────────────────────────────────────┘      │
│                                                         │
│   ┌─────────────────────────────────────────────┐      │
│   │ Passwort        ••••••••            [👁]   │      │
│   └─────────────────────────────────────────────┘      │
│                                                         │
│   ┌─────────────────────────────────────────────┐      │
│   │            Anmelden                         │      │
│   └─────────────────────────────────────────────┘      │
│                                                         │
│   Noch kein Konto? → [Registrieren]                    │
│   [Passwort vergessen?]                                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Customer Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo] WorkShop Pro           [🔔]  [👤 Max M.] [Logout] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Willkommen zurück, Max Mustermann! 👋                      │
│  Ihre Fahrzeuge sind in besten Händen                       │
│                                                             │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐           │
│  │  🚗 3  │  │  📋 2  │  │  📅 1  │  │  💶 0  │           │
│  │Fahr-   │  │Auf-    │  │Nächster│  │Offene  │           │
│  │zeuge   │  │träge   │  │Termin  │  │Rech-   │           │
│  └────────┘  └────────┘  └────────┘  └────────┘           │
│                                                             │
│  📅 Nächster Termin                                         │
│  ────────────────────────────────────────                   │
│  15. Dezember 2024, 10:00 Uhr                              │
│  Hauptuntersuchung - BMW 320d (B-AB 123)                   │
│  [Details]  [Ändern]                                       │
│                                                             │
│  🔔 Letzte Aktivitäten                                      │
│  ────────────────────────────────────────                   │
│  • Rechnung #2024-045 erstellt         vor 2 Tagen         │
│  • Auftrag #A-123 abgeschlossen        vor 5 Tagen         │
│  • Termin bestätigt                    vor 1 Woche         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
│  [🏠 Dashboard] [🚗 Fahrzeuge] [📋 Aufträge] [💬 Chat]   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start Guide (für Entwickler)

### 1. Customer Account erstellen
```bash
# Via API
POST /api/auth/register
{
  "email": "kunde@example.com",
  "password": "SecurePass123!",
  "first_name": "Max",
  "last_name": "Mustermann",
  "phone": "+49 123 456789"
}
```

### 2. Als Kunde einloggen
```bash
POST /api/auth/login
{
  "email": "kunde@example.com",
  "password": "SecurePass123!",
  "role": "customer"  # Optional, für Dual-Login
}
```

### 3. Portal-Daten abrufen
```bash
# Automatisch gefiltert nach customer_id
GET /api/portal/dashboard
Authorization: Bearer <token>
```

---

## 📈 Success Metrics

### KPIs
- **Registrierungen**: Anzahl neuer Kundenaccounts pro Monat
- **Aktive Nutzer**: Kunden die sich mindestens 1x/Monat einloggen
- **Chat-Nutzung**: Anzahl Chat-Nachrichten
- **Portal-Engagement**: Durchschnittliche Session-Dauer
- **Customer Satisfaction**: NPS-Score von Portal-Nutzern

### Ziele (nach 6 Monaten)
- 50% aller Kunden haben ein Portal-Account
- 70% der Kunden mit Account nutzen es aktiv
- Reduktion von Telefon-Anfragen um 30%
- Kundenzufriedenheit > 4.5/5 Sterne

---

## 🔮 Zukunfts-Features

1. **Mobile App** (iOS/Android mit React Native)
2. **Push-Notifications** für Status-Updates
3. **Online-Zahlung** via Stripe/PayPal
4. **Termin-Selbstbuchung** mit Kalender-Integration
5. **Fahrzeug-Scanner** (QR-Code/NFC am Auto)
6. **Service-Empfehlungen** basierend auf KM/Zeit
7. **Treueprogramm** mit Punkten
8. **Werkstatt-Bewertungen** & Reviews
9. **Video-Chat** für Ferndiagnose
10. **AR-Feature** für Schadensdokumentation

---

## 📝 Notizen

- Design orientiert sich an modernen SaaS-Plattformen (Linear, Notion, Stripe)
- Mobile-First Ansatz
- Progressive Web App (PWA) Capability
- DSGVO-konform (Datenschutzerklärung, Cookie-Banner)
- Mehrsprachigkeit vorbereiten (i18n)

---

**Erstellt:** 14.11.2024  
**Version:** 1.0  
**Status:** 🟢 Ready for Implementation