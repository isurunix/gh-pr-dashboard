import { useState, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/apiService';
import toast from 'react-hot-toast';
import type { ExportData, ImportResult } from '../../types';
import styles from './ImportModal.module.scss';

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
      toast.success('File validated');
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
        `Imported ${result.importedBoards}, skipped ${result.skippedBoards}`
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
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal modal--lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Import Boards</h2>
          <button className="modal-close" onClick={handleClose}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          {!importResult ? (
            <>
              <div className="form-group">
                <label>Select JSON File</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  className={styles.fileInput}
                />
              </div>

              {validateMutation.isPending && (
                <div className={styles.loadingState}>
                  <div className="spinner" />
                  <span>Validating...</span>
                </div>
              )}

              {preview && (
                <div className={styles.previewSection}>
                  <h3 className={styles.previewTitle}>
                    Preview ({preview.boards.length} boards)
                  </h3>
                  <div className={styles.previewList}>
                    {preview.boards.map((board, index) => (
                      <div key={index} className={styles.previewItem}>
                        <span
                          className={styles.dot}
                          style={{ background: board.color || '#58a6ff' }}
                        />
                        <div>
                          <span className={styles.previewName}>{board.name}</span>
                          <span className={styles.previewCount}>
                            {board.pullRequests.length} PRs
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={overwriteExisting}
                      onChange={(e) => setOverwriteExisting(e.target.checked)}
                    />
                    <span>Overwrite existing boards with same name</span>
                  </label>
                </div>
              )}
            </>
          ) : (
            <div className={styles.resultSection}>
              <h3 className={styles.resultTitle}>Import Complete</h3>
              <div className={styles.resultGrid}>
                <div className={styles.resultCard} style={{ color: '#3fb950' }}>
                  <span className={styles.resultValue}>
                    {importResult.importedBoards}
                  </span>
                  <span className={styles.resultLabel}>Imported</span>
                </div>
                <div className={styles.resultCard} style={{ color: '#d29922' }}>
                  <span className={styles.resultValue}>
                    {importResult.skippedBoards}
                  </span>
                  <span className={styles.resultLabel}>Skipped</span>
                </div>
                <div className={styles.resultCard} style={{ color: '#f85149' }}>
                  <span className={styles.resultValue}>
                    {importResult.failedBoards}
                  </span>
                  <span className={styles.resultLabel}>Failed</span>
                </div>
              </div>
              {importResult.errors && importResult.errors.length > 0 && (
                <div className="alert alert-error" style={{ marginTop: 16 }}>
                  {importResult.errors.map((err, i) => (
                    <div key={i}>{err}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={handleClose}>
            {importResult ? 'Close' : 'Cancel'}
          </button>
          {!importResult && preview && (
            <button
              className="btn btn-primary"
              onClick={handleImport}
              disabled={importMutation.isPending}
            >
              {importMutation.isPending ? 'Importing...' : 'Import'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
