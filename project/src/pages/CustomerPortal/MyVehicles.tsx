import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Car,
  Calendar,
  Gauge,
  Wrench,
  AlertTriangle,
  CheckCircle,
  FileText,
  Plus
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

interface Vehicle {
  _id: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  vin?: string;
  color?: string;
  mileage: number;
  last_service?: Date;
  next_service_due?: Date;
  tuv_due?: Date;
}

const MyVehicles = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  useEffect(() => {
    loadVehicles();
  }, [user]);

  const loadVehicles = async () => {
    try {
      setVehicles([
        {
          _id: '1',
          make: 'BMW',
          model: '320d',
          year: 2019,
          license_plate: 'B-AB 123',
          vin: 'WBADT43452G123456',
          color: 'Schwarz Metallic',
          mileage: 125450,
          last_service: new Date('2024-10-15'),
          next_service_due: new Date('2025-04-15'),
          tuv_due: new Date('2025-12-31')
        },
        {
          _id: '2',
          make: 'Volkswagen',
          model: 'Golf GTI',
          year: 2021,
          license_plate: 'B-XY 789',
          vin: 'WVWZZZ1KZBW123456',
          color: 'Tornadorot',
          mileage: 45200,
          last_service: new Date('2024-08-20'),
          next_service_due: new Date('2025-02-20'),
          tuv_due: new Date('2024-11-30')
        }
      ]);
      setLoading(false);
    } catch (error) {
      console.error('Error loading vehicles:', error);
      setLoading(false);
    }
  };

  const getTuvStatus = (dueDate?: Date) => {
    if (!dueDate) return { status: 'unknown', text: 'Nicht bekannt', color: 'gray' };
    
    const daysUntilDue = differenceInDays(new Date(dueDate), new Date());
    
    if (daysUntilDue < 0) {
      return { status: 'overdue', text: 'Überfällig', color: 'red' };
    } else if (daysUntilDue <= 30) {
      return { status: 'due-soon', text: `In ${daysUntilDue} Tagen`, color: 'orange' };
    } else if (daysUntilDue <= 90) {
      return { status: 'approaching', text: `In ${daysUntilDue} Tagen`, color: 'yellow' };
    } else {
      return { status: 'valid', text: format(new Date(dueDate), 'dd.MM.yyyy'), color: 'green' };
    }
  };

  const getServiceStatus = (dueDate?: Date) => {
    if (!dueDate) return { status: 'unknown', text: 'Nicht bekannt', color: 'gray' };
    
    const daysUntilDue = differenceInDays(new Date(dueDate), new Date());
    
    if (daysUntilDue < 0) {
      return { status: 'overdue', text: 'Fällig', color: 'red' };
    } else if (daysUntilDue <= 30) {
      return { status: 'due-soon', text: 'Bald fällig', color: 'orange' };
    } else {
      return { status: 'valid', text: format(new Date(dueDate), 'dd.MM.yyyy'), color: 'green' };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lädt Fahrzeuge...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meine Fahrzeuge</h1>
          <p className="text-gray-600 mt-1">Verwalten Sie alle Ihre Fahrzeuge an einem Ort</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Fahrzeug hinzufügen
        </button>
      </div>

      {vehicles.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine Fahrzeuge</h3>
          <p className="text-gray-600 mb-6">Sie haben noch keine Fahrzeuge hinzugefügt</p>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Erstes Fahrzeug hinzufügen
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {vehicles.map((vehicle) => {
            const tuvStatus = getTuvStatus(vehicle.tuv_due);
            const serviceStatus = getServiceStatus(vehicle.next_service_due);

            return (
              <div
                key={vehicle._id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden group cursor-pointer"
                onClick={() => setSelectedVehicle(vehicle)}
              >
                <div className="h-48 bg-gradient-to-br from-blue-500 to-blue-600 relative overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center">
                    <Car className="w-24 h-24 text-white opacity-50" />
                  </div>
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-white bg-opacity-90 text-blue-700 rounded-full text-sm font-semibold">
                      {vehicle.license_plate}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {vehicle.make} {vehicle.model}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Baujahr {vehicle.year} • {vehicle.color || 'Farbe nicht angegeben'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Gauge className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Kilometerstand</p>
                        <p className="font-semibold text-gray-900">{vehicle.mileage.toLocaleString('de-DE')} km</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wrench className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Letzte Wartung</p>
                        <p className="font-semibold text-gray-900">
                          {vehicle.last_service ? format(new Date(vehicle.last_service), 'dd.MM.yyyy') : 'Keine'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">TÜV/AU Status:</span>
                      <div className="flex items-center gap-2">
                        {tuvStatus.status === 'overdue' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                        {tuvStatus.status === 'valid' && <CheckCircle className="w-4 h-4 text-green-500" />}
                        <span className={`text-sm font-semibold ${
                          tuvStatus.color === 'red' ? 'text-red-600' :
                          tuvStatus.color === 'orange' ? 'text-orange-600' :
                          tuvStatus.color === 'yellow' ? 'text-yellow-600' :
                          tuvStatus.color === 'green' ? 'text-green-600' :
                          'text-gray-600'
                        }`}>
                          {tuvStatus.text}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Nächste Wartung:</span>
                      <span className={`text-sm font-semibold ${
                        serviceStatus.color === 'red' ? 'text-red-600' :
                        serviceStatus.color === 'orange' ? 'text-orange-600' :
                        serviceStatus.color === 'green' ? 'text-green-600' :
                        'text-gray-600'
                      }`}>
                        {serviceStatus.text}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium flex items-center justify-center gap-2">
                      <FileText className="w-4 h-4" />
                      Details
                    </button>
                    <button className="flex-1 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium flex items-center justify-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Service buchen
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedVehicle && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedVehicle(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">
                {selectedVehicle.make} {selectedVehicle.model}
              </h2>
              <button
                onClick={() => setSelectedVehicle(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl text-gray-500">×</span>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Kennzeichen</p>
                  <p className="font-semibold text-gray-900">{selectedVehicle.license_plate}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Baujahr</p>
                  <p className="font-semibold text-gray-900">{selectedVehicle.year}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">FIN/VIN</p>
                  <p className="font-mono text-sm text-gray-900">{selectedVehicle.vin || 'Nicht verfügbar'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Farbe</p>
                  <p className="font-semibold text-gray-900">{selectedVehicle.color || 'Nicht angegeben'}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Service-Historie</h3>
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Service-Historie wird geladen...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyVehicles;