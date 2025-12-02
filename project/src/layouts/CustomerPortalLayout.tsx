import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Home,
  Car,
  FileText,
  ShoppingCart,
  Receipt,
  Calendar,
  MessageCircle,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Settings,
  Shield
} from 'lucide-react';

interface CustomerPortalLayoutProps {
  children: React.ReactNode;
}

const CustomerPortalLayout: React.FC<CustomerPortalLayoutProps> = ({ children }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasPendingGrants, setHasPendingGrants] = useState(false);
  const [blinking, setBlinking] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/portal/dashboard', icon: Home },
    { name: 'Meine Fahrzeuge', href: '/portal/vehicles', icon: Car },
    { name: 'Angebote', href: '/portal/quotes', icon: FileText },
    { name: 'Aufträge', href: '/portal/orders', icon: ShoppingCart },
    { name: 'Rechnungen', href: '/portal/invoices', icon: Receipt },
    { name: 'Termine', href: '/portal/appointments', icon: Calendar },
    { name: 'Nachrichten', href: '/portal/messages', icon: MessageCircle },
    { name: 'Freigaben', href: '/portal/access-grants', icon: Shield },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  // Prüfe auf ausstehende Freigaben
  useEffect(() => {
    const checkPendingGrants = async () => {
      try {
        if (user?.id) {
          // Versuche zuerst nach account_id zu suchen
          const customerResponse = await fetch(`http://localhost:3001/api/customers?account_id=${user.id}`);
          
          if (customerResponse.ok) {
            const data = await customerResponse.json();
            
            if (data.length > 0 && data[0].account_id?._id) {
              const accountId = data[0].account_id._id;
              const response = await fetch(`http://localhost:3001/api/access-grants/customer/${accountId}`);
              
              if (response.ok) {
                const grantsData = await response.json();
                const pendingCount = grantsData.filter((g: any) => g.status === 'pending').length;
                setHasPendingGrants(pendingCount > 0);
              }
            }
          }
        }
      } catch (err) {
        console.error('Error checking pending grants:', err);
      }
    };

    checkPendingGrants();
    
    // Prüfe alle 30 Sekunden auf neue Anfragen
    const interval = setInterval(checkPendingGrants, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Blink-Effekt für ausstehende Anfragen
  useEffect(() => {
    if (hasPendingGrants) {
      const interval = setInterval(() => {
        setBlinking(prev => !prev);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setBlinking(false);
    }
  }, [hasPendingGrants]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
              <Car className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Kundenportal</h1>
              <p className="text-xs text-gray-500">XWerkstatt</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const isFreigaben = item.name === 'Freigaben';
            
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative ${
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                    : isFreigaben && hasPendingGrants
                    ? blinking
                      ? 'bg-orange-100 text-orange-700 border border-orange-300 animate-pulse'
                      : 'text-orange-700 hover:bg-orange-50'
                    : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.name}</span>
                {isFreigaben && hasPendingGrants && (
                  <span className={`ml-auto px-2 py-1 text-xs font-bold rounded-full ${
                    blinking ? 'bg-orange-500 text-white animate-bounce' : 'bg-orange-500 text-white'
                  }`}>
                    NEU
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-200 space-y-2">
          <Link
            to="/portal/profile"
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive('/portal/profile')
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Einstellungen</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Abmelden</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-6 h-6 text-gray-600" />
            </button>

            {/* Page Title */}
            <div className="flex-1 lg:flex-none">
              <h2 className="text-lg font-semibold text-gray-900 truncate">
                {navigation.find(item => isActive(item.href))?.name || 'Portal'}
              </h2>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <Link
                to="/portal/profile"
                className="hidden sm:flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <User className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Profil</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white mt-auto">
          <div className="px-4 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-gray-600">
                © 2024 XWerkstatt. Alle Rechte vorbehalten.
              </p>
              <div className="flex gap-6 text-sm">
                <a href="#" className="text-gray-600 hover:text-blue-600">Datenschutz</a>
                <a href="#" className="text-gray-600 hover:text-blue-600">AGB</a>
                <a href="#" className="text-gray-600 hover:text-blue-600">Impressum</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default CustomerPortalLayout;