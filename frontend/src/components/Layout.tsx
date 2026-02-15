import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Layout() {
  const { user, clearToken } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearToken();
    navigate('/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `tab ${isActive ? 'tab-active' : ''}`;

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="navbar bg-base-200 border-b border-base-300 px-4 min-h-12">
        <div className="flex-1">
          <NavLink to="/dashboard" className="text-base font-bold normal-case">
            GH Dashboard
          </NavLink>
        </div>

        <div className="flex-none">
          <div role="tablist" className="tabs tabs-border">
            <NavLink to="/dashboard" role="tab" className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/boards" role="tab" className={linkClass}>
              Boards
            </NavLink>
            <NavLink to="/settings" role="tab" className={linkClass}>
              Settings
            </NavLink>
          </div>
        </div>

        <div className="flex-1 justify-end flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2">
              <div className="avatar">
                <div className="w-6 rounded-full">
                  <img src={user.avatar_url} alt={user.login} />
                </div>
              </div>
              <span className="text-sm">{user.login}</span>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-ghost btn-sm">
            Logout
          </button>
        </div>
      </nav>

      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
