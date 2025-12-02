import React, { useState, useEffect } from 'react';
import {
  Search, Filter, ShoppingCart, Heart, Star, Package,
  Truck, CreditCard, MapPin, Phone, Mail, Plus, Edit, Trash2
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { INVENTORY_LOCATIONS } from '../../data/categories';
import toast from 'react-hot-toast';

// Kategorien und Zustandsbeschreibungen
const PART_CATEGORIES = [
  {
    id: 'tires',
    name: 'Reifen',
    icon: '🛞',
    subcategories: [
      { id: 'summer-tires', name: 'Sommerreifen' },
      { id: 'winter-tires', name: 'Winterreifen' },
      { id: 'all-season-tires', name: 'Ganzjahresreifen' }
    ]
  },
  {
    id: 'auto-parts',
    name: 'Autoteile',
    icon: '🔧',
    subcategories: [
      { id: 'engine-drivetrain', name: 'Motor & Antrieb' },
      { id: 'brakes-suspension', name: 'Bremsen & Fahrwerk' },
      { id: 'body-attachments', name: 'Karosserie & Anbauteile' }
    ]
  },
  {
    id: 'electronics',
    name: 'Elektronik',
    icon: '⚡',
    subcategories: [
      { id: 'lighting-systems', name: 'Lichtsysteme' },
      { id: 'control-units', name: 'Steuergeräte' }
    ]
  }
];

const CONDITION_DESCRIPTIONS = {
  excellent: { label: 'Sehr gut', color: 'text-green-600', bgColor: 'bg-green-100' },
  good: { label: 'Gut', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  fair: { label: 'Befriedigend', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  poor: { label: 'Ausreichend', color: 'text-red-600', bgColor: 'bg-red-100' }
};

const UsedPartsShop = () => {
  const [activeTab, setActiveTab] = useState('shop');
  const [usedParts, setUsedParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState('all');
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    fetchUsedParts();
  }, []);

  const fetchUsedParts = async () => {
    try {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabase
          .from('used_parts')
          .select(`
            *,
            category:categories(name),
            location:inventory_locations(name)
          `)
          .eq('status', 'available')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setUsedParts(data || []);
      } else {
        // Use mock data when Supabase is not configured
        setUsedParts(mockUsedParts);
      }
    } catch (error) {
      console.error('Error fetching used parts:', error);
      toast.error('Fehler beim Laden der Gebrauchtteile');
      // Fallback zu Mock-Daten
      setUsedParts(mockUsedParts);
    } finally {
      setLoading(false);
    }
  };

  // Mock-Daten als Fallback
  const mockUsedParts = [
    {
      id: '1',
      title: 'BMW 3er E90 Scheinwerfer links',
      description: 'Original BMW Scheinwerfer für 3er E90, voll funktionsfähig',
      condition: 'excellent',
      price: 189.99,
      original_price: 450.00,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      vehicle_compatibility: ['BMW 3er E90', 'BMW 3er E91'],
      part_number: '63117161667',
      brand: 'BMW',
      warranty_months: 6,
      stock_quantity: 2,
      status: 'available',
      created_at: '2024-01-10T10:00:00Z'
    },
    {
      id: '2',
      title: 'VW Golf 7 Stoßstange vorne',
      description: 'Frontstoßstange für VW Golf 7, kleine Kratzer',
      condition: 'good',
      price: 125.00,
      original_price: 280.00,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      vehicle_compatibility: ['VW Golf 7'],
      part_number: '5G0807221',
      brand: 'Volkswagen',
      warranty_months: 3,
      stock_quantity: 1,
      status: 'available',
      created_at: '2024-01-08T14:30:00Z'
    }
  ];


  const getConditionLabel = (condition) => {
    return CONDITION_DESCRIPTIONS[condition]?.label || condition;
  };

  const getConditionColor = (condition) => {
    return CONDITION_DESCRIPTIONS[condition]?.color || 'text-gray-600';
  };

  const getConditionBgColor = (condition) => {
    return CONDITION_DESCRIPTIONS[condition]?.bgColor || 'bg-gray-100';
  };

  const getCategoryName = (categoryId) => {
    const category = PART_CATEGORIES.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  };

  const getSubcategoryName = (categoryId, subcategoryId) => {
    const category = PART_CATEGORIES.find(c => c.id === categoryId);
    if (!category) return subcategoryId;
    const subcategory = category.subcategories.find(s => s.id === subcategoryId);
    return subcategory ? subcategory.name : subcategoryId;
  };

  const getLocationName = (locationId) => {
    const location = INVENTORY_LOCATIONS.find(l => l.id === locationId);
    return location ? location.name : locationId;
  };

  const addToCart = (part) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === part.id);
      if (existing) {
        return prev.map(item => 
          item.id === part.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...part, quantity: 1 }];
    });
  };

  const removeFromCart = (partId) => {
    setCartItems(prev => prev.filter(item => item.id !== partId));
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const filteredParts = usedParts.filter(part => {
    const matchesSearch = part.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         part.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         part.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || part.category === selectedCategory;
    const matchesCondition = selectedCondition === 'all' || part.condition === selectedCondition;
    
    return matchesSearch && matchesCategory && matchesCondition;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Gebrauchtteile werden geladen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-responsive-xl font-bold text-gray-900">Gebrauchtteile-Shop</h1>
          <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">Hochwertige Gebrauchtteile zu günstigen Preisen</p>
        </div>
        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="relative">
            <button className="bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 btn-touch tap-target">
              <ShoppingCart className="w-5 h-5" />
              <span className="hidden sm:inline">Warenkorb ({cartItems.length})</span>
              <span className="sm:hidden">({cartItems.length})</span>
            </button>
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </div>
          <button className="bg-green-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2 btn-touch tap-target">
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Teil hinzufügen</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-3 sm:px-6 py-4 border-b border-gray-200">
          <nav className="flex space-x-4 sm:space-x-8 overflow-x-auto">
            {[
              { id: 'shop', label: 'Shop', count: usedParts.length },
              { id: 'lager', label: 'Lager', count: usedParts.length },
              { id: 'orders', label: 'Bestellungen', count: 5 },
              { id: 'analytics', label: 'Statistiken', count: null }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 pb-4 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className={`px-2 py-1 text-xs rounded-full hidden sm:inline ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Shop Tab */}
        {activeTab === 'shop' && (
          <div className="p-3 sm:p-6">
            {/* Search and Filters */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Teile suchen..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Alle Kategorien</option>
                  {PART_CATEGORIES.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Alle Zustände</option>
                  {Object.entries(CONDITION_DESCRIPTIONS).map(([key, condition]) => (
                    <option key={key} value={key}>{condition.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Parts Grid */}
            <div className="mobile-grid gap-4 sm:gap-6">
              {filteredParts.map((part) => (
                <div key={part.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img 
                      src={part.images[0]} 
                      alt={part.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <button className="p-2 bg-white rounded-full shadow-md hover:bg-gray-50 btn-touch tap-target">
                        <Heart className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                    <div className="absolute top-3 left-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getConditionBgColor(part.condition)} ${getConditionColor(part.condition)}`}>
                        {getConditionLabel(part.condition)}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-black bg-opacity-50 text-white">
                        {getCategoryName(part.category)}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 sm:p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base leading-tight">{part.title}</h3>
                      <div className="text-right">
                        <div className="text-base sm:text-lg font-bold text-gray-900">€{part.price}</div>
                        {part.original_price && (
                          <div className="text-sm text-gray-500 line-through">€{part.original_price}</div>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{part.description}</p>

                    <div className="space-y-1 sm:space-y-2 mb-4">
                      <div className="flex items-center text-xs text-gray-500">
                        <Package className="w-3 h-3 mr-1" />
                        <span>Teilenummer: {part.part_number}</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-500">
                        <Truck className="w-3 h-3 mr-1" />
                        <span>Passt für: {part.vehicle_compatibility.slice(0, 2).join(', ')}</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-500">
                        <MapPin className="w-3 h-3 mr-1" />
                        <span>Lager: {getLocationName(part.location)}</span>
                      </div>
                      {part.warranty_months && (
                        <div className="flex items-center text-xs text-green-600">
                          <Star className="w-3 h-3 mr-1" />
                          <span>{part.warranty_months} Monate Garantie</span>
                        </div>
                      )}
                    </div>

                    {/* Specifications for tires */}
                    {part.specifications && (
                      <div className="mb-4 p-2 bg-gray-50 rounded text-xs hidden sm:block">
                        <div className="grid grid-cols-2 gap-1">
                          {Object.entries(part.specifications).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="text-gray-600 capitalize">{key.replace('_', ' ')}:</span>
                              <span className="font-medium">{value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-2 mt-4">
                      <button 
                        onClick={() => addToCart(part)}
                        className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center space-x-1 btn-touch tap-target"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span className="hidden sm:inline">In Warenkorb</span>
                        <span className="sm:hidden">Kaufen</span>
                      </button>
                      <button className="px-3 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors btn-touch tap-target">
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredParts.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Teile gefunden</h3>
                <p className="text-gray-500">
                  {searchTerm || selectedCategory !== 'all' || selectedCondition !== 'all'
                    ? 'Versuchen Sie andere Suchkriterien.'
                    : 'Noch keine Gebrauchtteile verfügbar.'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'lager' && (
          <div className="p-3 sm:p-6">
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Lager-Inventar</h3>
              <p className="text-gray-500">Diese Funktion wird bald verfügbar sein.</p>
            </div>
          </div>
        )}

        {/* Other tabs placeholder */}
        {(activeTab !== 'shop' && activeTab !== 'lager') && (
          <div className="p-3 sm:p-6 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeTab === 'orders' && 'Bestellverwaltung'}
              {activeTab === 'analytics' && 'Shop-Statistiken'}
            </h3>
            <p className="text-gray-500">Diese Funktion wird bald verfügbar sein.</p>
          </div>
        )}
      </div>

      {/* Shopping Cart Sidebar */}
      {cartItems.length > 0 && (
        <div className="fixed right-3 sm:right-6 top-20 sm:top-24 w-72 sm:w-80 bg-white border border-gray-200 rounded-xl shadow-lg p-4 z-40 max-h-96 overflow-y-auto">
          <h3 className="font-semibold text-gray-900 mb-4">Warenkorb</h3>
          <div className="space-y-3">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                <img src={item.images[0]} alt={item.title} className="w-12 h-12 object-cover rounded" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                  <p className="text-sm text-gray-600">€{item.price} x {item.quantity}</p>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-600 hover:text-red-700 btn-touch tap-target"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 pt-4 mt-4">
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold text-gray-900">Gesamt:</span>
              <span className="font-bold text-lg text-gray-900">€{getTotalPrice().toFixed(2)}</span>
            </div>
            <button className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors font-medium btn-touch tap-target">
              Zur Kasse
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsedPartsShop;