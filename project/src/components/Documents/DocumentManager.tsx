import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Upload, Search, Filter, Download, Eye, Trash2, Tag,
  FileText, Image, File, Calendar, User, Car, Wrench
} from 'lucide-react';

const DocumentManager = () => {
  const [documents, setDocuments] = useState([
    {
      id: '1',
      title: 'Rechnung RG-2024-001',
      type: 'invoice',
      file_path: '/documents/invoice_001.pdf',
      file_size: 245760,
      mime_type: 'application/pdf',
      customer_id: '1',
      customer_name: 'Hans Müller',
      vehicle_id: '1',
      vehicle_info: 'BMW 320i (M-AB 123)',
      tags: ['rechnung', 'bezahlt'],
      notes: 'Rechnung für Inspektion',
      created_at: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      title: 'Fahrzeugfotos - Schaden vorne',
      type: 'photo',
      file_path: '/documents/damage_photos.jpg',
      file_size: 1024000,
      mime_type: 'image/jpeg',
      customer_id: '2',
      customer_name: 'Anna Schmidt',
      vehicle_id: '2',
      vehicle_info: 'VW Golf (HH-CD 456)',
      tags: ['schaden', 'foto', 'annahme'],
      notes: 'Schaden an der Frontstoßstange dokumentiert',
      created_at: '2024-01-14T14:20:00Z'
    },
    {
      id: '3',
      title: 'OBD-Scan Report',
      type: 'obd_scan',
      file_path: '/documents/obd_scan_003.pdf',
      file_size: 156800,
      mime_type: 'application/pdf',
      customer_id: '3',
      customer_name: 'Peter Weber',
      vehicle_id: '3',
      vehicle_info: 'Mercedes C200 (K-EF 789)',
      tags: ['obd', 'diagnose', 'fehlercode'],
      notes: 'Fehlercodes P0171 und P0174 gefunden',
      created_at: '2024-01-13T09:15:00Z'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      const newDocument = {
        id: Date.now().toString(),
        title: file.name,
        type: getFileType(file.type),
        file_path: URL.createObjectURL(file),
        file_size: file.size,
        mime_type: file.type,
        tags: [],
        notes: '',
        created_at: new Date().toISOString()
      };
      setDocuments(prev => [newDocument, ...prev]);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
  });

  const getFileType = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return 'photo';
    if (mimeType === 'application/pdf') return 'report';
    return 'document';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'invoice': return <FileText className="w-8 h-8 text-green-600" />;
      case 'photo': return <Image className="w-8 h-8 text-blue-600" />;
      case 'obd_scan': return <Wrench className="w-8 h-8 text-orange-600" />;
      case 'report': return <FileText className="w-8 h-8 text-purple-600" />;
      default: return <File className="w-8 h-8 text-gray-600" />;
    }
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      invoice: 'Rechnung',
      receipt: 'Beleg',
      photo: 'Foto',
      report: 'Bericht',
      contract: 'Vertrag',
      obd_scan: 'OBD-Scan'
    };
    return labels[type] || 'Dokument';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = selectedType === 'all' || doc.type === selectedType;
    
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => doc.tags.includes(tag));
    
    return matchesSearch && matchesType && matchesTags;
  });

  const allTags = [...new Set(documents.flatMap(doc => doc.tags))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dokumentenverwaltung</h1>
          <p className="text-gray-600 mt-2">Zentrale Verwaltung aller Dokumente, Fotos und Berichte</p>
        </div>
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Dokumente hochladen
          </h3>
          <p className="text-gray-600 mb-4">
            Ziehen Sie Dateien hierher oder klicken Sie zum Auswählen
          </p>
          <p className="text-sm text-gray-500">
            Unterstützte Formate: PDF, JPG, PNG, DOC, DOCX (max. 10MB)
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Dokumente suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Alle Typen</option>
            <option value="invoice">Rechnungen</option>
            <option value="photo">Fotos</option>
            <option value="report">Berichte</option>
            <option value="obd_scan">OBD-Scans</option>
            <option value="contract">Verträge</option>
          </select>

          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => {
                  setSelectedTags(prev => 
                    prev.includes(tag) 
                      ? prev.filter(t => t !== tag)
                      : [...prev, tag]
                  );
                }}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedTags.includes(tag)
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Tag className="w-3 h-3 inline mr-1" />
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDocuments.map((document) => (
          <div key={document.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getFileIcon(document.type)}
                <div>
                  <h3 className="font-semibold text-gray-900 truncate">{document.title}</h3>
                  <p className="text-sm text-gray-500">{getTypeLabel(document.type)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                  <Download className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {document.customer_name && (
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <User className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{document.customer_name}</span>
                </div>
                {document.vehicle_info && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Car className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{document.vehicle_info}</span>
                  </div>
                )}
              </div>
            )}

            {document.notes && (
              <p className="text-sm text-gray-600 mb-4">{document.notes}</p>
            )}

            <div className="flex flex-wrap gap-1 mb-4">
              {document.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="w-4 h-4 mr-1" />
                <span>{new Date(document.created_at).toLocaleDateString('de-DE')}</span>
              </div>
              <span className="text-sm text-gray-500">
                {formatFileSize(document.file_size)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredDocuments.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Dokumente gefunden</h3>
          <p className="text-gray-500">
            {searchTerm || selectedType !== 'all' || selectedTags.length > 0
              ? 'Versuchen Sie andere Suchkriterien.'
              : 'Laden Sie Ihr erstes Dokument hoch.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default DocumentManager;