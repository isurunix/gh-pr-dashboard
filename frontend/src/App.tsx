import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthGuard from './components/AuthGuard';
import Layout from './components/Layout';
import { useAuthStore } from './store/authStore';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const BoardList = lazy(() => import('./pages/BoardList'));
const BoardDetail = lazy(() => import('./pages/BoardDetail'));
const Settings = lazy(() => import('./pages/Settings'));

function LoadingFallback() {
  return (
    <div className="center-page">
      <div className="spinner spinner--lg" />
    </div>
  );
}

function App() {
  const { validateToken } = useAuthStore();

  useEffect(() => {
    validateToken();
  }, [validateToken]);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#161b22',
            color: '#e6edf3',
            border: '1px solid #30363d',
            fontSize: '13px',
          },
          success: {
            duration: 3000,
            iconTheme: { primary: '#3fb950', secondary: '#fff' },
          },
          error: {
            duration: 4000,
            iconTheme: { primary: '#f85149', secondary: '#fff' },
          },
        }}
      />
      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<AuthGuard />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/boards" element={<BoardList />} />
                <Route path="/boards/:id" element={<BoardDetail />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default App;
