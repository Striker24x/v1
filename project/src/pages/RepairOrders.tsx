import React, { useState } from 'react';
import { Plus, Search, Clock, CheckCircle, AlertTriangle, User, Car } from 'lucide-react';

const RepairOrders = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data
  const repairOrders = [
    {
      id: '1',
      order_number: 'RO-2024-001',
      customer: 'Hans Müller',
      vehicle: 'BMW 320i (M-AB 123)',
      status: 'in_progress',
      description: 'Inspektion nach Herstellervorgaben',
      assigned_mechanic: 'Max Mustermann',
      estimated_completion: '2024-01-16',
      created_at: '2024-01-15',
      total_amount: 450.00,
    },
    {
      id: '2',
      order_number: 'RO-2024-002',
      customer: 'Anna Schmidt',
      vehicle: 'VW Golf (HH-CD 456)',
      status: 'waiting_parts',
      description: 'Bremsbeläge wechseln, Scheibenwischer erneuern',
      assigned_mechanic: 'Tom Schmidt',
      estimated_completion: '2024-01-18',
      created_at: '2024-01-14',
      total_amount: 280.00,
    },
    {
      id: '3',
      order_number: 'RO-2024-003',
      customer: 'Peter Weber',
      vehicle: 'Mercedes C-Klasse (K-EF 789)',
      status: 'completed',
      description: 'Ölwechsel, Luftfilter tauschen',
      assigned_mechanic: 'Lisa Weber',
      estimated_completion: '2024-01-15',
      created_at: '2024-01-13',
      total_amount: 120.00,
    },
    {
      id: '4',
      order_number: 'RO-2024-004',
      customer: 'Maria Wagner',
      vehicle: 'Audi A4 (M-GH 012)',
      status: 'pending',
      description: 'Klimaanlage prüfen und warten',
      assigned_mechanic: null,
      estimated_completion: null,
      created_at: '2024-01-15',
      total_amount: null,
    },
  ];

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return { color: 'bg-gray-100 text-gray-800', icon: Clock, text: 'Ausstehend' };
      case 'in_progress':
        return { color: 'bg-blue-100 text-blue-800', icon: Clock, text: 'In Bearbeitung' };
      case 'waiting_parts':
        return { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle, text: 'Wartet auf Teile' };
      case 'completed':
        return { color: 'bg-green-100 text-green-800', icon: CheckCircle, text: 'Abgeschlossen' };
      default:
        return { color: 'bg-gray-100 text-gray-800', icon: Clock, text: 'Unbekannt' };
    }
  };

  const filteredOrders = repairOrders.filter(order => {
    const matchesSearch = order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.vehicle.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    return matchesSearch && order.status === activeTab;
  });

  const tabs = [
    { id: 'all', label: 'Alle', count: repairOrders.length },
    { id: 'pending', label: 'Ausstehend', count: repairOrders.filter(o => o.status === 'pending').length },
    { id: 'in_progress', label: 'In Bearbeitung', count: repairOrders.filter(o => o.status === 'in_progress').length },
    { id: 'waiting_parts', label: 'Wartet auf Teile', count: repairOrders.filter(o => o.status === 'waiting_parts').length },
    { id: 'completed', label: 'Abgeschlossen', count: repairOrders.filter(o => o.status === 'completed').length },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reparaturaufträge</h1>
          <p className="text-gray-600 mt-2">Verwalten Sie alle Reparatur- und Serviceaufträge</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Neuer Auftrag</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 pb-4 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  activeTab === tab.id
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Search */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Aufträge suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Orders List */}
        <div className="divide-y divide-gray-200">
          {filteredOrders.map((order) => {
            const statusInfo = getStatusInfo(order.status);
            const StatusIcon = statusInfo.icon;
            
            return (
              <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <span className="text-lg font-semibold text-gray-900">{order.order_number}</span>
                    </div>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                      <StatusIcon className="w-4 h-4 mr-1" />
                      {statusInfo.text}
                    </div>
                  </div>
                  <div className="text-right">
                    {order.total_amount && (
                      <div className="text-lg font-semibold text-gray-900">
                        €{order.total_amount.toFixed(2)}
                      </div>
                    )}
                    <div className="text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('de-DE')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <User className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{order.customer}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Car className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{order.vehicle}</span>
                  </div>
                  {order.assigned_mechanic && (
                    <div className="flex items-center text-sm text-gray-600">
                      <User className="w-4 h-4 mr-2 text-gray-400" />
                      <span>Mechaniker: {order.assigned_mechanic}</span>
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <p className="text-gray-900 font-medium mb-2">Beschreibung:</p>
                  <p className="text-gray-600">{order.description}</p>
                </div>

                {order.estimated_completion && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-500">
                      Voraussichtlicher Abschluss: {new Date(order.estimated_completion).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex space-x-2">
                    <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
                      Details anzeigen
                    </button>
                    <button className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                      Bearbeiten
                    </button>
                  </div>
                  <div className="flex space-x-2">
                    {order.status === 'pending' && (
                      <button className="px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium">
                        Starten
                      </button>
                    )}
                    {order.status === 'in_progress' && (
                      <button className="px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium">
                        Abschließen
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Aufträge gefunden</h3>
            <p className="text-gray-500">
              {searchTerm ? 'Versuchen Sie andere Suchbegriffe.' : 'Erstellen Sie Ihren ersten Reparaturauftrag.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepairOrders;