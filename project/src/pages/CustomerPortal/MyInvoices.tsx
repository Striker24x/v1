import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Receipt, Download, Eye, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { format, isAfter } from 'date-fns';

interface Invoice {
  _id: string;
  invoice_number: string;
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue';
  total: number;
  paid_amount: number;
  remaining_amount: number;
  issue_date: Date;
  due_date: Date;
  items: Array<{
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate: number;
  }>;
  payments?: Array<{
    amount: number;
    date: Date;
    method: string;
  }>;
  notes?: string;
  created_at: Date;
}

const MyInvoices = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    loadInvoices();
  }, [user]);

  const loadInvoices = async () => {
    try {
      console.log('🔄 MyInvoices: Starting to load invoices...');
      console.log('👤 MyInvoices: User object:', user);
      
      // Für Kunden: customer_id verwenden, für andere: user.id
      const customerId = user?.customer_id || user?.id;
      
      if (!customerId) {
        console.log('❌ MyInvoices: No customer ID available');
        console.log('👤 MyInvoices: User role:', user?.role);
        console.log('🔑 MyInvoices: Available IDs:', {
          customer_id: user?.customer_id,
          user_id: user?.id
        });
        setInvoices([]);
        setLoading(false);
        return;
      }

      console.log('🔍 MyInvoices: Loading invoices for customer:', customerId);
      console.log('👤 MyInvoices: User role:', user?.role);
      
      // Echte API-Aufrufe für Rechnungen
      const apiUrl = `http://localhost:3001/api/invoices/customer/${customerId}`;
      console.log('🌐 MyInvoices: API URL:', apiUrl);
      
      const response = await fetch(apiUrl);
      console.log('📡 MyInvoices: API Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ MyInvoices: API Error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const invoicesData = await response.json();
      console.log('📋 MyInvoices: Raw invoices data from API:', invoicesData);
      console.log('📊 MyInvoices: Number of invoices received:', invoicesData.length);
      
      // Transformiere die Daten für die UI
      const transformedInvoices = invoicesData.map((invoice: any) => {
        console.log('🔄 MyInvoices: Transforming invoice:', invoice._id);
        return {
          _id: invoice._id,
          invoice_number: invoice.invoice_number || invoice._id.substring(0, 8).toUpperCase(),
          status: invoice.status || 'sent',
          total: invoice.total || 0,
          paid_amount: invoice.paid_amount || 0,
          remaining_amount: invoice.remaining_amount || (invoice.total - (invoice.paid_amount || 0)),
          issue_date: new Date(invoice.issue_date || invoice.created_at),
          due_date: new Date(invoice.due_date || invoice.issue_date || invoice.created_at),
          items: invoice.items || [],
          payments: invoice.payments || [],
          notes: invoice.notes || '',
          created_at: new Date(invoice.created_at)
        };
      });
      
      console.log('✅ MyInvoices: Transformed invoices:', transformedInvoices);
      setInvoices(transformedInvoices);
      setLoading(false);
    } catch (error) {
      console.error('❌ MyInvoices: Error loading invoices:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      console.error('❌ MyInvoices: Error details:', errorMessage);
      setInvoices([]);
      setLoading(false);
    }
  };

  const getStatusConfig = (status: string, dueDate: Date) => {
    const isOverdue = isAfter(new Date(), new Date(dueDate));
    
    if (status === 'paid') {
      return {
        label: 'Bezahlt',
        icon: CheckCircle,
        color: 'bg-green-100 text-green-700',
        iconColor: 'text-green-500'
      };
    }
    
    if (isOverdue && status !== 'paid') {
      return {
        label: 'Überfällig',
        icon: AlertCircle,
        color: 'bg-red-100 text-red-700',
        iconColor: 'text-red-500'
      };
    }
    
    const configs: any = {
      draft: { label: 'Entwurf', icon: Receipt, color: 'bg-gray-100 text-gray-700', iconColor: 'text-gray-500' },
      sent: { label: 'Offen', icon: Clock, color: 'bg-blue-100 text-blue-700', iconColor: 'text-blue-500' },
      partial: { label: 'Teilweise bezahlt', icon: Clock, color: 'bg-yellow-100 text-yellow-700', iconColor: 'text-yellow-500' }
    };
    
    return configs[status] || configs.sent;
  };

  const handleDownloadPDF = (invoice: Invoice) => {
    const pdfContent = `Rechnung ${invoice.invoice_number}
Rechnungsdatum: ${format(new Date(invoice.issue_date), 'dd.MM.yyyy')}
Fällig am: ${format(new Date(invoice.due_date), 'dd.MM.yyyy')}

Positionen:
${invoice.items.map(item => 
  `${item.quantity}x ${item.description} - ${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(item.unit_price)}`
).join('\n')}

Gesamtbetrag: ${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.total)}
Bezahlt: ${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.paid_amount)}
Offen: ${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.remaining_amount)}`;
    
    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rechnung_${invoice.invoice_number}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lädt Rechnungen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Meine Rechnungen</h1>
        <p className="text-gray-600 mt-1">Übersicht Ihrer Rechnungen und Zahlungen</p>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <Receipt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Rechnungen</h3>
          <p className="text-gray-600">Sie haben noch keine Rechnungen</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => {
            const statusConfig = getStatusConfig(invoice.status, invoice.due_date);
            const StatusIcon = statusConfig.icon;
            
            return (
              <div
                key={invoice._id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          Rechnung {invoice.invoice_number}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${statusConfig.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Rechnungsdatum: {format(new Date(invoice.issue_date), 'dd.MM.yyyy')}
                      </p>
                      {invoice.status !== 'paid' && (
                        <p className={`text-sm font-medium ${
                          isAfter(new Date(), new Date(invoice.due_date)) ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          Fällig am: {format(new Date(invoice.due_date), 'dd.MM.yyyy')}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.total)}
                      </p>
                      {invoice.remaining_amount > 0 && (
                        <p className="text-sm text-red-600 font-medium">
                          Offen: {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.remaining_amount)}
                        </p>
                      )}
                      {invoice.status === 'paid' && (
                        <p className="text-sm text-green-600 font-medium flex items-center gap-1 justify-end">
                          <CheckCircle className="w-4 h-4" />
                          Vollständig bezahlt
                        </p>
                      )}
                    </div>
                  </div>

                  {invoice.payments && invoice.payments.length > 0 && (
                    <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-sm font-semibold text-green-900 mb-2">Zahlungen:</p>
                      {invoice.payments.map((payment, idx) => (
                        <div key={idx} className="flex justify-between text-sm text-green-800">
                          <span>{format(new Date(payment.date), 'dd.MM.yyyy')} - {payment.method}</span>
                          <span className="font-medium">
                            {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(payment.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => setSelectedInvoice(invoice)}
                      className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Details
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(invoice)}
                      className="px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      PDF
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedInvoice && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedInvoice(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">
                Rechnung {selectedInvoice.invoice_number}
              </h2>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl text-gray-500">×</span>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Rechnungsnummer</p>
                  <p className="font-mono font-semibold text-gray-900">{selectedInvoice.invoice_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusConfig(selectedInvoice.status, selectedInvoice.due_date).color}`}>
                    {getStatusConfig(selectedInvoice.status, selectedInvoice.due_date).label}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Rechnungsdatum</p>
                  <p className="font-semibold text-gray-900">{format(new Date(selectedInvoice.issue_date), 'dd.MM.yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Fällig am</p>
                  <p className="font-semibold text-gray-900">{format(new Date(selectedInvoice.due_date), 'dd.MM.yyyy')}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-900 mb-4">Positionen</h3>
                <div className="space-y-3">
                  {selectedInvoice.items.map((item, idx) => (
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

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between items-center text-lg">
                  <span className="font-semibold text-gray-900">Gesamtbetrag</span>
                  <span className="font-bold text-gray-900">
                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedInvoice.total)}
                  </span>
                </div>
                {selectedInvoice.paid_amount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Bereits bezahlt</span>
                    <span className="font-medium text-green-600">
                      - {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedInvoice.paid_amount)}
                    </span>
                  </div>
                )}
                {selectedInvoice.remaining_amount > 0 && (
                  <div className="flex justify-between items-center text-lg pt-2 border-t border-gray-200">
                    <span className="font-semibold text-gray-900">Noch offen</span>
                    <span className="font-bold text-red-600">
                      {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedInvoice.remaining_amount)}
                    </span>
                  </div>
                )}
              </div>

              {selectedInvoice.payments && selectedInvoice.payments.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-green-900 mb-2">Zahlungshistorie:</p>
                  {selectedInvoice.payments.map((payment, idx) => (
                    <div key={idx} className="flex justify-between text-sm text-green-800">
                      <span>{format(new Date(payment.date), 'dd.MM.yyyy')} - {payment.method}</span>
                      <span className="font-medium">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(payment.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleDownloadPDF(selectedInvoice)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  PDF herunterladen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyInvoices;