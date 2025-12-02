import React, { useState, useEffect } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { format } from 'date-fns';
import AppointmentFormModal from './AppointmentFormModal';
import api from '../../lib/api';

const AppointmentsTab: React.FC<{ customerId: string; customer: any }> = ({ customerId, customer }) => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const loadAppointments = () => {
    setLoading(true);
    api.getCustomerAppointments(customerId)
      .then(setAppointments)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, [customerId]);

  const handleSuccess = () => {
    loadAppointments();
    setSelectedAppointment(null);
  };

  const handleEdit = (appointment: any) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAppointment(null);
  };

  if (loading) return <div className="text-center py-8">Lädt...</div>;

  const futureAppointments = appointments.filter(a => new Date(a.start_time) >= new Date());
  const pastAppointments = appointments.filter(a => new Date(a.start_time) < new Date());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Termine</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Neuer Termin
        </button>
      </div>

      {/* Future Appointments */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Kommende Termine</h3>
        {futureAppointments.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-600">Keine kommenden Termine</p>
          </div>
        ) : (
          <div className="space-y-3">
            {futureAppointments.map((apt) => (
              <div
                key={apt._id}
                className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleEdit(apt)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-gray-900">{apt.title}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{apt.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-700">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(apt.start_time), 'dd.MM.yyyy HH:mm')} Uhr
                      </span>
                      <span>Dauer: {apt.duration} Min.</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Appointments */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Vergangene Termine</h3>
        {pastAppointments.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-600">Keine vergangenen Termine</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pastAppointments.slice(0, 10).map((apt) => (
              <div
                key={apt._id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleEdit(apt)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium text-gray-900">{apt.title}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {format(new Date(apt.start_time), 'dd.MM.yyyy HH:mm')} Uhr
                    </div>
                    {apt.completed_work && (
                      <p className="text-sm text-gray-600 mt-2">{apt.completed_work}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AppointmentFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        customerId={customerId}
        onSuccess={handleSuccess}
        appointment={selectedAppointment}
      />
    </div>
  );
};

export default AppointmentsTab;