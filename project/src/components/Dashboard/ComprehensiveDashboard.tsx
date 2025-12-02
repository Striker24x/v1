import React, { useState, useEffect } from 'react';
import {
  Car, Users, Wrench, Calendar, DollarSign, AlertTriangle,
  TrendingUp, Clock, CheckCircle, Package, Star, Settings,
  BarChart3, PieChart, Activity, Bell, MessageSquare
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
         LineChart, Line, PieChart as RechartsPieChart, Cell, AreaChart, Area, Pie } from 'recharts';

const ComprehensiveDashboard = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  // Mock data - in real app, this would come from API
  const metrics = {
    total_customers: 1247,
    active_repairs: 23,
    pending_appointments: 18,
    monthly_revenue: 45670,
    customer_satisfaction: 4.7,
    parts_low_stock: 12,
    overdue_payments: 8,
    staff_utilization: 87
  };

  const revenueData = [
    { name: 'Jan', revenue: 42000, repairs: 156, customers: 89 },
    { name: 'Feb', revenue: 38000, repairs: 142, customers: 76 },
    { name: 'Mar', revenue: 45000, repairs: 168, customers: 94 },
    { name: 'Apr', revenue: 52000, repairs: 189, customers: 112 },
    { name: 'Mai', revenue: 48000, repairs: 175, customers: 98 },
    { name: 'Jun', revenue: 55000, repairs: 201, customers: 125 }
  ];

  const serviceDistribution = [
    { name: 'Reparaturen', value: 45, color: '#3B82F6' },
    { name: 'Wartung', value: 30, color: '#10B981' },
    { name: 'Inspektion', value: 15, color: '#F59E0B' },
    { name: 'Sonstiges', value: 10, color: '#EF4444' }
  ];

  const staffUtilization = [
    { name: 'Max Mustermann', utilization: 92, hours: 37 },
    { name: 'Anna Schmidt', utilization: 88, hours: 35 },
    { name: 'Tom Weber', utilization: 85, hours: 34 },
    { name: 'Lisa Klein', utilization: 79, hours: 32 }
  ];

  const recentActivities = [
    { id: 1, type: 'repair_completed', message: 'Reparatur RO-2024-156 abgeschlossen', time: '10 Min' },
    { id: 2, type: 'new_customer', message: 'Neuer Kunde: Maria Wagner registriert', time: '25 Min' },
    { id: 3, type: 'appointment_scheduled', message: 'Termin für BMW 320i geplant', time: '1 Std' },
    { id: 4, type: 'payment_received', message: 'Zahlung von €450 erhalten', time: '2 Std' },
    { id: 5, type: 'low_stock', message: 'Bremsbeläge unter Mindestbestand', time: '3 Std' }
  ];

  const upcomingAppointments = [
    { id: 1, time: '09:00', customer: 'Hans Müller', vehicle: 'VW Golf', service: 'Inspektion' },
    { id: 2, time: '10:30', customer: 'Anna Schmidt', vehicle: 'BMW 320i', service: 'Bremsen' },
    { id: 3, time: '14:00', customer: 'Peter Weber', vehicle: 'Mercedes C200', service: 'Ölwechsel' },
    { id: 4, time: '15:30', customer: 'Maria Klein', vehicle: 'Audi A4', service: 'Klimaservice' }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'repair_completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'new_customer': return <Users className="w-4 h-4 text-blue-500" />;
      case 'appointment_scheduled': return <Calendar className="w-4 h-4 text-purple-500" />;
      case 'payment_received': return <DollarSign className="w-4 h-4 text-green-500" />;
      case 'low_stock': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Werkstatt Dashboard</h1>
          <p className="text-gray-600 mt-2">Umfassende Übersicht aller Geschäftsprozesse</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Letzte 7 Tage</option>
            <option value="30d">Letzte 30 Tage</option>
            <option value="90d">Letzte 90 Tage</option>
            <option value="1y">Letztes Jahr</option>
          </select>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-sm text-green-600 font-medium">+12%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{metrics.total_customers.toLocaleString()}</h3>
          <p className="text-gray-600 text-sm">Gesamtkunden</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Wrench className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-sm text-green-600 font-medium">+3</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{metrics.active_repairs}</h3>
          <p className="text-gray-600 text-sm">Aktive Reparaturen</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-sm text-green-600 font-medium">+8%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">€{metrics.monthly_revenue.toLocaleString()}</h3>
          <p className="text-gray-600 text-sm">Monatsumsatz</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-sm text-green-600 font-medium">+0.2</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{metrics.customer_satisfaction}</h3>
          <p className="text-gray-600 text-sm">Kundenzufriedenheit</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Umsatzentwicklung</h2>
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-sm text-gray-600">Umsatz</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm text-gray-600">Reparaturen</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value, name) => [
                name === 'revenue' ? `€${value.toLocaleString()}` : value,
                name === 'revenue' ? 'Umsatz' : 'Reparaturen'
              ]} />
              <Area type="monotone" dataKey="revenue" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="repairs" stackId="2" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Service Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Service-Verteilung</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <Pie
                data={serviceDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {serviceDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}%`, 'Anteil']} />
            </RechartsPieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {serviceDistribution.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: item.color }}></div>
                <span className="text-sm text-gray-600">{item.name}: {item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Staff Utilization & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Staff Utilization */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Mitarbeiter-Auslastung</h2>
          <div className="space-y-4">
            {staffUtilization.map((staff, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{staff.name}</span>
                  <span className="text-sm text-gray-600">{staff.utilization}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${staff.utilization}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500">{staff.hours}h diese Woche</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Letzte Aktivitäten</h2>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{activity.message}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Heutige Termine</h2>
          <div className="space-y-4">
            {upcomingAppointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{appointment.time}</p>
                    <span className="text-xs text-gray-500">{appointment.service}</span>
                  </div>
                  <p className="text-sm text-gray-600">{appointment.customer}</p>
                  <p className="text-xs text-gray-500">{appointment.vehicle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Schnellaktionen</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            <Users className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-blue-900">Neuer Kunde</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <Wrench className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-green-900">Reparatur</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            <Calendar className="w-8 h-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-purple-900">Termin</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
            <Package className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-orange-900">Teile</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
            <MessageSquare className="w-8 h-8 text-red-600 mb-2" />
            <span className="text-sm font-medium text-red-900">Nachricht</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <Settings className="w-8 h-8 text-gray-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Einstellungen</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComprehensiveDashboard;