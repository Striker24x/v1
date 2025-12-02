import React, { useState } from 'react';
import { 
  Phone, 
  MessageSquare, 
  Mail, 
  MessageCircle,
  X,
  Send
} from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

interface ContactMenuProps {
  customer: {
    _id: string;
    first_name: string;
    last_name: string;
    email?: string;
    phone: string;
  };
  onClose: () => void;
  onOpenChat?: () => void;
}

const ContactMenu: React.FC<ContactMenuProps> = ({ customer, onClose, onOpenChat }) => {
  const [showNoteDialog, setShowNoteDialog] = useState(false);
  const [contactType, setContactType] = useState<string>('');
  const [notes, setNotes] = useState('');

  const createContactHistory = async (type: string, direction: 'incoming' | 'outgoing', additionalData?: any) => {
    try {
      await api.createContactHistory({
        customer_id: customer._id,
        contact_type: type,
        direction,
        status: 'completed',
        ...additionalData
      });
    } catch (error) {
      console.error('Error creating contact history:', error);
    }
  };

  const handlePhoneCall = () => {
    const phoneNumber = customer.phone.replace(/\s/g, '');
    window.location.href = `tel:${phoneNumber}`;
    
    setContactType('phone_call');
    setShowNoteDialog(true);
  };

  const handleSMS = () => {
    const phoneNumber = customer.phone.replace(/\s/g, '');
    window.location.href = `sms:${phoneNumber}`;
    
    createContactHistory('sms', 'outgoing', {
      contact_details: { phone_number: phoneNumber }
    });
    
    toast.success('SMS-App geöffnet');
    onClose();
  };

  const handleWhatsApp = () => {
    const phoneNumber = customer.phone.replace(/[\s\+]/g, '');
    const message = encodeURIComponent(`Hallo ${customer.first_name}, `);
    
    // Try WhatsApp Web first, fallback to mobile
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
    
    createContactHistory('whatsapp', 'outgoing', {
      contact_details: { whatsapp_number: phoneNumber }
    });
    
    toast.success('WhatsApp geöffnet');
    onClose();
  };

  const handleEmail = () => {
    if (!customer.email) {
      toast.error('Keine E-Mail-Adresse hinterlegt');
      return;
    }
    
    const subject = encodeURIComponent('Ihre Werkstatt-Anfrage');
    const body = encodeURIComponent(`Sehr geehrte/r ${customer.first_name} ${customer.last_name},\n\n`);
    window.location.href = `mailto:${customer.email}?subject=${subject}&body=${body}`;
    
    setContactType('email');
    setShowNoteDialog(true);
  };

  const handleInAppChat = async () => {
    try {
      // Prüfe ob Freigabe erteilt wurde
      if (!customer.access_grant_status || customer.access_grant_status !== 'approved') {
        toast.error('Chat nur möglich, wenn Kunde Freigabe erteilt hat');
        return;
      }
      
      // Create or get existing conversation
      await api.createConversation({
        customer_id: customer._id,
        channel: 'in_app'
      });
      
      toast.success('Chat wird geöffnet...');
      onClose();
      
      if (onOpenChat) {
        onOpenChat();
      }
    } catch (error) {
      console.error('Error opening chat:', error);
      toast.error('Fehler beim Öffnen des Chats');
    }
  };

  const handleSaveNote = async () => {
    if (!notes.trim()) {
      toast.error('Bitte geben Sie eine Notiz ein');
      return;
    }

    try {
      await createContactHistory(contactType, 'outgoing', {
        notes: notes.trim(),
        contact_details: contactType === 'email' 
          ? { email: customer.email }
          : { phone_number: customer.phone }
      });
      
      toast.success('Notiz gespeichert');
      setShowNoteDialog(false);
      setNotes('');
      onClose();
    } catch (error) {
      toast.error('Fehler beim Speichern der Notiz');
    }
  };

  const contactOptions = [
    {
      id: 'chat',
      icon: MessageCircle,
      label: 'In-App Chat',
      description: 'Direktnachricht senden',
      color: 'bg-blue-500 hover:bg-blue-600',
      action: handleInAppChat,
      available: true
    },
    {
      id: 'phone',
      icon: Phone,
      label: 'Anrufen',
      description: customer.phone,
      color: 'bg-green-500 hover:bg-green-600',
      action: handlePhoneCall,
      available: !!customer.phone
    },
    {
      id: 'whatsapp',
      icon: MessageSquare,
      label: 'WhatsApp',
      description: 'Nachricht senden',
      color: 'bg-emerald-500 hover:bg-emerald-600',
      action: handleWhatsApp,
      available: !!customer.phone
    },
    {
      id: 'sms',
      icon: Send,
      label: 'SMS',
      description: 'Textnachricht',
      color: 'bg-purple-500 hover:bg-purple-600',
      action: handleSMS,
      available: !!customer.phone
    },
    {
      id: 'email',
      icon: Mail,
      label: 'E-Mail',
      description: customer.email || 'Keine E-Mail',
      color: 'bg-orange-500 hover:bg-orange-600',
      action: handleEmail,
      available: !!customer.email
    }
  ];

  if (showNoteDialog) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Notiz hinzufügen
            </h3>
            <button
              onClick={() => {
                setShowNoteDialog(false);
                onClose();
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kontaktnotiz für {customer.first_name} {customer.last_name}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Was wurde besprochen?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              autoFocus
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowNoteDialog(false);
                onClose();
              }}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Überspringen
            </button>
            <button
              onClick={handleSaveNote}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Speichern
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Kontakt aufnehmen
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {customer.first_name} {customer.last_name}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-3">
          {contactOptions.filter(opt => opt.available).map((option) => (
            <button
              key={option.id}
              onClick={option.action}
              className={`w-full flex items-center gap-4 p-4 rounded-lg text-white transition-colors ${option.color}`}
            >
              <div className="flex-shrink-0 w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <option.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-medium">{option.label}</div>
                <div className="text-sm opacity-90">{option.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContactMenu;