import React from 'react';
import {
  Car,
  Users,
  Wrench,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Dashboard = () => {
  // Mock data
  const stats = [
    { label: 'Aktive Reparaturen', value: '12', icon: Wrench, color: 'bg-blue-500', change: '+2' },
    { label: 'Kunden heute', value: '8', icon: Users, color: 'bg-green-500', change: '+1' },
    { label: 'Fahrzeuge in Werkstatt', value: '15', icon: Car, color: 'bg-orange-500', change: '+3' },
    { label: 'Wartend auf Teile', value: '4', icon: AlertTriangle, color: 'bg-red-500', change: '0' },
  ];

  const weeklyData = [
    { name: 'Mo', reparaturen: 8, kunden: 12 },
    { name: 'Di', reparaturen: 12, kunden: 15 },
    { name: 'Mi', reparaturen: 10, kunden: 18 },
    { name: 'Do', reparaturen: 15, kunden: 20 },
    { name: 'Fr', reparaturen: 18, kunden: 25 },
    { name: 'Sa', reparaturen: 6, kunden: 8 },
    { name: 'So', reparaturen: 3, kunden: 5 },
  ];

  const revenueData = [
    { name: 'Jan', umsatz: 45000 },
    { name: 'Feb', umsatz: 52000 },
    { name: 'Mar', umsatz: 48000 },
    { name: 'Apr', umsatz: 61000 },
    { name: 'Mai', umsatz: 55000 },
    { name: 'Jun', umsatz: 67000 },
  ];

  const todaysTasks = [
    { id: 1, customer: 'Hans Müller', vehicle: 'BMW 320i', task: 'Inspektion', time: '09:00', status: 'in_progress' },
    { id: 2, customer: 'Anna Schmidt', vehicle: 'VW Golf', task: 'Bremsen prüfen', time: '10:30', status: 'pending' },
    { id: 3, customer: 'Peter Weber', vehicle: 'Mercedes C-Klasse', task: 'Ölwechsel', time: '11:00', status: 'completed' },
    { id: 4, customer: 'Maria Wagner', vehicle: 'Audi A4', task: 'Klimaanlage', time: '14:00', status: 'pending' },
    { id: 5, customer: 'Thomas Klein', vehicle: 'Ford Focus', task: 'TÜV Vorbereitung', time: '15:30', status: 'waiting_parts' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'waiting_parts':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Abgeschlossen';
      case 'in_progress':
        return 'In Bearbeitung';
      case 'waiting_parts':
        return 'Wartet auf Teile';
      default:
        return 'Ausstehend';
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Willkommen zurück! Hier ist Ihre heutige Übersicht.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-green-600 font-medium">
                  {stat.change !== '0' && (stat.change.startsWith('+') ? '↗' : '↘')} {stat.change}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-gray-600 text-sm">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Activity Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Wochenübersicht</h2>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-gray-600">Reparaturen</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-gray-600">Kunden</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="reparaturen" fill="#3B82F6" />
              <Bar dataKey="kunden" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Trend */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Umsatzentwicklung</h2>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`€${value.toLocaleString()}`, 'Umsatz']} />
              <Line type="monotone" dataKey="umsatz" stroke="#3B82F6" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Heutige Termine
          </h2>
          <button className="text-blue-600 hover:text-blue-700 font-medium">
            Alle anzeigen
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left border-b border-gray-200">
                <th className="pb-3 text-sm font-medium text-gray-600">Zeit</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Kunde</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Fahrzeug</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Aufgabe</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Status</th>
                <th className="pb-3 text-sm font-medium text-gray-600">Aktion</th>
              </tr>
            </thead>
            <tbody>
              {todaysTasks.map((task) => (
                <tr key={task.id} className="border-b border-gray-100">
                  <td className="py-4 text-sm font-medium text-gray-900">{task.time}</td>
                  <td className="py-4 text-sm text-gray-900">{task.customer}</td>
                  <td className="py-4 text-sm text-gray-600">{task.vehicle}</td>
                  <td className="py-4 text-sm text-gray-600">{task.task}</td>
                  <td className="py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {getStatusText(task.status)}
                    </span>
                  </td>
                  <td className="py-4">
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;