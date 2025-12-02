import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  MessageCircle, Send, Plus, Archive, RotateCcw, Link, 
  Calendar, Car, User, Clock, CheckCircle, XCircle,
  ChevronRight, Filter, Search, MoreVertical, Users
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface Chat {
  _id: string;
  title: string;
  isGeneralChat: boolean;
  status: 'OPEN' | 'CLOSED' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  reopenUntil?: string;
  closedBy?: 'CUSTOMER' | 'WORKSHOP';
  previousChatId?: string;
  meta: {
    vehicleData?: {
      make?: string;
      model?: string;
      year?: string;
      licensePlate?: string;
    };
    category?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  };
  customerId: {
    _id: string;
    first_name: string;
    last_name: string;
    customer_number: string;
  };
  workshopId: {
    _id: string;
    name: string;
  };
  unreadCount?: number;
}

interface Message {
  _id: string;
  chatId: string;
  senderType: 'CUSTOMER' | 'WORKSHOP' | 'SYSTEM';
  senderId?: string;
  type: 'text' | 'system' | 'document' | 'signature';
  content: string;
  createdAt: string;
  isRead: boolean;
  payload?: any;
}

interface Customer {
  _id: string;
  first_name: string;
  last_name: string;
  customer_number: string;
  phone?: string;
  email?: string;
}

const ChatCenter: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'general' | 'cases'>('general');
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [archivedChats, setArchivedChats] = useState<Chat[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [newCaseData, setNewCaseData] = useState({
    title: '',
    category: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    vehiclePlate: ''
  });

  useEffect(() => {
    loadChats();
    loadCustomers();
  }, [user]);

  useEffect(() => {
    if (selectedChat) {
      loadMessages(selectedChat._id);
    }
  }, [selectedChat]);

  const loadChats = async () => {
    try {
      setLoading(true);
      
      // Get workshop ID from user
      const workshopId = user?.id;
      if (!workshopId) {
        console.log('No workshop ID available');
        setLoading(false);
        return;
      }

      // Load chats for this workshop
      const response = await fetch(`http://localhost:3001/api/chats/workshop/${workshopId}`);
      if (response.ok) {
        const chatsData = await response.json();
        setChats(chatsData);
        
        // Load archived chats for linking
        const archivedResponse = await fetch(`http://localhost:3001/api/chats/workshop/${workshopId}?status=ARCHIVED`);
        if (archivedResponse.ok) {
          const archivedData = await archivedResponse.json();
          setArchivedChats(archivedData);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading chats:', error);
      toast.error('Fehler beim Laden der Chats');
      setLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/customers');
      if (response.ok) {
        const customersData = await response.json();
        setCustomers(customersData);
      }
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const loadMessages = async (chatId: string) => {
    try {
      setMessagesLoading(true);
      const response = await fetch(`http://localhost:3001/api/messages/chat/${chatId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages);
      }
      setMessagesLoading(false);
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Fehler beim Laden der Nachrichten');
      setMessagesLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return;

    try {
      const response = await fetch('http://localhost:3001/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: selectedChat._id,
          senderType: 'WORKSHOP',
          senderId: user?.id,
          content: newMessage.trim(),
          type: 'text'
        })
      });

      if (response.ok) {
        const message = await response.json();
        setMessages(prev => [...prev, message]);
        setNewMessage('');
        
        // Mark messages as read
        await fetch(`http://localhost:3001/api/messages/chat/${selectedChat._id}/read`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            userType: 'workshop'
          })
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Fehler beim Senden der Nachricht');
    }
  };

  const createNewCase = async () => {
    if (!newCaseData.title.trim() || !selectedCustomer) {
      toast.error('Bitte geben Sie einen Titel ein und wählen Sie einen Kunden aus');
      return;
    }

    try {
      const workshopId = user?.id;

      const response = await fetch('http://localhost:3001/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: selectedCustomer._id,
          workshopId,
          title: newCaseData.title,
          isGeneralChat: false,
          meta: {
            category: newCaseData.category,
            vehicleData: {
              make: newCaseData.vehicleMake,
              model: newCaseData.vehicleModel,
              year: newCaseData.vehicleYear,
              licensePlate: newCaseData.vehiclePlate
            }
          }
        })
      });

      if (response.ok) {
        const newChat = await response.json();
        setChats(prev => [newChat, ...prev]);
        setSelectedChat(newChat);
        setShowNewCaseModal(false);
        setNewCaseData({
          title: '',
          category: '',
          vehicleMake: '',
          vehicleModel: '',
          vehicleYear: '',
          vehiclePlate: ''
        });
        setSelectedCustomer(null);
        toast.success('Neuer Fall erstellt');
      }
    } catch (error) {
      console.error('Error creating case:', error);
      toast.error('Fehler beim Erstellen des Falls');
    }
  };

  const closeChat = async (chatId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/chats/${chatId}/close`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ closedBy: 'WORKSHOP' })
      });

      if (response.ok) {
        const updatedChat = await response.json();
        setChats(prev => prev.map(chat => 
          chat._id === chatId ? updatedChat : chat
        ));
        if (selectedChat?._id === chatId) {
          setSelectedChat(updatedChat);
        }
        toast.success('Fall geschlossen');
      }
    } catch (error) {
      console.error('Error closing chat:', error);
      toast.error('Fehler beim Schließen des Falls');
    }
  };

  const reopenChat = async (chatId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/chats/${chatId}/reopen`, {
        method: 'POST'
      });

      if (response.ok) {
        const updatedChat = await response.json();
        setChats(prev => prev.map(chat => 
          chat._id === chatId ? updatedChat : chat
        ));
        if (selectedChat?._id === chatId) {
          setSelectedChat(updatedChat);
        }
        toast.success('Fall wieder geöffnet');
      }
    } catch (error) {
      console.error('Error reopening chat:', error);
      toast.error('Fehler beim Wiederöffnen des Falls');
    }
  };

  const linkToPrevious = async (chatId: string, previousChatId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/chats/${chatId}/link-previous`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ previousChatId })
      });

      if (response.ok) {
        const updatedChat = await response.json();
        setChats(prev => prev.map(chat => 
          chat._id === chatId ? updatedChat : chat
        ));
        if (selectedChat?._id === chatId) {
          setSelectedChat(updatedChat);
        }
        setShowLinkModal(false);
        toast.success('Mit vorherigem Fall verknüpft');
      }
    } catch (error) {
      console.error('Error linking chats:', error);
      toast.error('Fehler beim Verknüpfen der Fälle');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'text-green-600 bg-green-100';
      case 'CLOSED': return 'text-orange-600 bg-orange-100';
      case 'ARCHIVED': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'OPEN': return 'Offen';
      case 'CLOSED': return 'Geschlossen';
      case 'ARCHIVED': return 'Archiviert';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd.MM.yyyy HH:mm');
  };

  const filteredChats = chats.filter(chat => 
    activeTab === 'general' ? chat.isGeneralChat : !chat.isGeneralChat
  );

  const generalChats = chats.filter(chat => chat.isGeneralChat);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Lädt Chats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-12rem)] flex">
      {/* Chat List Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Chat-Zentrale</h1>
          <p className="text-gray-600 mt-1">Kundenkommunikation verwalten</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('general')}
            className={`flex-1 px-4 py-3 text-sm font-medium ${
              activeTab === 'general'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Allgemeine Chats
          </button>
          <button
            onClick={() => setActiveTab('cases')}
            className={`flex-1 px-4 py-3 text-sm font-medium ${
              activeTab === 'cases'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Fälle / Historien
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'general' && (
            <div className="p-4">
              {generalChats.length === 0 ? (
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Noch keine allgemeinen Chats</p>
                  <p className="text-sm text-gray-500">Kunden können allgemeine Chats anfordern</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {generalChats.map((chat) => (
                    <div
                      key={chat._id}
                      onClick={() => setSelectedChat(chat)}
                      className={`p-4 border border-gray-200 rounded-lg cursor-pointer hover:shadow-md transition-shadow ${
                        selectedChat?._id === chat._id ? 'border-blue-300 bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">
                              {chat.customerId.first_name} {chat.customerId.last_name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {chat.customerId.customer_number}
                            </p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(chat.status)}`}>
                          {getStatusText(chat.status)}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{formatDate(chat.updatedAt)}</span>
                        {chat.unreadCount && chat.unreadCount > 0 && (
                          <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'cases' && (
            <div className="p-4">
              <button
                onClick={() => setShowNewCaseModal(true)}
                className="w-full mb-4 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Neuer Fall
              </button>

              {filteredChats.length === 0 ? (
                <div className="text-center py-8">
                  <Car className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Noch keine Fälle</p>
                  <p className="text-sm text-gray-500">Erstellen Sie Ihren ersten Fall</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredChats.map((chat) => (
                    <div
                      key={chat._id}
                      onClick={() => setSelectedChat(chat)}
                      className={`p-4 border border-gray-200 rounded-lg cursor-pointer hover:shadow-md transition-shadow ${
                        selectedChat?._id === chat._id ? 'border-blue-300 bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium text-gray-900 text-sm">{chat.title}</h3>
                          <p className="text-xs text-gray-600">
                            {chat.customerId.first_name} {chat.customerId.last_name}
                          </p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(chat.status)}`}>
                          {getStatusText(chat.status)}
                        </span>
                      </div>
                      
                      {chat.meta.vehicleData && (
                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                          <Car className="w-3 h-3" />
                          <span>
                            {chat.meta.vehicleData.make} {chat.meta.vehicleData.model}
                            {chat.meta.vehicleData.year && ` (${chat.meta.vehicleData.year})`}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{formatDate(chat.updatedAt)}</span>
                        {chat.unreadCount && chat.unreadCount > 0 && (
                          <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Chat Content */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedChat.title}</h2>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {selectedChat.customerId.first_name} {selectedChat.customerId.last_name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(selectedChat.createdAt)}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedChat.status)}`}>
                      {getStatusText(selectedChat.status)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {selectedChat.status === 'CLOSED' && new Date() <= new Date(selectedChat.reopenUntil!) && (
                    <button
                      onClick={() => reopenChat(selectedChat._id)}
                      className="px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Wieder öffnen
                    </button>
                  )}
                  
                  {selectedChat.status === 'OPEN' && !selectedChat.isGeneralChat && (
                    <button
                      onClick={() => closeChat(selectedChat._id)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Schließen
                    </button>
                  )}
                  
                  {selectedChat.status === 'ARCHIVED' && (
                    <button
                      onClick={() => setShowLinkModal(true)}
                      className="px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <Link className="w-4 h-4" />
                      Alte Historien verlinken
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
              {messagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageCircle className="w-16 h-16 text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-2">Noch keine Nachrichten</p>
                  <p className="text-sm text-gray-500">Starten Sie die Unterhaltung</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isOwnMessage = message.senderType === 'WORKSHOP';
                    const isSystemMessage = message.senderType === 'SYSTEM';
                    
                    return (
                      <div
                        key={message._id}
                        className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-xl px-4 py-3 ${
                            isSystemMessage
                              ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                              : isOwnMessage
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-900 shadow-md'
                          }`}
                        >
                          {isSystemMessage && (
                            <div className="flex items-center gap-2 mb-2">
                              <Archive className="w-4 h-4" />
                              <span className="text-xs font-medium">System</span>
                            </div>
                          )}
                          <p className="break-words">{message.content}</p>
                          <p className={`text-xs mt-1 ${isOwnMessage ? 'text-blue-100' : 'text-gray-500'}`}>
                            {formatDate(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Message Input */}
            {selectedChat.status === 'OPEN' && (
              <div className="p-4 bg-white border-t border-gray-200">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Nachricht eingeben..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
                  >
                    <Send className="w-4 h-4" />
                    Senden
                  </button>
                </div>
              </div>
            )}

            {selectedChat.status === 'ARCHIVED' && (
              <div className="p-4 bg-gray-100 border-t border-gray-200">
                <p className="text-center text-gray-600">
                  Dieser Fall ist archiviert. Nachrichten können nicht gesendet werden.
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Wählen Sie einen Chat aus</p>
              <p className="text-sm text-gray-500">Verwalten Sie Kundenkommunikation</p>
            </div>
          </div>
        )}
      </div>

      {/* New Case Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Neuen Fall erstellen</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kunde *
                </label>
                <select
                  value={selectedCustomer?._id || ''}
                  onChange={(e) => {
                    const customer = customers.find(c => c._id === e.target.value);
                    setSelectedCustomer(customer || null);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Kunden auswählen...</option>
                  {customers.map((customer) => (
                    <option key={customer._id} value={customer._id}>
                      {customer.first_name} {customer.last_name} ({customer.customer_number})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Titel *
                </label>
                <input
                  type="text"
                  value={newCaseData.title}
                  onChange={(e) => setNewCaseData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="z.B. Reifenwechsel Golf 7"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kategorie
                </label>
                <input
                  type="text"
                  value={newCaseData.category}
                  onChange={(e) => setNewCaseData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="z.B. Wartung, Reparatur"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Marke
                  </label>
                  <input
                    type="text"
                    value={newCaseData.vehicleMake}
                    onChange={(e) => setNewCaseData(prev => ({ ...prev, vehicleMake: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="z.B. VW"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Modell
                  </label>
                  <input
                    type="text"
                    value={newCaseData.vehicleModel}
                    onChange={(e) => setNewCaseData(prev => ({ ...prev, vehicleModel: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="z.B. Golf 7"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Jahr
                  </label>
                  <input
                    type="text"
                    value={newCaseData.vehicleYear}
                    onChange={(e) => setNewCaseData(prev => ({ ...prev, vehicleYear: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="z.B. 2020"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kennzeichen
                  </label>
                  <input
                    type="text"
                    value={newCaseData.vehiclePlate}
                    onChange={(e) => setNewCaseData(prev => ({ ...prev, vehiclePlate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="z.B. B-AB 123"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowNewCaseModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={createNewCase}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Erstellen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Link Previous Chat Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Alte Historien verlinken</h3>
            
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {archivedChats.length === 0 ? (
                <p className="text-gray-600 text-center py-4">Keine archivierten Fälle verfügbar</p>
              ) : (
                archivedChats.map((chat) => (
                  <div
                    key={chat._id}
                    onClick={() => linkToPrevious(selectedChat!._id, chat._id)}
                    className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="font-medium text-gray-900">{chat.title}</h4>
                    <p className="text-sm text-gray-600">
                      {chat.customerId.first_name} {chat.customerId.last_name}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(chat.createdAt)}</span>
                      {chat.meta.category && (
                        <>
                          <span>•</span>
                          <span>{chat.meta.category}</span>
                        </>
                      )}
                    </div>
                    {chat.meta.vehicleData && (
                      <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                        <Car className="w-3 h-3" />
                        <span>
                          {chat.meta.vehicleData.make} {chat.meta.vehicleData.model}
                          {chat.meta.vehicleData.year && ` (${chat.meta.vehicleData.year})`}
                        </span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowLinkModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatCenter;