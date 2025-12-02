import React, { useRef, useEffect, useState } from 'react';
import { X, Pen, RotateCcw, Check } from 'lucide-react';
import SignaturePad from 'signature_pad';

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSign: (signatureData: {
    image: string;
    signerName: string;
    signatureText: string;
  }) => void;
  quoteNumber: string;
  customerName: string;
  total: number;
}

const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  onClose,
  onSign,
  quoteNumber,
  customerName,
  total
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const [signerName, setSignerName] = useState(customerName);
  const [signatureText, setSignatureText] = useState('Ich nehme das Angebot zur Kenntnis und bestätige das beiliegende Angebot');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize SignaturePad
  useEffect(() => {
    if (isOpen && canvasRef.current && !signaturePadRef.current) {
      const canvas = canvasRef.current;
      
      // Initialize SignaturePad with professional settings
      signaturePadRef.current = new SignaturePad(canvas, {
        backgroundColor: 'rgb(255, 255, 255)', // White background
        penColor: 'rgb(31, 41, 55)', // Professional dark gray
        minWidth: 0.5, // Minimum line width
        maxWidth: 2.5, // Maximum line width
        throttle: 16, // Throttle events for performance
        minDistance: 5, // Minimum distance between points
      });

      // Handle device pixel ratio for crisp lines
      const resizeCanvas = () => {
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        canvas.width = canvas.offsetWidth * ratio;
        canvas.height = canvas.offsetHeight * ratio;
        const context = canvas.getContext('2d');
        context?.scale(ratio, ratio);
        signaturePadRef.current?.clear(); // Clear after resize
      };

      // Set initial size
      resizeCanvas();

      // Handle window resize
      window.addEventListener('resize', resizeCanvas);

      return () => {
        window.removeEventListener('resize', resizeCanvas);
      };
    }
  }, [isOpen]);

  const clearSignature = () => {
    signaturePadRef.current?.clear();
  };

  const handleSubmit = async () => {
    if (signaturePadRef.current?.isEmpty() || !signerName.trim() || !signatureText.trim()) {
      alert('Bitte füllen Sie alle erforderlichen Felder aus und unterschreiben Sie das Angebot.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Export signature as PNG with signature_pad
      const signatureDataUrl = signaturePadRef.current?.toDataURL('image/png') || '';

      onSign({
        image: signatureDataUrl,
        signerName: signerName.trim(),
        signatureText: signatureText.trim()
      });

      onClose();
    } catch (error) {
      console.error('Error submitting signature:', error);
      alert('Fehler beim Übermitteln der Unterschrift.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Angebot digital unterschreiben</h2>
            <p className="text-sm text-gray-600 mt-1">Angebot: {quoteNumber} - {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(total)}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Legal Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">⚠️</span>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-amber-800 mb-2">Rechtliche Hinweise</h3>
                <ul className="text-sm text-amber-700 space-y-1">
                  <li>• Mit Ihrer digitalen Unterschrift wird das Angebot rechtsverbindlich und kostenpflichtig.</li>
                  <li>• Ein Rückzug nach der Unterschrift ist nicht erstattungsfähig.</li>
                  <li>• Ihre Unterschrift wird sicher gespeichert und kann nicht verändert werden.</li>
                  <li>• Bitte lesen Sie alle Details des Angebots sorgfältig durch.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name der unterschreibenden Person *
              </label>
              <input
                type="text"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Vollständiger Name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                E-Mail-Adresse
              </label>
              <input
                type="email"
                value={customerName.includes('@') ? customerName : ''}
                readOnly
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
              />
            </div>
          </div>

          {/* Signature Confirmation Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bestätigungstext
            </label>
            <textarea
              value={signatureText}
              readOnly
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
            />
            <p className="text-xs text-gray-500 mt-1">
              Dieser Text wird mit Ihrer Unterschrift gespeichert.
            </p>
          </div>

          {/* Signature Canvas */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Digitale Unterschrift *
              </label>
              <button
                type="button"
                onClick={clearSignature}
                className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Löschen
              </button>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
              <canvas
                ref={canvasRef}
                className="w-full h-48 border border-gray-200 rounded bg-white"
                style={{
                  touchAction: 'none',
                  cursor: 'crosshair'
                }}
              />
              <p className="text-xs text-gray-500 mt-2 text-center">
                ✨ Professionelle Unterschrift mit glatten Linien
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Abbrechen
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || signaturePadRef.current?.isEmpty() || !signerName.trim() || !signatureText.trim()}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Wird gespeichert...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Unterschrift bestätigen
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignatureModal;