import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../../lib/api';

interface QuoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: string;
  onSuccess: () => void;
  quote?: any;
}

// NEU: Typspezifische Interfaces
interface FixedPriceDetails {
  scope_of_work: string;
  inclusions: string[];
  exclusions: string[];
  warranty_months?: number;
}

interface TimeBasedDetails {
  hourly_rate?: number;
  daily_rate?: number;
  estimated_hours?: number;
  estimated_days?: number;
  overtime_rate?: number;
  travel_expenses?: number;
  material_markup?: number;
  warranty_months?: number; // NEU: Garantie für time_based
}

interface FrameworkAgreementDetails {
  contract_duration_months?: number;
  billing_cycle: 'monthly' | 'quarterly' | 'yearly';
  discount_tiers: Array<{
    min_amount: number;
    discount_percentage: number;
  }>;
  service_catalog: Array<{
    service_name: string;
    base_rate: number;
    unit: 'hour' | 'day' | 'piece';
  }>;
  auto_apply_discounts: boolean;
}

const QuoteFormModal: React.FC<QuoteFormModalProps> = ({
  isOpen,
  onClose,
  customerId,
  onSuccess,
  quote
}) => {
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [formData, setFormData] = useState<{
    vehicle_id: string | any; // String oder Vehicle Object
    quote_type: 'fixed_price' | 'time_based' | 'framework_agreement';
    valid_until: string;
    notes: string;
    items: Array<{ description: string; quantity: number; unit_price: number; tax_rate: number }>;
    fixed_price_details: FixedPriceDetails;
    time_based_details: TimeBasedDetails;
    framework_agreement_details: FrameworkAgreementDetails;
  }>({
    vehicle_id: '',
    quote_type: 'fixed_price', // NEU: Angebotstyp
    valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
    items: [{ description: '', quantity: 1, unit_price: 0, tax_rate: 19 }],
    
    // NEU: Typspezifische Felder
    fixed_price_details: {
      scope_of_work: '',
      inclusions: [''],
      exclusions: [''],
      warranty_months: 12
    },
    
    time_based_details: {
      hourly_rate: 80,
      daily_rate: 600,
      estimated_hours: 8,
      estimated_days: 1,
      overtime_rate: 120,
      travel_expenses: 0,
      material_markup: 15,
      warranty_months: 6 // NEU: Garantie für time_based
    },
    
    framework_agreement_details: {
      contract_duration_months: 12,
      billing_cycle: 'monthly' as const,
      discount_tiers: [
        { min_amount: 1000, discount_percentage: 10 },
        { min_amount: 5000, discount_percentage: 20 },
        { min_amount: 10000, discount_percentage: 30 }
      ],
      service_catalog: [
        { service_name: 'Wartung', base_rate: 80, unit: 'hour' as const },
        { service_name: 'Diagnose', base_rate: 100, unit: 'hour' as const }
      ],
      auto_apply_discounts: true
    }
  });

  useEffect(() => {
    if (isOpen) {
      // Fahrzeuge des Kunden laden
      fetch(`http://localhost:3001/api/vehicles/customer/${customerId}`)
        .then(r => r.json())
        .then(setVehicles)
        .catch(console.error);

      if (quote) {
        setFormData({
          vehicle_id: quote.vehicle_id || '',
          quote_type: quote.quote_type || 'fixed_price', // NEU: Angebotstyp
          valid_until: new Date(quote.valid_until).toISOString().split('T')[0],
          notes: quote.notes || '',
          items: quote.items || [{ description: '', quantity: 1, unit_price: 0, tax_rate: 19 }],
          fixed_price_details: quote.fixed_price_details || {
            scope_of_work: '',
            inclusions: [''],
            exclusions: [''],
            warranty_months: 12
          },
          time_based_details: quote.time_based_details || {
            hourly_rate: 80,
            daily_rate: 600,
            estimated_hours: 8,
            estimated_days: 1,
            overtime_rate: 120,
            travel_expenses: 0,
            material_markup: 15,
            warranty_months: 6 // NEU: Garantie für time_based
          },
          framework_agreement_details: quote.framework_agreement_details || {
            contract_duration_months: 12,
            billing_cycle: 'monthly',
            discount_tiers: [
              { min_amount: 1000, discount_percentage: 10 },
              { min_amount: 5000, discount_percentage: 20 },
              { min_amount: 10000, discount_percentage: 30 }
            ],
            service_catalog: [
              { service_name: 'Wartung', base_rate: 80, unit: 'hour' },
              { service_name: 'Diagnose', base_rate: 100, unit: 'hour' }
            ],
            auto_apply_discounts: true
          }
        });
      }
    }
  }, [isOpen, customerId, quote]);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, unit_price: 0, tax_rate: 19 }]
    });
  };

  const removeItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    });
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => {
      const subtotal = item.quantity * item.unit_price;
      const tax = subtotal * (item.tax_rate / 100);
      return sum + subtotal + tax;
    }, 0);
  };

  // NEU: Typspezifische UI-Komponenten
  const renderTypeSpecificForm = () => {
    switch (formData.quote_type) {
      case 'fixed_price':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                💰 Leistungsumfang *
              </label>
              <textarea
                value={formData.fixed_price_details.scope_of_work}
                onChange={(e) => setFormData({
                  ...formData,
                  fixed_price_details: { ...formData.fixed_price_details, scope_of_work: e.target.value }
                })}
                rows={3}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Detaillierte Beschreibung des Leistungsumfangs..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ✅ Inklusive Leistungen
                </label>
                <div className="space-y-2">
                  {formData.fixed_price_details.inclusions.map((inclusion, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={inclusion}
                        onChange={(e) => {
                          const newInclusions = [...formData.fixed_price_details.inclusions];
                          newInclusions[index] = e.target.value;
                          setFormData({
                            ...formData,
                            fixed_price_details: { ...formData.fixed_price_details, inclusions: newInclusions }
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Leistung hinzufügen..."
                      />
                      {formData.fixed_price_details.inclusions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const newInclusions = formData.fixed_price_details.inclusions.filter((_, i) => i !== index);
                            setFormData({
                              ...formData,
                              fixed_price_details: { ...formData.fixed_price_details, inclusions: newInclusions }
                            });
                          }}
                          className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        fixed_price_details: {
                          ...formData.fixed_price_details,
                          inclusions: [...formData.fixed_price_details.inclusions, '']
                        }
                      });
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + Leistung hinzufügen
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ❌ Exklusive Leistungen
                </label>
                <div className="space-y-2">
                  {formData.fixed_price_details.exclusions.map((exclusion, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={exclusion}
                        onChange={(e) => {
                          const newExclusions = [...formData.fixed_price_details.exclusions];
                          newExclusions[index] = e.target.value;
                          setFormData({
                            ...formData,
                            fixed_price_details: { ...formData.fixed_price_details, exclusions: newExclusions }
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Ausgeschlossene Leistung..."
                      />
                      {formData.fixed_price_details.exclusions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const newExclusions = formData.fixed_price_details.exclusions.filter((_, i) => i !== index);
                            setFormData({
                              ...formData,
                              fixed_price_details: { ...formData.fixed_price_details, exclusions: newExclusions }
                            });
                          }}
                          className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        fixed_price_details: {
                          ...formData.fixed_price_details,
                          exclusions: [...formData.fixed_price_details.exclusions, '']
                        }
                      });
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + Ausschluss hinzufügen
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🛡️ Garantie (Monate)
              </label>
              <input
                type="number"
                value={formData.fixed_price_details.warranty_months}
                onChange={(e) => setFormData({
                  ...formData,
                  fixed_price_details: { ...formData.fixed_price_details, warranty_months: parseInt(e.target.value) || 0 }
                })}
                min="0"
                max="120"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        );

      case 'time_based':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ⏰ Stundensatz (€)
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.hourly_rate}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, hourly_rate: parseFloat(e.target.value) || 0 }
                  })}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📅 Tagessatz (€)
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.daily_rate}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, daily_rate: parseFloat(e.target.value) || 0 }
                  })}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📊 Geschätzte Stunden
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.estimated_hours}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, estimated_hours: parseFloat(e.target.value) || 0 }
                  })}
                  min="0"
                  step="0.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📈 Geschätzte Tage
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.estimated_days}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, estimated_days: parseFloat(e.target.value) || 0 }
                  })}
                  min="0"
                  step="0.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🚀 Überstundensatz (€)
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.overtime_rate}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, overtime_rate: parseFloat(e.target.value) || 0 }
                  })}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🚗 Fahrtkosten (€)
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.travel_expenses}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, travel_expenses: parseFloat(e.target.value) || 0 }
                  })}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📦 Materialaufschlag (%)
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.material_markup}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, material_markup: parseFloat(e.target.value) || 0 }
                  })}
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🛡️ Garantie (Monate)
                </label>
                <input
                  type="number"
                  value={formData.time_based_details.warranty_months || 6}
                  onChange={(e) => setFormData({
                    ...formData,
                    time_based_details: { ...formData.time_based_details, warranty_months: parseInt(e.target.value) || 0 }
                  })}
                  min="0"
                  max="120"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">💰 Vorläufige Berechnung</h4>
              <div className="space-y-1 text-sm">
                <p>Basis: {formData.time_based_details.estimated_hours || 0}h × {formData.time_based_details.hourly_rate || 0}€ = {((formData.time_based_details.estimated_hours || 0) * (formData.time_based_details.hourly_rate || 0)).toFixed(2)}€</p>
                <p>Fahrtkosten: {formData.time_based_details.travel_expenses || 0}€</p>
                <p>Garantie: {formData.time_based_details.warranty_months || 6} Monate</p>
                <p className="font-semibold">Geschätzter Gesamtbetrag: {(((formData.time_based_details.estimated_hours || 0) * (formData.time_based_details.hourly_rate || 0)) + (formData.time_based_details.travel_expenses || 0)).toFixed(2)}€</p>
              </div>
            </div>
          </div>
        );

      case 'framework_agreement':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📅 Vertragslaufzeit (Monate)
                </label>
                <select
                  value={formData.framework_agreement_details.contract_duration_months}
                  onChange={(e) => setFormData({
                    ...formData,
                    framework_agreement_details: {
                      ...formData.framework_agreement_details,
                      contract_duration_months: parseInt(e.target.value)
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value={3}>3 Monate</option>
                  <option value={6}>6 Monate</option>
                  <option value={12}>12 Monate</option>
                  <option value={24}>24 Monate</option>
                  <option value={36}>36 Monate</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  💳 Abrechnungszyklus
                </label>
                <select
                  value={formData.framework_agreement_details.billing_cycle}
                  onChange={(e) => setFormData({
                    ...formData,
                    framework_agreement_details: {
                      ...formData.framework_agreement_details,
                      billing_cycle: e.target.value as 'monthly' | 'quarterly' | 'yearly'
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="monthly">Monatlich</option>
                  <option value="quarterly">Vierteljährlich</option>
                  <option value="yearly">Jährlich</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  💰 Rabattstaffelungen
                </label>
              </div>
              <div className="space-y-2">
                {formData.framework_agreement_details.discount_tiers.map((tier, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="number"
                      value={tier.min_amount}
                      onChange={(e) => {
                        const newTiers = [...formData.framework_agreement_details.discount_tiers];
                        newTiers[index].min_amount = parseFloat(e.target.value) || 0;
                        setFormData({
                          ...formData,
                          framework_agreement_details: {
                            ...formData.framework_agreement_details,
                            discount_tiers: newTiers
                          }
                        });
                      }}
                      placeholder="Mindestbetrag"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-gray-500">€ →</span>
                    <input
                      type="number"
                      value={tier.discount_percentage}
                      onChange={(e) => {
                        const newTiers = [...formData.framework_agreement_details.discount_tiers];
                        newTiers[index].discount_percentage = parseFloat(e.target.value) || 0;
                        setFormData({
                          ...formData,
                          framework_agreement_details: {
                            ...formData.framework_agreement_details,
                            discount_tiers: newTiers
                          }
                        });
                      }}
                      placeholder="Rabatt %"
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-gray-500">%</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  🔧 Leistungskatalog
                </label>
              </div>
              <div className="space-y-2">
                {formData.framework_agreement_details.service_catalog.map((service, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={service.service_name}
                      onChange={(e) => {
                        const newCatalog = [...formData.framework_agreement_details.service_catalog];
                        newCatalog[index].service_name = e.target.value;
                        setFormData({
                          ...formData,
                          framework_agreement_details: {
                            ...formData.framework_agreement_details,
                            service_catalog: newCatalog
                          }
                        });
                      }}
                      placeholder="Leistungsname"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      value={service.base_rate}
                      onChange={(e) => {
                        const newCatalog = [...formData.framework_agreement_details.service_catalog];
                        newCatalog[index].base_rate = parseFloat(e.target.value) || 0;
                        setFormData({
                          ...formData,
                          framework_agreement_details: {
                            ...formData.framework_agreement_details,
                            service_catalog: newCatalog
                          }
                        });
                      }}
                      placeholder="Rate"
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <select
                      value={service.unit}
                      onChange={(e) => {
                        const newCatalog = [...formData.framework_agreement_details.service_catalog];
                        newCatalog[index].unit = e.target.value as 'hour' | 'day' | 'piece';
                        setFormData({
                          ...formData,
                          framework_agreement_details: {
                            ...formData.framework_agreement_details,
                            service_catalog: newCatalog
                          }
                        });
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="hour">Stunde</option>
                      <option value="day">Tag</option>
                      <option value="piece">Stück</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoApplyDiscounts"
                checked={formData.framework_agreement_details.auto_apply_discounts}
                onChange={(e) => setFormData({
                  ...formData,
                  framework_agreement_details: {
                    ...formData.framework_agreement_details,
                    auto_apply_discounts: e.target.checked
                  }
                })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="autoApplyDiscounts" className="ml-2 block text-sm text-gray-700">
                Automatische Rabattanwendung bei neuen Aufträgen aktivieren
              </label>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800 mb-2">📋 Vertragsübersicht</h4>
              <div className="space-y-1 text-sm">
                <p>Laufzeit: {formData.framework_agreement_details.contract_duration_months} Monate</p>
                <p>Abrechnung: {formData.framework_agreement_details.billing_cycle === 'monthly' ? 'Monatlich' : formData.framework_agreement_details.billing_cycle === 'quarterly' ? 'Vierteljährlich' : 'Jährlich'}</p>
                <p>Leistungen: {formData.framework_agreement_details.service_catalog.length} definiert</p>
                <p>Rabattstufen: {formData.framework_agreement_details.discount_tiers.length} verfügbar</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('🔄 Starting quote creation...');
      console.log('📋 Form data:', formData);
      console.log('👤 Customer ID:', customerId);

      // Berechne Beträge
      let subtotal = 0;
      let tax_total = 0;
      
      const processedItems = formData.items.map(item => {
        const itemSubtotal = item.quantity * item.unit_price;
        const itemTax = itemSubtotal * (item.tax_rate / 100);
        const itemTotal = itemSubtotal + itemTax;
        
        subtotal += itemSubtotal;
        tax_total += itemTax;
        
        return {
          type: 'service',
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          tax_rate: item.tax_rate,
          total: itemTotal
        };
      });

      const total = subtotal + tax_total;
      console.log('💰 Calculated totals:', { subtotal, tax_total, total });

      // Vehicle ID sicher verarbeiten
      let vehicleId: string | undefined;
      if (formData.vehicle_id) {
        if (typeof formData.vehicle_id === 'string') {
          vehicleId = formData.vehicle_id.trim() !== '' ? formData.vehicle_id : undefined;
        } else if (typeof formData.vehicle_id === 'object' && formData.vehicle_id._id) {
          // Falls es ein Vehicle-Object ist (aus bestehendem Angebot), verwende nur die _id
          vehicleId = formData.vehicle_id._id;
        }
      }

      const data = {
        customer_id: customerId,
        vehicle_id: vehicleId,
        quote_type: formData.quote_type, // NEU: Angebotstyp
        items: processedItems,
        notes: formData.notes,
        valid_until: new Date(formData.valid_until),
        
        // NEU: Typspezifische Details
        fixed_price_details: formData.quote_type === 'fixed_price' ? formData.fixed_price_details : undefined,
        time_based_details: formData.quote_type === 'time_based' ? formData.time_based_details : undefined,
        framework_agreement_details: formData.quote_type === 'framework_agreement' ? formData.framework_agreement_details : undefined
      };

      console.log('📤 Sending data to API:', data);

      if (quote) {
        console.log('🔄 Updating existing quote:', quote._id);
        const result = await api.updateQuote(quote._id, data);
        console.log('✅ Quote updated successfully:', result);
      } else {
        console.log('🆕 Creating new quote...');
        const result = await api.createQuote(data);
        console.log('✅ Quote created successfully:', result);
      }

      console.log('🎉 Quote saved successfully!');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('❌ Error saving quote:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      alert('Fehler beim Speichern des Angebots: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {quote ? 'Angebot bearbeiten' : 'Neues Angebot erstellen'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Angebotstyp
              </label>
              <select
                value={formData.quote_type}
                onChange={(e) => setFormData({ ...formData, quote_type: e.target.value as 'fixed_price' | 'time_based' | 'framework_agreement' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="fixed_price">💰 Pauschalangebot (Festpreis)</option>
                <option value="time_based">⏰ Angebot nach Aufwand (Stunden-/Tagessatz)</option>
                <option value="framework_agreement">📋 Rahmenangebot / Rahmenvertrag</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gültig bis
              </label>
              <input
                type="date"
                value={formData.valid_until}
                onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fahrzeug (optional)
            </label>
            <select
              value={formData.vehicle_id}
              onChange={(e) => setFormData({ ...formData, vehicle_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Kein Fahrzeug ausgewählt</option>
              {vehicles.map(v => (
                <option key={v._id} value={v._id}>
                  {v.make} {v.model} ({v.license_plate})
                </option>
              ))}
            </select>
          </div>

          {/* NEU: Typspezifische Formulare */}
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {formData.quote_type === 'fixed_price' && '💰 Pauschalangebot Details'}
              {formData.quote_type === 'time_based' && '⏰ Aufwand-basierte Details'}
              {formData.quote_type === 'framework_agreement' && '📋 Rahmenvertrag Details'}
            </h3>
            {renderTypeSpecificForm()}
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Positionen
              </label>
              {formData.quote_type !== 'framework_agreement' && (
                <button
                  type="button"
                  onClick={addItem}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Position hinzufügen
                </button>
              )}
            </div>
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-5">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Beschreibung
                      </label>
                      <input
                        type="text"
                        placeholder="z.B. Ölwechsel, Reifenwechsel"
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Menge
                      </label>
                      <input
                        type="number"
                        placeholder="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value))}
                        required
                        min="0.01"
                        step="0.01"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Preis (€)
                      </label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value))}
                        required
                        min="0"
                        step="0.01"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        MwSt (%)
                      </label>
                      <input
                        type="number"
                        value={item.tax_rate || 19}
                        onChange={(e) => updateItem(index, 'tax_rate', parseFloat(e.target.value) || 19)}
                        required
                        min="0"
                        max="100"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    {formData.items.length > 1 && (
                      <div className="col-span-1 flex items-end">
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="text-red-600 hover:text-red-700 p-2"
                          title="Position entfernen"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notizen (optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Zusätzliche Informationen zum Angebot..."
            />
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Gesamtbetrag (inkl. MwSt.):</span>
              <span className="text-blue-600">
                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(calculateTotal())}
              </span>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Speichert...' : quote ? 'Aktualisieren' : 'Erstellen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuoteFormModal;