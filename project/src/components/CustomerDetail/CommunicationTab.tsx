import React, { useState, useEffect } from 'react';
import { MessageCircle, Phone, Mail, Calendar } from 'lucide-react';
import api from '../../lib/api';
import { format } from 'date-fns';

interface CommunicationTabProps {
  customerId: string;
  customer: any;
}

const CommunicationTab: React.FC<CommunicationTabProps> = ({ customerId, customer }) => {
  const [history, setHistory] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommunicationData();
  }, [customerId]);

  const fetchCommunicationData = async () => {
    try {
      const [historyData, conversationsData] = await Promise.all([
        api.getCustomerContactHistory(customerId),
        api.getCustomerConversations(customerId)
      ]);
      setHistory(historyData);
      setConversations(conversationsData);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">Lädt...</div>;

  const getIcon = (type: string) => {
    switch (type) {
      case 'phone_call': return <Phone className="w-4 h-4" />;
      case 'email': return <Mail className="w-4 h-4" />;
      case 'in_app_chat': return <MessageCircle className="w-4 h-4" />;
      default: return <MessageCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">Kommunikationsverlauf</h2>
      
      {history.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Noch keine Kommunikation aufgezeichnet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div key={item._id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  item.contact_type === 'phone_call' ? 'bg-green-100 text-green-600' :
                  item.contact_type === 'email' ? 'bg-orange-100 text-orange-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  {getIcon(item.contact_type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">
                      {item.contact_type.replace('_', ' ').toUpperCase()}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {format(new Date(item.createdAt), 'dd.MM.yyyy HH:mm')}
                    </span>
                  </div>
                  {item.subject && <p className="text-sm text-gray-600 mt-1">{item.subject}</p>}
                  {item.notes && <p className="text-sm text-gray-500 mt-2">{item.notes}</p>}
                  <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                    <span className={`px-2 py-1 rounded ${
                      item.direction === 'incoming' ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 text-gray-700'
                    }`}>
                      {item.direction === 'incoming' ? 'Eingehend' : 'Ausgehend'}
                    </span>
                    <span className={`px-2 py-1 rounded ${
                      item.status === 'completed' ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommunicationTab;