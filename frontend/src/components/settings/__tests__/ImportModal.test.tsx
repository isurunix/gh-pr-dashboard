import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ImportModal } from '../ImportModal';

// Mock apiService
vi.mock('../../../services/apiService', () => ({
  apiService: {
    validateImport: vi.fn(),
    importBoards: vi.fn(),
  },
}));

function renderImportModal(props = {}) {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
  };

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ImportModal {...defaultProps} {...props} />
    </QueryClientProvider>
  );
}

describe('ImportModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders modal when open', () => {
    renderImportModal();

    expect(screen.getByText('Import Boards')).toBeInTheDocument();
    expect(screen.getByText('Select JSON File')).toBeInTheDocument();
    const fileInput = document.querySelector('input[type="file"]');
    expect(fileInput).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    renderImportModal({ isOpen: false });

    expect(screen.queryByText('Import Boards')).not.toBeInTheDocument();
  });

  it('has file input for JSON upload', () => {
    renderImportModal();

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeInTheDocument();
    expect(fileInput.type).toBe('file');
    expect(fileInput.accept).toBe('.json');
  });

  it('has close button', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderImportModal({ onClose });

    const cancelButton = screen.getByText('Cancel');
    await user.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('shows select file section initially', () => {
    renderImportModal();

    expect(screen.getByText('Select JSON File')).toBeInTheDocument();
  });

  it('renders in a modal overlay', () => {
    const { container } = renderImportModal();

    // Modal should have overlay/backdrop
    const overlay = container.querySelector('.modal-overlay');
    expect(overlay).toBeInTheDocument();
  });
});
