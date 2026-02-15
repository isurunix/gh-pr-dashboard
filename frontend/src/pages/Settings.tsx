import { useState } from 'react';
import toast from 'react-hot-toast';
import { apiService } from '../services/apiService';
import { useAuthStore } from '../store/authStore';
import { ImportModal } from '../components/settings/ImportModal';

export default function Settings() {
  const { token, setToken, clearToken } = useAuthStore();
  const [showToken, setShowToken] = useState(false);
  const [newToken, setNewToken] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const handleUpdateToken = () => {
    if (!newToken.trim()) {
      toast.error('Please enter a valid token');
      return;
    }
    setToken(newToken);
    setNewToken('');
    toast.success('Token updated successfully');
  };

  const handleClearToken = () => {
    if (confirm('Are you sure? You will need to log in again.')) {
      clearToken();
      toast.success('Token cleared');
    }
  };

  const handleExportBoards = async () => {
    try {
      setIsExporting(true);
      const data = await apiService.exportAllBoards();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gh-dashboard-boards-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Boards exported');
    } catch (error) {
      toast.error('Failed to export boards');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Settings</h1>

      <section className="card bg-base-200">
        <div className="card-body">
          <h2 className="card-title text-base">GitHub Token</h2>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Current Token</span>
            </label>
            <div className="flex gap-2">
              <input
                type={showToken ? 'text' : 'password'}
                className="input input-bordered flex-1 font-mono"
                value={token || ''}
                readOnly
              />
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setShowToken(!showToken)}
              >
                {showToken ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Update Token</span>
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                className="input input-bordered flex-1"
                value={newToken}
                onChange={(e) => setNewToken(e.target.value)}
                placeholder="Enter new token"
              />
              <button className="btn btn-primary btn-sm" onClick={handleUpdateToken}>
                Update
              </button>
            </div>
          </div>

          <div className="divider" />

          <div>
            <button className="btn btn-error btn-sm" onClick={handleClearToken}>
              Clear Token & Logout
            </button>
            <p className="text-xs text-base-content/50 mt-2">
              Removes the token from your browser. You will need to re-authenticate.
            </p>
          </div>
        </div>
      </section>

      <section className="card bg-base-200">
        <div className="card-body">
          <h2 className="card-title text-base">API Rate Limit</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm">Authenticated limit</span>
            <span className="text-sm font-mono">5,000 req/hour</span>
          </div>
          <p className="text-xs text-base-content/50 mt-1">
            PR data is fetched directly from GitHub API by your browser.
          </p>
        </div>
      </section>

      <section className="card bg-base-200">
        <div className="card-body">
          <h2 className="card-title text-base">Data Management</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium">Export Boards</h3>
              <p className="text-xs text-base-content/50 mt-1">
                Download all boards as a JSON backup file.
              </p>
              <button
                className="btn btn-success btn-sm mt-2"
                onClick={handleExportBoards}
                disabled={isExporting}
              >
                {isExporting ? 'Exporting...' : 'Export All'}
              </button>
            </div>

            <div>
              <h3 className="text-sm font-medium">Import Boards</h3>
              <p className="text-xs text-base-content/50 mt-1">
                Restore boards from a previously exported JSON file.
              </p>
              <button
                className="btn btn-primary btn-sm mt-2"
                onClick={() => setShowImportModal(true)}
              >
                Import
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card bg-base-200">
        <div className="card-body">
          <h2 className="card-title text-base">About</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm">Version</span>
            <span className="text-sm font-mono">1.0.0</span>
          </div>
          <p className="text-xs text-base-content/50 mt-1">
            GitHub PR Dashboard — A local app for managing pull request reviews with kanban boards.
          </p>
        </div>
      </section>

      <ImportModal isOpen={showImportModal} onClose={() => setShowImportModal(false)} />
    </div>
  );
}
