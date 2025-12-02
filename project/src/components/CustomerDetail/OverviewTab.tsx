import React, { useState, useEffect } from 'react';
import { 
  Clock, Car, FileText, DollarSign, Calendar, 
  AlertTriangle, CheckCircle, XCircle, TrendingUp
} from 'lucide-react';
import api from '../../lib/api';
import { format } from 'date-fns';

interface OverviewTabProps {
  customer: any;
  onRefresh: () => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ customer }) => {
  const [stats, setStats] = useState({
    activeOrders: 0,
    completedOrders: 0,
    pendingInvoices: 0,
    totalSpent: 0,
    nextAppointment: null as any,
    lastVisit: null as any
  });
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverviewData();
  }, [customer._id]);

  const fetchOverviewData = async () => {
    try {
      setLoading(true);
      
      // Fetch vehicles
      const vehiclesData = await api.getVehicles();
      const customerVehicles = vehiclesData.filter((v: any) => v.customer_id._id === customer._id);
      setVehicles(customerVehicles);

      // Fetch repair orders
      const orders = await fetch(`http://localhost:3001/api/repair-orders?customer_id=${customer._id}`)
        .then(r => r.json()).catch(() => []);
      
      // Fetch invoices
      const invoices = await fetch(`http://localhost:3001/api/invoices?customer_id=${customer._id}`)
        .then(r => r.json()).catch(() => []);
      
      // Fetch appointments
      const appointments = await fetch(`http://localhost:3001/api/appointments?customer_id=${customer._id}`)
        .then(r => r.json()).catch(() => []);

      // Calculate stats
      const activeOrders = orders.filter((o: any) => ['pending', 'in_progress'].includes(o.status)).length;
      const completedOrders = orders.filter((o: any) => o.status === 'completed').length;
      const pendingInvoices = invoices.filter((i: any) => ['sent', 'partial', 'overdue'].includes(i.status)).length;
      const totalSpent = invoices
        .filter((i: any) => i.status === 'paid')
        .reduce((sum: number, i: any) => sum + i.total, 0);

      const futureAppointments = appointments
        .filter((a: any) => new Date(a.start_time) > new Date() && a.status !== 'cancelled')
        .sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

      const completedAppointments = appointments
        .filter((a: any) => a.status === 'completed')
        .sort((a: any, b: any) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());

      setStats({
        activeOrders,
        completedOrders,
        pendingInvoices,
        totalSpent,
        nextAppointment: futureAppointments[0] || null,
        lastVisit: completedAppointments[0] || null
      });

    } catch (error) {
      console.error('Error fetching overview data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">Aktive Aufträge</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">{stats.activeOrders}</p>
            </div>
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">Abgeschl. Aufträge</p>
              <p className="text-2xl font-bold text-green-900 mt-1">{stats.completedOrders}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 font-medium">Offene Rechnungen</p>
              <p className="text-2xl font-bold text-orange-900 mt-1">{stats.pendingInvoices}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">Gesamt Umsatz</p>
              <p className="text-2xl font-bold text-purple-900 mt-1">
                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(stats.totalSpent)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Customer Information & Next Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Details */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Stammdaten</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-medium text-gray-900">{customer.first_name} {customer.last_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Adresse</p>
              <p className="font-medium text-gray-900">{customer.address}</p>
              <p className="font-medium text-gray-900">{customer.zip_code} {customer.city}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Telefon</p>
              <p className="font-medium text-gray-900">{customer.phone}</p>
            </div>
            {customer.email && (
              <div>
                <p className="text-sm text-gray-600">E-Mail</p>
                <p className="font-medium text-gray-900">{customer.email}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Kundennummer</p>
              <p className="font-mono font-medium text-gray-900">{customer.customer_number}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">NFC-ID</p>
              <p className="font-mono text-xs text-gray-900">{customer.nfc_id}</p>
            </div>
          </div>
        </div>

        {/* Important Dates & Appointments */}
        <div className="space-y-4">
          {/* Next Appointment */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Nächster Termin</h3>
            </div>
            {stats.nextAppointment ? (
              <div>
                <p className="font-medium text-blue-900">{stats.nextAppointment.title}</p>
                <p className="text-sm text-blue-700 mt-1">
                  {format(new Date(stats.nextAppointment.start_time), 'dd.MM.yyyy HH:mm')} Uhr
                </p>
              </div>
            ) : (
              <p className="text-sm text-blue-700">Kein Termin geplant</p>
            )}
          </div>

          {/* Last Visit */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Letzter Besuch</h3>
            </div>
            {stats.lastVisit ? (
              <div>
                <p className="font-medium text-gray-900">{stats.lastVisit.title}</p>
                <p className="text-sm text-gray-700 mt-1">
                  {format(new Date(stats.lastVisit.start_time), 'dd.MM.yyyy')}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-700">Noch kein Besuch</p>
            )}
          </div>
        </div>
      </div>

      {/* Vehicles Overview */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Fahrzeuge</h3>
          <span className="text-sm text-gray-600">{vehicles.length} Fahrzeug(e)</span>
        </div>
        {vehicles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.map((vehicle) => (
              <div key={vehicle._id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                <div className="flex items-start gap-3">
                  <Car className="w-5 h-5 text-gray-400 mt-1" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{vehicle.license_plate}</p>
                    <p className="text-sm text-gray-600">{vehicle.make} {vehicle.vehicleModel}</p>
                    <p className="text-xs text-gray-500 mt-1">Baujahr: {vehicle.year}</p>
                    {vehicle.mileage > 0 && (
                      <p className="text-xs text-gray-500">
                        {vehicle.mileage.toLocaleString('de-DE')} km
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-600 text-center py-4">Noch keine Fahrzeuge hinterlegt</p>
        )}
      </div>
    </div>
  );
};

export default OverviewTab;