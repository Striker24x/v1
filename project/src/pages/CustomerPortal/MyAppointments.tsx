import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Plus, Clock, Car, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { format, isAfter, isBefore } from 'date-fns';

interface Appointment {
  _id: string;
  appointment_type: string;
  scheduled_date: Date;
  duration_minutes: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  description: string;
  vehicle?: {
    make: string;
    model: string;
    license_plate: string;
  };
  notes?: string;
  created_at: Date;
}

const MyAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const loadAppointments = async () => {
    try {
      setAppointments([
        {
          _id: '1',
          appointment_type: 'Hauptuntersuchung',
          scheduled_date: new Date('2024-12-15T10:00:00'),
          duration_minutes: 60,
          status: 'confirmed',
          description: 'Hauptuntersuchung und Abgasuntersuchung',
          vehicle: {
            make: 'BMW',
            model: '320d',
            license_plate: 'B-AB 123'
          },
          notes: 'Bitte TÜV-Bericht mitbringen',
          created_at: new Date('2024-11-01')
        },
        {
          _id: '2',
          appointment_type: 'Ölwechsel',
          scheduled_date: new Date('2024-11-01T14:00:00'),
          duration_minutes: 30,
          status: 'completed',
          description: 'Ölwechsel + Ölfilter',
          vehicle: {
            make: 'VW',
            model: 'Golf GTI',
            license_plate: 'B-XY 789'
          },
          created_at: new Date('2024-10-25')
        },
        {
          _id: '3',
          appointment_type: 'Reifenwechsel',
          scheduled_date: new Date('2024-10-15T09:30:00'),
          duration_minutes: 45,
          status: 'completed',
          description: 'Winterreifen montieren',
          vehicle: {
            make: 'BMW',
            model: '320d',
            license_plate: 'B-AB 123'
          },
          created_at: new Date('2024-10-01')
        }
      ]);
      setLoading(false);
    } catch (error) {
      console.error('Error loading appointments:', error);
      setLoading(false);
    }
  };

  const futureAppointments = appointments.filter(a => 
    isAfter(new Date(a.scheduled_date), new Date())
  );
  
  const pastAppointments = appointments.filter(a => 
    isBefore(new Date(a.scheduled_date), new Date())
  );

  const getStatusConfig = (status: string) => {
    const configs: any = {
      pending: {
        label: 'Ausstehend',
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-700'
      },
      confirmed: {
        label: 'Bestätigt',
        icon: CheckCircle,
        color: 'bg-green-100 text-green-700'
      },
      completed: {
        label: 'Abgeschlossen',
        icon: CheckCircle,
        color: 'bg-blue-100 text-blue-700'
      },
      cancelled: {
        label: 'Storniert',
        icon: XCircle,
        color: 'bg-red-100 text-red-700'
      }
    };
    return configs[status] || configs.pending;
  };

  const getAppointmentTypeIcon = (type: string) => {
    return '🔧';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lädt Termine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meine Termine</h1>
          <p className="text-gray-600 mt-1">Verwalten Sie Ihre Werkstatt-Termine</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Neuen Termin anfragen
        </button>
      </div>

      {/* Kommende Termine */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Kommende Termine</h2>
        {futureAppointments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Keine kommenden Termine</h3>
            <p className="text-gray-600 mb-6">Sie haben aktuell keine bevorstehenden Termine</p>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Ersten Termin anfragen
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {futureAppointments.map((appointment) => {
              const statusConfig = getStatusConfig(appointment.status);
              const StatusIcon = statusConfig.icon;
              
              return (
                <div
                  key={appointment._id}
                  className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl shadow-md hover:shadow-lg transition-all p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">{getAppointmentTypeIcon(appointment.appointment_type)}</span>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{appointment.appointment_type}</h3>
                          <p className="text-sm text-gray-700">{appointment.description}</p>
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${statusConfig.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {statusConfig.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-600">Datum & Uhrzeit</p>
                        <p className="font-semibold text-gray-900">
                          {format(new Date(appointment.scheduled_date), 'dd.MM.yyyy, HH:mm')} Uhr
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-600">Dauer</p>
                        <p className="font-semibold text-gray-900">{appointment.duration_minutes} Minuten</p>
                      </div>
                    </div>
                  </div>

                  {appointment.vehicle && (
                    <div className="flex items-center gap-2 p-3 bg-white bg-opacity-70 rounded-lg mb-4">
                      <Car className="w-5 h-5 text-gray-600" />
                      <span className="text-sm text-gray-900 font-medium">
                        {appointment.vehicle.make} {appointment.vehicle.model} ({appointment.vehicle.license_plate})
                      </span>
                    </div>
                  )}

                  {appointment.notes && (
                    <div className="p-3 bg-blue-200 bg-opacity-50 rounded-lg mb-4">
                      <p className="text-sm text-blue-900">
                        <strong>Hinweis:</strong> {appointment.notes}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 mt-4 pt-4 border-t border-blue-200">
                    <button
                      onClick={() => setSelectedAppointment(appointment)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Details
                    </button>
                    {appointment.status === 'confirmed' && (
                      <>
                        <button className="px-4 py-2 bg-white text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors font-medium">
                          Ändern
                        </button>
                        <button className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium">
                          Absagen
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Vergangene Termine */}
      {pastAppointments.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Vergangene Termine</h2>
          <div className="space-y-3">
            {pastAppointments.slice(0, 5).map((appointment) => {
              const statusConfig = getStatusConfig(appointment.status);
              const StatusIcon = statusConfig.icon;
              
              return (
                <div
                  key={appointment._id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-5 cursor-pointer"
                  onClick={() => setSelectedAppointment(appointment)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{appointment.appointment_type}</h4>
                        <p className="text-sm text-gray-600">
                          {format(new Date(appointment.scheduled_date), 'dd.MM.yyyy, HH:mm')} Uhr
                        </p>
                        {appointment.vehicle && (
                          <p className="text-xs text-gray-500">
                            {appointment.vehicle.make} {appointment.vehicle.model}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusConfig.color}`}>
                      {statusConfig.label}
                    </span>
                  </div>
                </div>
              );
            })}
            {pastAppointments.length > 5 && (
              <button className="w-full py-3 text-blue-600 hover:text-blue-700 font-medium text-sm">
                Alle {pastAppointments.length} Termine anzeigen →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedAppointment && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedAppointment(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">Termin-Details</h2>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl text-gray-500">×</span>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="text-center py-4">
                <span className="text-5xl mb-3 block">{getAppointmentTypeIcon(selectedAppointment.appointment_type)}</span>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedAppointment.appointment_type}</h3>
                <p className="text-gray-600">{selectedAppointment.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Datum</p>
                  <p className="font-semibold text-gray-900">
                    {format(new Date(selectedAppointment.scheduled_date), 'dd.MM.yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Uhrzeit</p>
                  <p className="font-semibold text-gray-900">
                    {format(new Date(selectedAppointment.scheduled_date), 'HH:mm')} Uhr
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Dauer</p>
                  <p className="font-semibold text-gray-900">{selectedAppointment.duration_minutes} Minuten</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusConfig(selectedAppointment.status).color}`}>
                    {getStatusConfig(selectedAppointment.status).label}
                  </span>
                </div>
              </div>

              {selectedAppointment.vehicle && (
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-sm text-gray-500 mb-2">Fahrzeug</p>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Car className="w-8 h-8 text-gray-600" />
                    <div>
                      <p className="font-semibold text-gray-900">
                        {selectedAppointment.vehicle.make} {selectedAppointment.vehicle.model}
                      </p>
                      <p className="text-sm text-gray-600">{selectedAppointment.vehicle.license_plate}</p>
                    </div>
                  </div>
                </div>
              )}

              {selectedAppointment.notes && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-blue-900 mb-1">Hinweise:</p>
                  <p className="text-sm text-blue-800">{selectedAppointment.notes}</p>
                </div>
              )}

              <div className="border-t border-gray-200 pt-4">
                <p className="text-xs text-gray-500">
                  Termin erstellt am {format(new Date(selectedAppointment.created_at), 'dd.MM.yyyy')}
                </p>
              </div>

              {selectedAppointment.status === 'confirmed' && isAfter(new Date(selectedAppointment.scheduled_date), new Date()) && (
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                    Termin ändern
                  </button>
                  <button className="flex-1 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium">
                    Termin absagen
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;