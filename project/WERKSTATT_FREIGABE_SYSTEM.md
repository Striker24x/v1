# 🔐 Werkstatt-Freigabe-System - Architektur

## 📋 Übersicht

Ein intelligentes Multi-Werkstatt-System, bei dem Kunden die Kontrolle über ihre Daten behalten und selbst entscheiden, welche Werkstätten Zugriff auf ihre Informationen erhalten.

---

## 🎯 Use Cases

### **Szenario 1: Neuer Kunde ohne Account**
```
Werkstatt → "Neuer Kunde" → Account erstellen
→ Kunde erhält Verifizierungs-E-Mail
→ Kunde klickt Link → E-Mail verifiziert
→ Passwort setzen (min. 8 Zeichen)
→ Account aktiv
→ Kunde sieht Daten der Werkstatt
→ Kunde erscheint in Werkstatt-Kundenliste
```

### **Szenario 2: Bestehender Kunde**
```
Werkstatt → "Freigabe anfragen" → E-Mail eingeben + Kommentar
→ System prüft ob Account existiert
→ Freigabe-Anfrage an Kunden per E-Mail
→ Kunde loggt ein → Sieht Freigabe-Anfrage
→ Kunde liest Kommentar (von Werkstatt)
→ Kunde akzeptiert/ablehnt
→ Bei Akzeptanz: Kunde erscheint in Werkstatt-Liste
→ Werkstatt erhält Benachrichtigung
```

### **Szenario 3: Kunde verwaltet Freigaben**
```
Kunde → Portal → "Freigaben"
→ Liste aller Werkstätten mit Zugriff
→ Details sehen (Name, Adresse, seit wann)
→ Freigabe widerrufen (jederzeit möglich)
→ Werkstatt verliert Zugriff
→ Werkstatt erhält Benachrichtigung
```

---

## 🏛️ Datenbank-Schema

### **Neue Collection: `workshop_access_grants`**

```javascript
{
  _id: ObjectId,
  customer_account_id: ObjectId // Ref -> customer_accounts
  workshop_id: ObjectId,  // Ref -> workshops (neue Collection)
  status: 'pending' | 'approved' | 'rejected' | 'revoked',
  requested_at: Date,
  requested_by: ObjectId, // Staff member who requested
  request_message: String, // Kommentar der Werkstatt
  approved_at: Date,
  revoked_at: Date,
  revoked_reason: String,
  permissions: {
    view_quotes: Boolean,
    view_invoices: Boolean,
    view_appointments: Boolean,
    view_repair_orders: Boolean,
    view_vehicles: Boolean,
    create_quotes: Boolean,
    create_invoices: Boolean,
    create_appointments: Boolean
  },
  created_at: Date,
  updated_at: Date
}
```

### **Neue Collection: `workshops`**

```javascript
{
  _id: ObjectId,
  name: String, // "XWerkstatt Berlin"
  company_name: String,
  tax_id: String,
  address: {
    street: String,
    city: String,
    zip_code: String,
    country: String
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  owner_email: String, // Admin der Werkstatt
  admins: [ObjectId], // Refs -> Users
  is_verified: Boolean,
  created_at: Date
}
```

### **Customer Collection - Erweitern:**

```javascript
{
  // Bestehende Felder...
  account_id: ObjectId, // Ref -> customer_accounts
  primary_workshop_id: ObjectId, // Die Werkstatt die den Kunden angelegt hat
  has_account: Boolean, // Hat Kunde einen Account?
  pending_verification: Boolean, // Wartet auf E-Mail-Verifizierung
  // ...
}
```

### **CustomerAccount Collection - Erweitern:**

```javascript
{
  // Bestehende Felder...
  verification_token: String,
  verification_token_expires: Date,
  is_verified: Boolean,
  password_set: Boolean, // Hat Passwort bereits gesetzt?
  // ...
}
```

---

## 🔄 Workflows

### **Workflow 1: Kunden anlegen ohne Account**

```mermaid
graph TD
    A[Werkstatt: Neuer Kunde] --> B[Kundendaten eingeben]
    B --> C{Hat E-Mail?}
    C -->|Ja| D[Account mit anlegen - Checkbox]
    C -->|Nein| Z[Kunde ohne Account speichern]
    D --> E[Customer + CustomerAccount erstellt]
    E --> F[Verifizierungs-E-Mail senden]
    F --> G[Kunde erhält E-Mail]
    G --> H[Kunde klickt Link]
    H --> I[E-Mail verifiziert]
    I --> J[Passwort-Seite]
    J --> K[Passwort eingeben min 8 Zeichen]
    K --> L[Account aktiv]
    L --> M[Kunde kann einloggen]
    M --> N[Sieht Daten von Werkstatt]
```

### **Workflow 2: Freigabe anfragen**

```mermaid
graph TD
    A[Werkstatt: Freigabe Button] --> B[E-Mail eingeben]
    B --> C{Account existiert?}
    C -->|Nein| D[Fehler: Kein Account gefunden]
    C -->|Ja| E[Kommentar eingeben]
    E --> F[Freigabe-Anfrage erstellen]
    F --> G[E-Mail an Kunde]
    G --> H[Kunde loggt ein]
    H --> I[Sieht Anfrage im Portal]
    I --> J{Entscheidung?}
    J -->|Akzeptieren| K[Access Grant approved]
    J -->|Ablehnen| L[Access Grant rejected]
    K --> M[Kunde in Werkstatt-Liste]
    K --> N[E-Mail an Werkstatt: Approved]
    L --> O[E-Mail an Werkstatt: Rejected]
```

### **Workflow 3: Freigabe widerrufen**

```mermaid
graph TD
    A[Kunde: Freigaben-Bereich] --> B[Liste aller Werkstätten]
    B --> C[Werkstatt auswählen]
    C --> D[Widerrufen Button]
    D --> E[Bestätigung]
    E --> F[Access Grant → revoked]
    F --> G[Kunde verschwindet aus Werkstatt-Liste]
    G --> H[E-Mail an Werkstatt]
```

---

## 🎨 UI/UX Design

### **Werkstatt-Seite: "Neuer Kunde" Bereich**

```
┌─────────────────────────────────────────────────┐
│  Kundenverwaltung                               │
│  ─────────────────────────────────────────      │
│                                                 │
│  [🆕 Neuer Kunde]  [🔐 Freigabe anfragen]      │
│                                                 │
└─────────────────────────────────────────────────┘

Nach Klick "Neuer Kunde":
┌─────────────────────────────────────────────────┐
│  Neuen Kunden anlegen                           │
│  ─────────────────────────────────────────      │
│  Vorname: [Max____________]                     │
│  Nachname: [Mustermann_____]                    │
│  E-Mail: [max@example.com_]                     │
│  Telefon: [+49 170 xxx____]                     │
│                                                 │
│  ☑ Account mit erstellen (E-Mail erforderlich)  │
│    ℹ Der Kunde erhält eine Verifizierungs-E-Mail│
│                                                 │
│  [Abbrechen]  [Kunde anlegen]                   │
└─────────────────────────────────────────────────┘

Nach Klick "Freigabe anfragen":
┌─────────────────────────────────────────────────┐
│  Kunden-Freigabe anfragen                       │
│  ─────────────────────────────────────────      │
│  E-Mail des Kunden: [____________]              │
│                         [🔍 Prüfen]             │
│                                                 │
│  ✅ Account gefunden: Max Mustermann            │
│                                                 │
│  Nachricht an Kunde (optional):                 │
│  ┌─────────────────────────────────────┐        │
│  │ Hallo Max, wir würden gerne...     │        │
│  │                                     │        │
│  └─────────────────────────────────────┘        │
│                                                 │
│  Zugriff anfragen auf:                          │
│  ☑ Fahrzeuge                                    │
│  ☑ Angebote & Rechnungen                        │
│  ☑ Aufträge                                     │
│  ☑ Termine                                      │
│                                                 │
│  [Abbrechen]  [Freigabe anfragen]               │
└─────────────────────────────────────────────────┘
```

### **Kunden-Portal: "Freigaben" Bereich**

```
┌─────────────────────────────────────────────────────────┐
│  Freigaben                                              │
│  ─────────────────────────────────────────────          │
│  Verwalten Sie welche Werkstätten auf Ihre Daten        │
│  zugreifen können.                                      │
│                                                         │
│  📬 Neue Anfragen (1)                                   │
│  ┌─────────────────────────────────────────────┐       │
│  │  XWerkstatt München                         │       │
│  │  Münchener Str. 123, 80333 München          │       │
│  │  ────────────────────────────────────       │       │
│  │  "Hallo Max, wir würden gerne Ihr          │       │
│  │  Fahrzeug servicieren..."                  │       │
│  │                                             │       │
│  │  Zugriff auf:                               │       │
│  │  ✓ Fahrzeuge  ✓ Aufträge  ✓ Rechnungen    │       │
│  │                                             │       │
│  │  Angefragt am: 10.11.2024                  │       │
│  │  [❌ Ablehnen]  [✅ Freigeben]             │       │
│  └─────────────────────────────────────────────┘       │
│                                                         │
│  ✅ Zugelassene Werkstätten (2)                         │
│  ┌─────────────────────────────────────────────┐       │
│  │  XWerkstatt Berlin                          │       │
│  │  Berliner Str. 456, 10115 Berlin            │       │
│  │  Zugriff seit: 15.09.2024                   │       │
│  │  [Details] [🔓 Zugriff widerrufen]          │       │
│  └─────────────────────────────────────────────┘       │
│  ┌─────────────────────────────────────────────┐       │
│  │  AutoService Hamburg                        │       │
│  │  Hamburger Weg 789, 20095 Hamburg           │       │
│  │  Zugriff seit: 20.10.2024                   │       │
│  │  [Details] [🔓 Zugriff widerrufen]          │       │
│  └─────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Backend-Implementierung

### **1. Neue Models:**

#### `Workshop.ts`
```typescript
interface IWorkshop extends Document {
  name: string;
  company_name: string;
  tax_id: string;
  address: {
    street: string;
    city: string;
    zip_code: string;
  };
  contact: {
    phone: string;
    email: string;
  };
  owner_email: string;
  is_verified: boolean;
  created_at: Date;
}
```

#### `AccessGrant.ts`
```typescript
interface IAccessGrant extends Document {
  customer_account_id: ObjectId;
  workshop_id: ObjectId;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  requested_by: ObjectId; // Staff member
  request_message?: string;
  approved_at?: Date;
  rejected_at?: Date;
  revoked_at?: Date;
  revoked_reason?: string;
  permissions: {
    view_quotes: boolean;
    view_invoices: boolean;
    view_appointments: boolean;
    view_repair_orders: boolean;
    view_vehicles: boolean;
    create_quotes: boolean;
    create_invoices: boolean;
  };
  created_at: Date;
  updated_at: Date;
}
```

### **2. Neue API-Endpunkte:**

```typescript
// Workshop Management
POST   /api/workshops                    // Werkstatt registrieren
GET    /api/workshops/:id                // Werkstatt-Details
PUT    /api/workshops/:id                // Werkstatt aktualisieren

// Access Grant Management (Werkstatt-Seite)
POST   /api/access-grants/request        // Freigabe anfragen
GET    /api/access-grants/workshop       // Alle Grants für diese Werkstatt
PATCH  /api/access-grants/:id/cancel     // Anfrage zurückziehen

// Access Grant Management (Kunden-Seite)
GET    /api/access-grants/customer       // Alle Grants für diesen Kunden
PATCH  /api/access-grants/:id/approve    // Freigabe genehmigen
PATCH  /api/access-grants/:id/reject     // Freigabe ablehnen
PATCH  /api/access-grants/:id/revoke     // Freigabe widerrufen

// Customer Account Creation (Werkstatt initiiert)
POST   /api/customers/create-with-account  // Kunde + Account anlegen
POST   /api/auth/set-password/:token       // Passwort nach Verifizierung setzen
GET    /api/auth/verify/:token            // E-Mail verifizieren
```

### **3. E-Mail-Templates:**

#### **Verifizierungs-E-Mail (neuer Kunde):**
```
Betreff: Willkommen! E-Mail verifizieren 🚗

Hallo Max Mustermann,

die Werkstatt "XWerkstatt Berlin" hat ein Konto für Sie erstellt.

Verifizieren Sie Ihre E-Mail und setzen Sie Ihr Passwort:
[E-Mail verifizieren & Passwort setzen]

Nach der Einrichtung können Sie:
- Alle Rechnungen & Angebote einsehen
- Termine online buchen
- Direkt mit der Werkstatt chatten

Dieser Link ist 48 Stunden gültig.
```

#### **Freigabe-Anfrage-E-Mail:**
```
Betreff: Freigabe-Anfrage von XWerkstatt München 🔐

Hallo Max,

die Werkstatt "XWerkstatt München" möchte auf Ihre Fahrzeugdaten zugreifen.

Nachricht der Werkstatt:
"Hallo Max, wir würden gerne Ihr Fahrzeug servicieren und benötigen 
Zugriff auf Ihre Daten..."

Angeforderte Zugriffe:
✓ Fahrzeuge
✓ Aufträge
✓ Rechnungen
✓ Termine

[Freigabe prüfen & entscheiden]

Sie können die Freigabe jederzeit widerrufen.
```

---

## 🔐 Sicherheits-Konzept

### **Zugriffskontrolle:**

```typescript
// Middleware: checkWorkshopAccess
async function checkWorkshopAccess(req, res, next) {
  const { customer_id } = req.params;
  const workshop_id = req.user.workshop_id; // Aus Session
  
  // Prüfe ob Werkstatt Zugriff hat
  const grant = await AccessGrant.findOne({
    customer_account_id: customer_id,
    workshop_id: workshop_id,
    status: 'approved'
  });
  
  if (!grant) {
    return res.status(403).json({ 
      error: 'Keine Freigabe für diesen Kunden' 
    });
  }
  
  // Prüfe spezifische Permission
  const permission = `view_${req.resourceType}`;
  if (!grant.permissions[permission]) {
    return res.status(403).json({ 
      error: 'Keine Berechtigung für diese Ressource' 
    });
  }
  
  next();
}
```

### **Datenfilterung:**

Alle Customer-Queries werden automatisch gefiltert:

```typescript
// Nur Kunden mit genehmigter Freigabe anzeigen
const allowedCustomerIds = await AccessGrant.find({
  workshop_id: req.user.workshop_id,
  status: 'approved'
}).distinct('customer_account_id');

const customers = await Customer.find({
  account_id: { $in: allowedCustomerIds }
});
```

---

## 📱 Frontend-Implementierung

### **Komponenten:**

#### **Werkstatt-Seite:**
```
components/
├── Customers/
│   ├── CustomerForm.tsx (erweitern)
│   ├── AccessRequestModal.tsx (NEU)
│   └── CustomerAccessBadge.tsx (NEU - zeigt Access-Status)
```

#### **Kunden-Portal:**
```
pages/CustomerPortal/
├── AccessGrants.tsx (NEU)
└── components/
    ├── GrantRequestCard.tsx (NEU)
    ├── ApprovedWorkshopCard.tsx (NEU)
    └── RevokeConfirmModal.tsx (NEU)
```

### **Routing erweitern:**
```
/portal/access-grants      // Freigaben verwalten
/portal/access-grants/:id  // Freigabe-Details
/verify-email/:token       // E-Mail verifizieren
/set-password/:token       // Passwort setzen (nach Verifizierung)
```

---

## 🎯 Implementierungs-Phasen

### **Phase 1: Basis-Infrastruktur**
- [ ] Workshop Model erstellen
- [ ] AccessGrant Model erstellen  
- [ ] Customer & CustomerAccount erweitern
- [ ] Workshop-Routes erstellen
- [ ] AccessGrant-Routes erstellen

### **Phase 2: Account-Erstellung durch Werkstatt**
- [ ] CustomerForm erweitern (Checkbox "Account mit erstellen")
- [ ] POST /api/customers/create-with-account
- [ ] Verifizierungs-E-Mail senden
- [ ] Verifizierungs-Seite (Frontend)
- [ ] Passwort-Setz-Seite (Frontend)

### **Phase 3: Freigabe-System**
- [ ] AccessRequestModal Komponente
- [ ] POST /api/access-grants/request
- [ ] Freigabe-Anfrage-E-Mail
- [ ] AccessGrants Seite (Kundenportal)
- [ ] Approve/Reject Funktionalität

### **Phase 4: Zugriffskontrolle**
- [ ] checkWorkshopAccess Middleware
- [ ] Customer-Liste filtern nach Grants
- [ ] Permissions prüfen bei jeder Aktion
- [ ] Revoke-Funktionalität

### **Phase 5: Multi-Workshop-Support**
- [ ] Workshop-Registrierung
- [ ] Workshop-Verwaltung
- [ ] Workshop-Wechsel (für Staff)
- [ ] Dashboard anpassen

---

## 📊 Datenbank-Relationen

```
Workshop (1) ──── (*) Users (Staff)
Workshop (1) ──── (*) AccessGrants
AccessGrants (*) ──── (1) CustomerAccount
CustomerAccount (1) ──── (1) Customer
Customer (1) ──── (*) Vehicles
Customer (1) ──── (*) Quotes
Customer (1) ──── (*) Invoices
Workshop (1) ──── (*) Quotes (created in this workshop)
```

---

## 🔔 Benachrichtigungs-System

### **E-Mails:**
1. **Kunde angelegt** → Verifizierungs-E-Mail
2. **Freigabe angefragt** → Benachrichtigung an Kunde
3. **Freigabe genehmigt** → Benachrichtigung an Werkstatt
4. **Freigabe abgelehnt** → Benachrichtigung an Werkstatt
5. **Freigabe widerrufen** → Benachrichtigung an Werkstatt

### **In-App:**
- Notification-Badge im Kundenportal (neue Anfragen)
- Notification-Badge in Werkstatt (Freigabe-Status)

---

## 🎨 CustomerForm Erweiterung

### **Neue Felder:**

```typescript
const [formData, setFormData] = useState({
  // Bestehende Felder...
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  address: '',
  
  // NEU:
  create_account: false,  // Checkbox
  send_verification: true // Auto-checked wenn create_account
});
```

### **Logik:**

```typescript
const handleSubmit = async () => {
  const endpoint = formData.create_account 
    ? '/api/customers/create-with-account'
    : '/api/customers';
    
  const response = await fetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(formData)
  });
  
  if (formData.create_account) {
    toast.success('Kunde angelegt! Verifizierungs-E-Mail wurde gesendet.');
  }
};
```

---

## 📈 Vorteile des Systems

### **Für Kunden:**
✅ **Datenkontrolle** - Selbst entscheiden wer Zugriff hat
✅ **Transparenz** - Sehen wer auf Daten zugreift
✅ **Flexibilität** - Mehrere Werkstätten möglich
✅ **Sicherheit** - Freigaben jederzeit widerrufbar

### **Für Werkstätten:**
✅ **Professionell** - Moderne Kundenakquise
✅ **DSGVO-konform** - Explizite Einwilligung
✅ **Einfach** - Freigabe-Anfrage mit einem Klick
✅ **Transparent** - Klarer Freigabe-Status

---

## 🚀 Quick Start

Soll ich die Implementierung starten mit:
1. Workshop & AccessGrant Models
2. Erweiterte API-Endpunkte
3. Freigabe-UI-Komponenten
4. E-Mail-Integration

Oder zunächst einen Prototyp für Feedback?

---

**Erstellt:** 16.11.2024  
**Version:** 1.0  
**Status:** 🟢 Ready for Implementation