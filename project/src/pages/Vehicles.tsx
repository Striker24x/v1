import React, { useState, useEffect } from 'react';
import { Search, Car, Edit, Trash2, User, Mail, Phone, MapPin, CreditCard, X } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const Vehicles = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<any>(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const vehiclesData = await api.getVehicles();
      setVehicles(vehiclesData);
    } catch (error: any) {
      console.error('Error fetching vehicles:', error);
      toast.error('Fehler beim Laden der Fahrzeuge');
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleShowDetails = (vehicle: any) => {
    setSelectedVehicle(vehicle);
    setShowDetails(true);
  };

  const handleDeleteClick = (vehicle: any) => {
    setVehicleToDelete(vehicle);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!vehicleToDelete) return;

    try {
      await api.deleteVehicle(vehicleToDelete._id);
      toast.success('Fahrzeug erfolgreich gelöscht!');
      fetchVehicles();
      setShowDeleteConfirm(false);
      setVehicleToDelete(null);
    } catch (error: any) {
      console.error('Error deleting vehicle:', error);
      toast.error('Fehler beim Löschen des Fahrzeugs');
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setVehicleToDelete(null);
  };

  const filteredVehicles = vehicles.filter(
    vehicle =>
      vehicle.license_plate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.make?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.vehicleModel?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.vin?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Laden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fahrzeugverwaltung</h1>
          <p className="text-gray-600 mt-2">Verwalten Sie alle registrierten Fahrzeuge</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Fahrzeuge suchen (Kennzeichen, Marke, Modell, VIN)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Vehicle Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicles.map((vehicle) => (
          <div key={vehicle._id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Car className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {vehicle.license_plate}
                  </h3>
                  <p className="text-sm text-gray-500">{vehicle.make} {vehicle.vehicleModel}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => handleDeleteClick(vehicle)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Fahrzeug löschen"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500">Marke</p>
                  <p className="text-sm font-medium text-gray-900">{vehicle.make}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Modell</p>
                  <p className="text-sm font-medium text-gray-900">{vehicle.vehicleModel}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Baujahr</p>
                  <p className="text-sm font-medium text-gray-900">{vehicle.year}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Farbe</p>
                  <p className="text-sm font-medium text-gray-900">{vehicle.color || 'N/A'}</p>
                </div>
              </div>

              {vehicle.vin && (
                <div>
                  <p className="text-xs text-gray-500">FIN/VIN</p>
                  <p className="text-sm font-mono text-gray-900">{vehicle.vin}</p>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-500">Kilometerstand</p>
                <p className="text-sm font-medium text-gray-900">
                  {vehicle.mileage?.toLocaleString('de-DE')} km
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <button 
                onClick={() => handleShowDetails(vehicle)}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Details anzeigen
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredVehicles.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Car className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Fahrzeuge gefunden</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Versuchen Sie andere Suchbegriffe.' : 'Es sind noch keine Fahrzeuge registriert.'}
          </p>
        </div>
      )}

      {/* Vehicle Details Modal */}
      {showDetails && selectedVehicle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Fahrzeugdetails</h2>
                <p className="text-sm text-gray-600 mt-1">{selectedVehicle.license_plate}</p>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Vehicle Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Car className="w-5 h-5 mr-2" />
                  Fahrzeuginformationen
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Kennzeichen</p>
                      <p className="text-base font-semibold text-gray-900">{selectedVehicle.license_plate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Marke</p>
                      <p className="text-base font-medium text-gray-900">{selectedVehicle.make}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Modell</p>
                      <p className="text-base font-medium text-gray-900">{selectedVehicle.vehicleModel}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Baujahr</p>
                      <p className="text-base font-medium text-gray-900">{selectedVehicle.year}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Farbe</p>
                      <p className="text-base font-medium text-gray-900">{selectedVehicle.color || 'Nicht angegeben'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Kilometerstand</p>
                      <p className="text-base font-medium text-gray-900">
                        {selectedVehicle.mileage?.toLocaleString('de-DE')} km
                      </p>
                    </div>
                  </div>
                  {selectedVehicle.vin && (
                    <div className="pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-500">FIN/VIN</p>
                      <p className="text-base font-mono font-medium text-gray-900">{selectedVehicle.vin}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Customer Information */}
              {selectedVehicle.customer_id && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <User className="w-5 h-5 mr-2" />
                    Fahrzeughalter
                  </h3>
                  <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                    <div>
                      <p className="text-sm text-blue-600">Name</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {selectedVehicle.customer_id.first_name} {selectedVehicle.customer_id.last_name}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-blue-600">Kundennummer</p>
                        <p className="text-base font-medium text-gray-900">
                          {selectedVehicle.customer_id.customer_number}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-blue-600">NFC-ID</p>
                        <p className="text-base font-mono text-gray-900">
                          {selectedVehicle.customer_id.nfc_id}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2 pt-3 border-t border-blue-100">
                      <div className="flex items-center text-gray-700">
                        <Mail className="w-4 h-4 mr-3 text-blue-600" />
                        <span>{selectedVehicle.customer_id.email || 'Nicht angegeben'}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <Phone className="w-4 h-4 mr-3 text-blue-600" />
                        <span>{selectedVehicle.customer_id.phone}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <MapPin className="w-4 h-4 mr-3 text-blue-600" />
                        <span>
                          {selectedVehicle.customer_id.address}, {selectedVehicle.customer_id.zip_code} {selectedVehicle.customer_id.city}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Schließen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Fahrzeug löschen?</h2>
            <p className="text-gray-600 mb-6">
              Möchten Sie das Fahrzeug <strong>{vehicleToDelete?.license_plate}</strong> ({vehicleToDelete?.make} {vehicleToDelete?.vehicleModel}) wirklich löschen? 
              Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;