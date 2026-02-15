import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export function Login() {
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setToken: setAuthToken } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await setAuthToken(token.trim());
      navigate('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to authenticate. Please check your token.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-base-200">
      <div className="card bg-base-100 shadow-xl w-full max-w-md">
        <div className="card-body">
          <h1 className="card-title text-2xl justify-center">GH Dashboard</h1>
          <p className="text-center text-base-content/60 text-sm">
            Enter your GitHub Personal Access Token
          </p>

          <form onSubmit={handleSubmit} className="mt-4">
            <div className="form-control">
              <label className="label" htmlFor="token">
                <span className="label-text">Personal Access Token</span>
              </label>
              <input
                id="token"
                type="password"
                className={`input input-bordered w-full ${error ? 'input-error' : ''}`}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                required
                autoFocus
              />
              <label className="label">
                <span className="label-text-alt">
                  Need a token?{' '}
                  <a
                    href="https://github.com/settings/tokens/new?scopes=repo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link link-primary"
                  >
                    Create one on GitHub
                  </a>
                  {' '}&middot; Required scope: <code className="badge badge-sm badge-ghost">repo</code>
                </span>
              </label>
            </div>

            {error && (
              <div role="alert" className="alert alert-error text-sm mt-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full mt-4"
              disabled={isLoading || !token.trim()}
            >
              {isLoading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Authenticating...
                </>
              ) : (
                'Continue'
              )}
            </button>
          </form>

          <p className="text-xs text-base-content/50 text-center mt-4">
            Your token is stored locally in your browser and never sent to any
            server except GitHub's API.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
