import { Resend } from 'resend';

// Prüfe ob Resend API Key gesetzt ist
const RESEND_API_KEY = process.env.RESEND_API_KEY;
if (!RESEND_API_KEY) {
  console.warn('⚠️ WARNUNG: RESEND_API_KEY ist nicht in .env gesetzt! E-Mails können nicht versendet werden.');
}

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@xwerkstatt.de';
const EMAIL_FROM_NAME = process.env.EMAIL_FROM_NAME || 'XWerkstatt';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Debug: Zeige Konfiguration beim Start
console.log('📧 E-Mail-Service Konfiguration:');
console.log('  - RESEND_API_KEY:', RESEND_API_KEY ? '✅ Gesetzt' : '❌ FEHLT!');
console.log('  - EMAIL_FROM:', EMAIL_FROM);
console.log('  - EMAIL_FROM_NAME:', EMAIL_FROM_NAME);
console.log('  - FRONTEND_URL:', FRONTEND_URL);

export const emailService = {
  /**
   * Willkommens-E-Mail nach Registrierung
   */
  async sendWelcomeEmail(to: string, customerName: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: 'Willkommen bei XWerkstatt! 🚗',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #f3f4f6; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 40px 30px; border-radius: 12px; text-align: center; }
              .content { background: white; padding: 30px; margin-top: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
              .button { background: #2563eb; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; }
              .features { list-style: none; padding: 0; }
              .features li { padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
              .features li:last-child { border-bottom: none; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1 style="margin: 0; font-size: 32px;">🚗 Willkommen bei XWerkstatt!</h1>
                <p style="margin: 10px 0 0 0; color: #bfdbfe;">Ihr persönliches Kundenportal</p>
              </div>
              <div class="content">
                <p style="font-size: 18px;">Hallo ${customerName},</p>
                <p>vielen Dank für Ihre Registrierung! Wir freuen uns, Sie als Kunden begrüßen zu dürfen.</p>
                
                <p><strong>In Ihrem Kundenportal können Sie:</strong></p>
                <ul class="features">
                  <li>✅ Alle Rechnungen & Angebote online einsehen</li>
                  <li>✅ Termine bequem online buchen und verwalten</li>
                  <li>✅ Direkt mit unserer Werkstatt chatten</li>
                  <li>✅ Ihre Fahrzeughistorie im Blick behalten</li>
                  <li>✅ Wichtige Dokumente jederzeit herunterladen</li>
                </ul>
                
                <p style="margin-top: 30px; text-align: center;">
                  <a href="${FRONTEND_URL}/portal/dashboard" class="button">Zum Kundenportal</a>
                </p>
                
                <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
                  Bei Fragen stehen wir Ihnen gerne zur Verfügung!<br>
                  Ihr XWerkstatt Team
                </p>
              </div>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending welcome email:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendWelcomeEmail:', error);
      return { success: false, error };
    }
  },

  /**
   * E-Mail-Verifizierung
   */
  async sendVerificationEmail(to: string, name: string, token: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    const verifyUrl = `${FRONTEND_URL}/verify-email/${token}`;
    
    console.log(`📧 Versende Verifizierungs-E-Mail an: ${to}`);
    console.log(`   Verifizierungs-URL: ${verifyUrl}`);
    
    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: 'E-Mail-Adresse bestätigen',
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2563eb;">E-Mail-Adresse bestätigen</h1>
            <p>Hallo ${name},</p>
            <p>bitte bestätigen Sie Ihre E-Mail-Adresse durch Klick auf den folgenden Button:</p>
            <p style="margin: 30px 0;">
              <a href="${verifyUrl}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                E-Mail bestätigen
              </a>
            </p>
            <p style="color: #6b7280; font-size: 14px;">
              Dieser Link ist 24 Stunden gültig.<br>
              Falls Sie sich nicht registriert haben, ignorieren Sie diese E-Mail.
            </p>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('❌ Fehler beim Senden der Verifizierungs-E-Mail:', error);
        console.error('   Fehler-Details:', JSON.stringify(error, null, 2));
        return { success: false, error };
      }

      console.log('✅ Verifizierungs-E-Mail erfolgreich gesendet!');
      console.log('   Resend ID:', data?.id || 'N/A');
      console.log('   E-Mail-Adresse:', to);
      return { success: true, data };
    } catch (error: any) {
      console.error('❌ Exception beim Senden der Verifizierungs-E-Mail:', error);
      console.error('   Error Message:', error.message);
      console.error('   Error Stack:', error.stack);
      return { success: false, error: error.message || 'Unbekannter Fehler' };
    }
  },

  /**
   * Passwort zurücksetzen
   */
  async sendPasswordResetEmail(to: string, name: string, token: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    const resetUrl = `${FRONTEND_URL}/reset-password/${token}`;
    
    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: 'Passwort zurücksetzen',
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2563eb;">Passwort zurücksetzen</h1>
            <p>Hallo ${name},</p>
            <p>Sie haben ein neues Passwort angefordert. Klicken Sie auf den Button um ein neues Passwort zu setzen:</p>
            <p style="margin: 30px 0;">
              <a href="${resetUrl}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                Passwort zurücksetzen
              </a>
            </p>
            <p style="color: #6b7280; font-size: 14px;">
              Dieser Link ist 1 Stunde gültig.<br>
              Falls Sie kein neues Passwort angefordert haben, ignorieren Sie diese E-Mail.
            </p>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending reset email:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendPasswordResetEmail:', error);
      return { success: false, error };
    }
  },

  /**
   * Neues Angebot
   */
  async sendQuoteNotification(to: string, customerName: string, quoteNumber: string, total: number) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: `Neues Angebot ${quoteNumber} 📋`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #2563eb;">Neues Angebot</h1>
              <p>Hallo ${customerName},</p>
              <p>wir haben ein neues Angebot für Sie erstellt.</p>
              <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
                <p style="margin: 5px 0;"><strong>Angebotsnummer:</strong> ${quoteNumber}</p>
                <p style="margin: 5px 0;"><strong>Gesamtbetrag:</strong> ${total.toFixed(2)} €</p>
              </div>
              <p>Sehen Sie sich das Angebot in Ihrem Kundenportal an und nehmen Sie es direkt online an.</p>
              <p style="margin: 30px 0;">
                <a href="${FRONTEND_URL}/portal/quotes" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                  Angebot ansehen
                </a>
              </p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending quote notification:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendQuoteNotification:', error);
      return { success: false, error };
    }
  },

  /**
   * Neue Rechnung
   */
  async sendInvoiceNotification(to: string, customerName: string, invoiceNumber: string, total: number, dueDate: Date) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: `Neue Rechnung ${invoiceNumber} 💶`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #2563eb;">Neue Rechnung</h1>
              <p>Hallo ${customerName},</p>
              <p>wir haben eine neue Rechnung für Sie erstellt.</p>
              <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
                <p style="margin: 5px 0;"><strong>Rechnungsnummer:</strong> ${invoiceNumber}</p>
                <p style="margin: 5px 0;"><strong>Betrag:</strong> ${total.toFixed(2)} €</p>
                <p style="margin: 5px 0;"><strong>Fällig am:</strong> ${dueDate.toLocaleDateString('de-DE')}</p>
              </div>
              <p>Laden Sie die Rechnung in Ihrem Kundenportal herunter.</p>
              <p style="margin: 30px 0;">
                <a href="${FRONTEND_URL}/portal/invoices" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                  Rechnung ansehen
                </a>
              </p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending invoice notification:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendInvoiceNotification:', error);
      return { success: false, error };
    }
  },

  /**
   * Termin-Erinnerung (24h vorher)
   */
  async sendAppointmentReminder(to: string, customerName: string, appointmentDate: Date, appointmentType: string, vehicleInfo: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: 'Termin-Erinnerung 📅',
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #2563eb;">Termin-Erinnerung</h1>
              <p>Hallo ${customerName},</p>
              <p>Ihr Termin steht morgen bevor:</p>
              <div style="background: #dbeafe; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
                <p style="margin: 5px 0;"><strong>Terminart:</strong> ${appointmentType}</p>
                <p style="margin: 5px 0;"><strong>Datum:</strong> ${appointmentDate.toLocaleDateString('de-DE')}</p>
                <p style="margin: 5px 0;"><strong>Uhrzeit:</strong> ${appointmentDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</p>
                <p style="margin: 5px 0;"><strong>Fahrzeug:</strong> ${vehicleInfo}</p>
              </div>
              <p>Wir freuen uns auf Ihren Besuch!</p>
              <p style="margin-top: 30px;">
                <a href="${FRONTEND_URL}/portal/appointments" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                  Termin ansehen
                </a>
              </p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending appointment reminder:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendAppointmentReminder:', error);
      return { success: false, error };
    }
  },

  /**
   * Auftrag abgeschlossen
   */
  async sendOrderCompletedNotification(to: string, customerName: string, orderNumber: string, vehicleInfo: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: `Auftrag ${orderNumber} abgeschlossen ✅`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #10b981;">Auftrag abgeschlossen! ✅</h1>
              <p>Hallo ${customerName},</p>
              <p>Gute Nachrichten! Ihr Auftrag wurde erfolgreich abgeschlossen.</p>
              <div style="background: #d1fae5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0;">
                <p style="margin: 5px 0;"><strong>Auftragsnummer:</strong> ${orderNumber}</p>
                <p style="margin: 5px 0;"><strong>Fahrzeug:</strong> ${vehicleInfo}</p>
              </div>
              <p><strong>Ihr Fahrzeug steht zur Abholung bereit.</strong></p>
              <p style="margin-top: 30px;">
                <a href="${FRONTEND_URL}/portal/orders" style="background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                  Details ansehen
                </a>
              </p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending order completed notification:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendOrderCompletedNotification:', error);
      return { success: false, error };
    }
  },

  /**
   * Termin-Bestätigung
   */
  async sendAppointmentConfirmation(to: string, customerName: string, appointmentDate: Date, appointmentType: string, vehicleInfo: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: 'Termin bestätigt ✅',
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #10b981;">Termin bestätigt!</h1>
            <p>Hallo ${customerName},</p>
            <p>Ihr Termin wurde erfolgreich bestätigt:</p>
            <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Terminart:</strong> ${appointmentType}</p>
              <p><strong>Datum:</strong> ${appointmentDate.toLocaleDateString('de-DE')}</p>
              <p><strong>Uhrzeit:</strong> ${appointmentDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</p>
              <p><strong>Fahrzeug:</strong> ${vehicleInfo}</p>
            </div>
            <p>Wir freuen uns auf Ihren Besuch!</p>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending appointment confirmation:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendAppointmentConfirmation:', error);
      return { success: false, error };
    }
  },

  /**
   * Account-Verifizierung für werkstatt-erstellte Accounts
   */
  async sendWorkshopCreatedAccountEmail(to: string, customerName: string, workshopName: string, verificationToken: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    const verifyUrl = `${FRONTEND_URL}/verify-email/${verificationToken}`;
    
    console.log(`📧 Versende Werkstatt-Account-E-Mail an: ${to}`);
    console.log(`   Workshop: ${workshopName}`);
    console.log(`   Verifizierungs-URL: ${verifyUrl}`);
    
    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: `Willkommen! Konto bei ${workshopName} erstellt 🚗`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #2563eb;">Willkommen ${customerName}!</h1>
              <p>Die Werkstatt <strong>${workshopName}</strong> hat ein Konto für Sie erstellt.</p>
              <p>Mit diesem Konto können Sie:</p>
              <ul style="line-height: 1.8;">
                <li>✅ Alle Rechnungen & Angebote online einsehen</li>
                <li>✅ Termine bequem online buchen</li>
                <li>✅ Direkt mit der Werkstatt chatten</li>
                <li>✅ Ihre Fahrzeughistorie verfolgen</li>
              </ul>
              <p style="margin: 30px 0;">
                Bitte verifizieren Sie Ihre E-Mail und setzen Sie ein Passwort:
              </p>
              <p style="text-align: center;">
                <a href="${verifyUrl}" style="background: #2563eb; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600;">
                  E-Mail verifizieren & Passwort setzen
                </a>
              </p>
              <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                Dieser Link ist 48 Stunden gültig.<br>
                Nach der Verifizierung können Sie Ihr Passwort festlegen.
              </p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('❌ Fehler beim Senden der Werkstatt-Account-E-Mail:', error);
        console.error('   Fehler-Details:', JSON.stringify(error, null, 2));
        return { success: false, error };
      }

      console.log('✅ Werkstatt-Account-E-Mail erfolgreich gesendet:', data);
      return { success: true, data };
    } catch (error: any) {
      console.error('❌ Exception beim Senden der Werkstatt-Account-E-Mail:', error);
      console.error('   Error Message:', error.message);
      console.error('   Error Stack:', error.stack);
      return { success: false, error: error.message || 'Unbekannter Fehler' };
    }
  },

  /**
   * Freigabe-Anfrage an Kunden
   */
  async sendAccessRequestEmail(
    to: string, 
    customerName: string, 
    workshopName: string, 
    workshopAddress: string,
    requestMessage: string,
    permissions: string[]
  ) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: `Freigabe-Anfrage von ${workshopName} 🔐`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #2563eb;">Freigabe-Anfrage 🔐</h1>
              <p>Hallo ${customerName},</p>
              <p>die Werkstatt <strong>${workshopName}</strong> möchte auf Ihre Fahrzeugdaten zugreifen.</p>
              
              <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
                <p style="margin: 5px 0;"><strong>Werkstatt:</strong> ${workshopName}</p>
                <p style="margin: 5px 0;"><strong>Adresse:</strong> ${workshopAddress}</p>
              </div>

              ${requestMessage ? `
                <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0; font-size: 14px;"><strong>Nachricht der Werkstatt:</strong></p>
                  <p style="margin: 10px 0 0 0; font-style: italic;">"${requestMessage}"</p>
                </div>
              ` : ''}

              <p><strong>Angeforderte Zugriffe:</strong></p>
              <ul style="line-height: 1.8;">
                ${permissions.map(p => `<li>✓ ${p}</li>`).join('')}
              </ul>

              <p style="margin: 30px 0; text-align: center;">
                <a href="${FRONTEND_URL}/portal/access-grants" style="background: #2563eb; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600;">
                  Freigabe prüfen & entscheiden
                </a>
              </p>

              <p style="color: #6b7280; font-size: 14px;">
                Sie können die Freigabe jederzeit in Ihrem Portal widerrufen.
              </p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending access request email:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendAccessRequestEmail:', error);
      return { success: false, error };
    }
  },

  /**
   * Freigabe genehmigt - Benachrichtigung an Werkstatt
   */
  async sendAccessGrantedEmail(to: string, customerName: string, workshopName: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: `Freigabe genehmigt von ${customerName} ✅`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #10b981;">Freigabe genehmigt! ✅</h1>
              <p>Gute Nachrichten!</p>
              <p><strong>${customerName}</strong> hat Ihrer Freigabe-Anfrage zugestimmt.</p>
              <p>Sie können nun auf die Kundendaten zugreifen und Angebote, Rechnungen und Termine erstellen.</p>
              <p style="margin-top: 30px; text-align: center;">
                <a href="${FRONTEND_URL}/customers" style="background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                  Zur Kundenverwaltung
                </a>
              </p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending access granted email:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendAccessGrantedEmail:', error);
      return { success: false, error };
    }
  },

  /**
   * Freigabe widerrufen - Benachrichtigung an Werkstatt
   */
  async sendAccessRevokedEmail(to: string, customerName: string, workshopName: string) {
    if (!resend) {
      console.error('❌ Resend ist nicht initialisiert! RESEND_API_KEY fehlt in .env');
      return { success: false, error: 'E-Mail-Service nicht konfiguriert' };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: `${EMAIL_FROM_NAME} <${EMAIL_FROM}>`,
        to,
        subject: `Freigabe widerrufen von ${customerName}`,
        html: `
          <!DOCTYPE html>
          <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h1 style="color: #f59e0b;">Freigabe widerrufen</h1>
              <p><strong>${customerName}</strong> hat die Freigabe für Ihre Werkstatt widerrufen.</p>
              <p>Sie haben keinen Zugriff mehr auf die Kundendaten.</p>
              <p>Der Kunde kann in Zukunft eine neue Freigabe erteilen.</p>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Error sending access revoked email:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      console.error('Error in sendAccessRevokedEmail:', error);
      return { success: false, error };
    }
  }
};

export default emailService;