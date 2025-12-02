import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, MapPin, Car, CreditCard, UserPlus, Users, Search, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import AccessRequestModal, { AccessRequestData } from './AccessRequestModal';

interface Vehicle {
  license_plate: string;
  make: string;
  model: string;
  year: string;
  vin: string;
  color: string;
  mileage: string;
}

interface CustomerFormProps {
  onClose: () => void;
  onSubmit: (customer: any) => void;
  initialData?: any;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ onClose, onSubmit, initialData }) => {
  const { user } = useAuth();
  const isEditing = !!initialData;
  const [step, setStep] = useState<'selection' | 'customer' | 'vehicle' | 'existing'>(
    isEditing ? 'customer' : 'selection'
  );
  const [customerType, setCustomerType] = useState<'new' | 'existing' | null>(null);
  const [customerNumber, setCustomerNumber] = useState('');
  const [searchingCustomer, setSearchingCustomer] = useState(false);
  const [foundCustomer, setFoundCustomer] = useState<any>(null);
  const [showAccessRequest, setShowAccessRequest] = useState(false);

  const [customerData, setCustomerData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zip_code: '',
  });
  
  const [createAccount, setCreateAccount] = useState(false);

  const [vehicleData, setVehicleData] = useState<Vehicle>({
    license_plate: '',
    make: '',
    model: '',
    year: '',
    vin: '',
    color: '',
    mileage: '',
  });

  useEffect(() => {
    if (initialData) {
      setCustomerData({
        first_name: initialData.first_name || '',
        last_name: initialData.last_name || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        address: initialData.address || '',
        city: initialData.city || '',
        zip_code: initialData.zip_code || '',
      });
    }
  }, [initialData]);

  const handleCustomerChange = (field: string, value: string) => {
    setCustomerData(prev => ({ ...prev, [field]: value }));
  };

  const handleVehicleChange = (field: string, value: string) => {
    setVehicleData(prev => ({ ...prev, [field]: value }));
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerData.first_name || !customerData.last_name || !customerData.phone || !customerData.address || !customerData.city || !customerData.zip_code) {
      toast.error('Bitte füllen Sie alle Pflichtfelder aus');
      return;
    }

    if (isEditing) {
      // When editing, submit directly without vehicle step
      onSubmit({ customer: customerData });
      onClose();
    } else {
      setStep('vehicle');
    }
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!vehicleData.license_plate || !vehicleData.make || !vehicleData.model || !vehicleData.year) {
      toast.error('Bitte füllen Sie alle Pflichtfelder des Fahrzeugs aus');
      return;
    }

    const completeData = {
      customer: {
        ...customerData,
      },
      vehicle: {
        license_plate: vehicleData.license_plate,
        make: vehicleData.make,
        model: vehicleData.model,
        year: parseInt(vehicleData.year),
        vin: vehicleData.vin || '',
        color: vehicleData.color || '',
        mileage: parseInt(vehicleData.mileage) || 0,
      },
      createAccount,
      workshop_id: null // TODO: Später mit echtem Workshop verknüpfen
    };

    onSubmit(completeData);
    onClose();
  };

  const handleBack = () => {
    if (step === 'vehicle') {
      setStep('customer');
    } else if (step === 'customer' && !isEditing) {
      setStep('selection');
    }
  };

  const handleCustomerTypeSelection = (type: 'new' | 'existing') => {
    setCustomerType(type);
    if (type === 'new') {
      setStep('customer');
    } else {
      setStep('existing');
    }
  };

  const handleSearchExistingCustomer = async () => {
    if (!customerNumber) {
      toast.error('Bitte geben Sie eine Kunden-ID ein');
      return;
    }

    setSearchingCustomer(true);
    try {
      const response = await fetch(`http://localhost:3001/api/customers?customer_number=${customerNumber}`);
      const customers = await response.json();
      
      const customer = customers.find((c: any) => c.customer_number === customerNumber);
      
      if (!customer) {
        toast.error('Kunde nicht gefunden');
        setFoundCustomer(null);
        return;
      }

      setFoundCustomer(customer);

      // Prüfe ob Kunde einen Account hat
      if (!customer.has_account || !customer.account_id) {
        toast.error('Kunde hat keinen Portal-Account. Bitte erstellen Sie erst einen Account für den Kunden.');
        return;
      }

      // Prüfe ob Account verifiziert ist
      const accountVerified = customer.account_id?.is_verified;
      
      if (accountVerified) {
        // Zeige Freigabe-Dialog direkt
        setShowAccessRequest(true);
      } else {
        toast.error('Kunde hat einen Account, aber die E-Mail ist noch nicht verifiziert. Bitte warten Sie, bis der Kunde seine E-Mail verifiziert hat.', {
          icon: '⚠️',
          duration: 5000
        });
      }
    } catch (error: any) {
      console.error('Error searching customer:', error);
      toast.error('Fehler beim Suchen des Kunden');
    } finally {
      setSearchingCustomer(false);
    }
  };

  const handleAccessRequestSubmit = async (data: AccessRequestData) => {
    try {
      const response = await fetch('http://localhost:3001/api/access-grants/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Fehler beim Senden der Freigabe-Anfrage');
      }

      toast.success('Freigabe-Anfrage erfolgreich gesendet!');
      setShowAccessRequest(false);
      onClose();
    } catch (error: any) {
      toast.error(error.message);
      throw error;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'Kunde bearbeiten' : 'Neuen Kunden anlegen'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {isEditing ? 'Kundendaten aktualisieren' : (step === 'customer' ? 'Schritt 1: Kundendaten' : 'Schritt 2: Fahrzeugdaten')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {step === 'selection' ? (
          <div className="p-8">
            <div className="text-center mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Welche Art von Kunde möchten Sie anlegen?
              </h3>
              <p className="text-gray-600">
                Wählen Sie aus, ob der Kunde neu ist oder bereits einen Account hat
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Neuer Kunde */}
              <button
                onClick={() => handleCustomerTypeSelection('new')}
                className="p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                    <UserPlus className="w-8 h-8 text-blue-600" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Neuer Kunde</h4>
                  <p className="text-sm text-gray-600">
                    Kunde hat noch keinen Account und wird zum ersten Mal angelegt
                  </p>
                </div>
              </button>

              {/* Bestehender Kunde */}
              <button
                onClick={() => handleCustomerTypeSelection('existing')}
                className="p-6 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all group"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Bestehender Kunde</h4>
                  <p className="text-sm text-gray-600">
                    Kunde hat bereits einen Account und Sie möchten Freigabe anfragen
                  </p>
                </div>
              </button>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
            </div>
          </div>
        ) : step === 'existing' ? (
          <div className="p-6 space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-green-900">Bestehender Kunde</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Geben Sie die Kunden-ID ein, um den bestehenden Kunden zu finden und eine Freigabe anzufragen.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kunden-ID oder Kundennummer *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customerNumber}
                  onChange={(e) => setCustomerNumber(e.target.value.toUpperCase())}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="K123456789"
                />
                <button
                  type="button"
                  onClick={handleSearchExistingCustomer}
                  disabled={searchingCustomer || !customerNumber}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  {searchingCustomer ? 'Suche...' : 'Suchen'}
                </button>
              </div>
            </div>

            {foundCustomer && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Gefundener Kunde:</h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Name:</strong> {foundCustomer.first_name} {foundCustomer.last_name}</p>
                  <p><strong>E-Mail:</strong> {foundCustomer.email}</p>
                  <p><strong>Telefon:</strong> {foundCustomer.phone}</p>
                  <p><strong>Kundennummer:</strong> {foundCustomer.customer_number}</p>
                  <div className="pt-2 mt-2 border-t border-gray-200">
                    <p className="flex items-center gap-2">
                      <strong>Account-Status:</strong>
                      {foundCustomer.has_account ? (
                        <span className="text-green-600 flex items-center gap-1">
                          <span>✓ Hat Account</span>
                          {foundCustomer.account_id?.is_verified && (
                            <span className="ml-2">✓ Verifiziert</span>
                          )}
                        </span>
                      ) : (
                        <span className="text-red-600">✗ Kein Account</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={() => {
                  setStep('selection');
                  setFoundCustomer(null);
                  setCustomerNumber('');
                }}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Zurück
              </button>
            </div>
          </div>
        ) : step === 'customer' ? (
          <form onSubmit={handleCustomerSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Vorname *
                </label>
                <input
                  type="text"
                  required
                  value={customerData.first_name}
                  onChange={(e) => handleCustomerChange('first_name', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Max"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  Nachname *
                </label>
                <input
                  type="text"
                  required
                  value={customerData.last_name}
                  onChange={(e) => handleCustomerChange('last_name', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Mustermann"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                E-Mail
              </label>
              <input
                type="email"
                value={customerData.email}
                onChange={(e) => handleCustomerChange('email', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="max.mustermann@email.com"
                required={createAccount}
              />
              {!isEditing && (
                <div className="mt-3 flex items-start">
                  <input
                    type="checkbox"
                    id="createAccount"
                    checked={createAccount}
                    onChange={(e) => setCreateAccount(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                  />
                  <label htmlFor="createAccount" className="ml-3 text-sm">
                    <span className="font-medium text-gray-900">Portal-Account mit erstellen</span>
                    <p className="text-gray-600 mt-1">
                      Der Kunde erhält eine Verifizierungs-E-Mail und kann dann sein Passwort setzen,
                      um Zugriff auf das Kundenportal zu erhalten.
                    </p>
                    <p className="text-orange-600 text-xs mt-2">
                      ⚠️ E-Mail-Adresse ist erforderlich für Account-Erstellung
                    </p>
                  </label>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                Telefonnummer *
              </label>
              <input
                type="tel"
                required
                value={customerData.phone}
                onChange={(e) => handleCustomerChange('phone', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="+49 123 456 7890"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                Adresse *
              </label>
              <input
                type="text"
                required
                value={customerData.address}
                onChange={(e) => handleCustomerChange('address', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Hauptstraße 123"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PLZ *
                </label>
                <input
                  type="text"
                  required
                  value={customerData.zip_code}
                  onChange={(e) => handleCustomerChange('zip_code', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="12345"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stadt *
                </label>
                <input
                  type="text"
                  required
                  value={customerData.city}
                  onChange={(e) => handleCustomerChange('city', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="München"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {isEditing ? 'Speichern' : 'Weiter zum Fahrzeug'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleFinalSubmit} className="p-6 space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <CreditCard className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-900">NFC-ID wird automatisch generiert</h3>
                  <p className="text-sm text-blue-700 mt-1">
                    Eine eindeutige NFC-ID wird dem Kunden zugewiesen und kann auf eine NFC-Karte geschrieben werden.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Car className="w-4 h-4 inline mr-2" />
                Kennzeichen *
              </label>
              <input
                type="text"
                required
                value={vehicleData.license_plate}
                onChange={(e) => handleVehicleChange('license_plate', e.target.value.toUpperCase())}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="M-AB 1234"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marke *
                </label>
                <input
                  type="text"
                  required
                  value={vehicleData.make}
                  onChange={(e) => handleVehicleChange('make', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="BMW"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Modell *
                </label>
                <input
                  type="text"
                  required
                  value={vehicleData.model}
                  onChange={(e) => handleVehicleChange('model', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="3er"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Baujahr *
                </label>
                <input
                  type="number"
                  required
                  min="1900"
                  max={new Date().getFullYear() + 1}
                  value={vehicleData.year}
                  onChange={(e) => handleVehicleChange('year', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="2020"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Farbe
                </label>
                <input
                  type="text"
                  value={vehicleData.color}
                  onChange={(e) => handleVehicleChange('color', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Schwarz"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                FIN/VIN
              </label>
              <input
                type="text"
                value={vehicleData.vin}
                onChange={(e) => handleVehicleChange('vin', e.target.value.toUpperCase())}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="WBADT43452G123456"
                maxLength={17}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kilometerstand
              </label>
              <input
                type="number"
                min="0"
                value={vehicleData.mileage}
                onChange={(e) => handleVehicleChange('mileage', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="50000"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Zurück
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Kunde anlegen
              </button>
            </div>
          </form>
        )}

        {/* Access Request Modal */}
        {showAccessRequest && foundCustomer && (
          <AccessRequestModal
            isOpen={showAccessRequest}
            onClose={() => {
              setShowAccessRequest(false);
              onClose();
            }}
            onSubmit={handleAccessRequestSubmit}
            workshopId={user?.workshop_id || "default_workshop_id"} // TODO: Get from auth context when available
            requestedBy={user?.id || "default_user_id"} // TODO: Get from auth context when available
            customerEmail={foundCustomer.account_id?.email || foundCustomer.email} // E-Mail des gefundenen Kunden
            customerName={`${foundCustomer.first_name} ${foundCustomer.last_name}`} // Name des gefundenen Kunden
          />
        )}
      </div>
    </div>
  );
};

export default CustomerForm;
