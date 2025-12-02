import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Phone, Mail, MapPin, Car, Edit, Trash2, CreditCard, CheckCircle, XCircle, Lock, AlertTriangle, Send } from 'lucide-react';
import CustomerForm from '../components/Customers/CustomerForm';
import ContactMenu from '../components/Customers/ContactMenu';
import ChatWindow from '../components/Customers/ChatWindow';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';

const Customers = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<any>(null);
  const [showContactMenu, setShowContactMenu] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [showChat, setShowChat] = useState(false);
  const [chatCustomerId, setChatCustomerId] = useState<string | null>(null);
  const [requestingAccess, setRequestingAccess] = useState<Set<string>>(new Set());
  const [accessRequested, setAccessRequested] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const customersData = await api.getCustomers();
      setCustomers(customersData);
    } catch (error: any) {
      console.error('Error fetching customers:', error);
      toast.error('Fehler beim Laden der Kunden');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerSubmit = async (data: any) => {
    try {
      if (editingCustomer) {
        // Update existing customer
        await api.updateCustomer(editingCustomer._id, data.customer);
        toast.success('Kunde erfolgreich aktualisiert!');
      } else {
        // Create new customer - mit oder ohne Account
        if (data.createAccount) {
          // Kunde mit Account erstellen (Neuer Endpunkt - MongoDB)
          const response = await fetch('http://localhost:3001/api/customers/create-with-account', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customer: data.customer,
              vehicle: data.vehicle,
              workshop_id: data.workshop_id
            })
          });
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Fehler beim Erstellen');
          }
          
          const result = await response.json();
          toast.success('Kunde und Account erfolgreich erstellt! Verifizierungs-E-Mail wurde gesendet.');
        } else {
          // Normaler Kunde ohne Account (Bestehendes API)
          await api.createCustomer({
            customer: data.customer,
            vehicle: data.vehicle,
          });
          toast.success('Kunde erfolgreich angelegt!');
        }
      }

      fetchCustomers();
      setShowForm(false);
      setEditingCustomer(null);
    } catch (error: any) {
      console.error('Error saving customer:', error);
      toast.error(error.message || (editingCustomer ? 'Fehler beim Aktualisieren des Kunden' : 'Fehler beim Anlegen des Kunden'));
    }
  };

  const handleEditCustomer = (customer: any) => {
    setEditingCustomer(customer);
    setShowForm(true);
  };

  const handleDeleteClick = (customer: any) => {
    setCustomerToDelete(customer);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!customerToDelete) return;

    try {
      await api.deleteCustomer(customerToDelete._id);
      toast.success('Kunde erfolgreich gelöscht!');
      fetchCustomers();
      setShowDeleteConfirm(false);
      setCustomerToDelete(null);
    } catch (error: any) {
      console.error('Error deleting customer:', error);
      toast.error('Fehler beim Löschen des Kunden');
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setCustomerToDelete(null);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCustomer(null);
  };

  const handleContactCustomer = (customer: any) => {
    setSelectedCustomer(customer);
    setShowContactMenu(true);
  };

  const handleOpenChat = () => {
    if (selectedCustomer) {
      setChatCustomerId(selectedCustomer._id);
      setShowChat(true);
      setShowContactMenu(false);
    }
  };

  const handleCloseChat = () => {
    setShowChat(false);
    setChatCustomerId(null);
  };

  const handleRequestAccess = async (customer: any) => {
    if (!customer.account_id?.email) {
      toast.error('Keine E-Mail-Adresse für diesen Kunden gefunden');
      return;
    }

    // Hole Werkstatt-ID: 
    // 1. Aus primary_workshop_id des Kunden
    // 2. Oder über workshop_code aus localStorage (Settings)
    // 3. Oder über user.workshop_id falls vorhanden
    let workshopId = customer.primary_workshop_id;
    
    if (!workshopId) {
      // Versuche workshop_code aus localStorage zu holen (aus Settings)
      const workshopCode = localStorage.getItem('workshop_code');
      
      if (workshopCode && workshopCode.length === 12) {
        try {
          const workshopResponse = await fetch(`http://localhost:3001/api/workshops/code/${workshopCode}`);
          if (workshopResponse.ok) {
            const workshop = await workshopResponse.json();
            workshopId = workshop._id;
          }
        } catch (err) {
          console.error('Error fetching workshop by code:', err);
        }
      }
    }
    
    // Falls immer noch keine ID, versuche über user.workshop_id
    if (!workshopId && (user as any)?.workshop_id) {
      workshopId = (user as any).workshop_id;
    }
    
    // Letzter Fallback: Erste Werkstatt aus DB
    if (!workshopId) {
      try {
        const workshopResponse = await fetch('http://localhost:3001/api/workshops');
        if (workshopResponse.ok) {
          const workshops = await workshopResponse.json();
          if (workshops.length > 0) {
            workshopId = workshops[0]._id;
          }
        }
      } catch (err) {
        console.error('Error fetching workshop:', err);
      }
    }

    if (!workshopId) {
      toast.error('Keine Werkstatt-ID gefunden. Bitte prüfen Sie Ihre Einstellungen oder kontaktieren Sie den Administrator.');
      return;
    }

    if (!user?.id) {
      toast.error('Sie sind nicht angemeldet. Bitte melden Sie sich an.');
      return;
    }

    setRequestingAccess(prev => new Set(prev).add(customer._id));

    try {
      const response = await fetch('http://localhost:3001/api/access-grants/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_email: customer.account_id.email,
          workshop_id: workshopId,
          requested_by: user.id,
          request_message: 'Freigabe-Anfrage von Werkstatt',
          permissions: {
            view_quotes: true,
            view_invoices: true,
            view_appointments: true,
            view_repair_orders: true,
            view_vehicles: true,
            create_quotes: true,
            create_invoices: true,
            create_appointments: true
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Fehler beim Senden der Freigabe-Anfrage');
      }

      toast.success('Freigabe-Anfrage wurde an den Kunden gesendet');
      setAccessRequested(prev => new Set(prev).add(customer._id));
      
      // Kundenliste aktualisieren
      await fetchCustomers();
    } catch (error: any) {
      console.error('Error requesting access:', error);
      toast.error(error.message || 'Fehler beim Senden der Freigabe-Anfrage');
    } finally {
      setRequestingAccess(prev => {
        const newSet = new Set(prev);
        newSet.delete(customer._id);
        return newSet;
      });
    }
  };

  const filteredCustomers = customers.filter(
    customer =>
      customer.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customer_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Laden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kundenverwaltung</h1>
          <p className="text-gray-600 mt-2">Verwalten Sie Ihre Kundendaten und Kontakte</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Neuer Kunde</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Kunden suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center space-x-4">
            <select className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Alle Städte</option>
              <option value="münchen">München</option>
              <option value="hamburg">Hamburg</option>
              <option value="köln">Köln</option>
            </select>
            <select className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Sortieren nach</option>
              <option value="name">Name</option>
              <option value="date">Letzter Besuch</option>
              <option value="vehicles">Anzahl Fahrzeuge</option>
            </select>
          </div>
        </div>
      </div>

      {/* Customer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((customer) => {
          // Prüfe Account-Status
          const hasAccount = customer.has_account || customer.account_id;
          const isVerified = customer.account_id?.is_verified || false;
          const accessGrantStatus = customer.access_grant_status;
          const hasAccessGrant = accessGrantStatus === 'approved';
          const isRevoked = accessGrantStatus === 'revoked';
          const isPending = accessGrantStatus === 'pending';
          
          // Debug: Log customer data
          console.log(`🔍 Customer ${customer.first_name} ${customer.last_name}:`, {
            hasAccount,
            isVerified,
            accessGrantStatus,
            hasAccessGrant,
            isRevoked,
            isPending,
            account_id: customer.account_id,
            primary_workshop_id: customer.primary_workshop_id
          });
          
          // Schloss nur wenn: verifiziert ABER keine approved Freigabe UND nicht revoked
          const showLock = hasAccount && isVerified && !hasAccessGrant && !isRevoked;
          // Freigabe anfordern Button auch bei revoked anzeigen (für erneute Anfrage)
          const showRequestAccessButton = showLock || (hasAccount && isVerified && isRevoked);
          const hasRequestedAccess = accessRequested.has(customer._id) || isPending;
          const disableAccessButton = hasRequestedAccess; // Button deaktivieren wenn Anfrage ausstehend
          
          return (
          <div key={customer._id || customer.id} className={`bg-white rounded-xl border p-6 hover:shadow-lg transition-shadow ${
            showLock ? 'border-orange-300 bg-orange-50/30' : isRevoked ? 'border-red-200 bg-red-50/30' : 'border-gray-200'
          }`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  {/* Schloss-Symbol: Nur wenn verifiziert aber keine Freigabe */}
                  {showLock && (
                    <div className="group relative">
                      <Lock className="w-5 h-5 text-orange-600" />
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        Freigabe vom Kunden erforderlich
                      </span>
                    </div>
                  )}
                  {/* Rotes Ausrufezeichen: Wenn Freigabe entzogen wurde */}
                  {isRevoked && (
                    <div className="group relative">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        Achtung: Kunde hat die Freigabe entzogen. Sie können nicht mehr auf aktuelle Daten vom Kunde zugreifen.
                      </span>
                    </div>
                  )}
                  <h3 className="text-xl font-semibold text-gray-900">
                    {customer.first_name} {customer.last_name}
                  </h3>
                  {/* Status Badges - Zwei Häkchen System */}
                  {hasAccount && (
                    <div className="flex items-center gap-1">
                      {/* Erstes Häkchen: Verifizierungs-Status */}
                      {isVerified ? (
                        <div className="group relative">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            E-Mail verifiziert
                          </span>
                        </div>
                      ) : (
                        <div className="group relative">
                          <XCircle className="w-5 h-5 text-gray-400" />
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            Nicht verifiziert
                          </span>
                        </div>
                      )}
                      {/* Zweites Häkchen: Freigabe-Status */}
                      {hasAccessGrant ? (
                        <div className="group relative">
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            Freigabe erteilt
                          </span>
                        </div>
                      ) : isRevoked ? (
                        <div className="group relative">
                          <XCircle className="w-5 h-5 text-red-600" />
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            Freigabe entzogen
                          </span>
                        </div>
                      ) : (
                        <div className="group relative">
                          <XCircle className="w-5 h-5 text-gray-400" />
                          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            Keine Freigabe
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-500">{customer.customer_number}</p>
                <div className="flex items-center mt-1 text-xs text-gray-400">
                  <CreditCard className="w-3 h-3 mr-1" />
                  <span className="font-mono">{customer.nfc_id}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleEditCustomer(customer)}
                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Kunde bearbeiten"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteClick(customer)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Kunde löschen"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-3 text-gray-400" />
                <span>{customer.email}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Phone className="w-4 h-4 mr-3 text-gray-400" />
                <span>{customer.phone}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                <span>{customer.address}, {customer.zip_code} {customer.city}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center text-sm text-gray-600">
                <Car className="w-4 h-4 mr-2 text-gray-400" />
                <span>{customer.vehicles} Fahrzeug{customer.vehicles !== 1 ? 'e' : ''}</span>
              </div>
              <div className="text-sm text-gray-500">
                Letzter Besuch: {new Date(customer.last_visit).toLocaleDateString('de-DE')}
              </div>
            </div>

            <div className="mt-4 flex flex-col space-y-2">
              {/* Entziehungsgrund anzeigen, falls vorhanden */}
              {isRevoked && customer.revocation_reason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-red-800">Freigabe entzogen:</p>
                      <p className="text-xs text-red-700 mt-1">{customer.revocation_reason}</p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Freigabe anfordern Button - bei Schloss oder entzogener Freigabe */}
              {showRequestAccessButton && (
                <button
                  onClick={() => handleRequestAccess(customer)}
                  disabled={disableAccessButton}
                  className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                    disableAccessButton
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : requestingAccess.has(customer._id)
                      ? 'bg-orange-200 text-orange-700 cursor-wait'
                      : 'bg-orange-600 text-white hover:bg-orange-700'
                  }`}
                >
                  {requestingAccess.has(customer._id) ? (
                    <>
                      <div className="w-4 h-4 border-2 border-orange-700 border-t-transparent rounded-full animate-spin" />
                      Wird gesendet...
                    </>
                  ) : hasRequestedAccess ? (
                    <>
                      <Send className="w-4 h-4" />
                      Freigabe bereits angefragt
                    </>
                  ) : isRevoked ? (
                    <>
                      <Send className="w-4 h-4" />
                      Erneut Freigabe anfordern
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Freigabe anfordern
                    </>
                  )}
                </button>
              )}
              
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    if (!hasAccessGrant) {
                      toast.error('Details können nur angezeigt werden, wenn der Kunde die Freigabe erteilt hat');
                      return;
                    }
                    navigate(`/customers/${customer._id}`);
                  }}
                  disabled={!hasAccessGrant}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    hasAccessGrant
                      ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                  title={!hasAccessGrant ? 'Freigabe erforderlich' : 'Details anzeigen'}
                >
                  Details anzeigen
                </button>
                <button
                  onClick={() => handleContactCustomer(customer)}
                  className="flex-1 border border-gray-200 text-gray-600 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  Kontakt aufnehmen
                </button>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {filteredCustomers.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Kunden gefunden</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Versuchen Sie andere Suchbegriffe.' : 'Erstellen Sie Ihren ersten Kunden.'}
          </p>
        </div>
      )}

      {showForm && (
        <CustomerForm
          onClose={handleCloseForm}
          onSubmit={handleCustomerSubmit}
          initialData={editingCustomer}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Kunde löschen?</h2>
            <p className="text-gray-600 mb-6">
              Möchten Sie den Kunden <strong>{customerToDelete?.first_name} {customerToDelete?.last_name}</strong> wirklich löschen?
              Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Menu */}
      {showContactMenu && selectedCustomer && (
        <ContactMenu
          customer={selectedCustomer}
          onClose={() => {
            setShowContactMenu(false);
            setSelectedCustomer(null);
          }}
          onOpenChat={handleOpenChat}
        />
      )}

      {/* Chat Window */}
      {showChat && chatCustomerId && user && (
        <ChatWindow
          customerId={chatCustomerId}
          onClose={handleCloseChat}
          currentUserId={user.id}
          currentUserType="staff"
        />
      )}
    </div>
  );
};

export default Customers;