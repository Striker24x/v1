import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import { createServer } from 'http';
import path from 'path';
import connectDB from './config/database';
import { setupSocketIO } from './config/socket';
import customerRoutes from './routes/customers';
import vehicleRoutes from './routes/vehicles';
import conversationRoutes from './routes/conversations';
import messageRoutes from './routes/messages';
import chatRoutes from './routes/chats';
import contactHistoryRoutes from './routes/contactHistory';
import quoteRoutes from './routes/quotes';
import repairOrderRoutes from './routes/repairOrders';
import invoiceRoutes from './routes/invoices';
import appointmentRoutes from './routes/appointments';
import noteRoutes from './routes/notes';
import workshopRoutes from './routes/workshops';
import accessGrantRoutes from './routes/accessGrants';
import authRoutes from './routes/auth';

// Lade .env aus Root-Verzeichnis (ein Level höher) oder aus server-Verzeichnis
dotenv.config({ path: path.resolve(__dirname, '../.env') });
// Fallback: Falls keine .env im Root, versuche im server-Verzeichnis
if (!process.env.RESEND_API_KEY && !process.env.MONGODB_URI) {
  dotenv.config({ path: path.resolve(__dirname, '.env') });
}

const app: Express = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

// Initialize Socket.IO
const io = setupSocketIO(httpServer);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging Middleware
app.use((req: Request, res: Response, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/customers', customerRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/contact-history', contactHistoryRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/repair-orders', repairOrderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/workshops', workshopRoutes);
app.use('/api/access-grants', accessGrantRoutes);
app.use('/api/auth', authRoutes);

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'OK', 
    message: 'XWerkstatt API läuft',
    timestamp: new Date().toISOString() 
  });
});

// Root Route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'XWerkstatt API - MongoDB Backend',
    version: '2.0.0',
    endpoints: {
      health: '/health',
      customers: '/api/customers',
      vehicles: '/api/vehicles',
      conversations: '/api/conversations',
      messages: '/api/messages',
      chats: '/api/chats',
      contactHistory: '/api/contact-history',
      quotes: '/api/quotes',
      repairOrders: '/api/repair-orders',
      invoices: '/api/invoices',
      appointments: '/api/appointments',
      notes: '/api/notes',
      workshops: '/api/workshops',
      accessGrants: '/api/access-grants',
      auth: '/api/auth'
    }
  });
});

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpunkt nicht gefunden' });
});

// Error Handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Serverfehler:', err);
  res.status(500).json({ error: 'Interner Serverfehler' });
});

// Datenbank verbinden und Server starten
const startServer = async () => {
  try {
    await connectDB();
    
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server läuft auf Port ${PORT}`);
      console.log(`📡 API erreichbar unter http://localhost:${PORT}`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
      console.log(`💬 Socket.IO aktiviert für Echtzeit-Chat`);
    });
  } catch (error) {
    console.error('❌ Fehler beim Starten des Servers:', error);
    process.exit(1);
  }
};

startServer();

export { io };
export default app;