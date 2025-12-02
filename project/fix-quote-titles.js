// 🔧 Direkter Fix für Angebots-Titel
// Führt die Titel-Korrektur direkt über MongoDB aus

const mongoose = require('mongoose');

// Quote Model definieren
const quoteSchema = new mongoose.Schema({
  title: String,
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  quote_number: String
}, { timestamps: true });

const customerSchema = new mongoose.Schema({
  first_name: String,
  last_name: String
}, { timestamps: true });

const Quote = mongoose.model('Quote', quoteSchema);
const Customer = mongoose.model('Customer', customerSchema);

async function fixQuoteTitles() {
  try {
    // MongoDB verbinden
    await mongoose.connect('mongodb://localhost:27017/werkstatt_system');
    console.log('🔗 MongoDB verbunden');

    // Alle Angebote mit ObjectId im Titel finden
    const quotesWithObjectId = await Quote.find({
      title: { $regex: /Angebot für Kunde [a-f0-9]{24}/ }
    });

    console.log(`📊 ${quotesWithObjectId.length} Angebote mit ObjectId im Titel gefunden`);

    let updatedCount = 0;
    let errorCount = 0;

    for (const quote of quotesWithObjectId) {
      try {
        // Kundendaten laden
        const customer = await Customer.findById(quote.customer_id);
        if (customer) {
          const customerName = `${customer.first_name} ${customer.last_name}`;
          const newTitle = `Angebot für ${customerName}`;

          // Titel aktualisieren
          quote.title = newTitle;
          await quote.save();

          updatedCount++;
          console.log(`✅ ${quote.quote_number}: "${newTitle}"`);
        } else {
          console.log(`⚠️ Kunde nicht gefunden für ${quote.quote_number}`);
          errorCount++;
        }
      } catch (error) {
        console.error(`❌ Fehler bei ${quote.quote_number}:`, error.message);
        errorCount++;
      }
    }

    console.log(`\n🎯 Batch Update abgeschlossen!`);
    console.log(`✅ Erfolgreich aktualisiert: ${updatedCount}`);
    console.log(`❌ Fehler: ${errorCount}`);

  } catch (error) {
    console.error('❌ Fehler:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 MongoDB getrennt');
  }
}

// Script ausführen
fixQuoteTitles();