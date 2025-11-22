import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Login } from '../../pages/Login';
import { useAuthStore } from '../../store/authStore';

vi.mock('../../store/authStore');

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Login', () => {
  const mockSetToken = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    vi.mocked(useAuthStore).mockReturnValue({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      setToken: mockSetToken,
      clearToken: vi.fn(),
      validateToken: vi.fn(),
      fetchUser: vi.fn(),
      clearError: vi.fn(),
    });
  });

  const renderLogin = () => {
    return render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );
  };

  it('should render login form', () => {
    renderLogin();
    
    expect(screen.getByPlaceholderText(/ghp_/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
  });

  it('should handle token input', () => {
    renderLogin();
    
    const input = screen.getByPlaceholderText(/ghp_/i);
    fireEvent.change(input, { target: { value: 'ghp_test123' } });
    
    expect(input).toHaveValue('ghp_test123');
  });

  it('should call setToken on form submit', async () => {
    mockSetToken.mockResolvedValue(undefined);
    
    renderLogin();
    
    const input = screen.getByPlaceholderText(/ghp_/i);
    const button = screen.getByRole('button', { name: /continue/i });
    
    fireEvent.change(input, { target: { value: 'ghp_test123' } });
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(mockSetToken).toHaveBeenCalledWith('ghp_test123');
    });
  });

  it('should disable button when no token is entered', () => {
    renderLogin();
    
    const button = screen.getByRole('button', { name: /continue/i });
    expect(button).toBeDisabled(); // disabled because token is empty
  });
});
