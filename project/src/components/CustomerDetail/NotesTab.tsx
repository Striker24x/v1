import React, { useState, useEffect } from 'react';
import { AlertCircle, Plus, Pin, Tag } from 'lucide-react';
import NoteFormModal from './NoteFormModal';
import api from '../../lib/api';

const NotesTab: React.FC<{ customerId: string }> = ({ customerId }) => {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<any>(null);

  const loadNotes = () => {
    setLoading(true);
    api.getCustomerNotes(customerId)
      .then(setNotes)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotes();
  }, [customerId]);

  const handleSuccess = () => {
    loadNotes();
    setSelectedNote(null);
  };

  const handleEdit = (note: any) => {
    setSelectedNote(note);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedNote(null);
  };

  if (loading) return <div className="text-center py-8">Lädt...</div>;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 border-red-300 text-red-900';
      case 'high': return 'bg-orange-100 border-orange-300 text-orange-900';
      case 'normal': return 'bg-blue-100 border-blue-300 text-blue-900';
      default: return 'bg-gray-100 border-gray-300 text-gray-900';
    }
  };

  const getTypeIcon = (type: string) => {
    const icons: any = {
      warning: '⚠️',
      behavior: '👤',
      preference: '⭐',
      special_requirement: '🔧',
      reminder: '⏰',
      general: '📝'
    };
    return icons[type] || '📝';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Notizen & Hinweise</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Neue Notiz
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Noch keine Notizen vorhanden</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <div
              key={note._id}
              className={`border-l-4 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer ${getPriorityColor(note.priority)}`}
              onClick={() => handleEdit(note)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getTypeIcon(note.type)}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{note.title}</h3>
                      {note.pinned && (
                        <Pin className="w-4 h-4 text-yellow-600" />
                      )}
                    </div>
                    <p className="text-xs opacity-75 mt-1">
                      {note.type.replace('_', ' ').toUpperCase()} • {note.priority.toUpperCase()}
                    </p>
                  </div>
                </div>
                <span className="text-xs opacity-75">
                  {new Date(note.createdAt).toLocaleDateString('de-DE')}
                </span>
              </div>

              <p className="text-sm mb-3 whitespace-pre-wrap">{note.content}</p>

              {note.tags && note.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="w-3 h-3 opacity-50" />
                  {note.tags.map((tag: string, idx: number) => (
                    <span 
                      key={idx} 
                      className="text-xs px-2 py-1 bg-white bg-opacity-50 rounded"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-current border-opacity-20 flex justify-between text-xs">
                <span className="opacity-75">
                  Sichtbarkeit: {note.visibility === 'internal' ? 'Nur intern' : 
                    note.visibility === 'customer' ? 'Kunde sichtbar' : 'Alle Mitarbeiter'}
                </span>
                {note.expires_at && (
                  <span className="opacity-75">
                    Gültig bis: {new Date(note.expires_at).toLocaleDateString('de-DE')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <NoteFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        customerId={customerId}
        onSuccess={handleSuccess}
        note={selectedNote}
      />
    </div>
  );
};

export default NotesTab;