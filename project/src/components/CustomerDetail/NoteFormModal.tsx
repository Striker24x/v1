import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../../lib/api';

interface NoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: string;
  onSuccess: () => void;
  note?: any;
}

const NoteFormModal: React.FC<NoteFormModalProps> = ({ 
  isOpen, 
  onClose, 
  customerId, 
  onSuccess,
  note 
}) => {
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    title: '',
    content: '',
    priority: 'normal',
    tags: '',
    is_pinned: false,
    visible_to_customer: false,
    expires_at: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetch(`http://localhost:3001/api/vehicles/customer/${customerId}`)
        .then(r => r.json())
        .then(setVehicles)
        .catch(console.error);

      if (note) {
        setFormData({
          vehicle_id: note.vehicle_id || '',
          title: note.title || '',
          content: note.content || '',
          priority: note.priority || 'normal',
          tags: note.tags?.join(', ') || '',
          is_pinned: note.is_pinned || false,
          visible_to_customer: note.visible_to_customer || false,
          expires_at: note.expires_at ? new Date(note.expires_at).toISOString().split('T')[0] : ''
        });
      }
    }
  }, [isOpen, customerId, note]);

  const priorityOptions = [
    { value: 'low', label: 'Niedrig', color: 'text-gray-600' },
    { value: 'normal', label: 'Normal', color: 'text-blue-600' },
    { value: 'high', label: 'Hoch', color: 'text-orange-600' },
    { value: 'critical', label: 'Kritisch', color: 'text-red-600' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        customer_id: customerId,
        vehicle_id: formData.vehicle_id || undefined,
        title: formData.title,
        content: formData.content,
        priority: formData.priority,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(t => t) : [],
        is_pinned: formData.is_pinned,
        visible_to_customer: formData.visible_to_customer,
        expires_at: formData.expires_at ? new Date(formData.expires_at) : undefined
      };

      if (note) {
        await api.updateNote(note._id, data);
      } else {
        await api.createNote(data);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Fehler beim Speichern der Notiz');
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
            {note ? 'Notiz bearbeiten' : 'Neue Notiz erstellen'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priorität <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {priorityOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Titel <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="z.B. Allergisch gegen bestimmte Reinigungsmittel"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Inhalt <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              required
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Detaillierte Beschreibung der Notiz..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (optional, durch Komma getrennt)
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="z.B. wichtig, allergie, zahlung"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gültig bis (optional)
            </label>
            <input
              type="date"
              value={formData.expires_at}
              onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Die Notiz wird nach diesem Datum automatisch archiviert
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_pinned"
                checked={formData.is_pinned}
                onChange={(e) => setFormData({ ...formData, is_pinned: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="is_pinned" className="ml-2 text-sm text-gray-700">
                Notiz anheften (wird oben in der Liste angezeigt)
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="visible_to_customer"
                checked={formData.visible_to_customer}
                onChange={(e) => setFormData({ ...formData, visible_to_customer: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="visible_to_customer" className="ml-2 text-sm text-gray-700">
                Für Kunde sichtbar
              </label>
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
              {loading ? 'Speichert...' : note ? 'Aktualisieren' : 'Erstellen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteFormModal;