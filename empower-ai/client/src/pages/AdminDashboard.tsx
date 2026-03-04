import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from '../components/Layout';
import { adminApi } from '../api/admin';
import { Client } from '../types';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';

type ClientWithMeta = Client & {
  users: { username: string }[];
  tools: { id: string }[];
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  SETUP: { label: 'Einrichtung', color: 'bg-gray-100 text-gray-600' },
  ANALYZING: { label: 'Analyse läuft', color: 'bg-purple-100 text-purple-700' },
  FINALIZED: { label: 'Finalisiert', color: 'bg-green-100 text-green-700' },
};

export function AdminDashboard() {
  const [clients, setClients] = useState<ClientWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCredentials, setNewCredentials] = useState<{ username: string; password: string } | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  const loadClients = useCallback(async () => {
    try {
      const { clients } = await adminApi.getClients();
      setClients(clients as ClientWithMeta[]);
    } catch {
      addToast('Fehler beim Laden der Mandanten', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { loadClients(); }, [loadClients]);

  const handleFinalize = async (client: ClientWithMeta) => {
    if (!confirm(`"${client.name}" wirklich finalisieren?`)) return;
    try {
      await adminApi.finalizeClient(client.id);
      addToast(`${client.name} wurde finalisiert`);
      loadClients();
    } catch {
      addToast('Fehler beim Finalisieren', 'error');
    }
  };

  return (
    <Layout>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Alle Mandanten verwalten</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-[#2563eb] hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
          >
            <span className="text-lg leading-none">+</span> Neuen Mandanten anlegen
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : clients.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400 text-lg">Noch keine Mandanten vorhanden</p>
            <button onClick={() => setShowCreateModal(true)} className="mt-4 text-blue-600 hover:underline text-sm">
              Ersten Mandanten anlegen
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {clients.map((client) => {
              const statusInfo = STATUS_LABELS[client.status] || { label: client.status, color: 'bg-gray-100 text-gray-600' };
              const responsible = client.users[0];
              return (
                <div key={client.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h2 className="text-lg font-semibold text-gray-900">{client.name}</h2>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                        {responsible && (
                          <span>Verantwortlich: <strong className="text-gray-700">{responsible.username}</strong></span>
                        )}
                        <span>{client.tools.length} Tool{client.tools.length !== 1 ? 's' : ''}</span>
                        <span className="text-gray-400 text-xs">
                          Erstellt: {new Date(client.createdAt).toLocaleDateString('de-DE')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {client.status !== 'FINALIZED' && (
                        <button
                          onClick={() => handleFinalize(client)}
                          className="px-3 py-1.5 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                        >
                          Finalisieren
                        </button>
                      )}
                      {client.status === 'FINALIZED' && (
                        <span className="text-green-600 text-sm font-medium">✓ Abgeschlossen</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateClientModal
          onClose={() => setShowCreateModal(false)}
          onCreated={(creds) => {
            setNewCredentials(creds);
            loadClients();
            setShowCreateModal(false);
          }}
          addToast={addToast}
        />
      )}

      {newCredentials && (
        <CredentialsModal credentials={newCredentials} onClose={() => setNewCredentials(null)} />
      )}
    </Layout>
  );
}

function CreateClientModal({
  onClose,
  onCreated,
  addToast,
}: {
  onClose: () => void;
  onCreated: (creds: { username: string; password: string }) => void;
  addToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [clientName, setClientName] = useState('');
  const [responsibleUsername, setResponsibleUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { credentials } = await adminApi.createClient({ clientName, responsibleUsername });
      addToast('Mandant erfolgreich erstellt');
      onCreated(credentials);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
          : null;
      addToast(msg || 'Fehler beim Erstellen', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Neuen Mandanten anlegen</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unternehmensname</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="z.B. Musterfirma GmbH"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Benutzername (Verantwortlicher)</label>
            <input
              type="text"
              value={responsibleUsername}
              onChange={(e) => setResponsibleUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="z.B. max.mustermann"
              required
            />
          </div>
          <p className="text-xs text-gray-500">Ein sicheres Passwort wird automatisch generiert und einmalig angezeigt.</p>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {loading ? 'Erstelle...' : 'Anlegen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CredentialsModal({ credentials, onClose }: { credentials: { username: string; password: string }; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Zugangsdaten — einmalig anzeigen</h2>
        </div>
        <div className="p-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
            <p className="text-amber-800 text-sm font-semibold">Wichtig: Jetzt sichern!</p>
            <p className="text-amber-700 text-sm mt-1">Diese Zugangsdaten werden nur einmal angezeigt und können nicht wiederhergestellt werden.</p>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500 mb-1">Benutzername</p>
              <p className="bg-gray-100 px-3 py-2 rounded font-mono text-sm select-all">{credentials.username}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Passwort</p>
              <p className="bg-gray-100 px-3 py-2 rounded font-mono text-sm select-all">{credentials.password}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-full mt-6 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Verstanden – Fenster schließen
          </button>
        </div>
      </div>
    </div>
  );
}
