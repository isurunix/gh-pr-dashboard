import { useState, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/apiService';
import toast from 'react-hot-toast';
import type { ExportData, ImportResult } from '../../types';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImportModal({ isOpen, onClose }: ImportModalProps) {
  const [preview, setPreview] = useState<ExportData | null>(null);
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const validateMutation = useMutation({
    mutationFn: (data: ExportData) => apiService.validateImport(data),
    onSuccess: (data) => {
      setPreview(data);
      toast.success('File validated successfully');
    },
    onError: () => {
      toast.error('Invalid file format');
      setPreview(null);
    },
  });

  const importMutation = useMutation({
    mutationFn: ({ data, overwrite }: { data: ExportData; overwrite: boolean }) =>
      apiService.importBoards(data, overwrite),
    onSuccess: (result) => {
      setImportResult(result);
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
      toast.success(
        `Imported ${result.importedBoards} boards, skipped ${result.skippedBoards}`
      );
    },
    onError: (error: Error) => {
      toast.error(`Import failed: ${error.message}`);
    },
  });

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setPreview(null);
    setImportResult(null);

    try {
      const text = await selectedFile.text();
      const data = JSON.parse(text) as ExportData;
      validateMutation.mutate(data);
    } catch {
      toast.error('Failed to read file');
    }
  };

  const handleImport = () => {
    if (!preview) return;
    importMutation.mutate({ data: preview, overwrite: overwriteExisting });
  };

  const handleClose = () => {
    setPreview(null);
    setImportResult(null);
    setOverwriteExisting(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Import Boards</h2>
        </div>

        {/* Content */}
        <div className="px-6 py-4 flex-1 overflow-y-auto">
          {!importResult ? (
            <>
              {/* File Upload */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select JSON File
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {/* Preview */}
              {preview && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    Preview ({preview.boards.length} boards)
                  </h3>
                  <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
                    {preview.boards.map((board, index) => (
                      <div
                        key={index}
                        className="p-3 border-b border-gray-100 last:border-b-0"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: board.color || '#3b82f6' }}
                          />
                          <span className="font-medium text-gray-900">{board.name}</span>
                        </div>
                        {board.description && (
                          <p className="text-sm text-gray-500 mt-1">{board.description}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {board.pullRequests.length} pull requests
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Options */}
                  <div className="mt-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={overwriteExisting}
                        onChange={(e) => setOverwriteExisting(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        Overwrite existing boards with same name
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      If unchecked, boards with duplicate names will be skipped
                    </p>
                  </div>
                </div>
              )}

              {/* Validation Loading */}
              {validateMutation.isPending && (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-sm text-gray-600">Validating file...</p>
                </div>
              )}
            </>
          ) : (
            /* Import Result */
            <div className="space-y-4">
              <div className="text-center py-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                  <svg
                    className="w-8 h-8 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Import Complete</h3>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {importResult.importedBoards}
                  </div>
                  <div className="text-sm text-gray-600">Imported</div>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {importResult.skippedBoards}
                  </div>
                  <div className="text-sm text-gray-600">Skipped</div>
                </div>
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {importResult.failedBoards}
                  </div>
                  <div className="text-sm text-gray-600">Failed</div>
                </div>
              </div>

              {importResult.errors && importResult.errors.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Errors:</h4>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {importResult.errors.map((error, index) => (
                      <p key={index} className="text-sm text-red-600">
                        • {error}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            {importResult ? 'Close' : 'Cancel'}
          </button>
          {!importResult && preview && (
            <button
              onClick={handleImport}
              disabled={importMutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {importMutation.isPending ? 'Importing...' : 'Import'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
