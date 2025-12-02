import React, { useState, useMemo } from 'react';
import {
  Search, Filter, MapPin, Calendar, Package, Ruler, Tag,
  Eye, Edit, Trash2, Plus, Grid, List, SortAsc, SortDesc,
  Warehouse, Box, Clock, Star, AlertCircle, CheckCircle
} from 'lucide-react';
import { PART_CATEGORIES, INVENTORY_LOCATIONS, CONDITION_DESCRIPTIONS } from '../../data/categories';

const WarehouseInventory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);

  // Extended warehouse inventory with the tire image example
  const warehouseInventory = [
    {
      id: 'WH-001',
      name: 'Continental Sommerreifen Set',
      description: 'Continental ContiSportContact 5 - Kompletter Satz mit Alufelgen',
      category: 'tires',
      subcategory: 'summer-tires',
      condition: 'excellent',
      location: 'A-01',
      acquisition_date: '2024-01-10',
      storage_date: '2024-01-10',
      dimensions: {
        size: '225/45 R17',
        width: '225mm',
        height: '45%',
        diameter: '17"',
        weight: '12kg'
      },
      specifications: {
        brand: 'Continental',
        model: 'ContiSportContact 5',
        dot: '2022',
        tread_depth: '7mm',
        load_index: '91',
        speed_rating: 'Y'
      },
      tags: ['kompletträder', 'alufelgen', 'sommerreifen', 'premium'],
      price: 450.00,
      original_price: 1200.00,
      stock_quantity: 1,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      notes: 'Kompletter Satz mit hochwertigen Alufelgen, sehr guter Zustand',
      last_inspection: '2024-01-10',
      warranty_months: 6
    },
    {
      id: 'WH-002',
      name: 'BMW E90 Xenon Scheinwerfer',
      description: 'Original BMW Xenon-Scheinwerfer links für 3er E90/E91',
      category: 'electronics',
      subcategory: 'lighting-systems',
      condition: 'good',
      location: 'C-01',
      acquisition_date: '2024-01-08',
      storage_date: '2024-01-08',
      dimensions: {
        width: '650mm',
        height: '280mm',
        depth: '180mm',
        weight: '3.2kg'
      },
      specifications: {
        brand: 'BMW',
        part_number: '63117161667',
        voltage: '12V',
        bulb_type: 'D1S Xenon',
        compatibility: 'E90/E91/E92'
      },
      tags: ['xenon', 'original', 'links', 'adaptive'],
      price: 189.99,
      original_price: 450.00,
      stock_quantity: 1,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      notes: 'Funktioniert einwandfrei, kleine Kratzer am Gehäuse',
      last_inspection: '2024-01-08',
      warranty_months: 3
    },
    {
      id: 'WH-003',
      name: 'Mercedes W204 Bremsscheiben Set',
      description: 'Original Mercedes Bremsscheiben vorne, wenig gelaufen',
      category: 'auto-parts',
      subcategory: 'brakes-suspension',
      condition: 'excellent',
      location: 'B-01',
      acquisition_date: '2024-01-05',
      storage_date: '2024-01-05',
      dimensions: {
        diameter: '330mm',
        thickness: '28mm',
        weight: '8.5kg'
      },
      specifications: {
        brand: 'Mercedes-Benz',
        part_number: 'A2044210812',
        material: 'Grauguss',
        ventilated: true,
        coating: 'Geomet'
      },
      tags: ['bremsscheiben', 'vorne', 'original', 'belüftet'],
      price: 89.99,
      original_price: 180.00,
      stock_quantity: 2,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      notes: 'Nur 15.000 km gelaufen, keine Risse oder Verschleiß',
      last_inspection: '2024-01-05',
      warranty_months: 12
    },
    {
      id: 'WH-004',
      name: 'Audi A6 Ledersitze Komplett',
      description: 'Komplette Lederausstattung schwarz mit Sitzheizung',
      category: 'interior',
      subcategory: 'seats-upholstery',
      condition: 'good',
      location: 'E-01',
      acquisition_date: '2024-01-03',
      storage_date: '2024-01-03',
      dimensions: {
        width: '1800mm',
        depth: '800mm',
        height: '1200mm',
        weight: '85kg'
      },
      specifications: {
        brand: 'Audi',
        material: 'Nappaleder',
        color: 'Schwarz',
        features: ['Sitzheizung', 'Elektrisch verstellbar', 'Memory-Funktion']
      },
      tags: ['leder', 'komplett', 'sitzheizung', 'elektrisch'],
      price: 850.00,
      original_price: 2500.00,
      stock_quantity: 1,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      notes: 'Vordersitze + Rückbank, alle Funktionen getestet und funktionsfähig',
      last_inspection: '2024-01-03',
      warranty_months: 3
    },
    {
      id: 'WH-005',
      name: 'VW Golf 7 Stoßstange vorne',
      description: 'Frontstoßstange für VW Golf 7, grundiert',
      category: 'auto-parts',
      subcategory: 'body-attachments',
      condition: 'fair',
      location: 'D-01',
      acquisition_date: '2023-12-28',
      storage_date: '2023-12-28',
      dimensions: {
        width: '1800mm',
        height: '400mm',
        depth: '300mm',
        weight: '12kg'
      },
      specifications: {
        brand: 'Volkswagen',
        part_number: '5G0807221',
        material: 'Kunststoff',
        finish: 'Grundiert',
        pdc_holes: true
      },
      tags: ['stoßstange', 'vorne', 'grundiert', 'pdc'],
      price: 125.00,
      original_price: 280.00,
      stock_quantity: 1,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      notes: 'Kleine Kratzer, muss lackiert werden. PDC-Löcher vorhanden',
      last_inspection: '2023-12-28',
      warranty_months: 1
    },
    {
      id: 'WH-006',
      name: 'Bosch Starterbatterie 70Ah',
      description: 'Bosch S4 Starterbatterie, wenig genutzt',
      category: 'accessories-misc',
      subcategory: 'batteries',
      condition: 'good',
      location: 'S-01',
      acquisition_date: '2024-01-12',
      storage_date: '2024-01-12',
      dimensions: {
        length: '278mm',
        width: '175mm',
        height: '190mm',
        weight: '17kg'
      },
      specifications: {
        brand: 'Bosch',
        capacity: '70Ah',
        voltage: '12V',
        cold_cranking_amps: '640A',
        technology: 'AGM'
      },
      tags: ['batterie', 'starter', 'agm', '70ah'],
      price: 89.00,
      original_price: 150.00,
      stock_quantity: 3,
      images: ['https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg'],
      notes: 'Kapazität bei 85%, sehr guter Zustand',
      last_inspection: '2024-01-12',
      warranty_months: 6
    }
  ];

  const getConditionIcon = (condition) => {
    switch (condition) {
      case 'excellent': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'good': return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'fair': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'poor': return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getCategoryName = (categoryId) => {
    const category = PART_CATEGORIES.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  };

  const getLocationInfo = (locationId) => {
    const location = INVENTORY_LOCATIONS.find(l => l.id === locationId);
    return location || { name: locationId, section: 'Unbekannt', type: 'shelf' };
  };

  const filteredInventory = useMemo(() => {
    let filtered = warehouseInventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           item.specifications.brand?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesCondition = selectedCondition === 'all' || item.condition === selectedCondition;
      const matchesLocation = selectedLocation === 'all' || item.location === selectedLocation;
      
      let matchesDate = true;
      if (dateRange !== 'all') {
        const itemDate = new Date(item.acquisition_date);
        const now = new Date();
        const daysAgo = parseInt(dateRange);
        const cutoffDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
        matchesDate = itemDate >= cutoffDate;
      }
      
      return matchesSearch && matchesCategory && matchesCondition && matchesLocation && matchesDate;
    });

    // Sort results
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date_desc':
          return new Date(b.acquisition_date) - new Date(a.acquisition_date);
        case 'date_asc':
          return new Date(a.acquisition_date) - new Date(b.acquisition_date);
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'location':
          return a.location.localeCompare(b.location);
        default:
          return 0;
      }
    });

    return filtered;
  }, [warehouseInventory, searchTerm, selectedCategory, selectedCondition, selectedLocation, dateRange, sortBy]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('de-DE');
  };

  const formatDimensions = (dimensions) => {
    if (dimensions.size) return dimensions.size;
    if (dimensions.diameter) return `⌀ ${dimensions.diameter}`;
    if (dimensions.width && dimensions.height) {
      return `${dimensions.width} × ${dimensions.height}`;
    }
    return 'N/A';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Warehouse className="w-7 h-7 mr-3 text-blue-600" />
            Lager-Inventar
          </h2>
          <p className="text-gray-600 mt-1">
            {filteredInventory.length} von {warehouseInventory.length} Artikeln gefunden
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {viewMode === 'grid' ? <List className="w-5 h-5" /> : <Grid className="w-5 h-5" />}
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Artikel hinzufügen</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 mb-4">
          <div className="lg:col-span-2 relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Artikel suchen (Name, Beschreibung, Tags, Marke)..."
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

          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Alle Lagerorte</option>
            {INVENTORY_LOCATIONS.map(location => (
              <option key={location.id} value={location.id}>
                {location.name} - {location.section}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="date_desc">Neueste zuerst</option>
            <option value="date_asc">Älteste zuerst</option>
            <option value="name_asc">Name A-Z</option>
            <option value="name_desc">Name Z-A</option>
            <option value="price_asc">Preis aufsteigend</option>
            <option value="price_desc">Preis absteigend</option>
            <option value="location">Nach Lagerort</option>
          </select>
        </div>

        {/* Advanced Filters */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Erweiterte Filter</span>
          </button>
          
          {(searchTerm || selectedCategory !== 'all' || selectedCondition !== 'all' || selectedLocation !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedCondition('all');
                setSelectedLocation('all');
                setDateRange('all');
              }}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Zeitraum</label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Alle Zeiträume</option>
                  <option value="7">Letzte 7 Tage</option>
                  <option value="30">Letzte 30 Tage</option>
                  <option value="90">Letzte 90 Tage</option>
                  <option value="365">Letztes Jahr</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Inventory Results */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInventory.map((item) => {
            const locationInfo = getLocationInfo(item.location);
            const conditionInfo = CONDITION_DESCRIPTIONS[item.condition];
            
            return (
              <div key={item.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img 
                    src={item.images[0]} 
                    alt={item.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-3 right-3 flex space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${conditionInfo?.bgColor} ${conditionInfo?.color}`}>
                      {conditionInfo?.label}
                    </span>
                  </div>
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                      {item.id}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight">{item.name}</h3>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">€{item.price}</div>
                      {item.original_price && (
                        <div className="text-sm text-gray-500 line-through">€{item.original_price}</div>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>

                  {/* Key Information Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center text-xs text-gray-600">
                      <MapPin className="w-3 h-3 mr-1 text-blue-500" />
                      <div>
                        <div className="font-medium">{locationInfo.name}</div>
                        <div className="text-gray-500">{locationInfo.section}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-xs text-gray-600">
                      <Calendar className="w-3 h-3 mr-1 text-green-500" />
                      <div>
                        <div className="font-medium">Eingang</div>
                        <div className="text-gray-500">{formatDate(item.acquisition_date)}</div>
                      </div>
                    </div>

                    <div className="flex items-center text-xs text-gray-600">
                      <Ruler className="w-3 h-3 mr-1 text-purple-500" />
                      <div>
                        <div className="font-medium">Größe</div>
                        <div className="text-gray-500">{formatDimensions(item.dimensions)}</div>
                      </div>
                    </div>

                    <div className="flex items-center text-xs text-gray-600">
                      <Box className="w-3 h-3 mr-1 text-orange-500" />
                      <div>
                        <div className="font-medium">Bestand</div>
                        <div className="text-gray-500">{item.stock_quantity} Stk.</div>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {item.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                    {item.tags.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        +{item.tags.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button className="flex-1 bg-blue-50 text-blue-600 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium flex items-center justify-center space-x-1">
                      <Eye className="w-4 h-4" />
                      <span>Details</span>
                    </button>
                    <button className="px-3 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="px-3 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Artikel</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lagerort</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Zustand</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Größe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Datum</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Preis</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredInventory.map((item) => {
                  const locationInfo = getLocationInfo(item.location);
                  const conditionInfo = CONDITION_DESCRIPTIONS[item.condition];
                  
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img src={item.images[0]} alt={item.name} className="w-12 h-12 object-cover rounded-lg mr-4" />
                          <div>
                            <div className="font-medium text-gray-900">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.id}</div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {item.tags.slice(0, 2).map((tag, index) => (
                                <span key={index} className="px-1 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                          <div>
                            <div className="font-medium text-gray-900">{locationInfo.name}</div>
                            <div className="text-sm text-gray-500">{locationInfo.section}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {getConditionIcon(item.condition)}
                          <span className={`ml-2 text-sm font-medium ${conditionInfo?.color}`}>
                            {conditionInfo?.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatDimensions(item.dimensions)}
                        {item.dimensions.weight && (
                          <div className="text-xs text-gray-500">{item.dimensions.weight}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatDate(item.acquisition_date)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-lg font-bold text-gray-900">€{item.price}</div>
                        {item.original_price && (
                          <div className="text-sm text-gray-500 line-through">€{item.original_price}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filteredInventory.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Artikel gefunden</h3>
          <p className="text-gray-500">
            {searchTerm || selectedCategory !== 'all' || selectedCondition !== 'all' || selectedLocation !== 'all'
              ? 'Versuchen Sie andere Suchkriterien oder Filter.'
              : 'Das Lager ist leer. Fügen Sie Artikel hinzu.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default WarehouseInventory;