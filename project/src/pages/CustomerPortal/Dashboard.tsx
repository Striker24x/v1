import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import {
  Car,
  FileText,
  ShoppingCart,
  Receipt,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  MessageCircle,
  ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    vehicles: 0,
    activeOrders: 0,
    upcomingAppointments: 0,
    unpaidInvoices: 0
  });
  const [nextAppointment, setNextAppointment] = useState<any>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      // In production würden wir hier echte API-Calls machen
      // Für jetzt verwenden wir Mock-Daten
      setStats({
        vehicles: 2,
        activeOrders: 1,
        upcomingAppointments: 1,
        unpaidInvoices: 0
      });

      setNextAppointment({
        _id: '1',
        scheduled_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        appointment_type: 'Hauptuntersuchung',
        vehicle: {
          make: 'BMW',
          model: '320d',
          license_plate: 'B-AB 123'
        },
        description: 'Hauptuntersuchung und Abgasuntersuchung'
      });

      setRecentActivity([
        {
          type: 'invoice',
          title: 'Rechnung #2024-045 erstellt',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          status: 'paid'
        },
        {
          type: 'order',
          title: 'Auftrag #A-123 abgeschlossen',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          status: 'completed'
        },
        {
          type: 'appointment',
          title: 'Termin bestätigt',
          date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          status: 'confirmed'
        }
      ]);

      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoading(false);
    }
  };

  const quickStats = [
    {
      name: 'Fahrzeuge',
      value: stats.vehicles,
      icon: Car,
      color: 'blue',
      link: '/portal/vehicles'
    },
    {
      name: 'Aktive Aufträge',
      value: stats.activeOrders,
      icon: ShoppingCart,
      color: 'green',
      link: '/portal/orders'
    },
    {
      name: 'Nächster Termin',
      value: stats.upcomingAppointments,
      icon: Calendar,
      color: 'purple',
      link: '/portal/appointments'
    },
    {
      name: 'Offene Rechnungen',
      value: stats.unpaidInvoices,
      icon: Receipt,
      color: stats.unpaidInvoices > 0 ? 'red' : 'gray',
      link: '/portal/invoices'
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: any = {
      blue: 'bg-blue-500 text-blue-600',
      green: 'bg-green-500 text-green-600',
      purple: 'bg-purple-500 text-purple-600',
      red: 'bg-red-500 text-red-600',
      gray: 'bg-gray-500 text-gray-600'
    };
    return colors[color] || colors.blue;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'invoice':
        return Receipt;
      case 'order':
        return ShoppingCart;
      case 'appointment':
        return Calendar;
      default:
        return FileText;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lädt Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Willkommen zurück, {user?.first_name}! 👋
            </h1>
            <p className="text-blue-100">
              Ihre Fahrzeuge sind in besten Händen
            </p>
          </div>
          <div className="hidden md:block">
            <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Car className="w-12 h-12" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat) => {
          const Icon = stat.icon;
          const colorClasses = getColorClasses(stat.color);
          const bgColor = colorClasses.split(' ')[0];
          const textColor = colorClasses.split(' ')[1];
          
          return (
            <Link
              key={stat.name}
              to={stat.link}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-6 group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${bgColor} bg-opacity-10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-6 h-6 ${textColor}`} />
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.name}</p>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Next Appointment */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-blue-600" />
                Nächster Termin
              </h2>
              <Link to="/portal/appointments" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Alle Termine →
              </Link>
            </div>

            {nextAppointment ? (
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <p className="text-lg font-semibold text-gray-900">
                        {format(new Date(nextAppointment.scheduled_date), 'dd.MM.yyyy')}
                      </p>
                    </div>
                    <p className="text-blue-700 font-medium mb-1">{nextAppointment.appointment_type}</p>
                    <p className="text-gray-700 text-sm mb-3">{nextAppointment.description}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Car className="w-4 h-4" />
                      <span>
                        {nextAppointment.vehicle.make} {nextAppointment.vehicle.model} 
                        ({nextAppointment.vehicle.license_plate})
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      Bestätigt
                    </span>
                  </div>
                </div>
                <div className="flex gap-3 mt-4 pt-4 border-t border-blue-200">
                  <Link
                    to={`/portal/appointments/${nextAppointment._id}`}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Details ansehen
                  </Link>
                  <button className="px-4 py-2 bg-white text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium">
                    Ändern
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-xl">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-4">Keine kommenden Termine</p>
                <Link
                  to="/portal/appointments"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Termin anfragen
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Schnellzugriff</h2>
          <div className="space-y-3">
            <Link
              to="/portal/appointments"
              className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group"
            >
              <Calendar className="w-5 h-5 text-blue-600" />
              <span className="text-gray-900 font-medium group-hover:text-blue-600">Termin buchen</span>
            </Link>
            <Link
              to="/portal/messages"
              className="flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors group"
            >
              <MessageCircle className="w-5 h-5 text-green-600" />
              <span className="text-gray-900 font-medium group-hover:text-green-600">Werkstatt kontaktieren</span>
            </Link>
            <Link
              to="/portal/vehicles"
              className="flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors group"
            >
              <Car className="w-5 h-5 text-purple-600" />
              <span className="text-gray-900 font-medium group-hover:text-purple-600">Fahrzeuge anzeigen</span>
            </Link>
            <Link
              to="/portal/invoices"
              className="flex items-center gap-3 p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors group"
            >
              <Receipt className="w-5 h-5 text-orange-600" />
              <span className="text-gray-900 font-medium group-hover:text-orange-600">Rechnungen ansehen</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Letzte Aktivitäten
          </h2>
        </div>

        {recentActivity.length > 0 ? (
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={index} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(activity.date), 'dd.MM.yyyy')}
                    </p>
                  </div>
                  {activity.status === 'paid' && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                      Bezahlt
                    </span>
                  )}
                  {activity.status === 'completed' && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                      Abgeschlossen
                    </span>
                  )}
                  {activity.status === 'confirmed' && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                      Bestätigt
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-xl">
            <p className="text-gray-600">Keine Aktivitäten vorhanden</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;