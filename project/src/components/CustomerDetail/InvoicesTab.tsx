import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import InvoiceFormModal from './InvoiceFormModal';
import api from '../../lib/api';

const InvoicesTab: React.FC<{ customerId: string }> = ({ customerId }) => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const loadInvoices = () => {
    setLoading(true);
    api.getCustomerInvoices(customerId)
      .then(setInvoices)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInvoices();
  }, [customerId]);

  const handleSuccess = () => {
    loadInvoices();
    setSelectedInvoice(null);
  };

  const handleEdit = (invoice: any) => {
    setSelectedInvoice(invoice);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedInvoice(null);
  };

  if (loading) return <div className="text-center py-8">Lädt...</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Rechnungen</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Neue Rechnung
        </button>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Noch keine Rechnungen erstellt</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => (
            <div
              key={invoice._id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleEdit(invoice)}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">Rechnung {invoice.invoice_number}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                    {invoice.status === 'overdue' && (
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.total)}
                  </p>
                  {invoice.remaining_amount > 0 && invoice.status !== 'paid' && (
                    <p className="text-sm text-red-600">
                      Offen: {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.remaining_amount)}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Rechnungsdatum</p>
                  <p className="font-medium">{format(new Date(invoice.issue_date), 'dd.MM.yyyy')}</p>
                </div>
                <div>
                  <p className="text-gray-500">Fällig am</p>
                  <p className={`font-medium ${
                    new Date(invoice.due_date) < new Date() && invoice.status !== 'paid' 
                      ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {format(new Date(invoice.due_date), 'dd.MM.yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Bezahlt</p>
                  <p className="font-medium">
                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(invoice.paid_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Zahlungsart</p>
                  <p className="font-medium">{invoice.payments?.[0]?.method || '-'}</p>
                </div>
              </div>

              {invoice.payments?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm font-medium text-gray-700 mb-2">Zahlungen:</p>
                  {invoice.payments.map((payment: any, idx: number) => (
                    <div key={idx} className="text-sm text-gray-600 flex justify-between">
                      <span>{format(new Date(payment.date), 'dd.MM.yyyy')} - {payment.method}</span>
                      <span className="font-medium">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(payment.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <InvoiceFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        customerId={customerId}
        onSuccess={handleSuccess}
        invoice={selectedInvoice}
      />
    </div>
  );
};

export default InvoicesTab;