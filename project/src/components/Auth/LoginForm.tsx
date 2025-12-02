import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { isSupabaseConfigured } from '../../lib/supabase';
import { Wrench, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
      
      // Nach erfolgreichem Login weiterleiten
      // Wir müssen kurz warten bis der User-State aktualisiert ist
      setTimeout(() => {
        const currentUser = JSON.parse(localStorage.getItem('mockSession') || '{}');
        if (currentUser.role === 'customer') {
          navigate('/portal/dashboard');
        } else {
          navigate('/');
        }
      }, 100);
    } catch (error) {
      // Error handling is done in the AuthContext
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Wrench className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">WorkShop Pro</h1>
            <p className="text-gray-600 mt-2">Melden Sie sich in Ihrem Konto an</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                E-Mail-Adresse
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="ihre.email@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Passwort
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Passwort vergessen?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Anmelden...' : 'Anmelden'}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Noch kein Konto?{' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium">
                Jetzt registrieren
              </Link>
            </p>
          </div>

          {/* Configuration Info */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            {!isSupabaseConfigured() ? (
              <>
                <p className="text-sm font-medium text-blue-700 mb-2">🔧 Demo-Modus</p>
                <div className="text-xs text-blue-600 space-y-1">
                  <p><strong>Admin:</strong> admin@workshop.de / admin123</p>
                  <p><strong>Mechaniker:</strong> mechaniker@workshop.de / mechaniker123</p>
                  <p><strong>Serviceberater:</strong> berater@workshop.de / berater123</p>
                  <p><strong>Kunde:</strong> kunde@example.com / kunde123</p>
                </div>
                <div className="mt-2 text-xs text-blue-500">
                  <p>💡 Tipp: Kopieren Sie die E-Mail-Adresse und das Passwort</p>
                  <p>📝 Oder <Link to="/register" className="underline">registrieren Sie sich</Link> als neuer Kunde</p>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-blue-700 mb-2">🔗 Supabase-Verbindung</p>
                <div className="text-xs text-blue-600">
                  <p>Verwenden Sie Ihre Supabase-Anmeldedaten</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;