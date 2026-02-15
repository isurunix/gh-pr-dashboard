import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import styles from './Login.module.scss';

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
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>GH Dashboard</h1>
        <p className={styles.subtitle}>
          Enter your GitHub Personal Access Token
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="form-group">
            <label htmlFor="token">Personal Access Token</label>
            <input
              id="token"
              type="password"
              className={`input ${error ? 'has-error' : ''}`}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              required
              autoFocus
            />
            <p className="form-hint">
              Need a token?{' '}
              <a
                href="https://github.com/settings/tokens/new?scopes=repo"
                target="_blank"
                rel="noopener noreferrer"
              >
                Create one on GitHub
              </a>
              {' '}&middot; Required scope: <code>repo</code>
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading || !token.trim()}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isLoading ? (
              <>
                <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                Authenticating...
              </>
            ) : (
              'Continue'
            )}
          </button>
        </form>

        <div className={styles.info}>
          <p>Your token is stored locally in your browser and never sent to any server except GitHub's API.</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
