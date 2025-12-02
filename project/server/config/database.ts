import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';

// Lade .env aus Root-Verzeichnis (ein Level höher) oder aus server-Verzeichnis
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
// Fallback: Falls keine .env im Root, versuche im server-Verzeichnis
if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    
    if (!mongoUri) {
      throw new Error('MONGODB_URI ist nicht in der .env-Datei definiert');
    }

    const conn = await mongoose.connect(mongoUri);

    console.log(`✅ MongoDB verbunden: ${conn.connection.host}`);
    
    return conn;
  } catch (error: any) {
    console.error(`❌ MongoDB Verbindungsfehler: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;