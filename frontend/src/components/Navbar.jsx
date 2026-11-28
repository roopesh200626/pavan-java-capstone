import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  HeartHandshake, 
  Sun, 
  Moon, 
  LogOut, 
  LayoutDashboard, 
  ShieldCheck, 
  Award,
  Bell,
  User as UserIcon 
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, darkMode, toggleDarkMode } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ROLE_DONOR': return '/donor-dashboard';
      case 'ROLE_NGO': return '/ngo-dashboard';
      case 'ROLE_VOLUNTEER': return '/volunteer-dashboard';
      case 'ROLE_ADMIN': return '/admin-dashboard';
      default: return '/';
    }
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-emerald-600 via-teal-600 to-navy-800 dark:from-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
              RescueLoop
            </span>
            <span className="block text-[10px] uppercase font-semibold text-emerald-600 dark:text-emerald-400 tracking-wider -mt-1">
              Food Intelligence Platform
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Link to="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Home
          </Link>
          <a href="#how-it-works" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            How It Works
          </a>
          <a href="#algorithms" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Algorithms
          </a>
          <a href="#sustainability" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Impact Metrics
          </a>
          {user && (
            <Link 
              to={getDashboardPath()} 
              className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1.5"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
          )}
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center space-x-3">
          {/* Dark / Light Toggle */}
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>

          {user ? (
            <div className="flex items-center space-x-3">
              <Link
                to={getDashboardPath()}
                className="hidden sm:flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-xl text-xs font-medium text-emerald-800 dark:text-emerald-200"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{user.organizationName || user.fullName}</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-200 dark:bg-emerald-800 text-[10px] uppercase font-bold">
                  {user.role.replace('ROLE_', '')}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                title="Log out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl shadow-md shadow-emerald-500/20 hover:shadow-lg transition-all"
              >
                Join Platform
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
