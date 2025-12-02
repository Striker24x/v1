import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle, XCircle, Clock, Building2, MapPin, Calendar, AlertCircle, Copy } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

interface Workshop {
  _id: string;
  name: string;
  company_name: string;
  address: {
    street: string;
    city: string;
    zip_code: string;
    country: string;
  };
  contact: {
    phone: string;
    email: string;
  };
}

interface AccessGrant {
  _id: string;
  workshop_id: Workshop;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  request_message?: string;
  requested_at: string; // Wann die Anfrage gestellt wurde
  approved_at?: string;
  rejected_at?: string;
  revoked_at?: string;
  created_at: string; // MongoDB timestamp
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

const AccessGrants: React.FC = () => {
  const [grants, setGrants] = useState<AccessGrant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedGrant, setSelectedGrant] = useState<AccessGrant | null>(null);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    console.log('🔄 AccessGrants useEffect triggered');
    fetchGrants();
  }, []);

  const { user } = useAuth();
  const [customerAccessCode, setCustomerAccessCode] = useState<string>('');
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    console.log('🔄 AccessGrants user useEffect triggered:', user);
    if (user) {
      fetchGrants();
      fetchCustomerAccessCode();
    }
  }, [user]);

  const fetchCustomerAccessCode = async () => {
    try {
      // Versuche beide IDs: user.id und user.customer_id
      const possibleIds = [user?.id, user?.customer_id].filter(Boolean);
      
      for (const customerNumber of possibleIds) {
        try {
          const response = await fetch(`http://localhost:3001/api/customers?customer_number=${customerNumber}`);
          if (response.ok) {
            const data = await response.json();
            if (data.length > 0 && data[0].customer_number) {
              setCustomerAccessCode(data[0].customer_number);
              console.log('✅ Found customer access code:', data[0].customer_number);
              break;
            }
          }
        } catch (err) {
          console.log('❌ Error fetching access code for', customerNumber, ':', err);
        }
      }
    } catch (err) {
      console.error('Error fetching access code:', err);
    }
  };

  const fetchGrants = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching grants for user:', user);
      
      // Versuche zuerst nach account_id zu suchen (zuverlässigster Weg)
      if (user?.id) {
        console.log('📞 Trying to find customer by account_id:', user.id);
        
        try {
          const customerResponse = await fetch(`http://localhost:3001/api/customers?account_id=${user.id}`);
          
          if (customerResponse.ok) {
            const data = await customerResponse.json();
            console.log('📋 Customer data by account_id:', data);
            
            if (data.length > 0 && data[0].account_id?._id) {
              const accountId = data[0].account_id._id;
              console.log('✅ Found customer by account_id with account ID:', accountId);
              
              console.log('📞 Fetching access grants for account:', accountId);
              const response = await fetch(`http://localhost:3001/api/access-grants/customer/${accountId}`);
              
              if (!response.ok) {
                console.error('❌ Access grants response not ok:', response.status, response.statusText);
                throw new Error('Fehler beim Laden der Freigaben');
              }
              
              const grantsData = await response.json();
              console.log('✅ Access grants data:', grantsData);
              setGrants(grantsData);
              return;
            }
          } else {
            console.log('❌ Customer response not ok for account_id:', customerResponse.status);
          }
        } catch (err) {
          console.log('❌ Error fetching customer by account_id:', err);
        }
      }
      
      // Fallback: Versuche nach E-Mail zu suchen
      if (user?.email) {
        console.log('📞 Trying to find customer by email:', user.email);
        
        try {
          const customerResponse = await fetch(`http://localhost:3001/api/customers?email=${user.email}`);
          
          if (customerResponse.ok) {
            const data = await customerResponse.json();
            console.log('📋 Customer data by email:', data);
            
            if (data.length > 0 && data[0].account_id?._id) {
              const accountId = data[0].account_id._id;
              console.log('✅ Found customer by email with account ID:', accountId);
              
              console.log('📞 Fetching access grants for account:', accountId);
              const response = await fetch(`http://localhost:3001/api/access-grants/customer/${accountId}`);
              
              if (!response.ok) {
                console.error('❌ Access grants response not ok:', response.status, response.statusText);
                throw new Error('Fehler beim Laden der Freigaben');
              }
              
              const grantsData = await response.json();
              console.log('✅ Access grants data:', grantsData);
              setGrants(grantsData);
              return;
            }
          } else {
            console.log('❌ Customer response not ok for email:', customerResponse.status);
          }
        } catch (err) {
          console.log('❌ Error fetching customer by email:', err);
        }
      }
      
      // Letzter Fallback: Versuche customer_number
      if (user?.customer_id) {
        console.log('📞 Trying customer number:', user.customer_id);
        
        try {
          const customerResponse = await fetch(`http://localhost:3001/api/customers?customer_number=${user.customer_id}`);
          
          if (customerResponse.ok) {
            const data = await customerResponse.json();
            console.log('📋 Customer data for', user.customer_id, ':', data);
            
            if (data.length > 0 && data[0].account_id?._id) {
              const accountId = data[0].account_id._id;
              console.log('✅ Found customer with account ID:', accountId);
              
              console.log('📞 Fetching access grants for account:', accountId);
              const response = await fetch(`http://localhost:3001/api/access-grants/customer/${accountId}`);
              
              if (!response.ok) {
                console.error('❌ Access grants response not ok:', response.status, response.statusText);
                throw new Error('Fehler beim Laden der Freigaben');
              }
              
              const grantsData = await response.json();
              console.log('✅ Access grants data:', grantsData);
              setGrants(grantsData);
              return;
            }
          } else {
            console.log('❌ Customer response not ok for customer_number:', customerResponse.status);
          }
        } catch (err) {
          console.log('❌ Error fetching customer by customer_number:', err);
        }
      }
      
      console.log('⚠️ No customer data found for any search criteria');
      setGrants([]);
    } catch (err: any) {
      console.error('❌ Error fetching grants:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (grantId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/access-grants/${grantId}/approve`, {
        method: 'PATCH'
      });
      
      if (!response.ok) throw new Error('Fehler beim Genehmigen der Freigabe');
      
      toast.success('Freigabe erteilt!');
      await fetchGrants();
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (grantId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/access-grants/${grantId}/reject`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Abgelehnt durch Kunde' })
      });
      
      if (!response.ok) throw new Error('Fehler beim Ablehnen der Freigabe');
      
      toast.success('Freigabe abgelehnt');
      await fetchGrants();
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevoke = async () => {
    if (!selectedGrant) return;
    
    setActionLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/access-grants/${selectedGrant._id}/revoke`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: revokeReason || 'Widerrufen durch Kunde' })
      });
      
      if (!response.ok) throw new Error('Fehler beim Widerrufen der Freigabe');
      
      toast.success('Freigabe widerrufen');
      await fetchGrants();
      setShowRevokeModal(false);
      setSelectedGrant(null);
      setRevokeReason('');
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const copyAccessCode = () => {
    if (customerAccessCode) {
      navigator.clipboard.writeText(customerAccessCode);
      toast.success('Kunden-ID kopiert!');
    }
  };

  const getPermissionsList = (permissions: AccessGrant['permissions']) => {
    const permList = [];
    if (permissions.view_vehicles) permList.push('Fahrzeuge');
    if (permissions.view_quotes) permList.push('Angebote');
    if (permissions.view_invoices) permList.push('Rechnungen');
    if (permissions.view_appointments) permList.push('Termine');
    if (permissions.view_repair_orders) permList.push('Aufträge');
    return permList;
  };

  const pendingGrants = grants.filter(g => g.status === 'pending');
  const approvedGrants = grants.filter(g => g.status === 'approved');
  const rejectedGrants = grants.filter(g => g.status === 'rejected');
  const revokedGrants = grants.filter(g => g.status === 'revoked');
  
  // Blink-Effekt für pending requests
  useEffect(() => {
    if (pendingGrants.length > 0) {
      const interval = setInterval(() => {
        setBlinking(prev => !prev);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setBlinking(false);
    }
  }, [pendingGrants.length]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lade Freigaben...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Freigaben verwalten</h1>
        </div>
        <p className="text-gray-600">
          Verwalten Sie, welche Werkstätten auf Ihre Fahrzeugdaten zugreifen können
        </p>
      </div>

      {/* Kunden-ID Code Anzeige */}
      {customerAccessCode && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">Ihre Kunden-ID</p>
              <p className="text-xs text-blue-700">
                Geben Sie diesen Code an Werkstätten weiter, um Zugriff zu gewähren
              </p>
            </div>
            <div className="flex items-center gap-3">
              <code className="px-4 py-2 bg-white border border-blue-300 rounded-lg text-lg font-mono font-bold text-blue-900">
                {customerAccessCode}
              </code>
              <button
                onClick={copyAccessCode}
                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                title="Code kopieren"
              >
                <Copy className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Pending Requests - Blinkende Benachrichtigung */}
      {pendingGrants.length > 0 && (
        <div className={`mb-8 ${blinking ? 'animate-pulse' : ''}`}>
          <div className="flex items-center gap-2 mb-4">
            <Clock className={`w-5 h-5 ${blinking ? 'text-orange-500' : 'text-orange-600'}`} />
            <h2 className={`text-xl font-semibold ${blinking ? 'text-orange-600' : 'text-gray-900'}`}>
              Neue Anfragen ({pendingGrants.length})
            </h2>
            {blinking && (
              <span className="ml-2 px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded-full animate-bounce">
                NEU
              </span>
            )}
          </div>
          
          <div className="space-y-4">
            {pendingGrants.map((grant) => (
              <div key={grant._id} className="bg-white border border-orange-200 rounded-lg p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <Building2 className="w-6 h-6 text-orange-600 mt-1" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{grant.workshop_id.name}</h3>
                      <div className="flex items-center gap-2 text-gray-600 text-sm mt-1">
                        <MapPin className="w-4 h-4" />
                        <span>
                          {grant.workshop_id.address.street}, {grant.workshop_id.address.zip_code} {grant.workshop_id.address.city}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {grant.request_message && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-700 font-medium mb-1">Nachricht der Werkstatt:</p>
                    <p className="text-gray-800 italic">"{grant.request_message}"</p>
                  </div>
                )}

                <div className="mb-4">
                  <p className="text-sm text-gray-700 font-medium mb-2">Angeforderte Zugriffe:</p>
                  <div className="flex flex-wrap gap-2">
                    {getPermissionsList(grant.permissions).map((perm) => (
                      <span key={perm} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                        ✓ {perm}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                  <Calendar className="w-4 h-4" />
                  <span>Angefragt am: {new Date(grant.requested_at).toLocaleDateString('de-DE')}</span>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleReject(grant._id)}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Ablehnen
                  </button>
                  <button
                    onClick={() => handleApprove(grant._id)}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Freigeben
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Approved Workshops */}
      {approvedGrants.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              Zugelassene Werkstätten ({approvedGrants.length})
            </h2>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2">
            {approvedGrants.map((grant) => (
              <div key={grant._id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <Building2 className="w-6 h-6 text-green-600 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{grant.workshop_id.name}</h3>
                    <div className="flex items-center gap-2 text-gray-600 text-sm mt-1">
                      <MapPin className="w-4 h-4" />
                      <span>
                        {grant.workshop_id.address.street}, {grant.workshop_id.address.zip_code} {grant.workshop_id.address.city}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                  <Calendar className="w-4 h-4" />
                  <span>Zugriff seit: {new Date(grant.approved_at || grant.created_at).toLocaleDateString('de-DE')}</span>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-700 font-medium mb-2">Erteilte Zugriffe:</p>
                  <div className="flex flex-wrap gap-2">
                    {getPermissionsList(grant.permissions).map((perm) => (
                      <span key={perm} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedGrant(grant);
                    setShowRevokeModal(true);
                  }}
                  className="w-full px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  Zugriff widerrufen
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {grants.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Freigaben</h3>
          <p className="text-gray-600">
            Sie haben noch keine Freigaben für Werkstätten erteilt
          </p>
        </div>
      )}

      {/* Revoke Modal */}
      {showRevokeModal && selectedGrant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Zugriff widerrufen?</h3>
            
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm">
                Sie sind dabei, den Zugriff für <strong>{selectedGrant.workshop_id.name}</strong> zu widerrufen.
              </p>
              <p className="text-yellow-700 text-sm mt-2">
                Die Werkstatt wird keine Ihrer Daten mehr einsehen können.
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Grund (optional)
              </label>
              <textarea
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                placeholder="Warum möchten Sie den Zugriff widerrufen?"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRevokeModal(false);
                  setSelectedGrant(null);
                  setRevokeReason('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={handleRevoke}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {actionLoading ? 'Widerrufe...' : 'Bestätigen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessGrants;