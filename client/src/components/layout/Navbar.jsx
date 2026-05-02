import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  Menu, X, MapPin, Plus, User, LogOut, LayoutDashboard, BarChart3, Shield,
} from 'lucide-react';
import useAuthStore from '../../stores/authStore';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const navLink = (to, label, icon) => (
    <Link
      to={to}
      onClick={() => setMobileOpen(false)}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
        ${isActive(to)
          ? 'bg-primary-50 text-primary-700'
          : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
        }`}
    >
      {icon}
      {label}
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 glass border-b border-surface-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40 transition-shadow">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              QuickCare
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLink('/', 'Map', <MapPin className="w-4 h-4" />)}
            {isAuthenticated && navLink('/report', 'Report Issue', <Plus className="w-4 h-4" />)}
            {isAuthenticated && navLink('/my-issues', 'My Issues', <User className="w-4 h-4" />)}
            {isAdmin && navLink('/admin/dashboard', 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
            {isAdmin && navLink('/admin/analytics', 'Analytics', <BarChart3 className="w-4 h-4" />)}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-100">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-semibold">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-surface-800 leading-tight">{user?.name}</p>
                    <p className="text-xs text-surface-500 leading-tight flex items-center gap-1">
                      {isAdmin && <Shield className="w-3 h-3" />}
                      {user?.role}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-surface-500 hover:text-danger-500 hover:bg-danger-50 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-surface-700 hover:text-primary-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg hover:from-primary-600 hover:to-primary-700 shadow-md shadow-primary-500/25 transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-surface-600 hover:bg-surface-100 rounded-lg"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-surface-200 bg-white animate-fade-in">
          <div className="px-4 py-3 space-y-1">
            {navLink('/', 'Map', <MapPin className="w-4 h-4" />)}
            {isAuthenticated && navLink('/report', 'Report Issue', <Plus className="w-4 h-4" />)}
            {isAuthenticated && navLink('/my-issues', 'My Issues', <User className="w-4 h-4" />)}
            {isAdmin && navLink('/admin/dashboard', 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
            {isAdmin && navLink('/admin/analytics', 'Analytics', <BarChart3 className="w-4 h-4" />)}

            <div className="pt-3 border-t border-surface-200">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              ) : (
                <div className="space-y-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block w-full px-3 py-2 text-center text-sm font-medium text-surface-700 border border-surface-300 rounded-lg">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block w-full px-3 py-2 text-center text-sm font-medium text-white bg-primary-600 rounded-lg">
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
