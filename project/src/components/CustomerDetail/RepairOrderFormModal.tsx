import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../../lib/api';

interface RepairOrderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: string;
  onSuccess: () => void;
  order?: any;
}

const RepairOrderFormModal: React.FC<RepairOrderFormModalProps> = ({ 
  isOpen, 
  onClose, 
  customerId, 
  onSuccess,
  order 
}) => {
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    description: '',
    notes: '',
    labor_hours: [{ description: '', hours: 0, hourly_rate: 85 }],
    parts_used: [{ part_number: '', description: '', quantity: 1, unit_price: 0 }]
  });

  useEffect(() => {
    if (isOpen) {
      fetch(`http://localhost:3001/api/vehicles/customer/${customerId}`)
        .then(r => r.json())
        .then(setVehicles)
        .catch(console.error);

      if (order) {
        setFormData({
          vehicle_id: order.vehicle_id || '',
          description: order.description || '',
          notes: order.notes || '',
          labor_hours: order.labor_hours?.length > 0 ? order.labor_hours : [{ description: '', hours: 0, hourly_rate: 85 }],
          parts_used: order.parts_used?.length > 0 ? order.parts_used : [{ part_number: '', description: '', quantity: 1, unit_price: 0 }]
        });
      }
    }
  }, [isOpen, customerId, order]);

  const addLaborHour = () => {
    setFormData({
      ...formData,
      labor_hours: [...formData.labor_hours, { description: '', hours: 0, hourly_rate: 85 }]
    });
  };

  const removeLaborHour = (index: number) => {
    setFormData({
      ...formData,
      labor_hours: formData.labor_hours.filter((_, i) => i !== index)
    });
  };

  const updateLaborHour = (index: number, field: string, value: any) => {
    const newLaborHours = [...formData.labor_hours];
    newLaborHours[index] = { ...newLaborHours[index], [field]: value };
    setFormData({ ...formData, labor_hours: newLaborHours });
  };

  const addPart = () => {
    setFormData({
      ...formData,
      parts_used: [...formData.parts_used, { part_number: '', description: '', quantity: 1, unit_price: 0 }]
    });
  };

  const removePart = (index: number) => {
    setFormData({
      ...formData,
      parts_used: formData.parts_used.filter((_, i) => i !== index)
    });
  };

  const updatePart = (index: number, field: string, value: any) => {
    const newParts = [...formData.parts_used];
    newParts[index] = { ...newParts[index], [field]: value };
    setFormData({ ...formData, parts_used: newParts });
  };

  const calculateTotal = () => {
    const laborTotal = formData.labor_hours.reduce((sum, labor) => sum + (labor.hours * labor.hourly_rate), 0);
    const partsTotal = formData.parts_used.reduce((sum, part) => sum + (part.quantity * part.unit_price), 0);
    return laborTotal + partsTotal;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        customer_id: customerId,
        vehicle_id: formData.vehicle_id,
        description: formData.description,
        notes: formData.notes,
        labor_hours: formData.labor_hours,
        parts_used: formData.parts_used
      };

      if (order) {
        await api.updateRepairOrder(order._id, data);
      } else {
        await api.createRepairOrder(data);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving repair order:', error);
      alert('Fehler beim Speichern des Auftrags');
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
            {order ? 'Auftrag bearbeiten' : 'Neuen Auftrag erstellen'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fahrzeug <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.vehicle_id}
                onChange={(e) => setFormData({ ...formData, vehicle_id: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Fahrzeug auswählen</option>
                {vehicles.map(v => (
                  <option key={v._id} value={v._id}>
                    {v.make} {v.model} ({v.license_plate})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Beschreibung <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="z.B. Ölwechsel, Bremsenwechsel..."
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Arbeitsstunden
              </label>
              <button
                type="button"
                onClick={addLaborHour}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                + Arbeitsposition hinzufügen
              </button>
            </div>
            <div className="space-y-3">
              {formData.labor_hours.map((labor, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-6">
                      <input
                        type="text"
                        placeholder="Tätigkeit"
                        value={labor.description}
                        onChange={(e) => updateLaborHour(index, 'description', e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        placeholder="Stunden"
                        value={labor.hours}
                        onChange={(e) => updateLaborHour(index, 'hours', parseFloat(e.target.value))}
                        required
                        min="0"
                        step="0.25"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        placeholder="€/Std"
                        value={labor.hourly_rate}
                        onChange={(e) => updateLaborHour(index, 'hourly_rate', parseFloat(e.target.value))}
                        required
                        min="0"
                        step="0.01"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    {formData.labor_hours.length > 1 && (
                      <div className="col-span-1 flex items-center">
                        <button
                          type="button"
                          onClick={() => removeLaborHour(index)}
                          className="text-red-600 hover:text-red-700"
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
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Verwendete Teile
              </label>
              <button
                type="button"
                onClick={addPart}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                + Teil hinzufügen
              </button>
            </div>
            <div className="space-y-3">
              {formData.parts_used.map((part, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-3">
                      <input
                        type="text"
                        placeholder="Teilenummer"
                        value={part.part_number}
                        onChange={(e) => updatePart(index, 'part_number', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        type="text"
                        placeholder="Beschreibung"
                        value={part.description}
                        onChange={(e) => updatePart(index, 'description', e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        placeholder="Menge"
                        value={part.quantity}
                        onChange={(e) => updatePart(index, 'quantity', parseFloat(e.target.value))}
                        required
                        min="1"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        placeholder="Preis"
                        value={part.unit_price}
                        onChange={(e) => updatePart(index, 'unit_price', parseFloat(e.target.value))}
                        required
                        min="0"
                        step="0.01"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    {formData.parts_used.length > 1 && (
                      <div className="col-span-1 flex items-center">
                        <button
                          type="button"
                          onClick={() => removePart(index)}
                          className="text-red-600 hover:text-red-700"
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
              placeholder="Zusätzliche Informationen..."
            />
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Gesamtkosten:</span>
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
              {loading ? 'Speichert...' : order ? 'Aktualisieren' : 'Erstellen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RepairOrderFormModal;