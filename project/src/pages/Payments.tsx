import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, CheckCircle, XCircle, Clock, Plus, Search, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface Payment {
  id: string;
  payment_number: string;
  amount: number;
  currency: string;
  payment_method: 'cash' | 'card' | 'bank_transfer' | 'paypal' | 'stripe';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  transaction_id?: string;
  notes?: string;
  processed_at?: string;
  created_at: string;
  customer?: {
    first_name: string;
    last_name: string;
    customer_number: string;
  };
  order?: {
    order_number: string;
  };
  repair_order?: {
    order_number: string;
  };
}

const Payments = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedMethod, setSelectedMethod] = useState('all');
  const [showNewPayment, setShowNewPayment] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select(`
          *,
          customer:customers(first_name, last_name, customer_number),
          order:orders(order_number),
          repair_order:repair_orders(order_number)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayments(data || []);
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Fehler beim Laden der Zahlungen');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
      case 'processing':
        return <Clock className="w-5 h-5 text-orange-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'refunded':
        return 'bg-purple-100 text-purple-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    const statusTexts = {
      pending: 'Ausstehend',
      processing: 'In Bearbeitung',
      completed: 'Abgeschlossen',
      failed: 'Fehlgeschlagen',
      cancelled: 'Storniert',
      refunded: 'Erstattet'
    };
    return statusTexts[status] || status;
  };

  const getMethodText = (method: string) => {
    const methodTexts = {
      cash: 'Bargeld',
      card: 'Karte',
      bank_transfer: 'Überweisung',
      paypal: 'PayPal',
      stripe: 'Stripe'
    };
    return methodTexts[method] || method;
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.payment_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.customer?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.customer?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.transaction_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === 'all' || payment.status === selectedStatus;
    const matchesMethod = selectedMethod === 'all' || payment.payment_method === selectedMethod;
    
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const getTotalAmount = () => {
    return payments
      .filter(p => p.status === 'completed')
      .reduce((total, payment) => total + payment.amount, 0);
  };

  const getPendingAmount = () => {
    return payments
      .filter(p => p.status === 'pending' || p.status === 'processing')
      .reduce((total, payment) => total + payment.amount, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Zahlungen werden geladen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Zahlungsverwaltung</h1>
          <p className="text-gray-600 mt-2">Verwalten Sie alle Zahlungen und Transaktionen</p>
        </div>
        <button 
          onClick={() => setShowNewPayment(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Neue Zahlung</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-600 font-medium">Gesamt</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">€{getTotalAmount().toFixed(2)}</h3>
          <p className="text-gray-600 text-sm">Eingegangen</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 text-orange-600" />
            <span className="text-sm text-orange-600 font-medium">Ausstehend</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">€{getPendingAmount().toFixed(2)}</h3>
          <p className="text-gray-600 text-sm">In Bearbeitung</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-blue-600 font-medium">Heute</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {payments.filter(p => 
              new Date(p.created_at).toDateString() === new Date().toDateString() && 
              p.status === 'completed'
            ).length}
          </h3>
          <p className="text-gray-600 text-sm">Zahlungen</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <CreditCard className="w-8 h-8 text-purple-600" />
            <span className="text-sm text-purple-600 font-medium">Karte</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {payments.filter(p => p.payment_method === 'card' && p.status === 'completed').length}
          </h3>
          <p className="text-gray-600 text-sm">Kartenzahlungen</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Zahlungen suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Alle Status</option>
            <option value="pending">Ausstehend</option>
            <option value="processing">In Bearbeitung</option>
            <option value="completed">Abgeschlossen</option>
            <option value="failed">Fehlgeschlagen</option>
            <option value="cancelled">Storniert</option>
            <option value="refunded">Erstattet</option>
          </select>

          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Alle Methoden</option>
            <option value="cash">Bargeld</option>
            <option value="card">Karte</option>
            <option value="bank_transfer">Überweisung</option>
            <option value="paypal">PayPal</option>
            <option value="stripe">Stripe</option>
          </select>

          <button className="flex items-center justify-center px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4 mr-2" />
            Erweiterte Filter
          </button>
        </div>
      </div>

      {/* Payments List */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Zahlungen ({filteredPayments.length})</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredPayments.map((payment) => (
            <div key={payment.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    {getStatusIcon(payment.status)}
                    <h3 className="font-semibold text-gray-900">{payment.payment_number}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(payment.status)}`}>
                      {getStatusText(payment.status)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    {payment.customer && (
                      <div>
                        <span className="font-medium">Kunde:</span> {payment.customer.first_name} {payment.customer.last_name}
                        <span className="text-xs text-gray-500 ml-2">({payment.customer.customer_number})</span>
                      </div>
                    )}
                    <div>
                      <span className="font-medium">Methode:</span> {getMethodText(payment.payment_method)}
                    </div>
                    <div>
                      <span className="font-medium">Datum:</span> {new Date(payment.created_at).toLocaleDateString('de-DE')}
                    </div>
                  </div>

                  {payment.transaction_id && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Transaktions-ID:</span> {payment.transaction_id}
                    </div>
                  )}

                  {payment.notes && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Notizen:</span> {payment.notes}
                    </div>
                  )}

                  {(payment.order || payment.repair_order) && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Bezug:</span> 
                      {payment.order && ` Bestellung ${payment.order.order_number}`}
                      {payment.repair_order && ` Auftrag ${payment.repair_order.order_number}`}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    €{payment.amount.toFixed(2)}
                  </div>
                  <div className="text-sm text-gray-600">
                    {payment.currency}
                  </div>
                  {payment.processed_at && (
                    <div className="text-xs text-gray-500 mt-1">
                      Verarbeitet: {new Date(payment.processed_at).toLocaleString('de-DE')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredPayments.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Zahlungen gefunden</h3>
            <p className="text-gray-500">
              {searchTerm || selectedStatus !== 'all' || selectedMethod !== 'all'
                ? 'Versuchen Sie andere Suchkriterien.'
                : 'Noch keine Zahlungen erfasst.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payments;