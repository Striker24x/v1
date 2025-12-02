import React, { useState, useEffect } from 'react';
import { FileText, Plus, Eye, Download, Trash2, AlertTriangle, Pen } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import QuoteFormModal from './QuoteFormModal';
import api from '../../lib/api';

interface QuotesTabProps {
  customerId: string;
}

interface Quote {
  _id: string;
  quote_number: string;
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'expired' | 'signed';
  quote_type: 'fixed_price' | 'time_based' | 'framework_agreement';
  title?: string; // Optional für Kompatibilität
  description?: string; // Optional für Kompatibilität
  items: Array<{
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate: number;
  }>;
  total: number;
  valid_until: Date;
  notes?: string;
  created_at: Date;
  createdAt?: Date; // Alternative für Kompatibilität
  vehicle_id?: {
    _id: string;
    make: string;
    vehicleModel: string;
    model?: string; // Alternative für Kompatibilität
    license_plate: string;
  };
  
  // NEU: Typspezifische Details
  fixed_price_details?: {
    scope_of_work: string;
    inclusions: string[];
    exclusions: string[];
    warranty_months?: number;
  };
  
  time_based_details?: {
    hourly_rate?: number;
    daily_rate?: number;
    estimated_hours?: number;
    estimated_days?: number;
    overtime_rate?: number;
    travel_expenses?: number;
    material_markup?: number;
    warranty_months?: number;
  };
  
  framework_agreement_details?: {
    contract_duration_months?: number;
    billing_cycle: 'monthly' | 'quarterly' | 'yearly';
    discount_tiers: Array<{
      min_amount: number;
      discount_percentage: number;
    }>;
    service_catalog: Array<{
      service_name: string;
      base_rate: number;
      unit: 'hour' | 'day' | 'piece';
    }>;
    auto_apply_discounts: boolean;
  };

  // NEU: Digitale Unterschrift
  signature?: {
    image: string;
    signer_name: string;
    signed_at: Date;
    ip_address?: string;
    user_agent?: string;
    signature_text?: string;
  };
}

const QuotesTab: React.FC<QuotesTabProps> = ({ customerId }) => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState<Quote | null>(null);
  const [confirmationText, setConfirmationText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const { user } = useAuth();

  // Prüfung, ob Benutzer Werkstatt-Berechtigung hat
  const canDelete = user && ['admin', 'mechanic', 'service_advisor'].includes(user.role);

  const loadQuotes = () => {
    setLoading(true);
    api.getCustomerQuotes(customerId)
      .then((quotes) => {
        console.log('🔄 QuotesTab: Raw quotes from API:', quotes);
        console.log('✍️ QuotesTab: Signature data check:', quotes.map(q => ({
          id: q._id,
          signature: q.signature,
          status: q.status
        })));
        setQuotes(quotes);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQuotes();
  }, [customerId]);

  const handleSuccess = () => {
    loadQuotes();
    setSelectedQuote(null);
  };

  const handleEdit = (quote: any) => {
    setSelectedQuote(quote);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedQuote(null);
  };

  const handleDeleteClick = (quote: any) => {
    setQuoteToDelete(quote);
    setDeleteModalOpen(true);
    setConfirmationText('');
  };

  const handleDeleteConfirm = async () => {
    if (confirmationText !== 'Angebot') {
      alert('Bitte geben Sie "Angebot" ein, um das Löschen zu bestätigen.');
      return;
    }

    if (!quoteToDelete) {
      alert('Kein Angebot zum Löschen ausgewählt.');
      return;
    }

    setDeleting(true);
    try {
      await api.deleteQuote(quoteToDelete._id);
      setDeleteModalOpen(false);
      setQuoteToDelete(null);
      setConfirmationText('');
      loadQuotes(); // Liste neu laden
    } catch (error) {
      console.error('Error deleting quote:', error);
      alert('Fehler beim Löschen des Angebots');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setQuoteToDelete(null);
    setConfirmationText('');
  };

  if (loading) return <div className="text-center py-8">Lädt...</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'declined': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Angebote & Kostenvoranschläge</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Neues Angebot
        </button>
      </div>

      {quotes.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Noch keine Angebote erstellt</p>
        </div>
      ) : (
        <div className="space-y-4">
          {quotes.map((quote) => (
            <div key={quote._id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{quote.title}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(quote.status)}`}>
                      {quote.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{quote.description}</p>
                  
                  {/* Fahrzeuginformation */}
                  <div className="mb-3">
                    <p className="text-gray-500 text-sm">Fahrzeug</p>
                    {quote.vehicle_id ? (
                      <p className="font-medium text-gray-900">
                        {quote.vehicle_id.make} {quote.vehicle_id.model} ({quote.vehicle_id.license_plate})
                      </p>
                    ) : (
                      <p className="font-medium text-gray-900">Fahrzeug wurde nicht ausgewählt "Individuelles Angebot"</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Angebotsnummer</p>
                      <p className="font-mono font-medium">{quote.quote_number}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Erstellt am</p>
                      <p className="font-medium">{format(new Date(quote.createdAt || quote.created_at), 'dd.MM.yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Gültig bis</p>
                      <p className="font-medium">{format(new Date(quote.valid_until), 'dd.MM.yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Gesamtbetrag</p>
                      <p className="text-lg font-bold text-blue-600">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(quote.total)}
                      </p>
                    </div>
                  </div>

                  {/* NEU: Signature-Anzeige */}
                  {quote.status === 'signed' && quote.signature && (
                    <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-3">
                        <Pen className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-semibold text-purple-800">Digital unterschrieben</span>
                      </div>
                      
                      {/* Unterschrift-Bild anzeigen */}
                      <div className="mb-3">
                        <p className="text-sm font-medium text-purple-700 mb-2">Unterschrift:</p>
                        <div className="bg-white border border-purple-200 rounded-lg p-3 inline-block">
                          <img
                            src={quote.signature.image}
                            alt="Digital signature"
                            className="max-h-20 max-w-full object-contain"
                            style={{
                              maxWidth: '300px',
                              filter: 'contrast(1.2) brightness(0.9)'
                            }}
                          />
                        </div>
                      </div>
                      
                      <div className="text-sm text-purple-700">
                        <p><strong>Unterschrieben von:</strong> {quote.signature.signer_name}</p>
                        <p><strong>Datum:</strong> {format(new Date(quote.signature.signed_at), 'dd.MM.yyyy HH:mm')}</p>
                        {quote.signature.signature_text && (
                          <p className="mt-2 italic">"{quote.signature.signature_text}"</p>
                        )}
                        {quote.signature.ip_address && (
                          <p className="text-xs text-purple-600 mt-2">IP: {quote.signature.ip_address}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(quote)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Bearbeiten"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg" title="Download PDF">
                    <Download className="w-5 h-5" />
                  </button>
                  {canDelete && (
                    <button
                      onClick={() => handleDeleteClick(quote)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Löschen"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <QuoteFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        customerId={customerId}
        onSuccess={handleSuccess}
        quote={selectedQuote}
      />

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && quoteToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h3 className="text-lg font-semibold text-gray-900">Angebot löschen</h3>
              </div>
              
              <p className="text-gray-600 mb-4">
                Möchten Sie das Angebot <strong>{quoteToDelete.quote_number}</strong> wirklich löschen?
                Diese Aktion kann nicht rückgängig gemacht werden.
              </p>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Geben Sie "Angebot" ein, um das Löschen zu bestätigen:
                </label>
                <input
                  type="text"
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Angebot"
                />
              </div>
              
              <div className="flex gap-3 justify-end">
                <button
                  onClick={handleDeleteCancel}
                  disabled={deleting}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={deleting || confirmationText !== 'Angebot'}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {deleting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Wird gelöscht...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Löschen
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotesTab;