# 📧 Resend E-Mail Integration - XWerkstatt

## 🎯 Übersicht

Integration von Resend für professionelle, transaktionale E-Mails im Kundenportal und Werkstatt-System.

---

## 🚀 Use Cases

### 1. Kundenportal-E-Mails:
- ✅ **Registrierung**: Willkommens-E-Mail + Verifizierung
- ✅ **Passwort-Reset**: Sicherer Reset-Link
- ✅ **Angebot erhalten**: Benachrichtigung über neues Angebot
- ✅ **Rechnung erhalten**: Neue Rechnung mit PDF-Anhang
- ✅ **Termin-Erinnerung**: 24h vor Termin
- ✅ **Auftrag abgeschlossen**: Benachrichtigung
- ✅ **Status-Updates**: Änderungen bei Aufträgen

### 2. Werkstatt-E-Mails:
- ✅ **Neue Kunden-Registrierung**: Intern an Staff
- ✅ **Termin-Anfrage**: Benachrichtigung an Service
- ✅ **Chat-Nachricht**: Bei neuer Kundennachricht

---

## 📦 Installation

```bash
# Backend
cd project/server
npm install resend

# Für TypeScript
npm install --save-dev @types/resend
```

---

## 🔑 Setup

### 1. Resend API Key:

1. **Account erstellen**: https://resend.com/signup
2. **API Key generieren**: Dashboard → API Keys → Create
3. **Domain verifizieren** (optional, für Production)

### 2. Environment Variables:

```env
# project/.env
RESEND_API_KEY=re_xxx...

# Absender-E-Mail (muss von Resend verifiziert sein)
EMAIL_FROM=noreply@xwerkstatt.de
EMAIL_FROM_NAME=XWerkstatt
```

---

## 🛠️ Implementierung

### 1. Resend Service erstellen

**Datei:** `project/server/services/emailService.ts`

```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const emailService = {
  // Willkommens-E-Mail
  async sendWelcomeEmail(to: string, name: string) {
    return await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'Willkommen bei XWerkstatt!',
      html: `
        <h1>Willkommen ${name}!</h1>
        <p>Danke für Ihre Registrierung im XWerkstatt Kundenportal.</p>
        <p>Sie können sich jetzt einloggen und alle Ihre Fahrzeugdaten einsehen.</p>
      `
    });
  },

  // E-Mail-Verifizierung
  async sendVerificationEmail(to: string, token: string) {
    const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
    return await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'E-Mail-Adresse bestätigen',
      html: `
        <h1>E-Mail-Adresse bestätigen</h1>
        <p>Klicken Sie auf den folgenden Link um Ihre E-Mail-Adresse zu bestätigen:</p>
        <a href="${verifyUrl}">E-Mail bestätigen</a>
        <p>Dieser Link ist 24 Stunden gültig.</p>
      `
    });
  },

  // Passwort zurücksetzen
  async sendPasswordResetEmail(to: string, token: string) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    return await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'Passwort zurücksetzen',
      html: `
        <h1>Passwort zurücksetzen</h1>
        <p>Sie haben ein neues Passwort angefordert.</p>
        <a href="${resetUrl}">Neues Passwort setzen</a>
        <p>Dieser Link ist 1 Stunde gültig.</p>
      `
    });
  },

  // Neues Angebot
  async sendQuoteNotification(to: string, customerName: string, quoteNumber: string) {
    return await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to,
      subject: `Neues Angebot ${quoteNumber}`,
      html: `
        <h1>Neues Angebot</h1>
        <p>Hallo ${customerName},</p>
        <p>wir haben ein neues Angebot für Sie erstellt.</p>
        <p>Angebotsnummer: <strong>${quoteNumber}</strong></p>
        <p>Sehen Sie sich das Angebot in Ihrem Kundenportal an.</p>
        <a href="${process.env.FRONTEND_URL}/portal/quotes">Zum Portal</a>
      `
    });
  },

  // Neue Rechnung
  async sendInvoiceNotification(to: string, customerName: string, invoiceNumber: string, amount: number) {
    return await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to,
      subject: `Neue Rechnung ${invoiceNumber}`,
      html: `
        <h1>Neue Rechnung</h1>
        <p>Hallo ${customerName},</p>
        <p>wir haben eine neue Rechnung für Sie erstellt.</p>
        <p>Rechnungsnummer: <strong>${invoiceNumber}</strong></p>
        <p>Betrag: <strong>${amount.toFixed(2)} €</strong></p>
        <a href="${process.env.FRONTEND_URL}/portal/invoices">Rechnung ansehen</a>
      `
    });
  },

  // Termin-Erinnerung
  async sendAppointmentReminder(to: string, customerName: string, appointmentDate: Date, appointmentType: string) {
    return await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'Termin-Erinnerung',
      html: `
        <h1>Termin-Erinnerung</h1>
        <p>Hallo ${customerName},</p>
        <p>Ihre Termin steht bevor:</p>
        <p><strong>${appointmentType}</strong></p>
        <p>Datum: ${appointmentDate.toLocaleDateString('de-DE')}</p>
        <p>Uhrzeit: ${appointmentDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</p>
        <p>Wir freuen uns auf Ihren Besuch!</p>
      `
    });
  },

  // Auftrag abgeschlossen
  async sendOrderCompletedNotification(to: string, customerName: string, orderNumber: string) {
    return await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to,
      subject: 'Auftrag abgeschlossen',
      html: `
        <h1>Auftrag abgeschlossen</h1>
        <p>Hallo ${customerName},</p>
        <p>Ihr Auftrag <strong>${orderNumber}</strong> wurde erfolgreich abgeschlossen.</p>
        <p>Ihr Fahrzeug steht zur Abholung bereit.</p>
        <a href="${process.env.FRONTEND_URL}/portal/orders">Details ansehen</a>
      `
    });
  }
};
```

---

## 🔧 Integration in Backend-Routes

### Auth Routes:

```typescript
// server/routes/auth.ts
router.post('/register', async (req, res) => {
  // ... Kunden erstellen ...
  
  // E-Mail senden
  await emailService.sendWelcomeEmail(
    customer.email,
    `${customer.first_name} ${customer.last_name}`
  );
  
  // Verifizierung senden
  await emailService.sendVerificationEmail(
    customer.email,
    verificationToken
  );
});
```

### Quote Routes:

```typescript
// server/routes/quotes.ts
router.post('/quotes', async (req, res) => {
  // ... Angebot erstellen ...
  
  const customer = await Customer.findById(quote.customer_id);
  
  await emailService.sendQuoteNotification(
    customer.email,
    `${customer.first_name} ${customer.last_name}`,
    quote.quote_number
  );
});
```

### Invoice Routes:

```typescript
router.post('/invoices', async (req, res) => {
  // ... Rechnung erstellen ...
  
  const customer = await Customer.findById(invoice.customer_id);
  
  await emailService.sendInvoiceNotification(
    customer.email,
    `${customer.first_name} ${customer.last_name}`,
    invoice.invoice_number,
    invoice.total
  );
});
```

---

## 📧 E-Mail-Templates

### Professionelle HTML-Templates:

**Datei:** `project/server/templates/emails/`

#### welcome.html
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 30px; border-radius: 10px; }
    .button { background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 Willkommen bei XWerkstatt!</h1>
    </div>
    <div style="padding: 30px; background: #f9fafb; margin-top: 20px; border-radius: 10px;">
      <p>Hallo {{customerName}},</p>
      <p>vielen Dank für Ihre Registrierung!</p>
      <p>Sie können jetzt:</p>
      <ul>
        <li>✅ Alle Rechnungen & Angebote einsehen</li>
        <li>✅ Termine online buchen</li>
        <li>✅ Direkt mit uns chatten</li>
        <li>✅ Ihre Fahrzeuge verwalten</li>
      </ul>
      <p style="margin-top: 30px;">
        <a href="{{portalUrl}}" class="button">Zum Portal</a>
      </p>
    </div>
  </div>
</body>
</html>
```

---

## 🔄 Workflow-Integration

### Registrierungs-Flow:

```mermaid
graph TD
    A[Kunde registriert sich] --> B[Account erstellt]
    B --> C[Willkommens-E-Mail]
    B --> D[Verifizierungs-E-Mail]
    D --> E[Kunde klickt Link]
    E --> F[E-Mail verifiziert]
    F --> G[Zugang zum Portal]
```

### Angebots-Flow:

```mermaid
graph TD
    A[Staff erstellt Angebot] --> B[Angebot gespeichert]
    B --> C[E-Mail an Kunde]
    C --> D[Kunde öffnet Portal]
    D --> E[Angebot ansehen]
    E --> F[Annehmen/Ablehnen]
    F --> G[Status-E-Mail an Staff]
```

---

## 🎨 E-Mail-Design Richtlinien

### Branding:
- **Farben**: Blue #2563eb (Primary), Green #10b981 (Success)
- **Logo**: XWerkstatt Logo oben
- **Footer**: Kontaktdaten, Impressum
- **CTA-Buttons**: Blau, gut sichtbar

### Responsive:
- Mobile-optimiert
- Max-Width: 600px
- Klare Typographie
- Touch-freundliche Buttons

---

## 📋 Implementierungs-Checkliste:

### Backend:
- [ ] Resend Package installieren
- [ ] emailService.ts erstellen
- [ ] .env Variablen setzen
- [ ] E-Mail-Templates erstellen
- [ ] In Auth-Routes integrieren
- [ ] In Quote-Routes integrieren
- [ ] In Invoice-Routes integrieren
- [ ] In Appointment-Routes integrieren

### Frontend:
- [ ] E-Mail-Verifizierung-Seite
- [ ] Passwort-Reset-Seite
- [ ] Success-Messages anzeigen

### Testing:
- [ ] Registrierungs-E-Mail testen
- [ ] Passwort-Reset testen
- [ ] Angebots-Benachrichtigung testen
- [ ] Rechnungs-Benachrichtigung testen

---

## 💰 Kosten

### Resend Preise:
- **Free Tier**: 3.000 E-Mails/Monat (perfekt für Start)
- **Pro**: $20/Monat für 50.000 E-Mails
- **Sehr günstig** für kleine bis mittlere Werkstätten

---

## 🔐 Sicherheit

### Best Practices:
- API Key nur im Backend
- Rate-Limiting für E-Mail-Versand
- Spam-Protection
- Unsubscribe-Links (DSGVO)
- Sichere Token-Generierung

---

## 📊 Tracking & Analytics

Mit Resend können Sie verfolgen:
- ✅ Zustellrate
- ✅ Open-Rate
- ✅ Click-Rate
- ✅ Bounce-Rate

---

## 🎯 Quick Start:

```bash
1. npm install resend
2. API Key in .env eintragen
3. emailService.ts erstellen
4. In Routes integrieren
5. Testen!
```

---

**Möchten Sie die Integration starten?**