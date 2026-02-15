import { useState } from 'react';
import toast from 'react-hot-toast';
import { apiService } from '../services/apiService';
import { useAuthStore } from '../store/authStore';
import { ImportModal } from '../components/settings/ImportModal';
import styles from './Settings.module.scss';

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
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Settings</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>GitHub Token</h2>

        <div className="form-group">
          <label>Current Token</label>
          <div className={styles.tokenRow}>
            <input
              type={showToken ? 'text' : 'password'}
              className="input"
              value={token || ''}
              readOnly
              style={{ fontFamily: 'var(--font-mono, monospace)' }}
            />
            <button
              className="btn btn-outline"
              onClick={() => setShowToken(!showToken)}
            >
              {showToken ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Update Token</label>
          <div className={styles.tokenRow}>
            <input
              type="password"
              className="input"
              value={newToken}
              onChange={(e) => setNewToken(e.target.value)}
              placeholder="Enter new token"
            />
            <button className="btn btn-primary" onClick={handleUpdateToken}>
              Update
            </button>
          </div>
        </div>

        <div className={styles.dangerZone}>
          <button className="btn btn-danger" onClick={handleClearToken}>
            Clear Token & Logout
          </button>
          <p className="form-hint">
            Removes the token from your browser. You will need to re-authenticate.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>API Rate Limit</h2>
        <div className={styles.infoRow}>
          <span>Authenticated limit</span>
          <span className={styles.infoValue}>5,000 req/hour</span>
        </div>
        <p className="form-hint" style={{ marginTop: 8 }}>
          PR data is fetched directly from GitHub API by your browser.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Data Management</h2>

        <div className={styles.dataActions}>
          <div>
            <h3 className={styles.actionLabel}>Export Boards</h3>
            <p className="form-hint">
              Download all boards as a JSON backup file.
            </p>
            <button
              className="btn btn-success"
              onClick={handleExportBoards}
              disabled={isExporting}
              style={{ marginTop: 8 }}
            >
              {isExporting ? 'Exporting...' : 'Export All'}
            </button>
          </div>

          <div>
            <h3 className={styles.actionLabel}>Import Boards</h3>
            <p className="form-hint">
              Restore boards from a previously exported JSON file.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => setShowImportModal(true)}
              style={{ marginTop: 8 }}
            >
              Import
            </button>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>About</h2>
        <div className={styles.aboutInfo}>
          <div className={styles.infoRow}>
            <span>Version</span>
            <span className={styles.infoValue}>1.0.0</span>
          </div>
          <p className="form-hint" style={{ marginTop: 8 }}>
            GitHub PR Dashboard — A local app for managing pull request reviews with kanban boards.
          </p>
        </div>
      </section>

      <ImportModal isOpen={showImportModal} onClose={() => setShowImportModal(false)} />
    </div>
  );
}
