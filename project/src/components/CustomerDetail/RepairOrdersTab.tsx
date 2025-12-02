import React, { useState, useEffect } from 'react';
import { Wrench, Plus } from 'lucide-react';
import { format } from 'date-fns';
import RepairOrderFormModal from './RepairOrderFormModal';
import api from '../../lib/api';

const RepairOrdersTab: React.FC<{ customerId: string }> = ({ customerId }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const loadOrders = () => {
    setLoading(true);
    api.getCustomerRepairOrders(customerId)
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [customerId]);

  const handleSuccess = () => {
    loadOrders();
    setSelectedOrder(null);
  };

  const handleEdit = (order: any) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  if (loading) return <div className="text-center py-8">Lädt...</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'waiting_parts': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Aufträge & Reparaturen</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Neuer Auftrag
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Noch keine Aufträge vorhanden</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleEdit(order)}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{order.title}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{order.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Auftragsnr.</p>
                  <p className="font-mono font-medium">{order.order_number}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Erstellt</p>
                  <p className="font-medium">{format(new Date(order.createdAt), 'dd.MM.yyyy')}</p>
                </div>
                <div>
                  <p className="text-gray-500">Arbeitsstunden</p>
                  <p className="font-medium">{order.labor_hours?.reduce((sum: number, l: any) => sum + l.hours, 0) || 0}h</p>
                </div>
                <div>
                  <p className="text-gray-500">Teile verwendet</p>
                  <p className="font-medium">{order.parts_used?.length || 0}</p>
                </div>
                <div>
                  <p className="text-gray-500">Gesamtkosten</p>
                  <p className="text-lg font-bold text-gray-900">
                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(order.total || 0)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <RepairOrderFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        customerId={customerId}
        onSuccess={handleSuccess}
        order={selectedOrder}
      />
    </div>
  );
};

export default RepairOrdersTab;