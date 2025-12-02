# XWerkstatt Messaging & Communication System

## Übersicht

Das XWerkstatt-System verfügt nun über ein vollständiges, umfassendes Kontakt- und Messaging-System mit Multi-Channel-Kommunikation und Echtzeit-Chat.

## Features

### 1. Multi-Channel Kommunikation
- ✅ **In-App Chat**: Bidirektionales Echtzeit-Messaging mit Socket.IO
- ✅ **WhatsApp**: Direktintegration über WhatsApp Web/Mobile
- ✅ **Telefon**: Native Telefonanruf-Integration
- ✅ **SMS**: Native SMS-Integration
- ✅ **E-Mail**: E-Mail-Client-Integration

### 2. Echtzeit-Chat Features
- ✅ Bidirektionales Messaging
- ✅ Tipp-Indikatoren (Typing indicators)
- ✅ Lese-Bestätigungen (Read receipts)
- ✅ Ungelesene Nachrichten zählen
- ✅ Persistente Chat-Verläufe
- ✅ Automatisches Scrollen
- ✅ Verbindungsstatus-Anzeige
- ✅ Push-Benachrichtigungen

### 3. Kontakthistorie
- ✅ Vollständige Aufzeichnung aller Kontakte
- ✅ Notizen für jeden Kontakt
- ✅ Zeitstempel und Status-Tracking
- ✅ Statistiken und Analysen

## Backend-Architektur

### MongoDB Models

#### 1. Message Model (`server/models/Message.ts`)
```typescript
- conversation_id: ObjectId (ref: Conversation)
- sender_id: ObjectId
- sender_type: 'customer' | 'staff'
- content: String
- message_type: 'text' | 'image' | 'file' | 'system'
- read: Boolean
- read_at: Date
- attachments: Array
- timestamps: createdAt, updatedAt
```

#### 2. Conversation Model (`server/models/Conversation.ts`)
```typescript
- customer_id: ObjectId (ref: Customer)
- staff_id: ObjectId (ref: User)
- channel: 'in_app' | 'whatsapp' | 'sms' | 'email' | 'phone'
- status: 'active' | 'archived' | 'closed'
- last_message: Object
- unread_count_customer: Number
- unread_count_staff: Number
- metadata: Object
- timestamps: createdAt, updatedAt
```

#### 3. ContactHistory Model (`server/models/ContactHistory.ts`)
```typescript
- customer_id: ObjectId (ref: Customer)
- staff_id: ObjectId (ref: User)
- contact_type: 'phone_call' | 'sms' | 'email' | 'whatsapp' | 'in_person' | 'in_app_chat'
- direction: 'incoming' | 'outgoing'
- status: 'completed' | 'missed' | 'failed' | 'scheduled'
- subject: String
- notes: String
- duration: Number
- contact_details: Object
- timestamps: createdAt, updatedAt
```

### API Endpoints

#### Conversations
- `GET /api/conversations` - Alle Konversationen abrufen
- `GET /api/conversations/:id` - Einzelne Konversation abrufen
- `GET /api/conversations/customer/:customerId` - Kundenkonversationen
- `POST /api/conversations` - Konversation erstellen/abrufen
- `PUT /api/conversations/:id` - Konversation aktualisieren
- `PATCH /api/conversations/:id/archive` - Konversation archivieren
- `DELETE /api/conversations/:id` - Konversation löschen

#### Messages
- `GET /api/messages/conversation/:conversationId` - Nachrichten abrufen
- `GET /api/messages/:id` - Einzelne Nachricht abrufen
- `POST /api/messages` - Nachricht erstellen (REST Fallback)
- `PATCH /api/messages/:id/read` - Nachricht als gelesen markieren
- `PATCH /api/messages/conversation/:conversationId/read` - Alle Nachrichten als gelesen
- `DELETE /api/messages/:id` - Nachricht löschen
- `GET /api/messages/unread/count` - Ungelesene Nachrichten zählen

#### Contact History
- `GET /api/contact-history` - Kontakthistorie abrufen
- `GET /api/contact-history/customer/:customerId` - Kundenkontakthistorie
- `GET /api/contact-history/:id` - Einzelner Eintrag
- `POST /api/contact-history` - Neuer Eintrag
- `PUT /api/contact-history/:id` - Eintrag aktualisieren
- `DELETE /api/contact-history/:id` - Eintrag löschen
- `GET /api/contact-history/stats/summary` - Statistiken

### Socket.IO Events

#### Client → Server
- `user:join` - Benutzer beitreten
- `conversation:join` - Konversation beitreten
- `conversation:leave` - Konversation verlassen
- `message:send` - Nachricht senden
- `message:read` - Nachrichten als gelesen markieren
- `typing:start` - Tippen gestartet
- `typing:stop` - Tippen gestoppt

#### Server → Client
- `message:received` - Neue Nachricht empfangen
- `messages:read` - Nachrichten wurden gelesen
- `typing:started` - Benutzer tippt
- `typing:stopped` - Benutzer hat aufgehört zu tippen

## Frontend-Architektur

### Contexts

#### SocketContext (`src/contexts/SocketContext.tsx`)
- Socket.IO-Client-Management
- Echtzeit-Event-Handling
- Automatische Wiederverbindung
- Push-Benachrichtigungen Integration

### Components

#### 1. ContactMenu (`src/components/Customers/ContactMenu.tsx`)
Kontaktmenü mit allen Kommunikationskanälen:
- WhatsApp, Telefon, SMS, E-Mail, In-App-Chat
- Notizen-Dialog für Kontakthistorie
- Automatische Kontakthistorie-Erstellung

#### 2. ChatWindow (`src/components/Customers/ChatWindow.tsx`)
Vollständiges Chat-Interface mit:
- Echtzeit-Messaging
- Tipp-Indikatoren
- Lese-Bestätigungen
- Automatisches Scrollen
- Verbindungsstatus
- Responsive Design

### Services

#### NotificationService (`src/lib/notifications.ts`)
- Browser-Push-Benachrichtigungen
- Berechtigungsverwaltung
- Multi-Type-Benachrichtigungen (Nachrichten, Anrufe, Termine)
- Auto-Close-Funktionalität

## Verwendung

### 1. Kontakt aufnehmen
```typescript
// Im Kundenbereich auf "Kontakt aufnehmen" klicken
// Kanal auswählen (Chat, WhatsApp, Telefon, SMS, E-Mail)
```

### 2. In-App-Chat
```typescript
// ContactMenu wird geöffnet
// "In-App Chat" auswählen
// Chat-Fenster öffnet sich automatisch
// Nachrichten werden in Echtzeit übertragen
```

### 3. WhatsApp/Telefon/SMS
```typescript
// Entsprechende App wird automatisch geöffnet
// Kontakthistorie wird erstellt
// Notizen können hinzugefügt werden
```

## Konfiguration

### Environment Variables

#### Backend (.env)
```env
PORT=3001
MONGODB_URI=mongodb+srv://striker:***@xwerkstatt.tu41ibg.mongodb.net/
CLIENT_URL=http://localhost:5173
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001
```

## Installation & Start

### 1. Dependencies installieren
```bash
# Im Hauptverzeichnis
npm install

# Socket.IO wurde bereits installiert:
# socket.io (Backend)
# socket.io-client (Frontend)
```

### 2. Server starten
```bash
npm run server
```

### 3. Frontend starten
```bash
npm run dev
```

### 4. Beide gleichzeitig starten
```bash
npm run dev:all
```

## Testing

### 1. Backend testen
```bash
# Health Check
curl http://localhost:3001/health

# Konversationen abrufen
curl http://localhost:3001/api/conversations
```

### 2. Frontend testen
1. Bei XWerkstatt anmelden
2. Zu "Kundenverwaltung" navigieren
3. "Kontakt aufnehmen" bei einem Kunden klicken
4. Verschiedene Kanäle testen

### 3. Echtzeit-Chat testen
1. Chat mit einem Kunden öffnen
2. Nachricht senden
3. Tipp-Indikator beobachten
4. Lese-Bestätigungen prüfen
5. Push-Benachrichtigungen aktivieren

## Technologie-Stack

### Backend
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- Socket.IO
- CORS-enabled

### Frontend
- React 18
- TypeScript
- Socket.IO Client
- Tailwind CSS
- React Router
- date-fns

## Sicherheit

- ✅ CORS-Konfiguration
- ✅ Input-Validierung
- ✅ MongoDB-Schema-Validierung
- ✅ Authentifizierungs-Context
- ✅ Sichere Socket.IO-Verbindung

## Performance

- ✅ Optimierte Socket.IO-Verbindungen
- ✅ Effiziente MongoDB-Queries mit Indexes
- ✅ Lazy Loading für Nachrichten
- ✅ Automatisches Cleanup bei Unmount
- ✅ Debounced Typing-Indikatoren

## Zukünftige Erweiterungen

- [ ] Datei-Anhänge
- [ ] Sprach-/Video-Anrufe
- [ ] Gruppen-Chats
- [ ] Chat-Suche
- [ ] Nachrichtenexport
- [ ] E-Mail-Template-System
- [ ] WhatsApp Business API Integration
- [ ] SMS-Gateway Integration
- [ ] Automatische Antworten
- [ ] Chat-Bots

## Fehlerbehebung

### Socket.IO verbindet nicht
1. Backend läuft auf Port 3001
2. VITE_API_URL ist korrekt gesetzt
3. CORS ist aktiviert
4. Firewall-Einstellungen prüfen

### Push-Benachrichtigungen funktionieren nicht
1. Browser-Berechtigungen prüfen
2. HTTPS erforderlich (außer localhost)
3. NotificationService ist initialisiert

### Nachrichten werden nicht empfangen
1. Socket-Verbindung prüfen (isConnected)
2. Konversation wurde joined
3. MongoDB-Verbindung aktiv
4. Console für Fehler prüfen

## Support

Bei Fragen oder Problemen:
- GitHub Issues erstellen
- Dokumentation konsultieren
- Console-Logs prüfen