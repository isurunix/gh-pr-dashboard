import { useState } from 'react';
import toast from 'react-hot-toast';
import { apiService } from '../services/apiService';
import { useAuthStore } from '../store/authStore';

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
    if (confirm('Are you sure you want to clear your GitHub token? You will need to log in again.')) {
      clearToken();
      toast.success('Token cleared');
    }
  };

  const handleExportBoards = async () => {
    try {
      setIsExporting(true);
      const data = await apiService.exportAllBoards();
      
      // Create a Blob and download it
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gh-dashboard-boards-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Boards exported successfully');
    } catch (error) {
      toast.error('Failed to export boards');
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="px-4 py-6 sm:px-0 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      {/* GitHub PAT Section */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">GitHub Personal Access Token</h2>
        
        <div className="space-y-4">
          {/* Current Token */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Token
            </label>
            <div className="flex items-center gap-2">
              <input
                type={showToken ? 'text' : 'password'}
                value={token || ''}
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 font-mono text-sm"
              />
              <button
                onClick={() => setShowToken(!showToken)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {showToken ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Update Token */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Update Token
            </label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={newToken}
                onChange={(e) => setNewToken(e.target.value)}
                placeholder="Enter new token"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={handleUpdateToken}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update
              </button>
            </div>
          </div>

          {/* Clear Token */}
          <div className="pt-4 border-t">
            <button
              onClick={handleClearToken}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Clear Token
            </button>
            <p className="mt-2 text-sm text-gray-500">
              This will log you out and clear the stored token from your browser.
            </p>
          </div>
        </div>
      </div>

      {/* GitHub API Rate Limit Section */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">GitHub API Rate Limit</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Rate Limit:</span>
            <span className="text-sm font-medium text-gray-900">5,000 requests/hour</span>
          </div>
          <p className="text-xs text-gray-500">
            GitHub API allows 5,000 authenticated requests per hour. The app fetches PR data in real-time from GitHub.
          </p>
        </div>
      </div>

      {/* Data Management Section */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h2>
        
        <div className="space-y-4">
          {/* Export */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Export Boards</h3>
            <p className="text-sm text-gray-500 mb-3">
              Export all your boards and their configurations to a JSON file for backup.
            </p>
            <button
              onClick={handleExportBoards}
              disabled={isExporting}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? 'Exporting...' : 'Export All Boards'}
            </button>
          </div>

          {/* Import */}
          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Import Boards</h3>
            <p className="text-sm text-gray-500 mb-3">
              Import boards from a previously exported JSON file.
            </p>
            <button
              onClick={() => setShowImportModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Import Boards
            </button>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">About</h2>
        <div className="space-y-2 text-sm text-gray-600">
          <p><strong>Version:</strong> 1.0.0</p>
          <p><strong>Backend API:</strong> {import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}</p>
          <p className="pt-2 text-xs text-gray-500">
            GitHub PR Dashboard - A single-user local application for managing pull request reviews with customizable kanban boards.
          </p>
        </div>
      </div>

      {/* Import Modal will be added later */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Import Boards</h3>
            <p className="text-sm text-gray-600 mb-4">
              Import functionality will be available soon with the ImportModal component.
            </p>
            <button
              onClick={() => setShowImportModal(false)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
