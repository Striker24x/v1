import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Download, Eye, CheckCircle, XCircle, Clock, AlertCircle, Pen } from 'lucide-react';
import { format } from 'date-fns';
import SignatureModal from '../../components/CustomerPortal/SignatureModal';

interface Quote {
  _id: string;
  quote_number: string;
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'expired' | 'signed'; // NEU: signed Status
  quote_type: 'fixed_price' | 'time_based' | 'framework_agreement';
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
  vehicle_id?: {
    _id: string;
    make: string;
    vehicleModel: string;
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

const MyQuotes = () => {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // NEU: Signature Modal State
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [quoteToSign, setQuoteToSign] = useState<Quote | null>(null);
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    loadQuotes();
  }, [user]);

  const loadQuotes = async () => {
    try {
      console.log('🔄 MyQuotes: Starting to load quotes...');
      console.log('👤 MyQuotes: User object:', user);
      
      setLoading(true);
      setError(null);
      
      // Für Kunden: customer_id verwenden, für andere: user.id
      const customerId = user?.customer_id || user?.id;
      
      if (!customerId) {
        console.log('❌ MyQuotes: No customer ID available');
        setQuotes([]);
        setLoading(false);
        return;
      }

      console.log('🔍 MyQuotes: Loading quotes for customer:', customerId);
      
      // Echte API-Aufrufe für Angebote
      const apiUrl = `http://localhost:3001/api/quotes/customer/${customerId}`;
      console.log('🌐 MyQuotes: API URL:', apiUrl);
      
      const response = await fetch(apiUrl);
      console.log('📡 MyQuotes: API Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ MyQuotes: API Error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const quotesData = await response.json();
      console.log('📋 MyQuotes: Raw quotes data from API:', quotesData);
      console.log('📊 MyQuotes: Number of quotes received:', quotesData.length);
      
      // Transformiere die Daten für die UI mit Fallback-Werten
      const transformedQuotes = quotesData.map((quote: any) => {
        console.log('🔄 MyQuotes: Transforming quote:', quote._id);
        console.log('🚗 Vehicle info:', quote.vehicle_id);
        console.log('✍️ Raw signature data from API:', JSON.stringify(quote.signature, null, 2));
        
        // NEU: Explizite Signature-Daten-Verarbeitung
        let processedSignature = undefined;
        if (quote.signature) {
          console.log('🔍 Processing signature data...');
          console.log('🔍 Signature image length:', quote.signature.image ? quote.signature.image.length : 'NO IMAGE');
          console.log('🔍 Signature image preview:', quote.signature.image ? quote.signature.image.substring(0, 100) : 'NO IMAGE');
          
          processedSignature = {
            image: quote.signature.image || '',
            signer_name: quote.signature.signer_name || '',
            signed_at: quote.signature.signed_at ? new Date(quote.signature.signed_at) : new Date(),
            ip_address: quote.signature.ip_address || '',
            user_agent: quote.signature.user_agent || '',
            signature_text: quote.signature.signature_text || ''
          };
          
          console.log('✅ Processed signature:', JSON.stringify(processedSignature, null, 2));
        } else {
          console.log('❌ No signature data found in quote');
        }
        
        console.log('📋 Typspezifische Details:', {
          fixed_price_details: quote.fixed_price_details,
          time_based_details: quote.time_based_details,
          framework_agreement_details: quote.framework_agreement_details
        });
        
        return {
          _id: quote._id || '',
          quote_number: quote.quote_number || (quote._id ? quote._id.substring(0, 8).toUpperCase() : 'UNKNOWN'),
          status: quote.status || 'sent',
          quote_type: quote.quote_type || 'fixed_price',
          items: Array.isArray(quote.items) ? quote.items : [],
          total: typeof quote.total === 'number' ? quote.total : 0,
          valid_until: quote.valid_until ? new Date(quote.valid_until) : new Date(),
          notes: quote.notes || '',
          created_at: quote.created_at ? new Date(quote.created_at) : new Date(),
          vehicle_id: quote.vehicle_id || null,
          
          // NEU: Verarbeitete Signature-Daten
          signature: processedSignature,
          
          // Typspezifische Details
          fixed_price_details: quote.fixed_price_details || null,
          time_based_details: quote.time_based_details || null,
          framework_agreement_details: quote.framework_agreement_details || null
        };
      });
      
      console.log('✅ MyQuotes: Transformed quotes:', transformedQuotes);
      setQuotes(transformedQuotes);
      setLoading(false);
    } catch (error) {
      console.error('❌ MyQuotes: Error loading quotes:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      console.error('❌ MyQuotes: Error details:', errorMessage);
      setError(errorMessage);
      setQuotes([]);
      setLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    const configs: any = {
      draft: {
        label: 'Entwurf',
        icon: FileText,
        color: 'bg-gray-100 text-gray-700',
        iconColor: 'text-gray-500'
      },
      sent: {
        label: 'Gesendet',
        icon: Clock,
        color: 'bg-blue-100 text-blue-700',
        iconColor: 'text-blue-500'
      },
      accepted: {
        label: 'Angenommen',
        icon: CheckCircle,
        color: 'bg-green-100 text-green-700',
        iconColor: 'text-green-500'
      },
      declined: {
        label: 'Abgelehnt',
        icon: XCircle,
        color: 'bg-red-100 text-red-700',
        iconColor: 'text-red-500'
      },
      expired: {
        label: 'Abgelaufen',
        icon: AlertCircle,
        color: 'bg-orange-100 text-orange-700',
        iconColor: 'text-orange-500'
      },
      signed: {
        label: 'Unterschrieben',
        icon: Pen,
        color: 'bg-purple-100 text-purple-700',
        iconColor: 'text-purple-500'
      }
    };
    return configs[status] || configs.draft;
  };

  const getQuoteTypeConfig = (quoteType: string) => {
    const configs: any = {
      fixed_price: {
        label: 'Pauschalangebot',
        icon: '💰',
        color: 'bg-green-100 text-green-700',
        description: 'Fix vereinbarter Gesamtpreis'
      },
      time_based: {
        label: 'Angebot nach Aufwand',
        icon: '⏰',
        color: 'bg-blue-100 text-blue-700',
        description: 'Abrechnung nach tatsächlicher Arbeitszeit'
      },
      framework_agreement: {
        label: 'Rahmenangebot',
        icon: '📋',
        color: 'bg-purple-100 text-purple-700',
        description: 'Längerfristige Konditionen'
      }
    };
    return configs[quoteType] || configs.fixed_price;
  };

  const isExpired = (validUntil: Date) => {
    try {
      return new Date() > new Date(validUntil);
    } catch (error) {
      console.error('Error checking expiration:', error);
      return false;
    }
  };

  const canAcceptQuote = (quote: Quote) => {
    try {
      return quote.status === 'sent' && !isExpired(quote.valid_until);
    } catch (error) {
      console.error('Error checking if quote can be accepted:', error);
      return false;
    }
  };

  const handleAccept = async (quoteId: string) => {
    try {
      console.log('Accepting quote:', quoteId);
      
      const response = await fetch(`http://localhost:3001/api/quotes/${quoteId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'accepted' }),
      });

      if (response.ok) {
        // Lade die Angebote neu nach der Änderung
        await loadQuotes();
        alert('Angebot wurde angenommen!');
      } else {
        throw new Error('Fehler beim Annehmen des Angebots');
      }
    } catch (error) {
      console.error('Error accepting quote:', error);
      alert('Fehler beim Annehmen des Angebots');
    }
  };

  const handleDecline = async (quoteId: string) => {
    try {
      console.log('Declining quote:', quoteId);
      
      const response = await fetch(`http://localhost:3001/api/quotes/${quoteId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'declined' }),
      });

      if (response.ok) {
        // Lade die Angebote neu nach der Änderung
        await loadQuotes();
        alert('Angebot wurde abgelehnt!');
      } else {
        throw new Error('Fehler beim Ablehnen des Angebots');
      }
    } catch (error) {
      console.error('Error declining quote:', error);
      alert('Fehler beim Ablehnen des Angebots');
    }
  };

  const handleDownloadPDF = (quote: Quote) => {
    try {
      console.log('Downloading PDF for quote:', quote.quote_number);
      
      // Simuliere PDF-Download
      const pdfContent = `Angebot ${quote.quote_number}
Erstellt am: ${format(new Date(quote.created_at), 'dd.MM.yyyy')}
Gültig bis: ${format(new Date(quote.valid_until), 'dd.MM.yyyy')}

Positionen:
${quote.items.map(item =>
  `${item.quantity}x ${item.description} - ${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(item.unit_price)}`
).join('\n')}

Gesamtbetrag: ${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(quote.total)}
      `;
      
      // Erstelle Blob und Download-Link
      const blob = new Blob([pdfContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Angebot_${quote.quote_number}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Fehler beim Herunterladen der PDF');
    }
  };

  // NEU: Signature-Handler
  const handleSignQuote = (quote: Quote) => {
    setQuoteToSign(quote);
    setSignatureModalOpen(true);
  };

  const handleSignatureSubmit = async (signatureData: {
    image: string;
    signerName: string;
    signatureText: string;
  }) => {
    if (!quoteToSign) return;

    setSigning(true);
    try {
      console.log('📝 Submitting signature for quote:', quoteToSign._id);
      console.log('👤 Signer:', signatureData.signerName);
      console.log('📝 Signature text:', signatureData.signatureText);

      console.log('📋 Using quote ID for signature:', quoteToSign._id);
      console.log('📋 Quote number:', quoteToSign.quote_number);
      
      const response = await fetch(`http://localhost:3001/api/quotes/${quoteToSign._id}/sign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          signature: {
            image: signatureData.image,
            signer_name: signatureData.signerName,
            signature_text: signatureData.signatureText,
            signed_at: new Date().toISOString(),
            ip_address: await getClientIP(),
            user_agent: navigator.userAgent
          }
        }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Quote signed successfully:', result);
        
        // Lade die Angebote neu
        await loadQuotes();
        
        alert('Angebot erfolgreich unterschrieben und an die Werkstatt gesendet!');
      } else {
        throw new Error('Fehler beim Signieren des Angebots');
      }
    } catch (error) {
      console.error('❌ Error signing quote:', error);
      alert('Fehler beim Signieren des Angebots');
    } finally {
      setSigning(false);
      setQuoteToSign(null);
    }
  };

  const getClientIP = async (): Promise<string> => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip || 'Unknown';
    } catch (error) {
      console.warn('Could not get client IP:', error);
      return 'Unknown';
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lädt Angebote...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="text-center py-12 bg-white rounded-xl shadow-md">
        <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Fehler beim Laden</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={loadQuotes}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Erneut versuchen
        </button>
      </div>
    );
  }

  // Main Content
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Meine Angebote</h1>
        <p className="text-gray-600 mt-1">Alle Kostenvoranschläge und Angebote der Werkstatt</p>
      </div>

      {quotes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Angebote</h3>
          <p className="text-gray-600">Sie haben noch keine Angebote erhalten</p>
        </div>
      ) : (
        <div className="space-y-4">
          {quotes.map((quote) => {
            try {
              const statusConfig = getStatusConfig(quote.status);
              const StatusIcon = statusConfig.icon;
              const expired = isExpired(quote.valid_until);
              
              return (
                <div
                  key={quote._id}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            Angebot {quote.quote_number}
                          </h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${statusConfig.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {statusConfig.label}
                          </span>
                          {expired && quote.status === 'sent' && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                              Abgelaufen
                            </span>
                          )}
                        </div>
                        
                        {/* Angebotstyp */}
                        {(() => {
                          const typeConfig = getQuoteTypeConfig(quote.quote_type);
                          return (
                            <div className="mb-2">
                              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${typeConfig.color}`}>
                                <span>{typeConfig.icon}</span>
                                {typeConfig.label}
                              </span>
                            </div>
                          );
                        })()}
                        
                        {/* Fahrzeuginformation */}
                        {quote.vehicle_id ? (
                          <div className="mb-2">
                            <p className="text-sm font-medium text-blue-600">
                              🚗 {quote.vehicle_id.make} {quote.vehicle_id.vehicleModel} ({quote.vehicle_id.license_plate})
                            </p>
                          </div>
                        ) : (
                          <div className="mb-2">
                            <p className="text-sm font-medium text-gray-600">
                              📋 Individuelles Angebot (Fahrzeugübergreifend)
                            </p>
                          </div>
                        )}
                        
                        <p className="text-sm text-gray-600">
                          Erstellt am {format(new Date(quote.created_at), 'dd.MM.yyyy')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">
                          {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(quote.total)}
                        </p>
                        <p className="text-sm text-gray-500">
                          Gültig bis: {format(new Date(quote.valid_until), 'dd.MM.yyyy')}
                        </p>
                      </div>
                    </div>

                    {/* Items preview */}
                    {quote.items && quote.items.length > 0 && (
                      <div className="mb-4 bg-gray-50 rounded-lg p-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Positionen:</p>
                        {quote.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-gray-700">
                              {item.quantity}x {item.description}
                            </span>
                            <span className="font-medium text-gray-900">
                              {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(
                                item.quantity * item.unit_price * (1 + item.tax_rate / 100)
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {quote.notes && (
                      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Hinweis:</strong> {quote.notes}
                        </p>
                      </div>
                    )}

                    {/* NEU: Eigene Signature-Anzeige */}
                    {quote.status === 'signed' && quote.signature && (
                      <div className="mb-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                          <Pen className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-semibold text-purple-800">Ihre digitale Unterschrift</span>
                        </div>
                        
                        {/* Unterschrift-Bild anzeigen */}
                        <div className="mb-3">
                          <div className="bg-white border border-purple-200 rounded-lg p-3 inline-block">
                            <img
                              src={quote.signature.image}
                              alt="Ihre digitale Unterschrift"
                              className="max-h-16 max-w-full object-contain"
                              style={{
                                maxWidth: '250px',
                                filter: 'contrast(1.2) brightness(0.9)'
                              }}
                            />
                          </div>
                        </div>
                        
                        <div className="text-sm text-purple-700">
                          <p><strong>Unterschrieben am:</strong> {format(new Date(quote.signature.signed_at), 'dd.MM.yyyy HH:mm')}</p>
                          {quote.signature.signature_text && (
                            <p className="mt-1 italic">"{quote.signature.signature_text}"</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => setSelectedQuote(quote)}
                        className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium flex items-center justify-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        Ansehen
                      </button>
                      <button
                        onClick={() => handleDownloadPDF(quote)}
                        className="px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        PDF
                      </button>
                      
                      {canAcceptQuote(quote) && (
                        <>
                          <button
                            onClick={() => handleSignQuote(quote)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                          >
                            <Pen className="w-4 h-4" />
                            Annehmen & Unterschreiben
                          </button>
                          <button
                            onClick={() => handleDecline(quote._id)}
                            className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
                          >
                            Ablehnen
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            } catch (error) {
              console.error('Error rendering quote:', error);
              return (
                <div key={quote._id} className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800">Fehler beim Anzeigen des Angebots</p>
                </div>
              );
            }
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedQuote && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedQuote(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">
                Angebot {selectedQuote.quote_number}
              </h2>
              <button
                onClick={() => setSelectedQuote(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl text-gray-500">×</span>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Angebotsnummer</p>
                  <p className="font-mono font-semibold text-gray-900">{selectedQuote.quote_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusConfig(selectedQuote.status).color}`}>
                    {getStatusConfig(selectedQuote.status).label}
                  </span>
                </div>
                
                {/* Angebotstyp im Detail-Modal */}
                <div>
                  <p className="text-sm text-gray-500 mb-1">Angebotstyp</p>
                  {(() => {
                    const typeConfig = getQuoteTypeConfig(selectedQuote.quote_type);
                    return (
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${typeConfig.color}`}>
                          <span>{typeConfig.icon}</span>
                          {typeConfig.label}
                        </span>
                      </div>
                    );
                  })()}
                </div>
                
                {/* Fahrzeuginformation im Detail-Modal */}
                <div>
                  <p className="text-sm text-gray-500 mb-1">Fahrzeug</p>
                  {selectedQuote.vehicle_id ? (
                    <p className="font-semibold text-blue-600">
                      🚗 {selectedQuote.vehicle_id.make} {selectedQuote.vehicle_id.vehicleModel} ({selectedQuote.vehicle_id.license_plate})
                    </p>
                  ) : (
                    <p className="font-semibold text-gray-600">
                      📋 Individuelles Angebot (Fahrzeugübergreifend)
                    </p>
                  )}
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 mb-1">Erstellt am</p>
                  <p className="font-semibold text-gray-900">{format(new Date(selectedQuote.created_at), 'dd.MM.yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Gültig bis</p>
                  <p className="font-semibold text-gray-900">{format(new Date(selectedQuote.valid_until), 'dd.MM.yyyy')}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-900 mb-4">Positionen</h3>
                <div className="space-y-3">
                  {selectedQuote.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start pb-3 border-b border-gray-100 last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.description}</p>
                        <p className="text-sm text-gray-500">
                          {item.quantity} × {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(item.unit_price)}
                          {' '}+ {item.tax_rate}% MwSt.
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(
                          item.quantity * item.unit_price * (1 + item.tax_rate / 100)
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Gesamtbetrag (inkl. MwSt.)</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedQuote.total)}
                  </span>
                </div>
              </div>

              {selectedQuote.notes && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-gray-900 mb-1">Hinweise:</p>
                  <p className="text-sm text-gray-700">{selectedQuote.notes}</p>
                </div>
              )}

              {/* NEU: Signature-Anzeige im Detail-Modal */}
              {selectedQuote.status === 'signed' && selectedQuote.signature && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Pen className="w-5 h-5 text-purple-600" />
                    <h3 className="text-lg font-semibold text-purple-800">Ihre digitale Unterschrift</h3>
                  </div>
                  
                  {/* Unterschrift-Bild anzeigen */}
                  <div className="mb-4">
                    <div className="bg-white border border-purple-200 rounded-lg p-4 inline-block">
                      <img
                        src={selectedQuote.signature.image}
                        alt="Ihre digitale Unterschrift"
                        className="max-h-24 max-w-full object-contain"
                        style={{
                          maxWidth: '400px',
                          filter: 'contrast(1.2) brightness(0.9)'
                        }}
                      />
                    </div>
                  </div>
                  
                  <div className="text-sm text-purple-700 space-y-1">
                    <p><strong>Unterschrieben von:</strong> {selectedQuote.signature.signer_name}</p>
                    <p><strong>Datum:</strong> {format(new Date(selectedQuote.signature.signed_at), 'dd.MM.yyyy HH:mm')}</p>
                    {selectedQuote.signature.signature_text && (
                      <p className="mt-2 italic">"{selectedQuote.signature.signature_text}"</p>
                    )}
                    {selectedQuote.signature.ip_address && (
                      <p className="text-xs text-purple-600 mt-2">IP-Adresse: {selectedQuote.signature.ip_address}</p>
                    )}
                  </div>
                </div>
              )}

              {/* NEU: Typspezifische Details */}
              {selectedQuote.quote_type === 'fixed_price' && selectedQuote.fixed_price_details && (
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="font-semibold text-gray-900 mb-4">💰 Pauschalangebot Details</h3>
                  
                  {selectedQuote.fixed_price_details.scope_of_work && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-900 mb-2">Leistungsumfang:</p>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                        {selectedQuote.fixed_price_details.scope_of_work}
                      </p>
                    </div>
                  )}

                  {selectedQuote.fixed_price_details.inclusions && selectedQuote.fixed_price_details.inclusions.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-900 mb-2">✅ Inklusive Leistungen:</p>
                      <ul className="text-sm text-gray-700 space-y-1">
                        {selectedQuote.fixed_price_details.inclusions
                          .filter(inclusion => inclusion.trim())
                          .map((inclusion, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-green-500 mt-1">•</span>
                              <span>{inclusion}</span>
                            </li>
                          ))
                        }
                      </ul>
                    </div>
                  )}

                  {selectedQuote.fixed_price_details.exclusions && selectedQuote.fixed_price_details.exclusions.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-900 mb-2">❌ Exklusive Leistungen:</p>
                      <ul className="text-sm text-gray-700 space-y-1">
                        {selectedQuote.fixed_price_details.exclusions
                          .filter(exclusion => exclusion.trim())
                          .map((exclusion, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-red-500 mt-1">•</span>
                              <span>{exclusion}</span>
                            </li>
                          ))
                        }
                      </ul>
                    </div>
                  )}

                  {selectedQuote.fixed_price_details.warranty_months && selectedQuote.fixed_price_details.warranty_months > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-2">🛡️ Garantie:</p>
                      <p className="text-sm text-gray-700">
                        {selectedQuote.fixed_price_details.warranty_months} Monate
                      </p>
                    </div>
                  )}
                </div>
              )}

              {selectedQuote.quote_type === 'time_based' && selectedQuote.time_based_details && (
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="font-semibold text-gray-900 mb-4">⏰ Aufwand-basierte Details</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Stundensatz:</p>
                      <p className="text-sm text-gray-700">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedQuote.time_based_details.hourly_rate || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Tagessatz:</p>
                      <p className="text-sm text-gray-700">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedQuote.time_based_details.daily_rate || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Geschätzte Arbeitszeit:</p>
                      <p className="text-sm text-gray-700">
                        {selectedQuote.time_based_details.estimated_hours || 0}h
                        {(selectedQuote.time_based_details.estimated_days || 0) > 0 && ` (${selectedQuote.time_based_details.estimated_days} Tag${(selectedQuote.time_based_details.estimated_days || 0) > 1 ? 'e' : ''})`}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Überstundensatz:</p>
                      <p className="text-sm text-gray-700">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedQuote.time_based_details.overtime_rate || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Fahrtkosten:</p>
                      <p className="text-sm text-gray-700">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedQuote.time_based_details.travel_expenses || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Materialaufschlag:</p>
                      <p className="text-sm text-gray-700">
                        {selectedQuote.time_based_details.material_markup || 0}%
                      </p>
                    </div>
                  </div>

                  {selectedQuote.time_based_details.warranty_months && selectedQuote.time_based_details.warranty_months > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-2">🛡️ Garantie:</p>
                      <p className="text-sm text-gray-700">
                        {selectedQuote.time_based_details.warranty_months} Monate
                      </p>
                    </div>
                  )}
                </div>
              )}

              {selectedQuote.quote_type === 'framework_agreement' && selectedQuote.framework_agreement_details && (
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="font-semibold text-gray-900 mb-4">📋 Rahmenvertrag Details</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Vertragslaufzeit:</p>
                      <p className="text-sm text-gray-700">
                        {selectedQuote.framework_agreement_details.contract_duration_months} Monate
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">Abrechnungszyklus:</p>
                      <p className="text-sm text-gray-700">
                        {selectedQuote.framework_agreement_details.billing_cycle === 'monthly' ? 'Monatlich' :
                         selectedQuote.framework_agreement_details.billing_cycle === 'quarterly' ? 'Vierteljährlich' : 'Jährlich'}
                      </p>
                    </div>
                  </div>

                  {selectedQuote.framework_agreement_details.discount_tiers && selectedQuote.framework_agreement_details.discount_tiers.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-900 mb-2">💰 Rabattstaffelungen:</p>
                      <ul className="text-sm text-gray-700 space-y-1">
                        {selectedQuote.framework_agreement_details.discount_tiers.map((tier, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <span>Ab {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(tier.min_amount)}:</span>
                            <span className="font-semibold text-green-600">{tier.discount_percentage}% Rabatt</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedQuote.framework_agreement_details.service_catalog && selectedQuote.framework_agreement_details.service_catalog.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-900 mb-2">🔧 Leistungskatalog:</p>
                      <ul className="text-sm text-gray-700 space-y-2">
                        {selectedQuote.framework_agreement_details.service_catalog.map((service, idx) => (
                          <li key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                            <span>{service.service_name}</span>
                            <span className="font-semibold">
                              {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(service.base_rate)}
                              /{service.unit}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">Automatische Rabattanwendung:</span>
                    <span className={`text-sm ${selectedQuote.framework_agreement_details.auto_apply_discounts ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedQuote.framework_agreement_details.auto_apply_discounts ? '✅ Aktiviert' : '❌ Deaktiviert'}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleDownloadPDF(selectedQuote)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  PDF herunterladen
                </button>
                {canAcceptQuote(selectedQuote) && (
                  <>
                    <button
                      onClick={() => {
                        handleSignQuote(selectedQuote);
                        setSelectedQuote(null);
                      }}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                    >
                      <Pen className="w-4 h-4" />
                      Annehmen & Unterschreiben
                    </button>
                    <button
                      onClick={() => {
                        handleDecline(selectedQuote._id);
                        setSelectedQuote(null);
                      }}
                      className="px-6 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
                    >
                      Ablehnen
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NEU: Signature Modal */}
      {signatureModalOpen && quoteToSign && (
        <SignatureModal
          isOpen={signatureModalOpen}
          onClose={() => {
            setSignatureModalOpen(false);
            setQuoteToSign(null);
          }}
          onSign={handleSignatureSubmit}
          quoteNumber={quoteToSign.quote_number}
          customerName={`${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.email || 'Kunde'}
          total={quoteToSign.total}
        />
      )}
    </div>
  );
};

export default MyQuotes;