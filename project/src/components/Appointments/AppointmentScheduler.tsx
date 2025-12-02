import React, { useState } from 'react';
import {
  Calendar as CalendarIcon, Clock, User, Car, Plus, Filter,
  ChevronLeft, ChevronRight, MapPin, Phone, Mail
} from 'lucide-react';

const AppointmentScheduler = () => {
  const [currentView, setCurrentView] = useState('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showNewAppointment, setShowNewAppointment] = useState(false);

  const appointments = [
    {
      id: 1,
      title: 'Inspektion - Hans Müller',
      start: new Date(2024, 0, 15, 9, 0),
      end: new Date(2024, 0, 15, 11, 0),
      customer: 'Hans Müller',
      vehicle: 'BMW 320i (M-AB 123)',
      mechanic: 'Max Mustermann',
      service: 'Inspektion',
      status: 'confirmed',
      phone: '+49 123 456 7890',
      email: 'hans.mueller@email.com'
    },
    {
      id: 2,
      title: 'Bremsen - Anna Schmidt',
      start: new Date(2024, 0, 15, 14, 0),
      end: new Date(2024, 0, 15, 16, 0),
      customer: 'Anna Schmidt',
      vehicle: 'VW Golf (HH-CD 456)',
      mechanic: 'Tom Weber',
      service: 'Bremsenwechsel',
      status: 'scheduled',
      phone: '+49 987 654 3210',
      email: 'anna.schmidt@email.com'
    },
    {
      id: 3,
      title: 'Ölwechsel - Peter Weber',
      start: new Date(2024, 0, 16, 10, 30),
      end: new Date(2024, 0, 16, 11, 30),
      customer: 'Peter Weber',
      vehicle: 'Mercedes C200 (K-EF 789)',
      mechanic: 'Lisa Klein',
      service: 'Ölwechsel',
      status: 'confirmed',
      phone: '+49 555 123 4567',
      email: 'peter.weber@email.com'
    }
  ];

  const mechanics = [
    { id: '1', name: 'Max Mustermann', color: '#3B82F6' },
    { id: '2', name: 'Tom Weber', color: '#10B981' },
    { id: '3', name: 'Lisa Klein', color: '#F59E0B' },
    { id: '4', name: 'Anna Müller', color: '#EF4444' }
  ];

  const workstations = [
    { id: '1', name: 'Hebebühne 1', available: true },
    { id: '2', name: 'Hebebühne 2', available: false },
    { id: '3', name: 'Hebebühne 3', available: true },
    { id: '4', name: 'Diagnose-Platz', available: true }
  ];

  const getEventStyle = (event) => {
    const mechanic = mechanics.find(m => m.name === event.mechanic);
    return {
      style: {
        backgroundColor: mechanic?.color || '#6B7280',
        borderColor: mechanic?.color || '#6B7280',
        color: 'white'
      }
    };
  };

  const handleSelectSlot = ({ start, end }) => {
    setShowNewAppointment(true);
  };

  const handleSelectEvent = (event) => {
    console.log('Selected event:', event);
  };

  const messages = {
    allDay: 'Ganztägig',
    previous: 'Zurück',
    next: 'Weiter',
    today: 'Heute',
    month: 'Monat',
    week: 'Woche',
    day: 'Tag',
    agenda: 'Agenda',
    date: 'Datum',
    time: 'Zeit',
    event: 'Termin',
    noEventsInRange: 'Keine Termine in diesem Zeitraum',
    showMore: (total) => `+ ${total} weitere`
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Terminplanung</h1>
          <p className="text-gray-600 mt-2">Verwalten Sie Termine, Mitarbeiter und Ressourcen</p>
        </div>
        <button 
          onClick={() => setShowNewAppointment(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Neuer Termin</span>
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <CalendarIcon className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-green-600 font-medium">+3</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">18</h3>
          <p className="text-gray-600 text-sm">Termine heute</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <User className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-600 font-medium">87%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">4/4</h3>
          <p className="text-gray-600 text-sm">Mechaniker aktiv</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <MapPin className="w-8 h-8 text-orange-600" />
            <span className="text-sm text-orange-600 font-medium">3/4</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">75%</h3>
          <p className="text-gray-600 text-sm">Arbeitsplätze belegt</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 text-purple-600" />
            <span className="text-sm text-green-600 font-medium">+15min</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">2.5h</h3>
          <p className="text-gray-600 text-sm">Ø Termindauer</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Terminkalender</h2>
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1 text-sm border border-gray-200 rounded hover:bg-gray-50">
                Tag
              </button>
              <button className="px-3 py-1 text-sm bg-blue-100 text-blue-700 border border-blue-200 rounded">
                Woche
              </button>
              <button className="px-3 py-1 text-sm border border-gray-200 rounded hover:bg-gray-50">
                Monat
              </button>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-8 text-center" style={{ height: '600px' }}>
            <CalendarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Kalender-Ansicht</h3>
            <p className="text-gray-500 mb-6">
              Hier wird der interaktive Terminkalender angezeigt
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto">
              {appointments
                .filter(apt => new Date(apt.start).toDateString() === new Date().toDateString())
                .map((appointment) => (
                <div key={appointment.id} className="bg-white p-4 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">
                      {new Date(appointment.start).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      appointment.status === 'confirmed' 
                        ? 'text-green-600 bg-green-100'
                        : 'text-orange-600 bg-orange-100'
                    }`}>
                      {appointment.status === 'confirmed' ? 'Bestätigt' : 'Geplant'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{appointment.customer}</p>
                  <p className="text-xs text-gray-500">{appointment.service}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Mechanics */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Mechaniker</h3>
            <div className="space-y-3">
              {mechanics.map((mechanic) => (
                <div key={mechanic.id} className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: mechanic.color }}
                  ></div>
                  <span className="text-sm text-gray-700">{mechanic.name}</span>
                  <div className="flex-1"></div>
                  <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    Verfügbar
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Workstations */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Arbeitsplätze</h3>
            <div className="space-y-3">
              {workstations.map((station) => (
                <div key={station.id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{station.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    station.available 
                      ? 'text-green-600 bg-green-100' 
                      : 'text-red-600 bg-red-100'
                  }`}>
                    {station.available ? 'Frei' : 'Belegt'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Appointments */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Heute</h3>
            <div className="space-y-3">
              {appointments
                .filter(apt => new Date(apt.start).toDateString() === new Date().toDateString())
                .map((appointment) => (
                <div key={appointment.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">
                      {new Date(appointment.start).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      appointment.status === 'confirmed' 
                        ? 'text-green-600 bg-green-100'
                        : 'text-orange-600 bg-orange-100'
                    }`}>
                      {appointment.status === 'confirmed' ? 'Bestätigt' : 'Geplant'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{appointment.customer}</p>
                  <p className="text-xs text-gray-500">{appointment.service}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* New Appointment Modal */}
      {showNewAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Neuer Termin</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kunde</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option>Kunde auswählen...</option>
                  <option>Hans Müller</option>
                  <option>Anna Schmidt</option>
                  <option>Peter Weber</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option>Service auswählen...</option>
                  <option>Inspektion</option>
                  <option>Ölwechsel</option>
                  <option>Bremsenservice</option>
                  <option>Reparatur</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Datum</label>
                  <input 
                    type="date" 
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zeit</label>
                  <input 
                    type="time" 
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mechaniker</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option>Mechaniker zuweisen...</option>
                  {mechanics.map(mechanic => (
                    <option key={mechanic.id}>{mechanic.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button 
                onClick={() => setShowNewAppointment(false)}
                className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Abbrechen
              </button>
              <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Termin erstellen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentScheduler;