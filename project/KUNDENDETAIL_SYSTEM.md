# XWerkstatt Kundendetailbereich - Vollständige Dokumentation

## Übersicht

Der Kundendetailbereich ist ein umfassendes Dashboard-System, das alle relevanten Kundeninformationen zentral präsentiert und verwaltet. Es wurde speziell für KFZ-Werkstätten entwickelt und bietet eine intuitive Tab-Navigation mit folgenden Bereichen:

## ✅ Implementierte Features

### 1. Kundenübersicht (Overview Tab)
**Komponente:** `src/components/CustomerDetail/OverviewTab.tsx`

**Features:**
- 📊 **Statistische Kennzahlen:**
  - Aktive Aufträge
  - Abgeschlossene Aufträge
  - Offene Rechnungen
  - Gesamt-Umsatz
  
- 📋 **Stammdaten:**
  - Vollständige Adresse
  - Kontaktinformationen (Telefon, E-Mail)
  - Kundennummer & NFC-ID
  
- 📅 **Wichtige Termine:**
  - Nächster geplanter Termin
  - Letzter Besuch
  
- 🚗 **Fahrzeugübersicht:**
  - Alle registrierten Fahrzeuge
  - Schnellzugriff auf Fahrzeugdaten

### 2. Fahrzeughistorie (Vehicles Tab)
**Komponente:** `src/components/CustomerDetail/VehiclesTab.tsx`

**Features:**
- Liste aller Kundenfahrzeuge mit Detailkarten
- Fahrzeugstammdaten (Kennzeichen, Marke, Modell, Baujahr)
- Kilometerstand-Tracking
- FIN/VIN-Nummer
- TÜV-Erinnerungen (Platzhalter für zukünftige Integration)
- Wartungsempfehlungen (Platzhalter)
- Schnellaktionen: Details anzeigen, Bearbeiten

### 3. Kommunikationscenter (Communication Tab)
**Komponente:** `src/components/CustomerDetail/CommunicationTab.tsx`

**Features:**
- 📜 **Vollständiger Nachrichtenverlauf:**
  - Chronologisch sortiert
  - Alle Kanäle: Phone, Email, SMS, WhatsApp, In-App Chat
  - Richtung (eingehend/ausgehend)
  - Status-Tracking
  
- 📝 **Kontakthistorie:**
  - Zeitstempel für jeden Kontakt
  - Notizen zu jedem Kontakt
  - Filterbar nach Kanal, Datum, Mitarbeiter

### 4. Angebote & Kostenvoranschläge (Quotes Tab)
**Komponente:** `src/components/CustomerDetail/QuotesTab.tsx`

**Features:**
- 📄 **Angebotsverwaltung:**
  - Angebotsnummer
  - Titel & Beschreibung
  - Status (draft, sent, accepted, declined, expired)
  - Gesamtbetrag
  
- 📅 **Zeitmanagement:**
  - Erstellungsdatum
  - Gültigkeitsdauer
  - Status-basierte Farbcodierung
  
- 🔄 **Aktionen:**
  - Anzeigen
  - PDF-Download (vorbereitet)
  - Umwandlung in Auftrag (vorbereitet)

### 5. Aufträge & Reparaturen (Repair Orders Tab)
**Komponente:** `src/components/CustomerDetail/RepairOrdersTab.tsx`

**Features:**
- 🔧 **Auftrags

management:**
  - Auftragsnummer
  - Status (pending, in_progress, waiting_parts, completed, cancelled)
  - Diagnose & Arbeitsbericht
  
- ⏱️ **Arbeitszeiterfassung:**
  - Geleistete Arbeitsstunden pro Mitarbeiter
  - Stundensatz
  - Gesamtkosten
  
- 🔩 **Teileverwaltung:**
  - Verwendete Teile mit Artikelnummern
  - Mengen & Preise
  - Lieferanten
  
- 📊 **Kostenübersicht:**
  - Arbeitskosten
  - Teilekosten
  - Gesamtbetrag

### 6. Rechnungsmanagement (Invoices Tab)
**Komponente:** `src/components/CustomerDetail/InvoicesTab.tsx`

**Features:**
- 💰 **Rechnungsverwaltung:**
  - Rechnungsnummer
  - Status (draft, sent, paid, partial, overdue)
  - Fälligkeitsdatum mit Warnungen
  
- 💳 **Zahlungsverfolgung:**
  - Bezahlte Beträge
  - Restbeträge
  - Teilzahlungen mit Datum
  - Zahlungswege (Barzahlung, Karte, Überweisung, Lastschrift)
  
- ⚠️ **Mahnfunktionen:**
  - Überfällige Rechnungen hervorgehoben
  - Mahnzähler
  - Automatische Erinnerungen (vorbereitet)

### 7. Terminverwaltung (Appointments Tab)
**Komponente:** `src/components/CustomerDetail/AppointmentsTab.tsx`

**Features:**
- 📅 **Terminübersicht:**
  - Kommende Termine (hervorgehoben)
  - Vergangene Termine
  - Termintyp (Service, Reparatur, Inspektion, TÜV, etc.)
  
- 🔔 **Erinnerungsfunktionen:**
  - Terminbestätigungen
  - Erinnerungen für Kunde und Werkstatt
  
- 📝 **Dokumentation:**
  - Durchgeführte Arbeiten
  - Verknüpfung zu Reparaturaufträgen
  - Status-Tracking

### 8. Notizen & Hinweise (Notes Tab)
**Komponente:** `src/components/CustomerDetail/NotesTab.tsx`

**Features:**
- 📌 **Notiztypen:**
  - Allgemein
  - Verhaltenshinweise
  - Kundenpräferenzen
  - Spezielle Anforderungen
  - Warnungen
  - Erinnerungen
  
- 🎯 **Priorisierung:**
  - Critical, High, Normal, Low
  - Farbcodierung
  - Angepinnte Notizen
  
- 🏷️ **Organisation:**
  - Tag-System
  - Sichtbarkeitssteuerung (intern/alle Mitarbeiter/kunde)
  - Ablaufdatum
  - Zuordnung zu relevanten Bereichen

### 9. Quick-Action-Buttons
**Implementiert in:** `src/pages/CustomerDetail.tsx`

**Features:**
- 📞 **Anrufen:** Direkte Click-to-Call Funktionalität
- 📧 **E-Mail:** Öffnet E-Mail-Client mit vorausgefüllten Daten
- 💬 **Chat:** Öffnet In-App-Chat sofort
- ⚙️ **Mehr Optionen:** Kontaktmenü mit allen Kanälen

## 🏗️ Architektur

### Backend Models

#### 1. Quote Model (`server/models/Quote.ts`)
```typescript
- quote_number: String (auto-generated)
- customer_id, vehicle_id: References
- status: enum [draft, sent, accepted, declined, expired]
- items: Array of quote items
- subtotal, tax_total, total: Numbers
- valid_until: Date
```

#### 2. RepairOrder Model (`server/models/RepairOrder.ts`)
```typescript
- order_number: String (auto-generated)
- customer_id, vehicle_id: References
- status: enum [pending, in_progress, waiting_parts, completed, etc.]
- labor_hours: Array with employee tracking
- parts_used: Array with part details
- mileage_in, mileage_out: Numbers
- total_labor_cost, total_parts_cost, total: Numbers
```

#### 3. Invoice Model (`server/models/Invoice.ts`)
```typescript
- invoice_number: String (auto-generated)
- customer_id, vehicle_id, repair_order_id: References
- status: enum [draft, sent, paid, partial, overdue, cancelled]
- items: Array of invoice items
- payments: Array with payment history
- due_date, paid_date: Dates
- reminder_count: Number
```

#### 4. Appointment Model (`server/models/Appointment.ts`)
```typescript
- customer_id, vehicle_id: References
- type: enum [service, repair, inspection, tuv, etc.]
- status: enum [scheduled, confirmed, in_progress, completed, etc.]
- start_time, end_time, duration: Date/Number
- reminder_sent: Boolean
```

#### 5. Note Model (`server/models/Note.ts`)
```typescript
- customer_id, vehicle_id: References
- type: enum [general, behavior, preference, warning, etc.]
- priority: enum [low, normal, high, critical]
- visibility: enum [internal, all_staff, customer]
- tags: Array of strings
- pinned: Boolean
```

### API Endpoints

Alle Endpoints folgen RESTful Prinzipien:

```
GET    /api/quotes?customer_id=xxx
POST   /api/quotes
PUT    /api/quotes/:id
DELETE /api/quotes/:id

GET    /api/repair-orders?customer_id=xxx
POST   /api/repair-orders
PUT    /api/repair-orders/:id

GET    /api/invoices?customer_id=xxx
POST   /api/invoices
PUT    /api/invoices/:id

GET    /api/appointments?customer_id=xxx
POST   /api/appointments
PUT    /api/appointments/:id

GET    /api/notes?customer_id=xxx
POST   /api/notes
PUT    /api/notes/:id
DELETE /api/notes/:id
```

### Frontend Komponenten-Struktur

```
src/
├── pages/
│   ├── Customers.tsx (Übersichtsliste mit Links zu Details)
│   └── CustomerDetail.tsx (Hauptseite mit Tab-Navigation)
│
└── components/
    └── CustomerDetail/
        ├── OverviewTab.tsx
        ├── VehiclesTab.tsx
        ├── CommunicationTab.tsx
        ├── QuotesTab.tsx
        ├── RepairOrdersTab.tsx
        ├── InvoicesTab.tsx
        ├── AppointmentsTab.tsx
        └── NotesTab.tsx
```

## 🚀 Verwendung

### Zugriff auf Kundendetails

1. In der Kundenliste auf "Details anzeigen" klicken
2. Oder direkt navigieren zu `/customers/:customerId`

### Navigation zwischen Tabs

Horizontal scrollende Tab-Leiste auf Desktop, mobile-optimiert

### Quick-Actions verwenden

Buttons im Header für sofortigen Zugriff:
- **Anrufen:** Öffnet Telefon-App
- **E-Mail:** Öffnet E-Mail-Client
- **Chat:** Startet In-App-Chat
- **Mehr Optionen:** Zeigt alle Kommunikationskanäle

## 📱 Responsive Design

- **Desktop:** Volle Tab-Leiste immer sichtbar
- **Tablet:** Optimierte 2-Spalten-Layouts
- **Mobile:** 
  - Einzelspaltige Layouts
  - Scrollbare Tab-Navigation
  - Touch-optimierte Buttons
  - Bottom-Navigation (optional implementierbar)

## 🎨 Design-System

### Farb-Schema

- **Primär:** Blau (#3B82F6) - Aktionen, Links
- **Erfolg:** Grün (#10B981) - Bezahlte Rechnungen, Abgeschlossen
- **Warnung:** Orange (#F59E0B) - Teilweise bezahlt, Pending
- **Fehler:** Rot (#EF4444) - Überfällig, Abgelehnt
- **Neutral:** Grau - Standard-Text, Borders

### Status-Badges

Alle Status-Anzeigen verwenden konsistente Farbcodierung:
```tsx
- Aktiv/In Progress: Blau
- Abgeschlossen/Bezahlt: Grün  
- Warnung/Teilweise: Gelb/Orange
- Fehler/Überfällig: Rot
- Entwurf/Inaktiv: Grau
```

## 🔄 Datenfluss

1. **Laden:** CustomerDetail lädt Kundendaten via API
2. **Tab-Wechsel:** Lazy Loading der Tab-Inhalte
3. **Actions:** Quick-Actions nutzen vorhandene Kontext-Daten
4. **Updates:** Realtime via Socket.IO (für Chat)
5. **Refresh:** Automatisch nach Änderungen

## 🔐 Sicherheit & Berechtigungen

- Alle API-Calls erfordern Authentifizierung
- Notiz-Sichtbarkeit wird serverseitig validiert
- Sensible Daten (z.B. interne Notizen) nur für berechtigte Mitarbeiter

## 📊 Performance-Optimierungen

- **Lazy Loading:** Tabs werden erst bei Bedarf geladen
- **Skeleton Loader:** Bessere UX während des Ladens
- **Caching:** Kundendaten werden gecacht
- **Pagination:** Bei langen Listen (z.B. vergangene Termine)
- **Debouncing:** Bei Such- und Filter-Funktionen

## 🚧 Zukünftige Erweiterungen

### Geplante Features

1. **PDF-Generierung:**
   - Angebote als PDF
   - Rechnungen drucken
   - Arbeitsberichte exportieren

2. **Dokumentenverwaltung:**
   - Upload von Fahrzeugpapieren
   - Schadensfotos
   - Digitale Unterschriften

3. **Erweiterte Statistiken:**
   - Umsatz-Trends
   - Kundenwert-Analyse
   - Wartungshistorie-Grafiken

4. **Automatisierungen:**
   - Automatische TÜV-Erinnerungen
   - Wartungsintervall-Tracking
   - Automatische Rechnungserstellung

5. **Integration:**
   - E-Mail-Versand direkt aus System
   - SMS-Gateway für Erinnerungen
   - WhatsApp Business API

## 🐛 Troubleshooting

### Tabs laden nicht
```bash
# Backend prüfen
curl http://localhost:3001/api/quotes?customer_id=xxx

# MongoDB-Verbindung prüfen
# Console-Logs im Browser prüfen
```

### Quick-Actions funktionieren nicht
```javascript
// Browser-Konsole prüfen
// Telefonnummern-Format validieren
// E-Mail-Adressen prüfen
```

### Styling-Probleme
```bash
# Tailwind CSS neu kompilieren
npm run dev
```

## 📝 Beispiel-Workflow

### Typischer Werkstatt-Ablauf

1. **Kunde kommt:** Mitarbeiter öffnet Kundendetails
2. **Fahrzeug prüfen:** Wechsel zum "Fahrzeuge"-Tab
3. **Angebot erstellen:** "Angebote"-Tab → "Neues Angebot"
4. **Nach Zusage:** Umwandlung in Auftrag im "Aufträge"-Tab
5. **Arbeit dokumentieren:** Stunden & Teile im Auftrag erfassen
6. **Rechnung stellen:** "Rechnungen"-Tab → Aus Auftrag erstellen
7. **Zahlung buchen:** Zahlung in Rechnung erfassen
8. **Termin vereinbaren:** Nächste Inspektion im "Termine"-Tab

## 📚 Weitere Dokumentation

- **API-Referenz:** Siehe Backend-Code und Kommentare
- **Komponenten-Props:** TypeScript-Interfaces in jeder Komponente
- **Styling:** Tailwind CSS Klassen dokumentiert

## 🎯 Fazit

Der Kundendetailbereich bietet eine vollständige 360°-Sicht auf jeden Kunden mit:
- ✅ Übersichtlichem Dashboard
- ✅ Detaillierter Fahrzeughistorie
- ✅ Vollständiger Kommunikationsverfolgung
- ✅ Professionellem Angebots- & Rechnungsmanagement
- ✅ Effizienter Terminverwaltung
- ✅ Flexiblem Notiz-System
- ✅ One-Click Quick-Actions

Alle Features sind responsive, performant und bereit für den Produktionseinsatz!