import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Phone, Mail, MessageCircle, FileText, 
  Calendar, DollarSign, Settings, AlertCircle
} from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import ContactMenu from '../components/Customers/ContactMenu';
import ChatWindow from '../components/Customers/ChatWindow';
import { useAuth } from '../contexts/AuthContext';

// Tab Components
import OverviewTab from '../components/CustomerDetail/OverviewTab';
import VehiclesTab from '../components/CustomerDetail/VehiclesTab';
import CommunicationTab from '../components/CustomerDetail/CommunicationTab';
import QuotesTab from '../components/CustomerDetail/QuotesTab';
import RepairOrdersTab from '../components/CustomerDetail/RepairOrdersTab';
import InvoicesTab from '../components/CustomerDetail/InvoicesTab';
import AppointmentsTab from '../components/CustomerDetail/AppointmentsTab';
import NotesTab from '../components/CustomerDetail/NotesTab';

type TabId = 'overview' | 'vehicles' | 'communication' | 'quotes' | 'orders' | 'invoices' | 'appointments' | 'notes';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ElementType;
}

const tabs: Tab[] = [
  { id: 'overview', label: 'Übersicht', icon: Settings },
  { id: 'vehicles', label: 'Fahrzeuge', icon: Settings },
  { id: 'communication', label: 'Kommunikation', icon: MessageCircle },
  { id: 'quotes', label: 'Angebote', icon: FileText },
  { id: 'orders', label: 'Aufträge', icon: Settings },
  { id: 'invoices', label: 'Rechnungen', icon: DollarSign },
  { id: 'appointments', label: 'Termine', icon: Calendar },
  { id: 'notes', label: 'Notizen', icon: AlertCircle }
];

const CustomerDetail: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showContactMenu, setShowContactMenu] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (customerId) {
      fetchCustomer();
    }
  }, [customerId]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const data = await api.getCustomer(customerId!);
      
      // Prüfe ob Freigabe erteilt wurde
      const customerData = data as any;
      const hasAccessGrant = customerData.access_grant_status === 'approved';
      if (!hasAccessGrant) {
        toast.error('Sie haben keine Freigabe für diesen Kunden. Bitte fordern Sie eine Freigabe an.');
        navigate('/customers');
        return;
      }
      
      setCustomer(customerData);
    } catch (error) {
      console.error('Error fetching customer:', error);
      toast.error('Fehler beim Laden der Kundendaten');
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCall = () => {
    if (customer?.phone) {
      window.location.href = `tel:${customer.phone}`;
    }
  };

  const handleQuickEmail = () => {
    if (customer?.email) {
      window.location.href = `mailto:${customer.email}`;
    }
  };

  const handleQuickChat = () => {
    setShowChat(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lade Kundendaten...</p>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Kunde nicht gefunden</h2>
        <button
          onClick={() => navigate('/customers')}
          className="text-blue-600 hover:text-blue-700"
        >
          Zurück zur Übersicht
        </button>
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab customer={customer} onRefresh={fetchCustomer} />;
      case 'vehicles':
        return <VehiclesTab customerId={customerId!} />;
      case 'communication':
        return <CommunicationTab customerId={customerId!} customer={customer} />;
      case 'quotes':
        return <QuotesTab customerId={customerId!} />;
      case 'orders':
        return <RepairOrdersTab customerId={customerId!} />;
      case 'invoices':
        return <InvoicesTab customerId={customerId!} />;
      case 'appointments':
        return <AppointmentsTab customerId={customerId!} customer={customer} />;
      case 'notes':
        return <NotesTab customerId={customerId!} />;
      default:
        return <OverviewTab customer={customer} onRefresh={fetchCustomer} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/customers')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {customer.first_name} {customer.last_name}
              </h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <span>Kundennummer: {customer.customer_number}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  {customer.phone}
                </span>
                {customer.email && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {customer.email}
                    </span>
                  </>
                )}
                {customer.access_granted_at && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-green-600">
                      <Calendar className="w-4 h-4" />
                      Freigabe seit: {new Date(customer.access_granted_at).toLocaleDateString('de-DE')}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleQuickCall}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
              title="Anrufen"
            >
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">Anrufen</span>
            </button>
            
            {customer.email && (
              <button
                onClick={handleQuickEmail}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center gap-2"
                title="E-Mail senden"
              >
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">E-Mail</span>
              </button>
            )}
            
            <button
              onClick={handleQuickChat}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              title="Chat öffnen"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Chat</span>
            </button>
            
            <button
              onClick={() => setShowContactMenu(true)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Mehr Optionen
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="border-b border-gray-200 overflow-x-auto">
          <div className="flex px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    px-6 py-4 font-medium text-sm whitespace-nowrap flex items-center gap-2 border-b-2 transition-colors
                    ${activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {renderTabContent()}
        </div>
      </div>

      {/* Contact Menu Modal */}
      {showContactMenu && (
        <ContactMenu
          customer={customer}
          onClose={() => setShowContactMenu(false)}
          onOpenChat={() => {
            setShowContactMenu(false);
            setShowChat(true);
          }}
        />
      )}

      {/* Chat Window */}
      {showChat && user && (
        <ChatWindow
          customerId={customerId!}
          onClose={() => setShowChat(false)}
          currentUserId={user.id}
          currentUserType="staff"
        />
      )}
    </div>
  );
};

export default CustomerDetail;