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
  const [importResult, setImportResult] = useState<ImportResult | null>(
    null
  );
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
    mutationFn: ({
      data,
      overwrite,
    }: {
      data: ExportData;
      overwrite: boolean;
    }) => apiService.importBoards(data, overwrite),
    onSuccess: (result) => {
      setImportResult(result);
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      queryClient.invalidateQueries({
        queryKey: ['dashboard-metrics'],
      });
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
    importMutation.mutate({
      data: preview,
      overwrite: overwriteExisting,
    });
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
    <dialog className="modal modal-open" onClick={handleClose}>
      <div
        className="modal-box max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Import Boards</h3>
          <button
            className="btn btn-sm btn-circle btn-ghost"
            onClick={handleClose}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {!importResult ? (
            <>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Select JSON File</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  className="file-input file-input-bordered w-full"
                />
              </div>

              {validateMutation.isPending && (
                <div className="flex items-center gap-2 justify-center py-4">
                  <span className="loading loading-spinner loading-sm" />
                  <span className="text-sm text-base-content/60">
                    Validating...
                  </span>
                </div>
              )}

              {preview && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">
                    Preview ({preview.boards.length} boards)
                  </h4>
                  <div className="flex flex-col gap-2">
                    {preview.boards.map((board, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 p-2 bg-base-200 rounded"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            background: board.color || '#58a6ff',
                          }}
                        />
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium">
                            {board.name}
                          </span>
                          <span className="text-base-content/50 text-xs">
                            {board.pullRequests.length} PRs
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm"
                      checked={overwriteExisting}
                      onChange={(e) =>
                        setOverwriteExisting(e.target.checked)
                      }
                    />
                    <span className="label-text text-sm">
                      Overwrite existing boards with same name
                    </span>
                  </label>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-center">
                Import Complete
              </h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="stat bg-base-200 rounded-lg p-3 text-center">
                  <div className="stat-value text-lg text-success">
                    {importResult.importedBoards}
                  </div>
                  <div className="stat-desc">Imported</div>
                </div>
                <div className="stat bg-base-200 rounded-lg p-3 text-center">
                  <div className="stat-value text-lg text-warning">
                    {importResult.skippedBoards}
                  </div>
                  <div className="stat-desc">Skipped</div>
                </div>
                <div className="stat bg-base-200 rounded-lg p-3 text-center">
                  <div className="stat-value text-lg text-error">
                    {importResult.failedBoards}
                  </div>
                  <div className="stat-desc">Failed</div>
                </div>
              </div>
              {importResult.errors && importResult.errors.length > 0 && (
                <div className="alert alert-error text-sm">
                  {importResult.errors.map((err, i) => (
                    <div key={i}>{err}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-action">
          <button className="btn btn-ghost" onClick={handleClose}>
            {importResult ? 'Close' : 'Cancel'}
          </button>
          {!importResult && preview && (
            <button
              className="btn btn-primary"
              onClick={handleImport}
              disabled={importMutation.isPending}
            >
              {importMutation.isPending ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Importing...
                </>
              ) : (
                'Import'
              )}
            </button>
          )}
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={handleClose}>close</button>
      </form>
    </dialog>
  );
}
