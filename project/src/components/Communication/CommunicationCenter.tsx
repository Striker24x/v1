import React, { useState } from 'react';
import {
  Mail, MessageSquare, Phone, Send, Users, Calendar,
  CheckCircle, Clock, AlertCircle, Filter, Search, Plus
} from 'lucide-react';

const CommunicationCenter = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedChannel, setSelectedChannel] = useState('all');

  const communications = [
    {
      id: '1',
      customer_name: 'Hans Müller',
      type: 'email',
      subject: 'Reparatur abgeschlossen - Abholung möglich',
      message: 'Sehr geehrter Herr Müller, Ihr BMW 320i ist repariert und kann abgeholt werden.',
      status: 'sent',
      sent_at: '2024-01-15T14:30:00Z',
      scheduled_at: null
    },
    {
      id: '2',
      customer_name: 'Anna Schmidt',
      type: 'whatsapp',
      subject: null,
      message: 'Hallo Anna, Ihr Termin morgen um 10:00 Uhr ist bestätigt. 🚗',
      status: 'delivered',
      sent_at: '2024-01-15T16:45:00Z',
      scheduled_at: null
    },
    {
      id: '3',
      customer_name: 'Peter Weber',
      type: 'sms',
      subject: null,
      message: 'Terminerinnerung: Inspektion heute um 14:00 Uhr. Werkstatt Schmidt',
      status: 'pending',
      sent_at: null,
      scheduled_at: '2024-01-16T12:00:00Z'
    }
  ];

  const templates = [
    {
      id: '1',
      name: 'Reparatur abgeschlossen',
      type: 'email',
      subject: 'Ihr Fahrzeug ist repariert',
      content: 'Sehr geehrte/r {customer_name}, Ihr {vehicle} ist repariert und kann abgeholt werden.'
    },
    {
      id: '2',
      name: 'Terminerinnerung',
      type: 'sms',
      subject: null,
      content: 'Terminerinnerung: {service} am {date} um {time} Uhr. Werkstatt Schmidt'
    },
    {
      id: '3',
      name: 'Kostenvoranschlag',
      type: 'whatsapp',
      subject: null,
      content: 'Hallo {customer_name}, hier ist Ihr Kostenvoranschlag für {vehicle}: {amount}€'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'delivered': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-orange-500" />;
      case 'failed': return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    const statusTexts = {
      sent: 'Gesendet',
      delivered: 'Zugestellt',
      pending: 'Ausstehend',
      failed: 'Fehlgeschlagen'
    };
    return statusTexts[status] || 'Unbekannt';
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-5 h-5 text-blue-600" />;
      case 'whatsapp': return <MessageSquare className="w-5 h-5 text-green-600" />;
      case 'sms': return <Phone className="w-5 h-5 text-orange-600" />;
      default: return <Mail className="w-5 h-5 text-gray-600" />;
    }
  };

  const stats = {
    total_sent: 156,
    email_sent: 89,
    whatsapp_sent: 45,
    sms_sent: 22,
    delivery_rate: 94.2
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kommunikationszentrale</h1>
          <p className="text-gray-600 mt-2">Multi-Channel-Kommunikation mit Ihren Kunden</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Neue Nachricht</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Send className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-green-600 font-medium">+12</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.total_sent}</h3>
          <p className="text-gray-600 text-sm">Gesamt gesendet</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Mail className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-blue-600 font-medium">{stats.email_sent}</span>
          </div>
          <h3 className="text-lg font-bold text-gray-900">E-Mails</h3>
          <p className="text-gray-600 text-sm">Diese Woche</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <MessageSquare className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-600 font-medium">{stats.whatsapp_sent}</span>
          </div>
          <h3 className="text-lg font-bold text-gray-900">WhatsApp</h3>
          <p className="text-gray-600 text-sm">Diese Woche</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Phone className="w-8 h-8 text-orange-600" />
            <span className="text-sm text-orange-600 font-medium">{stats.sms_sent}</span>
          </div>
          <h3 className="text-lg font-bold text-gray-900">SMS</h3>
          <p className="text-gray-600 text-sm">Diese Woche</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-600 font-medium">+2.1%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.delivery_rate}%</h3>
          <p className="text-gray-600 text-sm">Zustellrate</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Übersicht', count: communications.length },
              { id: 'templates', label: 'Vorlagen', count: templates.length },
              { id: 'scheduled', label: 'Geplant', count: 3 },
              { id: 'analytics', label: 'Statistiken', count: null }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 pb-4 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="p-6">
            {/* Filters */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Nachrichten suchen..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <select
                value={selectedChannel}
                onChange={(e) => setSelectedChannel(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Alle Kanäle</option>
                <option value="email">E-Mail</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="sms">SMS</option>
              </select>
            </div>

            {/* Communications List */}
            <div className="space-y-4">
              {communications.map((comm) => (
                <div key={comm.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      {getChannelIcon(comm.type)}
                      <div>
                        <h3 className="font-semibold text-gray-900">{comm.customer_name}</h3>
                        {comm.subject && (
                          <p className="text-sm text-gray-600">{comm.subject}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(comm.status)}
                      <span className="text-sm text-gray-600">{getStatusText(comm.status)}</span>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-3">{comm.message}</p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="capitalize">{comm.type}</span>
                    <span>
                      {comm.sent_at 
                        ? `Gesendet: ${new Date(comm.sent_at).toLocaleString('de-DE')}`
                        : `Geplant: ${new Date(comm.scheduled_at).toLocaleString('de-DE')}`
                      }
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Templates Tab */}
        {activeTab === 'templates' && (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <div key={template.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {getChannelIcon(template.type)}
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                    </div>
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      Verwenden
                    </button>
                  </div>
                  
                  {template.subject && (
                    <p className="text-sm font-medium text-gray-700 mb-2">{template.subject}</p>
                  )}
                  
                  <p className="text-sm text-gray-600 mb-3">{template.content}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 capitalize">{template.type}</span>
                    <div className="flex space-x-2">
                      <button className="text-gray-400 hover:text-blue-600">
                        <Mail className="w-4 h-4" />
                      </button>
                      <button className="text-gray-400 hover:text-red-600">
                        <AlertCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Placeholder for other tabs */}
        {(activeTab === 'scheduled' || activeTab === 'analytics') && (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeTab === 'scheduled' ? 'Geplante Nachrichten' : 'Kommunikations-Statistiken'}
            </h3>
            <p className="text-gray-500">Diese Funktion wird bald verfügbar sein.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunicationCenter;