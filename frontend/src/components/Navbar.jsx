import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useVoice } from '../context/VoiceContext';
import { 
  Zap, 
  Volume2, 
  VolumeX, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X,
  Flame,
  LayoutDashboard,
  Dumbbell,
  Camera,
  Utensils,
  Wallet,
  Building2,
  Bot,
  TrendingUp,
  Pill
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { isMuted, toggleMute } = useVoice();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Workout', path: '/workout', icon: Dumbbell },
    { name: 'Form Check AI', path: '/form-check', icon: Camera },
    { name: 'Food Vision', path: '/food-scan', icon: Utensils },
    { name: 'Budget Diet', path: '/diet-planner', icon: Wallet },
    { name: 'Mess Assistant', path: '/mess-assistant', icon: Building2 },
    { name: 'AI Coach', path: '/coach', icon: Bot },
    { name: 'Progress', path: '/progress', icon: TrendingUp },
    { name: 'Supplements', path: '/supplements', icon: Pill },
  ];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-cyan-500 to-indigo-500 p-0.5 shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Zap className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <span className="text-xl font-bold font-heading tracking-tight text-white flex items-center gap-1.5">
                FitMentor <span className="text-emerald-400 font-extrabold text-sm px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">AI</span>
              </span>
              <p className="text-[10px] text-slate-400 tracking-wider hidden sm:block">CAPSTONE FSD LAB</p>
            </div>
          </Link>

          {/* Right Header Controls */}
          <div className="flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                {/* Streak Badge */}
                <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
                  <Flame className="w-4 h-4 fill-amber-400 text-amber-500 animate-pulse" />
                  <span>{user?.streak || 1} Day Streak</span>
                </div>

                {/* Voice Coach Mute Toggle */}
                <button
                  onClick={toggleMute}
                  title={isMuted ? 'Unmute Voice Coach' : 'Mute Voice Coach'}
                  className={`p-2 rounded-xl border transition-all ${
                    isMuted 
                      ? 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white' 
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>

                {/* Profile Link */}
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 p-1.5 px-3 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800 hover:border-slate-600 transition-all text-xs font-medium text-slate-200"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden sm:inline">{user?.name}</span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-rose-500/10 hover:border-rose-500/40 hover:text-rose-400 text-slate-400 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>

                {/* Mobile Menu Toggle */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-xl bg-slate-800 text-slate-200"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-950 gradient-btn shadow-lg shadow-emerald-500/20"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && isAuthenticated && (
        <div className="md:hidden glass-panel border-b border-slate-800 px-4 pt-2 pb-6 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};
