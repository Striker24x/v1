import React, { useState, useEffect } from 'react';
import { Truck, Package, CheckCircle, Clock, AlertTriangle, Plus, Search, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface DeliveryItem {
  id: string;
  product_name: string;
  part_number?: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_cost?: number;
  total_cost?: number;
  condition_notes?: string;
}

interface Delivery {
  id: string;
  delivery_number: string;
  supplier: string;
  order_reference?: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'partial' | 'cancelled';
  delivery_date?: string;
  received_date?: string;
  total_items: number;
  received_items: number;
  notes?: string;
  created_at: string;
  received_by?: {
    first_name: string;
    last_name: string;
  };
  delivery_items?: DeliveryItem[];
}

const Deliveries = () => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showNewDelivery, setShowNewDelivery] = useState(false);

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const { data, error } = await supabase
        .from('deliveries')
        .select(`
          *,
          received_by:users(first_name, last_name),
          delivery_items(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDeliveries(data || []);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      toast.error('Fehler beim Laden der Lieferungen');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_transit':
        return <Truck className="w-5 h-5 text-blue-500" />;
      case 'partial':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'cancelled':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'in_transit':
        return 'bg-blue-100 text-blue-800';
      case 'partial':
        return 'bg-orange-100 text-orange-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    const statusTexts = {
      pending: 'Ausstehend',
      in_transit: 'Unterwegs',
      delivered: 'Geliefert',
      partial: 'Teillieferung',
      cancelled: 'Storniert'
    };
    return statusTexts[status] || status;
  };

  const filteredDeliveries = deliveries.filter(delivery => {
    const matchesSearch = delivery.delivery_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         delivery.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         delivery.order_reference?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === 'all' || delivery.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  const getCompletionPercentage = (delivery: Delivery) => {
    if (delivery.total_items === 0) return 0;
    return Math.round((delivery.received_items / delivery.total_items) * 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lieferungen werden geladen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lieferungsverwaltung</h1>
          <p className="text-gray-600 mt-2">Verwalten Sie eingehende Lieferungen und Wareneingänge</p>
        </div>
        <button 
          onClick={() => setShowNewDelivery(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Neue Lieferung</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Package className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-blue-600 font-medium">Gesamt</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{deliveries.length}</h3>
          <p className="text-gray-600 text-sm">Lieferungen</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 text-orange-600" />
            <span className="text-sm text-orange-600 font-medium">Ausstehend</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {deliveries.filter(d => d.status === 'pending' || d.status === 'in_transit').length}
          </h3>
          <p className="text-gray-600 text-sm">Erwartet</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-600 font-medium">Heute</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {deliveries.filter(d => 
              d.received_date && 
              new Date(d.received_date).toDateString() === new Date().toDateString()
            ).length}
          </h3>
          <p className="text-gray-600 text-sm">Eingegangen</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <span className="text-sm text-red-600 font-medium">Teillieferungen</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {deliveries.filter(d => d.status === 'partial').length}
          </h3>
          <p className="text-gray-600 text-sm">Unvollständig</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Lieferungen suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Alle Status</option>
              <option value="pending">Ausstehend</option>
              <option value="in_transit">Unterwegs</option>
              <option value="delivered">Geliefert</option>
              <option value="partial">Teillieferung</option>
              <option value="cancelled">Storniert</option>
            </select>
          </div>
        </div>
      </div>

      {/* Deliveries List */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Lieferungen ({filteredDeliveries.length})</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredDeliveries.map((delivery) => (
            <div key={delivery.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(delivery.status)}
                  <div>
                    <h3 className="font-semibold text-gray-900">{delivery.delivery_number}</h3>
                    <p className="text-sm text-gray-600">Lieferant: {delivery.supplier}</p>
                    {delivery.order_reference && (
                      <p className="text-sm text-gray-500">Bestellreferenz: {delivery.order_reference}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(delivery.status)}`}>
                    {getStatusText(delivery.status)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <span className="text-sm font-medium text-gray-700">Lieferdatum:</span>
                  <p className="text-sm text-gray-600">
                    {delivery.delivery_date 
                      ? new Date(delivery.delivery_date).toLocaleDateString('de-DE')
                      : 'Nicht festgelegt'
                    }
                  </p>
                </div>
                
                {delivery.received_date && (
                  <div>
                    <span className="text-sm font-medium text-gray-700">Eingegangen:</span>
                    <p className="text-sm text-gray-600">
                      {new Date(delivery.received_date).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                )}

                {delivery.received_by && (
                  <div>
                    <span className="text-sm font-medium text-gray-700">Angenommen von:</span>
                    <p className="text-sm text-gray-600 flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {delivery.received_by.first_name} {delivery.received_by.last_name}
                    </p>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Fortschritt:</span>
                  <span className="text-sm text-gray-600">
                    {delivery.received_items} / {delivery.total_items} Artikel ({getCompletionPercentage(delivery)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${getCompletionPercentage(delivery)}%` }}
                  ></div>
                </div>
              </div>

              {/* Delivery Items */}
              {delivery.delivery_items && delivery.delivery_items.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Artikel:</h4>
                  <div className="space-y-2">
                    {delivery.delivery_items.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <div className="flex-1">
                          <span className="text-gray-900">{item.product_name}</span>
                          {item.part_number && (
                            <span className="text-gray-500 ml-2">({item.part_number})</span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-gray-600">
                            {item.quantity_received} / {item.quantity_ordered}
                          </span>
                          {item.unit_cost && (
                            <span className="text-gray-500 ml-2">
                              €{item.unit_cost.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                    {delivery.delivery_items.length > 3 && (
                      <div className="text-sm text-gray-500">
                        +{delivery.delivery_items.length - 3} weitere Artikel
                      </div>
                    )}
                  </div>
                </div>
              )}

              {delivery.notes && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Notizen:</span>
                  <p className="text-sm text-gray-600 mt-1">{delivery.notes}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-4">
                <div className="text-sm text-gray-500">
                  Erstellt: {new Date(delivery.created_at).toLocaleDateString('de-DE')}
                </div>
                <div className="flex space-x-2">
                  <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
                    Details anzeigen
                  </button>
                  {delivery.status !== 'delivered' && delivery.status !== 'cancelled' && (
                    <button className="px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium">
                      Wareneingang
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredDeliveries.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Lieferungen gefunden</h3>
            <p className="text-gray-500">
              {searchTerm || selectedStatus !== 'all'
                ? 'Versuchen Sie andere Suchkriterien.'
                : 'Noch keine Lieferungen erfasst.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Deliveries;