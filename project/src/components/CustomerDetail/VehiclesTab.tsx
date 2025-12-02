import React, { useState, useEffect } from 'react';
import { Car, Plus, Calendar, AlertCircle } from 'lucide-react';
import api from '../../lib/api';
import { format } from 'date-fns';

interface VehiclesTabProps {
  customerId: string;
}

const VehiclesTab: React.FC<VehiclesTabProps> = ({ customerId }) => {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles();
  }, [customerId]);

  const fetchVehicles = async () => {
    try {
      const data = await api.getVehicles();
      const filtered = data.filter((v: any) => v.customer_id._id === customerId);
      setVehicles(filtered);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Lädt...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Fahrzeuge</h2>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Fahrzeug hinzufügen
        </button>
      </div>

      {vehicles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Car className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Noch keine Fahrzeuge hinterlegt</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {vehicles.map((vehicle) => (
            <div key={vehicle._id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Car className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{vehicle.license_plate}</h3>
                    <p className="text-sm text-gray-600">{vehicle.make} {vehicle.vehicleModel}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500">Baujahr</p>
                  <p className="font-medium text-gray-900">{vehicle.year}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Kilometerstand</p>
                  <p className="font-medium text-gray-900">
                    {vehicle.mileage ? vehicle.mileage.toLocaleString('de-DE') : '-'} km
                  </p>
                </div>
                {vehicle.vin && (
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500">FIN/VIN</p>
                    <p className="font-mono text-sm text-gray-900">{vehicle.vin}</p>
                  </div>
                )}
                {vehicle.color && (
                  <div>
                    <p className="text-xs text-gray-500">Farbe</p>
                    <p className="font-medium text-gray-900">{vehicle.color}</p>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Nächste Inspektion
                  </span>
                  <span className="font-medium text-gray-900">TBD</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    TÜV fällig
                  </span>
                  <span className="font-medium text-gray-900">TBD</span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm font-medium">
                  Details
                </button>
                <button className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
                  Bearbeiten
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VehiclesTab;