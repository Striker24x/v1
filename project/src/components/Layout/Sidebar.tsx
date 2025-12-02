import React from 'react';
import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Car,
  Wrench,
  Calendar,
  MessageSquare,
  Star,
  Package,
  FileText,
  ShoppingBag,
  Clock,
  CreditCard,
  Truck,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({ isMobile = false, isOpen = false, onToggle = () => {} }) => {
  const { user, signOut } = useAuth();
  const [isMobileView, setIsMobileView] = useState(false);

  const menuItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'mechanic', 'service_advisor'] },
    { to: '/customers', icon: Users, label: 'Kunden', roles: ['admin', 'service_advisor'] },
    { to: '/vehicles', icon: Car, label: 'Fahrzeuge', roles: ['admin', 'mechanic', 'service_advisor'] },
    { to: '/repairs', icon: Wrench, label: 'Reparaturen', roles: ['admin', 'mechanic', 'service_advisor'] },
    { to: '/appointments', icon: Calendar, label: 'Termine', roles: ['admin', 'service_advisor'] },
    { to: '/documents', icon: FileText, label: 'Dokumente', roles: ['admin', 'service_advisor', 'mechanic'] },
    { to: '/communications', icon: MessageSquare, label: 'Kommunikation', roles: ['admin', 'service_advisor'] },
    { to: '/feedback', icon: Star, label: 'Bewertungen', roles: ['admin', 'service_advisor'] },
    { to: '/gebrauchtteile', icon: ShoppingBag, label: 'Gebrauchtteile', roles: ['admin', 'service_advisor'] },
    { to: '/parts', icon: Package, label: 'Ersatzteile', roles: ['admin', 'service_advisor'] },
    { to: '/time-tracking', icon: Clock, label: 'Zeiterfassung', roles: ['admin', 'mechanic'] },
    { to: '/payments', icon: CreditCard, label: 'Zahlungen', roles: ['admin', 'service_advisor'] },
    { to: '/delivery', icon: Truck, label: 'Lieferungen', roles: ['admin', 'service_advisor'] },
    { to: '/settings', icon: Settings, label: 'Einstellungen', roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => {
    // Show all menu items if no role is set (demo mode or user not fully initialized)
    if (!user?.role) return true;
    return item.roles.includes(user.role);
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobileView(window.innerWidth < 1024);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLinkClick = () => {
    if (isMobileView && onToggle) onToggle();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileView && isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
        w-64 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform duration-300 ease-in-out lg:transform-none
        ${isMobileView ? (isOpen ? 'translate-x-0' : '-translate-x-full') : ''}
        h-screen
      `}>
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">WorkShop Pro</h1>
            <p className="text-sm text-gray-500">Werkstatt Management</p>
          </div>
        </div>
          
          {/* Mobile Close Button */}
          {isMobileView && (
            <button onClick={onToggle} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
              <X className="w-5 h-5 text-gray-600" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-50'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-200">
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-900">
            {user?.first_name} {user?.last_name}
          </p>
          <p className="text-xs text-gray-500 capitalize">
            {user?.role?.replace('_', ' ')}
          </p>
        </div>
        <button
          onClick={signOut}
          className="flex items-center space-x-2 w-full px-4 py-2 text-left text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Abmelden</span>
        </button>
      </div>
      </div>
    </>
  );
};

export default Sidebar;