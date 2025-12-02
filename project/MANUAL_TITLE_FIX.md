# 🔧 Manuelle Angebots-Titel Korrektur

## Problem
Angebote zeigen "Angebot für Kunde 691d48caa6834bb53b9425ec" statt "Angebot für Max Mustermann"

## Lösung

### Option 1: MongoDB Compass (Empfohlen)
1. **MongoDB Compass öffnen**
2. **Datenbank auswählen:** `werkstatt_system`
3. **Collection auswählen:** `quotes`
4. **Filter anwenden:**
   ```json
   {
     "title": {
       "$regex": "Angebot für Kunde [a-f0-9]{24}"
     }
   }
   ```
5. **Alle gefundenen Dokumente auswählen**
6. **Titel manuell korrigieren:**
   - Von: `"Angebot für Kunde 691d48caa6834bb53b9425ec"`
   - Zu: `"Angebot für Max Mustermann"`

### Option 2: MongoDB Shell (mongosh)
```javascript
// Alle Angebote mit ObjectId im Titel finden
db.quotes.find({
  title: { $regex: "Angebot für Kunde [a-f0-9]{24}" }
});

// Für jedes Angebot den Titel korrigieren
db.quotes.find({
  title: { $regex: "Angebot für Kunde [a-f0-9]{24}" }
}).forEach(function(quote) {
  // Kundendaten laden
  var customer = db.customers.findOne({ _id: quote.customer_id });
  if (customer) {
    var newTitle = "Angebot für " + customer.first_name + " " + customer.last_name;
    db.quotes.updateOne(
      { _id: quote._id },
      { $set: { title: newTitle } }
    );
    print("✅ " + quote.quote_number + ": " + newTitle);
  }
});
```

### Option 3: Direktes Node.js Script
```bash
cd project
node fix-quote-titles.js
```

## ✅ Nach der Korrektur
- **Vorher:** "Angebot für Kunde 691d48caa6834bb53b9425ec"
- **Nachher:** "Angebot für Max Mustermann"

## 🔄 Neue Angebote
Alle **neuen Angebote** werden automatisch mit dem korrekten Kundennamen erstellt, da die Quote-Erstellungsroute bereits korrigiert wurde.