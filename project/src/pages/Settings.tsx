import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Settings as SettingsIcon, Copy, CheckCircle, Building2, Save, Edit, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user } = useAuth();
  const [workshopCode, setWorkshopCode] = useState<string>('');
  const [workshopData, setWorkshopData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    owner_name: '',
    tax_id: '',
    address: {
      street: '',
      city: '',
      zip_code: '',
      country: 'Deutschland'
    },
    contact: {
      phone: '',
      email: '',
      website: ''
    },
    owner_email: ''
  });

  useEffect(() => {
    fetchWorkshopData();
  }, []);

  const fetchWorkshopData = async () => {
    try {
      setLoading(true);
      
      // Versuche workshop_code aus localStorage zu holen
      const savedCode = localStorage.getItem('workshop_code');
      
      if (savedCode && savedCode.length === 12) {
        console.log('Loading workshop with saved code:', savedCode);
        // Lade Workshop-Daten über Code
        try {
          const response = await fetch(`http://localhost:3001/api/workshops/code/${savedCode}`);
          if (response.ok) {
            const workshop = await response.json();
            console.log('Workshop loaded successfully:', workshop);
            if (workshop && workshop._id) {
              setWorkshopCode(workshop.workshop_code || savedCode);
              setWorkshopData(workshop);
              setFormData({
                name: workshop.name || '',
                owner_name: workshop.owner_name || workshop.company_name || '',
                tax_id: workshop.tax_id || '',
                address: {
                  street: workshop.address?.street || '',
                  city: workshop.address?.city || '',
                  zip_code: workshop.address?.zip_code || '',
                  country: workshop.address?.country || 'Deutschland'
                },
                contact: {
                  phone: workshop.contact?.phone || '',
                  email: workshop.contact?.email || '',
                  website: workshop.contact?.website || ''
                },
                owner_email: workshop.owner_email || ''
              });
              return;
            }
          } else {
            console.warn('Workshop not found with code:', savedCode);
          }
        } catch (err) {
          console.error('Error fetching workshop by code:', err);
        }
      }
      
      // Fallback: Hole alle Workshops und nimm die erste mit Code
      try {
        console.log('Fetching all workshops as fallback...');
        const response = await fetch('http://localhost:3001/api/workshops');
        if (response.ok) {
          const workshops = await response.json();
          console.log('All workshops:', workshops);
          
          if (workshops && Array.isArray(workshops) && workshops.length > 0) {
            // Finde Workshop mit Code
            let workshopWithCode = null;
            
            // 1. Versuche Workshop mit dem gespeicherten Code zu finden
            if (savedCode) {
              workshopWithCode = workshops.find((w: any) =>
                w.workshop_code === savedCode ||
                (w._id && w._id.toString() === savedCode)
              );
            }
            
            // 2. Falls nicht gefunden, nimm den ersten Workshop mit Code
            if (!workshopWithCode) {
              workshopWithCode = workshops.find((w: any) =>
                w.workshop_code && w.workshop_code.length === 12
              );
            }
            
            // 3. Falls immer noch nicht gefunden, nimm den ersten Workshop
            if (!workshopWithCode) {
              workshopWithCode = workshops[0];
            }
            
            if (workshopWithCode) {
              console.log('Found workshop:', workshopWithCode);
              const code = workshopWithCode.workshop_code || savedCode;
              if (code) {
                localStorage.setItem('workshop_code', code);
              }
              
              setWorkshopCode(code || '');
              setWorkshopData(workshopWithCode);
              setFormData({
                name: workshopWithCode.name || '',
                owner_name: workshopWithCode.owner_name || workshopWithCode.company_name || '',
                tax_id: workshopWithCode.tax_id || '',
                address: {
                  street: workshopWithCode.address?.street || '',
                  city: workshopWithCode.address?.city || '',
                  zip_code: workshopWithCode.address?.zip_code || '',
                  country: workshopWithCode.address?.country || 'Deutschland'
                },
                contact: {
                  phone: workshopWithCode.contact?.phone || '',
                  email: workshopWithCode.contact?.email || '',
                  website: workshopWithCode.contact?.website || ''
                },
                owner_email: workshopWithCode.owner_email || ''
              });
              return;
            }
          }
        }
      } catch (err) {
        console.error('Error fetching workshops:', err);
      }
      
      console.log('No workshop data found');
    } catch (error) {
      console.error('Error fetching workshop data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (workshopCode) {
      navigator.clipboard.writeText(workshopCode);
      setCopied(true);
      toast.success('Werkstatt-ID in Zwischenablage kopiert');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => {
        const parentObj = prev[parent as keyof typeof prev] as any;
        return {
          ...prev,
          [parent]: {
            ...parentObj,
            [child]: value
          }
        };
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSaveWorkshop = async () => {
    try {
      setLoading(true);
      
      // Validierung aller Pflichtfelder
      const errors: string[] = [];
      if (!formData.name) errors.push('Werkstatt-Name');
      if (!formData.owner_name) errors.push('Inhaber Name');
      if (!formData.address.street) errors.push('Straße');
      if (!formData.address.city) errors.push('Stadt');
      if (!formData.address.zip_code) errors.push('PLZ');
      if (!formData.contact.phone) errors.push('Telefon');
      if (!formData.contact.email) errors.push('E-Mail');
      if (!formData.owner_email) errors.push('Inhaber E-Mail');

      if (errors.length > 0) {
        toast.error(`Bitte füllen Sie alle Pflichtfelder aus: ${errors.join(', ')}`);
        setLoading(false);
        return;
      }

      // Daten für Backend vorbereiten
      const workshopPayload = {
        name: formData.name,
        owner_name: formData.owner_name,
        tax_id: formData.tax_id || undefined,
        address: {
          street: formData.address.street,
          city: formData.address.city,
          zip_code: formData.address.zip_code,
          country: formData.address.country || 'Deutschland'
        },
        contact: {
          phone: formData.contact.phone,
          email: formData.contact.email,
          website: formData.contact.website || undefined
        },
        owner_email: formData.owner_email || user?.email || 'admin@xwerkstatt.de'
      };

      if (workshopData && workshopData._id) {
        // Update bestehende Werkstatt
        const response = await fetch(`http://localhost:3001/api/workshops/${workshopData._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(workshopPayload)
        });

        if (response.ok) {
          const updatedWorkshop = await response.json();
          setWorkshopData(updatedWorkshop);
          setIsEditing(false);
          toast.success('Werkstatt-Daten erfolgreich aktualisiert');
          await fetchWorkshopData();
        } else {
          const errorData = await response.json();
          console.error('Update error:', errorData);
          let errorMessage = errorData.error || 'Fehler beim Aktualisieren der Werkstatt';
          if (errorData.details && Array.isArray(errorData.details)) {
            errorMessage += ': ' + errorData.details.map((d: any) => d.message).join(', ');
          }
          toast.error(errorMessage);
        }
      } else {
        // Erstelle neue Werkstatt
        const response = await fetch('http://localhost:3001/api/workshops', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...workshopPayload,
            // Für Rückwärtskompatibilität: company_name aus owner_name setzen
            company_name: formData.owner_name
          })
        });

        if (response.ok) {
          const workshop = await response.json();
          console.log('Workshop created:', workshop);
          
          // Warte kurz und lade die Werkstatt-Daten erneut, um sicherzustellen, dass workshop_code vorhanden ist
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Lade die Werkstatt über workshop_code oder _id
          let finalWorkshop = workshop;
          if (workshop.workshop_code) {
            try {
              const reloadResponse = await fetch(`http://localhost:3001/api/workshops/code/${workshop.workshop_code}`);
              if (reloadResponse.ok) {
                finalWorkshop = await reloadResponse.json();
                console.log('Reloaded workshop by code:', finalWorkshop);
              }
            } catch (reloadErr) {
              console.error('Error reloading workshop by code:', reloadErr);
            }
          } else if (workshop._id) {
            try {
              const reloadResponse = await fetch(`http://localhost:3001/api/workshops/${workshop._id}`);
              if (reloadResponse.ok) {
                finalWorkshop = await reloadResponse.json();
                console.log('Reloaded workshop by ID:', finalWorkshop);
              }
            } catch (reloadErr) {
              console.error('Error reloading workshop by ID:', reloadErr);
            }
          }
          
          if (finalWorkshop && finalWorkshop.workshop_code) {
            console.log('Setting workshop data with code:', finalWorkshop.workshop_code);
            setWorkshopCode(finalWorkshop.workshop_code);
            setWorkshopData(finalWorkshop);
            setFormData({
              name: finalWorkshop.name || '',
              owner_name: finalWorkshop.owner_name || finalWorkshop.company_name || '',
              tax_id: finalWorkshop.tax_id || '',
              address: {
                street: finalWorkshop.address?.street || '',
                city: finalWorkshop.address?.city || '',
                zip_code: finalWorkshop.address?.zip_code || '',
                country: finalWorkshop.address?.country || 'Deutschland'
              },
              contact: {
                phone: finalWorkshop.contact?.phone || '',
                email: finalWorkshop.contact?.email || '',
                website: finalWorkshop.contact?.website || ''
              },
              owner_email: finalWorkshop.owner_email || ''
            });
            localStorage.setItem('workshop_code', finalWorkshop.workshop_code);
            setIsEditing(false);
            toast.success('Werkstatt wurde erfolgreich erstellt');
            // Lade die Werkstatt-Daten erneut, um sicherzustellen, dass alles korrekt ist
            await fetchWorkshopData();
          } else {
            console.error('Workshop erstellt, aber workshop_code konnte nicht geladen werden');
            console.error('Workshop object:', finalWorkshop);
            toast.error('Werkstatt wurde erstellt, aber die ID konnte nicht geladen werden. Bitte Seite neu laden.');
          }
        } else {
          const errorData = await response.json();
          console.error('Create error:', errorData);
          let errorMessage = errorData.error || 'Fehler beim Erstellen der Werkstatt';
          if (errorData.details && Array.isArray(errorData.details)) {
            errorMessage += ': ' + errorData.details.map((d: any) => d.message).join(', ');
          }
          toast.error(errorMessage);
        }
      }
    } catch (error) {
      console.error('Error saving workshop:', error);
      toast.error('Fehler beim Speichern der Werkstatt');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    if (workshopData) {
      setFormData({
        name: workshopData.name || '',
        owner_name: workshopData.owner_name || workshopData.company_name || '',
        tax_id: workshopData.tax_id || '',
        address: {
          street: workshopData.address?.street || '',
          city: workshopData.address?.city || '',
          zip_code: workshopData.address?.zip_code || '',
          country: workshopData.address?.country || 'Deutschland'
        },
        contact: {
          phone: workshopData.contact?.phone || '',
          email: workshopData.contact?.email || '',
          website: workshopData.contact?.website || ''
        },
        owner_email: workshopData.owner_email || ''
      });
    }
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Lade Einstellungen...</div>
        </div>
      </div>
    );
  }

  // Wenn keine Werkstatt existiert, zeige Formular zum Anlegen
  const showCreateForm = !workshopData || !workshopCode;

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <SettingsIcon className="w-8 h-8" />
              Einstellungen
            </h1>
            <p className="text-gray-600 mt-2">Verwalten Sie Ihre Werkstatt-Einstellungen</p>
          </div>
          {!showCreateForm && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Edit className="w-5 h-5" />
              Bearbeiten
            </button>
          )}
        </div>

        {/* Werkstatt-ID Code - immer sichtbar wenn vorhanden */}
        {workshopCode && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <SettingsIcon className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Werkstatt-ID</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  12-stellige Werkstatt-ID
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={workshopCode}
                    readOnly
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 font-mono text-lg tracking-wider cursor-not-allowed"
                  />
                  <button
                    onClick={handleCopyCode}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Kopiert!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Kopieren
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  Diese 12-stellige ID identifiziert Ihre Werkstatt eindeutig und kann nicht geändert werden.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Werkstatt-Formular */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-6">
            <Building2 className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              {showCreateForm ? 'Neue Werkstatt anlegen' : 'Werkstatt-Informationen'}
            </h2>
          </div>

          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Werkstatt-Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                disabled={!isEditing && !showCreateForm}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                placeholder="z.B. XWerkstatt"
              />
            </div>

            {/* Inhaber Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Inhaber Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.owner_name}
                onChange={(e) => handleInputChange('owner_name', e.target.value)}
                disabled={!isEditing && !showCreateForm}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                placeholder="z.B. Max Mustermann"
              />
            </div>

            {/* Steuernummer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Steuernummer
              </label>
              <input
                type="text"
                value={formData.tax_id}
                onChange={(e) => handleInputChange('tax_id', e.target.value)}
                disabled={!isEditing && !showCreateForm}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                placeholder="Optional"
              />
            </div>

            {/* Adresse */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Adresse</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Straße <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.address.street}
                    onChange={(e) => handleInputChange('address.street', e.target.value)}
                    disabled={!isEditing && !showCreateForm}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder="Musterstraße 1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PLZ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.address.zip_code}
                      onChange={(e) => handleInputChange('address.zip_code', e.target.value)}
                      disabled={!isEditing && !showCreateForm}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="10115"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stadt <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.address.city}
                      onChange={(e) => handleInputChange('address.city', e.target.value)}
                      disabled={!isEditing && !showCreateForm}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="Berlin"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Land
                  </label>
                  <input
                    type="text"
                    value={formData.address.country}
                    onChange={(e) => handleInputChange('address.country', e.target.value)}
                    disabled={!isEditing && !showCreateForm}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder="Deutschland"
                  />
                </div>
              </div>
            </div>

            {/* Kontakt */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Kontakt</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefon <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.contact.phone}
                    onChange={(e) => handleInputChange('contact.phone', e.target.value)}
                    disabled={!isEditing && !showCreateForm}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder="+49 30 12345678"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-Mail <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.contact.email}
                    onChange={(e) => handleInputChange('contact.email', e.target.value)}
                    disabled={!isEditing && !showCreateForm}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder="info@xwerkstatt.de"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    value={formData.contact.website}
                    onChange={(e) => handleInputChange('contact.website', e.target.value)}
                    disabled={!isEditing && !showCreateForm}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder="https://www.xwerkstatt.de"
                  />
                </div>
              </div>
            </div>

            {/* Inhaber E-Mail */}
            <div className="border-t pt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Inhaber E-Mail <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.owner_email}
                  onChange={(e) => handleInputChange('owner_email', e.target.value)}
                  disabled={!isEditing && !showCreateForm}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder={user?.email || 'admin@xwerkstatt.de'}
                />
                <p className="mt-1 text-sm text-gray-500">
                  E-Mail-Adresse des Werkstatt-Inhabers/Administrators
                </p>
              </div>
            </div>

            {/* Buttons */}
            {(isEditing || showCreateForm) && (
              <div className="flex gap-3 pt-6 border-t">
                <button
                  onClick={handleSaveWorkshop}
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-5 h-5" />
                  {loading ? 'Wird gespeichert...' : showCreateForm ? 'Werkstatt erstellen' : 'Speichern'}
                </button>
                {!showCreateForm && (
                  <button
                    onClick={handleCancelEdit}
                    disabled={loading}
                    className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <X className="w-5 h-5" />
                    Abbrechen
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
