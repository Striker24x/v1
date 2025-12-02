import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Clock, User, Calendar, DollarSign, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface TimeEntry {
  id: string;
  description: string;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  hourly_rate: number;
  total_amount: number;
  status: 'active' | 'paused' | 'completed';
  is_billable: boolean;
  project_name?: string;
  repair_order_id?: string;
  created_at: string;
  user?: {
    first_name: string;
    last_name: string;
  };
  repair_order?: {
    order_number: string;
    customer?: {
      first_name: string;
      last_name: string;
    };
  };
}

const TimeTracking = () => {
  const { user } = useAuth();
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchTimeEntries();
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchTimeEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('time_entries')
        .select(`
          *,
          user:users(first_name, last_name),
          repair_order:repair_orders(
            order_number,
            customer:customers(first_name, last_name)
          )
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      const entries = data || [];
      setTimeEntries(entries);
      
      // Find active entry
      const active = entries.find(entry => entry.status === 'active');
      setActiveEntry(active || null);
    } catch (error) {
      console.error('Error fetching time entries:', error);
      toast.error('Fehler beim Laden der Zeiterfassung');
    } finally {
      setLoading(false);
    }
  };

  const startTimer = async (description: string, projectName?: string, repairOrderId?: string) => {
    try {
      const { data, error } = await supabase
        .from('time_entries')
        .insert({
          user_id: user?.id,
          description,
          project_name: projectName,
          repair_order_id: repairOrderId,
          start_time: new Date().toISOString(),
          hourly_rate: 45.00, // Default hourly rate
          status: 'active',
          is_billable: true
        })
        .select()
        .single();

      if (error) throw error;
      
      setActiveEntry(data);
      await fetchTimeEntries();
      toast.success('Zeiterfassung gestartet');
    } catch (error) {
      console.error('Error starting timer:', error);
      toast.error('Fehler beim Starten der Zeiterfassung');
    }
  };

  const stopTimer = async (entryId: string) => {
    try {
      const endTime = new Date().toISOString();
      const entry = timeEntries.find(e => e.id === entryId);
      
      if (!entry) return;
      
      const startTime = new Date(entry.start_time);
      const duration = Math.floor((new Date(endTime).getTime() - startTime.getTime()) / (1000 * 60));
      const totalAmount = (duration / 60) * entry.hourly_rate;

      const { error } = await supabase
        .from('time_entries')
        .update({
          end_time: endTime,
          duration_minutes: duration,
          total_amount: totalAmount,
          status: 'completed'
        })
        .eq('id', entryId);

      if (error) throw error;
      
      setActiveEntry(null);
      await fetchTimeEntries();
      toast.success('Zeiterfassung beendet');
    } catch (error) {
      console.error('Error stopping timer:', error);
      toast.error('Fehler beim Beenden der Zeiterfassung');
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getActiveDuration = () => {
    if (!activeEntry) return 0;
    const startTime = new Date(activeEntry.start_time);
    return Math.floor((currentTime.getTime() - startTime.getTime()) / (1000 * 60));
  };

  const getTodayTotal = () => {
    const today = new Date().toDateString();
    return timeEntries
      .filter(entry => new Date(entry.created_at).toDateString() === today)
      .reduce((total, entry) => total + (entry.duration_minutes || 0), 0);
  };

  const getWeekTotal = () => {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    return timeEntries
      .filter(entry => new Date(entry.created_at) >= weekStart)
      .reduce((total, entry) => total + (entry.duration_minutes || 0), 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Zeiterfassung wird geladen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Zeiterfassung</h1>
          <p className="text-gray-600 mt-2">Erfassen Sie Ihre Arbeitszeit</p>
        </div>
        <button 
          onClick={() => setShowNewEntry(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Neue Zeiterfassung</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-blue-600 font-medium">Heute</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{formatDuration(getTodayTotal())}</h3>
          <p className="text-gray-600 text-sm">Gearbeitete Zeit</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Calendar className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-600 font-medium">Woche</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{formatDuration(getWeekTotal())}</h3>
          <p className="text-gray-600 text-sm">Diese Woche</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="w-8 h-8 text-purple-600" />
            <span className="text-sm text-purple-600 font-medium">Umsatz</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            €{timeEntries.reduce((total, entry) => total + entry.total_amount, 0).toFixed(2)}
          </h3>
          <p className="text-gray-600 text-sm">Gesamt</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <User className="w-8 h-8 text-orange-600" />
            <span className="text-sm text-orange-600 font-medium">Aktiv</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {activeEntry ? formatDuration(getActiveDuration()) : '0h 0m'}
          </h3>
          <p className="text-gray-600 text-sm">Laufende Zeit</p>
        </div>
      </div>

      {/* Active Timer */}
      {activeEntry && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Play className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-green-900">{activeEntry.description}</h3>
                <p className="text-green-700">
                  Gestartet: {new Date(activeEntry.start_time).toLocaleTimeString('de-DE')}
                </p>
                {activeEntry.project_name && (
                  <p className="text-sm text-green-600">Projekt: {activeEntry.project_name}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-900">
                {formatDuration(getActiveDuration())}
              </div>
              <button
                onClick={() => stopTimer(activeEntry.id)}
                className="mt-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Square className="w-4 h-4" />
                <span>Stoppen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Time Entries List */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Zeiteinträge</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {timeEntries.map((entry) => (
            <div key={entry.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className={`w-3 h-3 rounded-full ${
                      entry.status === 'active' ? 'bg-green-500' :
                      entry.status === 'paused' ? 'bg-yellow-500' : 'bg-gray-400'
                    }`}></div>
                    <h3 className="font-semibold text-gray-900">{entry.description}</h3>
                    {entry.is_billable && (
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                        Abrechenbar
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Start:</span> {new Date(entry.start_time).toLocaleString('de-DE')}
                    </div>
                    {entry.end_time && (
                      <div>
                        <span className="font-medium">Ende:</span> {new Date(entry.end_time).toLocaleString('de-DE')}
                      </div>
                    )}
                    {entry.project_name && (
                      <div>
                        <span className="font-medium">Projekt:</span> {entry.project_name}
                      </div>
                    )}
                  </div>

                  {entry.repair_order && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Auftrag:</span> {entry.repair_order.order_number}
                      {entry.repair_order.customer && (
                        <span> - {entry.repair_order.customer.first_name} {entry.repair_order.customer.last_name}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {entry.duration_minutes ? formatDuration(entry.duration_minutes) : formatDuration(getActiveDuration())}
                  </div>
                  <div className="text-sm text-gray-600">
                    €{entry.hourly_rate}/h
                  </div>
                  {entry.total_amount > 0 && (
                    <div className="text-sm font-medium text-green-600">
                      €{entry.total_amount.toFixed(2)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {timeEntries.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Zeiteinträge</h3>
            <p className="text-gray-500">Starten Sie Ihre erste Zeiterfassung.</p>
          </div>
        )}
      </div>

      {/* New Entry Modal */}
      {showNewEntry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Neue Zeiterfassung</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              startTimer(
                formData.get('description') as string,
                formData.get('project') as string || undefined
              );
              setShowNewEntry(false);
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Beschreibung</label>
                  <input
                    name="description"
                    type="text"
                    required
                    placeholder="Was arbeiten Sie gerade?"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Projekt (optional)</label>
                  <input
                    name="project"
                    type="text"
                    placeholder="Projektname"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowNewEntry(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Starten
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimeTracking;