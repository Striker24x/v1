import React, { useState, useEffect, useCallback } from 'react';
import {
  Search, Filter, X, ChevronDown, Loader2, Tag,
  MapPin, Calendar, DollarSign, Package, Star
} from 'lucide-react';
import { PART_CATEGORIES, INVENTORY_LOCATIONS, CONDITION_DESCRIPTIONS } from '../../data/categories';

interface SearchFilters {
  query: string;
  category: string;
  subcategory: string;
  condition: string;
  location: string;
  priceMin: string;
  priceMax: string;
  vehicleModel: string;
  partNumber: string;
  availability: string;
  dateRange: string;
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters, results: any[]) => void;
  onFiltersChange: (filters: SearchFilters) => void;
  initialFilters?: Partial<SearchFilters>;
}

const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  onSearch,
  onFiltersChange,
  initialFilters = {}
}) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: 'all',
    subcategory: 'all',
    condition: 'all',
    location: 'all',
    priceMin: '',
    priceMax: '',
    vehicleModel: '',
    partNumber: '',
    availability: 'all',
    dateRange: 'all',
    ...initialFilters
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Mock data for autocomplete suggestions
  const searchSuggestions = [
    'BMW 3er Scheinwerfer',
    'Mercedes Bremsscheiben',
    'Audi Sitze',
    'VW Golf Stoßstange',
    'Continental Reifen',
    'Bosch Batterie',
    'Xenon Scheinwerfer',
    'Sommerreifen 225/45',
    'Bremsbeläge vorne',
    'Lenkrad schwarz'
  ];

  const vehicleModels = [
    'BMW 3er E90', 'BMW 3er F30', 'Mercedes C-Klasse W204', 'Mercedes C-Klasse W205',
    'Audi A4 B8', 'Audi A4 B9', 'VW Golf 6', 'VW Golf 7', 'VW Passat B7', 'VW Passat B8'
  ];

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((searchFilters: SearchFilters) => {
      performSearch(searchFilters);
    }, 300),
    []
  );

  useEffect(() => {
    debouncedSearch(filters);
    onFiltersChange(filters);
  }, [filters, debouncedSearch, onFiltersChange]);

  const performSearch = async (searchFilters: SearchFilters) => {
    setIsSearching(true);
    
    // Simulate API call with delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Mock search results - in real app, this would be an API call
    const mockResults = generateMockResults(searchFilters);
    
    setIsSearching(false);
    onSearch(searchFilters, mockResults);
  };

  const generateMockResults = (searchFilters: SearchFilters) => {
    // Mock implementation - replace with actual search API
    const allItems = [
      {
        id: '1',
        name: 'BMW 3er E90 Xenon Scheinwerfer links',
        category: 'electronics',
        subcategory: 'lighting-systems',
        condition: 'excellent',
        price: 189.99,
        location: 'C-01',
        vehicleModels: ['BMW 3er E90', 'BMW 3er E91'],
        partNumber: '63117161667',
        availability: 'available'
      },
      // Add more mock items...
    ];

    return allItems.filter(item => {
      if (searchFilters.query && !item.name.toLowerCase().includes(searchFilters.query.toLowerCase())) {
        return false;
      }
      if (searchFilters.category !== 'all' && item.category !== searchFilters.category) {
        return false;
      }
      if (searchFilters.condition !== 'all' && item.condition !== searchFilters.condition) {
        return false;
      }
      // Add more filter logic...
      return true;
    });
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      // Reset subcategory when category changes
      ...(key === 'category' && value !== prev.category ? { subcategory: 'all' } : {})
    }));
  };

  const handleQueryChange = (value: string) => {
    handleFilterChange('query', value);
    
    // Show suggestions
    if (value.length > 1) {
      const filtered = searchSuggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      category: 'all',
      subcategory: 'all',
      condition: 'all',
      location: 'all',
      priceMin: '',
      priceMax: '',
      vehicleModel: '',
      partNumber: '',
      availability: 'all',
      dateRange: 'all'
    });
  };

  const getActiveFiltersCount = () => {
    return Object.entries(filters).filter(([key, value]) => 
      key !== 'query' && value !== '' && value !== 'all'
    ).length;
  };

  const selectedCategory = PART_CATEGORIES.find(c => c.id === filters.category);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 space-y-4">
      {/* Main Search Bar */}
      <div className="relative">
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Teile suchen (Name, Beschreibung, Teilenummer)..."
            value={filters.query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => filters.query.length > 1 && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 input-mobile"
          />
          {isSearching && (
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin absolute right-3 top-1/2 transform -translate-y-1/2" />
          )}
        </div>

        {/* Autocomplete Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => {
                  handleFilterChange('query', suggestion);
                  setShowSuggestions(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
              >
                <div className="flex items-center">
                  <Search className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-sm">{suggestion}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-2 sm:gap-4">
        <select
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
        >
          <option value="all">Alle Kategorien</option>
          {PART_CATEGORIES.map(category => (
            <option key={category.id} value={category.id}>
              {category.icon} {category.name}
            </option>
          ))}
        </select>

        <select
          value={filters.condition}
          onChange={(e) => handleFilterChange('condition', e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
        >
          <option value="all">Alle Zustände</option>
          {Object.entries(CONDITION_DESCRIPTIONS).map(([key, condition]) => (
            <option key={key} value={key}>{condition.label}</option>
          ))}
        </select>

        <select
          value={filters.availability}
          onChange={(e) => handleFilterChange('availability', e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
        >
          <option value="all">Verfügbarkeit</option>
          <option value="available">Verfügbar</option>
          <option value="reserved">Reserviert</option>
          <option value="sold">Verkauft</option>
        </select>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center space-x-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-sm tap-target"
        >
          <Filter className="w-4 h-4" />
          <span>Erweitert</span>
          {getActiveFiltersCount() > 0 && (
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
              {getActiveFiltersCount()}
            </span>
          )}
          <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
        </button>

        {getActiveFiltersCount() > 0 && (
          <button
            onClick={clearFilters}
            className="flex items-center space-x-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm tap-target"
          >
            <X className="w-4 h-4" />
            <span>Filter zurücksetzen</span>
          </button>
        )}
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          {/* Subcategory */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unterkategorie</label>
            <select
              value={filters.subcategory}
              onChange={(e) => handleFilterChange('subcategory', e.target.value)}
              disabled={filters.category === 'all'}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm disabled:bg-gray-100"
            >
              <option value="all">Alle Unterkategorien</option>
              {selectedCategory?.subcategories.map(subcategory => (
                <option key={subcategory.id} value={subcategory.id}>
                  {subcategory.name}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lagerort</label>
            <select
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="all">Alle Lagerorte</option>
              {INVENTORY_LOCATIONS.map(location => (
                <option key={location.id} value={location.id}>
                  {location.name} - {location.section}
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle Model */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fahrzeugmodell</label>
            <select
              value={filters.vehicleModel}
              onChange={(e) => handleFilterChange('vehicleModel', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">Alle Modelle</option>
              {vehicleModels.map(model => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>

          {/* Part Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teilenummer</label>
            <input
              type="text"
              value={filters.partNumber}
              onChange={(e) => handleFilterChange('partNumber', e.target.value)}
              placeholder="z.B. 63117161667"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm input-mobile"
            />
          </div>

          {/* Price Range */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Preisbereich</label>
            <div className="flex space-x-2">
              <input
                type="number"
                value={filters.priceMin}
                onChange={(e) => handleFilterChange('priceMin', e.target.value)}
                placeholder="Min €"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm input-mobile"
              />
              <span className="self-center text-gray-500">bis</span>
              <input
                type="number"
                value={filters.priceMax}
                onChange={(e) => handleFilterChange('priceMax', e.target.value)}
                placeholder="Max €"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm input-mobile"
              />
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Zeitraum</label>
            <select
              value={filters.dateRange}
              onChange={(e) => handleFilterChange('dateRange', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="all">Alle Zeiträume</option>
              <option value="7">Letzte 7 Tage</option>
              <option value="30">Letzte 30 Tage</option>
              <option value="90">Letzte 90 Tage</option>
              <option value="365">Letztes Jahr</option>
            </select>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {getActiveFiltersCount() > 0 && (
        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
          <span className="text-sm text-gray-600">Aktive Filter:</span>
          {Object.entries(filters).map(([key, value]) => {
            if (key === 'query' || value === '' || value === 'all') return null;
            
            let displayValue = value;
            if (key === 'category') {
              const category = PART_CATEGORIES.find(c => c.id === value);
              displayValue = category ? category.name : value;
            } else if (key === 'condition') {
              displayValue = CONDITION_DESCRIPTIONS[value]?.label || value;
            } else if (key === 'location') {
              const location = INVENTORY_LOCATIONS.find(l => l.id === value);
              displayValue = location ? location.name : value;
            }

            return (
              <span
                key={key}
                className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
              >
                {displayValue}
                <button
                  onClick={() => handleFilterChange(key as keyof SearchFilters, key === 'priceMin' || key === 'priceMax' || key === 'vehicleModel' || key === 'partNumber' ? '' : 'all')}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export default AdvancedSearch;