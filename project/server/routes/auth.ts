import { Router, Request, Response } from 'express';
import CustomerAccount from '../models/CustomerAccount';
import Customer from '../models/Customer';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import emailService from '../services/emailService';

const router = Router();

// Verify email with token
router.get('/verify/:token', async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    const account = await CustomerAccount.findOne({
      verification_token: token,
      verification_token_expires: { $gt: new Date() }
    });

    if (!account) {
      return res.status(400).json({
        error: 'Ungültiger oder abgelaufener Verifizierungs-Link'
      });
    }

    account.is_verified = true;
    // WICHTIG: Token NICHT löschen - wird beim Passwort-Setzen benötigt
    // account.verification_token = undefined;
    // account.verification_token_expires = undefined;
    await account.save();

    // Update Customer
    await Customer.findOneAndUpdate(
      { account_id: account._id },
      { pending_verification: false }
    );

    res.json({
      message: 'E-Mail erfolgreich verifiziert',
      account_id: account._id,
      password_set: account.password_set
    });
  } catch (error: any) {
    console.error('Error verifying email:', error);
    res.status(500).json({ error: error.message });
  }
});

// Set password after email verification
router.post('/set-password/:token', async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    console.log('🔐 Set password request for token:', token);

    if (!password || password.length < 8) {
      return res.status(400).json({
        error: 'Passwort muss mindestens 8 Zeichen lang sein'
      });
    }

    // Suche nach Account mit diesem Token (unabhängig vom Ablaufdatum)
    // Token wurde bereits beim Verifizieren geprüft
    const account = await CustomerAccount.findOne({
      $or: [
        { verification_token: token },
        { reset_token: token }
      ]
    });

    if (!account) {
      console.log('❌ No account found for token:', token);
      // Suche alle Accounts mit is_verified = true für Debugging
      const verifiedAccounts = await CustomerAccount.find({ is_verified: true }).select('email verification_token');
      console.log('📊 Verified accounts:', verifiedAccounts.length);
      return res.status(400).json({
        error: 'Ungültiger Link',
        details: 'Token nicht gefunden in Datenbank'
      });
    }

    console.log('✅ Account found:', account.email, 'is_verified:', account.is_verified, 'has token:', !!account.verification_token);

    if (!account.is_verified) {
      return res.status(400).json({
        error: 'E-Mail muss erst verifiziert werden'
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    
    account.password_hash = password_hash;
    account.password_set = true;
    account.verification_token = undefined;
    account.verification_token_expires = undefined;
    account.reset_token = undefined;
    account.reset_token_expires = undefined;
    await account.save();

    console.log('✅ Password set successfully for:', account.email);

    res.json({
      message: 'Passwort erfolgreich gesetzt',
      email: account.email
    });
  } catch (error: any) {
    console.error('❌ Error setting password:', error);
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const account = await CustomerAccount.findOne({ email }).populate('customer_id');
    
    if (!account) {
      return res.status(401).json({ error: 'Ungültige Anmeldedaten' });
    }

    if (!account.is_verified) {
      return res.status(401).json({ 
        error: 'E-Mail noch nicht verifiziert',
        action: 'verify_email'
      });
    }

    if (!account.password_set || !account.password_hash) {
      return res.status(401).json({ 
        error: 'Passwort noch nicht gesetzt',
        action: 'set_password'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, account.password_hash);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Ungültige Anmeldedaten' });
    }

    // Update last login
    account.last_login = new Date();
    await account.save();

    // Get customer data
    const customer = await Customer.findOne({ account_id: account._id });

    res.json({
      user: {
        id: account._id,
        email: account.email,
        role: account.role,
        customer_id: customer?._id,
        first_name: customer?.first_name,
        last_name: customer?.last_name,
        phone: customer?.phone
      },
      message: 'Login erfolgreich'
    });
  } catch (error: any) {
    console.error('Error during login:', error);
    res.status(500).json({ error: error.message });
  }
});

// Request password reset
router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const account = await CustomerAccount.findOne({ email });
    
    if (!account) {
      // Aus Sicherheitsgründen immer positive Antwort
      return res.json({ message: 'Falls ein Account existiert, wurde eine E-Mail gesendet' });
    }

    // Generate reset token
    const reset_token = crypto.randomBytes(32).toString('hex');
    account.reset_token = reset_token;
    account.reset_token_expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await account.save();

    // Send email
    const customer = await Customer.findOne({ account_id: account._id });
    if (customer) {
      await emailService.sendPasswordResetEmail(
        account.email,
        `${customer.first_name} ${customer.last_name}`,
        reset_token
      );
    }

    res.json({ message: 'Falls ein Account existiert, wurde eine E-Mail gesendet' });
  } catch (error: any) {
    console.error('Error requesting password reset:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reset password with token
router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body;

    if (!password || password.length < 8) {
      return res.status(400).json({ 
        error: 'Passwort muss mindestens 8 Zeichen lang sein' 
      });
    }

    const account = await CustomerAccount.findOne({
      reset_token: token,
      reset_token_expires: { $gt: new Date() }
    });

    if (!account) {
      return res.status(400).json({ 
        error: 'Ungültiger oder abgelaufener Reset-Link' 
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    
    account.password_hash = password_hash;
    account.password_set = true;
    account.reset_token = undefined;
    account.reset_token_expires = undefined;
    await account.save();

    res.json({ message: 'Passwort erfolgreich zurückgesetzt' });
  } catch (error: any) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: error.message });
  }
});

// Register new customer (Selbstregistrierung)
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, first_name, last_name, phone, address, city, zip_code } = req.body;

    // Validierung - Passwort wird nicht mehr benötigt, wird nach Verifizierung gesetzt
    if (!email || !first_name || !last_name || !phone || !address || !city || !zip_code) {
      return res.status(400).json({ 
        error: 'Bitte füllen Sie alle Pflichtfelder aus' 
      });
    }

    // Prüfe ob E-Mail bereits existiert
    const existingAccount = await CustomerAccount.findOne({ email: email.toLowerCase() });
    if (existingAccount) {
      return res.status(400).json({
        error: 'E-Mail-Adresse wird bereits verwendet'
      });
    }

    // 1. Customer in Datenbank erstellen
    // Adressfelder sind optional bei Selbstregistrierung
    const newCustomer = new Customer({
      first_name,
      last_name,
      email: email.toLowerCase(),
      phone,
      ...(address && { address }),
      ...(city && { city }),
      ...(zip_code && { zip_code }),
      has_account: true,
      pending_verification: true,
      created_by_workshop: false // Selbstregistriert
    });

    const savedCustomer = await newCustomer.save();
    console.log('✅ Customer created in MongoDB:', savedCustomer._id);

    // 2. CustomerAccount in Datenbank erstellen
    const verification_token = crypto.randomBytes(32).toString('hex');
    const verification_token_expires = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48h

    const newAccount = new CustomerAccount({
      customer_id: savedCustomer._id,
      email: email.toLowerCase(),
      role: 'customer',
      is_verified: false,
      password_set: false,
      verification_token,
      verification_token_expires,
      preferences: {
        language: 'de',
        notifications_email: true,
        notifications_sms: false
      }
    });

    const savedAccount = await newAccount.save();
    console.log('✅ CustomerAccount created in MongoDB:', savedAccount._id);

    // 3. Customer mit account_id aktualisieren
    savedCustomer.account_id = savedAccount._id as any;
    await savedCustomer.save();
    console.log('✅ Customer updated with account_id');

    // 4. Verifizierungs-E-Mail senden
    console.log('📧 Starte E-Mail-Versand...');
    console.log('   E-Mail-Adresse:', email.toLowerCase());
    console.log('   Name:', `${first_name} ${last_name}`);
    console.log('   Token:', verification_token.substring(0, 10) + '...');
    
    try {
      const emailResult = await emailService.sendVerificationEmail(
        email.toLowerCase(),
        `${first_name} ${last_name}`,
        verification_token
      );
      
      if (emailResult && emailResult.success) {
        console.log('✅ Verification email sent successfully to:', email);
        console.log('   Resend Response:', JSON.stringify(emailResult.data, null, 2));
      } else {
        console.error('❌ Verification email failed!');
        console.error('   Result:', emailResult);
        console.error('   Error:', emailResult?.error || 'Unbekannter Fehler');
        console.error('   ⚠️ Account wurde erstellt, aber E-Mail konnte nicht gesendet werden!');
      }
    } catch (emailError: any) {
      console.error('❌ Exception beim Senden der Verifizierungs-E-Mail:', emailError);
      console.error('   Error Name:', emailError.name);
      console.error('   Error Message:', emailError.message);
      console.error('   Error Stack:', emailError.stack);
      // E-Mail-Fehler soll Erstellung nicht blockieren, aber warnen
      console.warn('⚠️ Account erstellt, aber E-Mail konnte nicht gesendet werden');
    }

    res.status(201).json({
      message: 'Registrierung erfolgreich! Bitte prüfen Sie Ihre E-Mails zur Verifizierung.',
      account: {
        id: savedAccount._id,
        email: savedAccount.email,
        is_verified: false,
        pending_verification: true
      }
    });
  } catch (error: any) {
    console.error('❌ Error during registration:', error);
    console.error('   Error name:', error.name);
    console.error('   Error message:', error.message);
    console.error('   Error stack:', error.stack);
    
    // Detaillierte Fehlerinformationen für Debugging
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validierungsfehler: ' + error.message 
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        error: 'E-Mail-Adresse wird bereits verwendet' 
      });
    }
    
    res.status(500).json({ 
      error: 'Fehler bei der Registrierung',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;