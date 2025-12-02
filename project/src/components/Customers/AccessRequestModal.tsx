import React, { useState, useEffect } from 'react';
import { X, Send, CheckSquare } from 'lucide-react';

interface AccessRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AccessRequestData) => Promise<void>;
  workshopId: string;
  requestedBy: string;
  customerEmail?: string; // Optional: E-Mail wenn bereits bekannt
  customerName?: string; // Optional: Name wenn bereits bekannt
}

export interface AccessRequestData {
  customer_email: string;
  workshop_id: string;
  requested_by: string;
  request_message: string;
  permissions: {
    view_quotes: boolean;
    view_invoices: boolean;
    view_appointments: boolean;
    view_repair_orders: boolean;
    view_vehicles: boolean;
    create_quotes: boolean;
    create_invoices: boolean;
    create_appointments: boolean;
  };
}

const AccessRequestModal: React.FC<AccessRequestModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  workshopId,
  requestedBy,
  customerEmail,
  customerName: propCustomerName
}) => {
  const [email, setEmail] = useState(customerEmail || '');
  const [message, setMessage] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [accountFound, setAccountFound] = useState<boolean | null>(customerEmail ? true : null);
  const [customerName, setCustomerName] = useState(propCustomerName || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [permissions, setPermissions] = useState({
    view_quotes: true,
    view_invoices: true,
    view_appointments: true,
    view_repair_orders: true,
    view_vehicles: true,
    create_quotes: true,
    create_invoices: true,
    create_appointments: true
  });

  // Wenn E-Mail von außen gesetzt wird, automatisch Account prüfen
  useEffect(() => {
    if (customerEmail && isOpen) {
      setEmail(customerEmail);
      setAccountFound(true);
      if (propCustomerName) {
        setCustomerName(propCustomerName);
      }
    }
  }, [customerEmail, propCustomerName, isOpen]);

  const checkAccount = async () => {
    if (!email) {
      setError('Bitte geben Sie eine E-Mail-Adresse ein');
      return;
    }

    setIsChecking(true);
    setError('');
    
    try {
      const response = await fetch(`http://localhost:3001/api/customers/account/check?email=${encodeURIComponent(email)}`);
      const data = await response.json();
      
      if (response.ok && data.exists) {
        if (!data.is_verified) {
          setAccountFound(false);
          setError('Account noch nicht verifiziert. Der Kunde muss erst seine E-Mail verifizieren, bevor eine Freigabe gesendet werden kann.');
          return;
        }
        setAccountFound(true);
        setCustomerName(data.customerName || '');
      } else {
        setAccountFound(false);
        setError('Kein Account für diese E-Mail gefunden. Der Kunde muss erst einen Account erstellen.');
      }
    } catch (err: any) {
      setError('Fehler beim Prüfen des Accounts');
      setAccountFound(false);
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!accountFound) {
      setError('Bitte prüfen Sie zuerst, ob ein Account existiert');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onSubmit({
        customer_email: email,
        workshop_id: workshopId,
        requested_by: requestedBy,
        request_message: message,
        permissions
      });

      // Reset form
      setEmail('');
      setMessage('');
      setAccountFound(null);
      setCustomerName('');
      setPermissions({
        view_quotes: true,
        view_invoices: true,
        view_appointments: true,
        view_repair_orders: true,
        view_vehicles: true,
        create_quotes: true,
        create_invoices: true,
        create_appointments: true
      });
      
      onClose();
    } catch (err: any) {
      setError(err.message || 'Fehler beim Senden der Anfrage');
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-semibold text-gray-900">Kunden-Freigabe anfragen</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              E-Mail des Kunden *
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setAccountFound(null);
                  setError('');
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="kunde@example.com"
                required
                disabled={!!customerEmail} // Deaktiviert wenn bereits gesetzt
              />
              {!customerEmail && (
                <button
                  type="button"
                  onClick={checkAccount}
                  disabled={isChecking || !email}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  {isChecking ? 'Prüfe...' : 'Prüfen'}
                </button>
              )}
            </div>
            
            {/* Account Status */}
            {accountFound === true && (
              <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-green-600" />
                <span className="text-green-800">
                  Account gefunden: <strong>{customerName}</strong>
                </span>
              </div>
            )}
            
            {accountFound === false && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">
                  ❌ Kein Account für diese E-Mail gefunden
                </p>
                <p className="text-red-600 text-sm mt-1">
                  Der Kunde muss erst einen Account erstellen.
                </p>
              </div>
            )}
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nachricht an Kunde (optional)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Hallo, wir würden gerne Ihr Fahrzeug servicieren und benötigen Zugriff auf Ihre Daten..."
            />
            <p className="mt-1 text-sm text-gray-500">
              Diese Nachricht wird dem Kunden per E-Mail zugestellt
            </p>
          </div>

          {/* Permissions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Zugriff anfragen auf:
            </label>
            <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.view_vehicles}
                  onChange={() => togglePermission('view_vehicles')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Fahrzeuge anzeigen</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.view_quotes}
                  onChange={() => togglePermission('view_quotes')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Angebote anzeigen</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.create_quotes}
                  onChange={() => togglePermission('create_quotes')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Angebote erstellen</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.view_invoices}
                  onChange={() => togglePermission('view_invoices')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Rechnungen anzeigen</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.create_invoices}
                  onChange={() => togglePermission('create_invoices')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Rechnungen erstellen</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.view_appointments}
                  onChange={() => togglePermission('view_appointments')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Termine anzeigen</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.create_appointments}
                  onChange={() => togglePermission('create_appointments')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Termine erstellen</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                <input
                  type="checkbox"
                  checked={permissions.view_repair_orders}
                  onChange={() => togglePermission('view_repair_orders')}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-700">Aufträge anzeigen</span>
              </label>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={!accountFound || isSubmitting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                'Wird gesendet...'
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Freigabe anfragen
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccessRequestModal;