import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../../lib/api';

interface AppointmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: string;
  onSuccess: () => void;
  appointment?: any;
}

const AppointmentFormModal: React.FC<AppointmentFormModalProps> = ({ 
  isOpen, 
  onClose, 
  customerId, 
  onSuccess,
  appointment 
}) => {
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    appointment_type: 'inspection',
    scheduled_date: '',
    scheduled_time: '',
    duration_minutes: 60,
    description: '',
    notes: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetch(`http://localhost:3001/api/vehicles/customer/${customerId}`)
        .then(r => r.json())
        .then(setVehicles)
        .catch(console.error);

      if (appointment) {
        const scheduledDate = new Date(appointment.scheduled_date);
        setFormData({
          vehicle_id: appointment.vehicle_id || '',
          appointment_type: appointment.appointment_type || 'inspection',
          scheduled_date: scheduledDate.toISOString().split('T')[0],
          scheduled_time: scheduledDate.toTimeString().slice(0, 5),
          duration_minutes: appointment.duration_minutes || 60,
          description: appointment.description || '',
          notes: appointment.notes || ''
        });
      } else {
        // Default: nächster Werktag, 9:00 Uhr
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setFormData({
          ...formData,
          scheduled_date: tomorrow.toISOString().split('T')[0],
          scheduled_time: '09:00'
        });
      }
    }
  }, [isOpen, customerId, appointment]);

  const appointmentTypes = [
    { value: 'inspection', label: 'Inspektion' },
    { value: 'repair', label: 'Reparatur' },
    { value: 'maintenance', label: 'Wartung' },
    { value: 'diagnosis', label: 'Diagnose' },
    { value: 'tire_change', label: 'Reifenwechsel' },
    { value: 'oil_change', label: 'Ölwechsel' },
    { value: 'other', label: 'Sonstiges' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const scheduledDate = new Date(`${formData.scheduled_date}T${formData.scheduled_time}:00`);
      
      const data = {
        customer_id: customerId,
        vehicle_id: formData.vehicle_id || undefined,
        appointment_type: formData.appointment_type,
        scheduled_date: scheduledDate,
        duration_minutes: formData.duration_minutes,
        description: formData.description,
        notes: formData.notes
      };

      if (appointment) {
        await api.updateAppointment(appointment._id, data);
      } else {
        await api.createAppointment(data);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving appointment:', error);
      alert('Fehler beim Speichern des Termins');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {appointment ? 'Termin bearbeiten' : 'Neuen Termin erstellen'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Terminart <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.appointment_type}
                onChange={(e) => setFormData({ ...formData, appointment_type: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {appointmentTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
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
                <option value="">Kein Fahrzeug</option>
                {vehicles.map(v => (
                  <option key={v._id} value={v._id}>
                    {v.make} {v.model} ({v.license_plate})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Datum <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Uhrzeit <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={formData.scheduled_time}
                onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dauer (Min.)
              </label>
              <select
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="30">30 Min</option>
                <option value="60">1 Stunde</option>
                <option value="90">1,5 Stunden</option>
                <option value="120">2 Stunden</option>
                <option value="180">3 Stunden</option>
                <option value="240">4 Stunden</option>
              </select>
            </div>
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
              placeholder="z.B. Hauptuntersuchung, Bremsenprüfung..."
            />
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
              placeholder="Zusätzliche Hinweise zum Termin..."
            />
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
              {loading ? 'Speichert...' : appointment ? 'Aktualisieren' : 'Erstellen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentFormModal;