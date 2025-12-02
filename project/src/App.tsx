import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import Layout from './components/Layout/Layout';
import CustomerPortalLayout from './layouts/CustomerPortalLayout';
import LoginForm from './components/Auth/LoginForm';
import RegisterForm from './components/Auth/RegisterForm';
import VerifyEmail from './pages/Auth/VerifyEmail';
import SetPassword from './pages/Auth/SetPassword';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import ComprehensiveDashboard from './components/Dashboard/ComprehensiveDashboard';
import CustomerDashboard from './pages/CustomerPortal/Dashboard';
import MyVehicles from './pages/CustomerPortal/MyVehicles';
import MyQuotes from './pages/CustomerPortal/MyQuotes';
import MyInvoices from './pages/CustomerPortal/MyInvoices';
import MyOrders from './pages/CustomerPortal/MyOrders';
import MyAppointments from './pages/CustomerPortal/MyAppointments';
import Profile from './pages/CustomerPortal/Profile';
import Messages from './pages/CustomerPortal/Messages';
import AccessGrants from './pages/CustomerPortal/AccessGrants';
import DocumentManager from './components/Documents/DocumentManager';
import CommunicationCenter from './components/Communication/CommunicationCenter';
import ChatCenter from './components/Communication/ChatCenter';
import AppointmentScheduler from './components/Appointments/AppointmentScheduler';
import UsedPartsShop from './components/UsedParts/UsedPartsShop';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import Vehicles from './pages/Vehicles';
import RepairOrders from './pages/RepairOrders';
import NewParts from './pages/NewParts';
import TimeTracking from './pages/TimeTracking';
import Payments from './pages/Payments';
import Deliveries from './pages/Deliveries';
import Settings from './pages/Settings';

const ProtectedRoute = ({
  children,
  allowedRoles,
  layoutType = 'staff'
}: {
  children: React.ReactNode;
  allowedRoles?: string[];
  layoutType?: 'staff' | 'customer';
}) => {
  const { session, user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Laden...</p>
        </div>
      </div>
    );
  }
  
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // Check if user role is allowed
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect customer to portal, staff to dashboard
    if (user.role === 'customer') {
      return <Navigate to="/portal/dashboard" replace />;
    } else {
      return <Navigate to="/" replace />;
    }
  }
  
  // Choose layout based on layoutType
  const LayoutComponent = layoutType === 'customer' ? CustomerPortalLayout : Layout;
  
  return <LayoutComponent>{children}</LayoutComponent>;
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="App">
            <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/set-password/:token" element={<SetPassword />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            
            {/* Staff Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute allowedRoles={['admin', 'mechanic', 'service_advisor']}>
                  <ComprehensiveDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute allowedRoles={['admin', 'mechanic', 'service_advisor']}>
                  <Customers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:customerId"
              element={
                <ProtectedRoute>
                  <CustomerDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicles"
              element={
                <ProtectedRoute>
                  <Vehicles />
                </ProtectedRoute>
              }
            />
            <Route
              path="/repairs"
              element={
                <ProtectedRoute>
                  <RepairOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/appointments"
              element={
                <ProtectedRoute>
                  <AppointmentScheduler />
                </ProtectedRoute>
              }
            />
            <Route
              path="/communications"
              element={
                <ProtectedRoute>
                  <ChatCenter />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feedback"
              element={
                <ProtectedRoute>
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Kundenfeedback</h2>
                    <p className="text-gray-600">Diese Seite wird bald verfügbar sein.</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <ProtectedRoute>
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Gebrauchtteile-Shop</h2>
                    <p className="text-gray-600">Diese Seite wird bald verfügbar sein.</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/gebrauchtteile"
              element={
                <ProtectedRoute>
                  <UsedPartsShop />
                </ProtectedRoute>
              }
            />
            <Route
              path="/parts"
              element={
                <ProtectedRoute>
                  <NewParts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/time-tracking"
              element={
                <ProtectedRoute>
                  <TimeTracking />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments"
              element={
                <ProtectedRoute>
                  <Payments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/delivery"
              element={
                <ProtectedRoute>
                  <Deliveries />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents"
              element={
                <ProtectedRoute>
                  <DocumentManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
              {/* Customer Portal Routes */}
              <Route
                path="/portal/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/vehicles"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <MyVehicles />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/quotes"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <MyQuotes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/orders"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <MyOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/invoices"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <MyInvoices />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/appointments"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <MyAppointments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/messages"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <Messages />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/profile"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/access-grants"
                element={
                  <ProtectedRoute allowedRoles={['customer']} layoutType="customer">
                    <AccessGrants />
                  </ProtectedRoute>
                }
              />
              
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </Router>
        <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#333',
            border: '1px solid #e5e7eb',
            borderRadius: '0.75rem',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          },
          }}
        />
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;