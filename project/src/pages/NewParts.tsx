import React, { useState, useEffect } from 'react';
import { Plus, Search, Package, AlertTriangle, Edit, Trash2, Barcode, TrendingDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface NewPart {
  id: string;
  name: string;
  description: string;
  sku: string;
  part_number: string;
  brand: string;
  supplier: string;
  cost_price: number;
  selling_price: number;
  stock_quantity: number;
  min_stock_level: number;
  location_id: string;
  barcode?: string;
  images: string[];
  vehicle_compatibility: string[];
  tags: string[];
  is_active: boolean;
  created_at: string;
  category?: { name: string };
  location?: { name: string };
}

const NewParts = () => {
  const [parts, setParts] = useState<NewPart[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showLowStock, setShowLowStock] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchParts();
  }, []);

  const fetchParts = async () => {
    try {
      const { data, error } = await supabase
        .from('new_parts')
        .select(`
          *,
          category:categories(name),
          location:inventory_locations(name)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setParts(data || []);
    } catch (error) {
      console.error('Error fetching parts:', error);
      toast.error('Fehler beim Laden der Ersatzteile');
    } finally {
      setLoading(false);
    }
  };

  const filteredParts = parts.filter(part => {
    const matchesSearch = part.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         part.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         part.part_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         part.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLowStock = !showLowStock || part.stock_quantity <= part.min_stock_level;
    
    return matchesSearch && matchesLowStock;
  });

  const lowStockCount = parts.filter(part => part.stock_quantity <= part.min_stock_level).length;

  const getStockStatus = (part: NewPart) => {
    if (part.stock_quantity === 0) return { status: 'out', color: 'text-red-600 bg-red-100', text: 'Ausverkauft' };
    if (part.stock_quantity <= part.min_stock_level) return { status: 'low', color: 'text-orange-600 bg-orange-100', text: 'Niedrig' };
    return { status: 'ok', color: 'text-green-600 bg-green-100', text: 'Verfügbar' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Ersatzteile werden geladen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Neue Ersatzteile</h1>
          <p className="text-gray-600 mt-2">Verwalten Sie Ihr Ersatzteillager</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Neues Teil</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Package className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-blue-600 font-medium">Gesamt</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{parts.length}</h3>
          <p className="text-gray-600 text-sm">Ersatzteile</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-8 h-8 text-orange-600" />
            <span className="text-sm text-orange-600 font-medium">{lowStockCount}</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">Niedrig</h3>
          <p className="text-gray-600 text-sm">Bestand niedrig</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <TrendingDown className="w-8 h-8 text-red-600" />
            <span className="text-sm text-red-600 font-medium">
              {parts.filter(p => p.stock_quantity === 0).length}
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">Ausverkauft</h3>
          <p className="text-gray-600 text-sm">Nicht verfügbar</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Barcode className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-600 font-medium">
              {parts.filter(p => p.barcode).length}
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">Mit Barcode</h3>
          <p className="text-gray-600 text-sm">Erfasst</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Ersatzteile suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowLowStock(!showLowStock)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                showLowStock 
                  ? 'bg-orange-100 text-orange-700 border border-orange-200' 
                  : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Nur niedrige Bestände
            </button>
          </div>
        </div>
      </div>

      {/* Parts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredParts.map((part) => {
          const stockStatus = getStockStatus(part);
          
          return (
            <div key={part.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{part.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{part.description}</p>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      SKU: {part.sku}
                    </span>
                    {part.part_number && (
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                        {part.part_number}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Bestand:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{part.stock_quantity}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${stockStatus.color}`}>
                      {stockStatus.text}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Verkaufspreis:</span>
                  <span className="font-bold text-gray-900">€{part.selling_price.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Einkaufspreis:</span>
                  <span className="text-gray-600">€{part.cost_price.toFixed(2)}</span>
                </div>

                {part.brand && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Marke:</span>
                    <span className="text-gray-900">{part.brand}</span>
                  </div>
                )}

                {part.location?.name && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Lagerort:</span>
                    <span className="text-gray-900">{part.location.name}</span>
                  </div>
                )}
              </div>

              {part.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {part.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                  {part.tags.length > 3 && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      +{part.tags.length - 3}
                    </span>
                  )}
                </div>
              )}

              <div className="flex space-x-2">
                <button className="flex-1 bg-blue-50 text-blue-600 py-2 px-4 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
                  Details anzeigen
                </button>
                <button className="flex-1 border border-gray-200 text-gray-600 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  Bestand ändern
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredParts.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Ersatzteile gefunden</h3>
          <p className="text-gray-500">
            {searchTerm || showLowStock ? 'Versuchen Sie andere Suchkriterien.' : 'Fügen Sie Ihr erstes Ersatzteil hinzu.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default NewParts;