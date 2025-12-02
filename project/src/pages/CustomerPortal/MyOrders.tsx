import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { ShoppingCart, Eye, CheckCircle, Clock, AlertCircle, Package, Wrench } from 'lucide-react';
import { format } from 'date-fns';

interface RepairOrder {
  _id: string;
  order_number: string;
  status: 'pending' | 'in_progress' | 'waiting_parts' | 'completed' | 'delivered';
  description: string;
  vehicle: {
    make: string;
    model: string;
    license_plate: string;
  };
  labor_hours: Array<{
    description: string;
    hours: number;
    hourly_rate: number;
  }>;
  parts_used: Array<{
    part_number: string;
    description: string;
    quantity: number;
    unit_price: number;
  }>;
  total: number;
  estimated_completion?: Date;
  actual_completion?: Date;
  created_at: Date;
  updated_at: Date;
}

const MyOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<RepairOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<RepairOrder | null>(null);

  useEffect(() => {
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    try {
      setOrders([
        {
          _id: '1',
          order_number: 'RA-2024-156',
          status: 'in_progress',
          description: 'Bremsenservice komplett',
          vehicle: {
            make: 'BMW',
            model: '320d',
            license_plate: 'B-AB 123'
          },
          labor_hours: [
            { description: 'Bremsen vorne wechseln', hours: 2, hourly_rate: 85 },
            { description: 'Bremsflüssigkeit tauschen', hours: 0.5, hourly_rate: 85 }
          ],
          parts_used: [
            { part_number: 'BP-001', description: 'Bremsbeläge vorne', quantity: 1, unit_price: 120 },
            { part_number: 'BS-002', description: 'Bremsscheiben vorne', quantity: 2, unit_price: 85 }
          ],
          total: 522.48,
          estimated_completion: new Date('2024-11-18'),
          created_at: new Date('2024-11-15'),
          updated_at: new Date('2024-11-15')
        },
        {
          _id: '2',
          order_number: 'RA-2024-142',
          status: 'completed',
          description: 'Inspektion + Ölwechsel',
          vehicle: {
            make: 'VW',
            model: 'Golf GTI',
            license_plate: 'B-XY 789'
          },
          labor_hours: [
            { description: 'Inspektion', hours: 1.5, hourly_rate: 85 }
          ],
          parts_used: [
            { part_number: 'OIL-001', description: 'Motoröl 5W-30', quantity: 5, unit_price: 12 },
            { part_number: 'OF-001', description: 'Ölfilter', quantity: 1, unit_price: 15 }
          ],
          total: 202.65,
          estimated_completion: new Date('2024-11-01'),
          actual_completion: new Date('2024-11-01'),
          created_at: new Date('2024-10-30'),
          updated_at: new Date('2024-11-01')
        }
      ]);
      setLoading(false);
    } catch (error) {
      console.error('Error loading orders:', error);
      setLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    const configs: any = {
      pending: {
        label: 'Ausstehend',
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-700',
        iconColor: 'text-yellow-500',
        progressPercent: 0
      },
      in_progress: {
        label: 'In Arbeit',
        icon: Wrench,
        color: 'bg-blue-100 text-blue-700',
        iconColor: 'text-blue-500',
        progressPercent: 50
      },
      waiting_parts: {
        label: 'Warten auf Teile',
        icon: Package,
        color: 'bg-orange-100 text-orange-700',
        iconColor: 'text-orange-500',
        progressPercent: 40
      },
      completed: {
        label: 'Abgeschlossen',
        icon: CheckCircle,
        color: 'bg-green-100 text-green-700',
        iconColor: 'text-green-500',
        progressPercent: 100
      },
      delivered: {
        label: 'Ausgeliefert',
        icon: CheckCircle,
        color: 'bg-green-100 text-green-700',
        iconColor: 'text-green-500',
        progressPercent: 100
      }
    };
    return configs[status] || configs.pending;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lädt Aufträge...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Meine Aufträge</h1>
        <p className="text-gray-600 mt-1">Verfolgen Sie den Status Ihrer Reparaturaufträge</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Aufträge</h3>
          <p className="text-gray-600">Sie haben aktuell keine Aufträge</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusConfig = getStatusConfig(order.status);
            const StatusIcon = statusConfig.icon;
            
            return (
              <div
                key={order._id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          Auftrag {order.order_number}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${statusConfig.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-gray-700 font-medium mb-1">{order.description}</p>
                      <p className="text-sm text-gray-600">
                        Fahrzeug: {order.vehicle.make} {order.vehicle.model} ({order.vehicle.license_plate})
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(order.total)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Erstellt: {format(new Date(order.created_at), 'dd.MM.yyyy')}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">Fortschritt</span>
                      <span className="text-sm font-semibold text-blue-600">{statusConfig.progressPercent}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${statusConfig.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {order.estimated_completion && order.status !== 'completed' && (
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <Clock className="w-4 h-4 inline mr-1" />
                        <strong>Voraussichtlich fertig:</strong> {format(new Date(order.estimated_completion), 'dd.MM.yyyy')}
                      </p>
                    </div>
                  )}

                  {order.actual_completion && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800">
                        <CheckCircle className="w-4 h-4 inline mr-1" />
                        <strong>Abgeschlossen am:</strong> {format(new Date(order.actual_completion), 'dd.MM.yyyy')}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Details ansehen
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">
                Auftrag {selectedOrder.order_number}
              </h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl text-gray-500">×</span>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Auftragsnummer</p>
                  <p className="font-mono font-semibold text-gray-900">{selectedOrder.order_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusConfig(selectedOrder.status).color}`}>
                    {getStatusConfig(selectedOrder.status).label}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Fahrzeug</p>
                  <p className="font-semibold text-gray-900">
                    {selectedOrder.vehicle.make} {selectedOrder.vehicle.model}
                  </p>
                  <p className="text-sm text-gray-600">{selectedOrder.vehicle.license_plate}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Erstellt am</p>
                  <p className="font-semibold text-gray-900">{format(new Date(selectedOrder.created_at), 'dd.MM.yyyy')}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-900 mb-4">Arbeitsstunden</h3>
                <div className="space-y-3">
                  {selectedOrder.labor_hours.map((labor, idx) => (
                    <div key={idx} className="flex justify-between items-start pb-3 border-b border-gray-100 last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{labor.description}</p>
                        <p className="text-sm text-gray-500">
                          {labor.hours} Std. × {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(labor.hourly_rate)}/Std.
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(labor.hours * labor.hourly_rate)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-900 mb-4">Verwendete Teile</h3>
                <div className="space-y-3">
                  {selectedOrder.parts_used.map((part, idx) => (
                    <div key={idx} className="flex justify-between items-start pb-3 border-b border-gray-100 last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{part.description}</p>
                        <p className="text-sm text-gray-500">
                          Art.-Nr.: {part.part_number} | {part.quantity} × {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(part.unit_price)}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(part.quantity * part.unit_price)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Gesamtkosten</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(selectedOrder.total)}
                  </span>
                </div>
              </div>

              {selectedOrder.estimated_completion && selectedOrder.status !== 'completed' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Voraussichtliche Fertigstellung:</strong> {format(new Date(selectedOrder.estimated_completion), 'dd.MM.yyyy')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;