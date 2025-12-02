import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, Mail } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const VerifyEmail: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('');
  const [accountId, setAccountId] = useState('');
  const [passwordSet, setPasswordSet] = useState(false);

  useEffect(() => {
    if (token) {
      verifyEmail();
    }
  }, [token]);

  const verifyEmail = async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/verify/${token}`);
      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage('E-Mail erfolgreich verifiziert!');
        setAccountId(data.account_id);
        setPasswordSet(data.password_set);

        // If password not set, redirect to set-password page after 2 seconds
        if (!data.password_set) {
          setTimeout(() => {
            navigate(`/set-password/${token}`);
          }, 2000);
        } else {
          // If password already set, redirect to login after 3 seconds
          setTimeout(() => {
            navigate('/portal/login');
          }, 3000);
        }
      } else {
        setStatus('error');
        setMessage(data.error || 'Ungültiger oder abgelaufener Verifizierungs-Link');
      }
    } catch (error: any) {
      setStatus('error');
      setMessage('Fehler bei der Verifizierung. Bitte versuchen Sie es später erneut.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            {status === 'verifying' && (
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
              </div>
            )}
            {status === 'success' && (
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            )}
            {status === 'error' && (
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
            )}
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
            {status === 'verifying' && 'E-Mail wird verifiziert...'}
            {status === 'success' && 'Verifizierung erfolgreich!'}
            {status === 'error' && 'Verifizierung fehlgeschlagen'}
          </h1>

          {/* Message */}
          <p className="text-center text-gray-600 mb-6">
            {status === 'verifying' && 'Bitte warten Sie einen Moment...'}
            {status === 'success' && message}
            {status === 'error' && message}
          </p>

          {/* Success - Next Steps */}
          {status === 'success' && !passwordSet && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800 text-center">
                Sie werden automatisch zur Passwort-Seite weitergeleitet...
              </p>
            </div>
          )}

          {status === 'success' && passwordSet && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-800 text-center">
                Sie werden automatisch zum Login weitergeleitet...
              </p>
            </div>
          )}

          {/* Error - Actions */}
          {status === 'error' && (
            <div className="space-y-3">
              <button
                onClick={() => navigate('/portal/login')}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Zum Login
              </button>
              <button
                onClick={() => window.location.href = 'mailto:support@xwerkstatt.de'}
                className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Support kontaktieren
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-600">
              Probleme mit der Verifizierung?
            </p>
            <p className="text-center text-sm text-blue-600 mt-1">
              <a href="mailto:support@xwerkstatt.de" className="hover:underline">
                support@xwerkstatt.de
              </a>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/')}
            className="text-white hover:text-gray-200 text-sm transition-colors"
          >
            ← Zurück zur Startseite
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;