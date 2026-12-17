import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard,
  Dumbbell,
  Camera,
  Utensils,
  Wallet,
  Building2,
  Bot,
  TrendingUp,
  Pill,
  UserCheck,
  ShieldCheck
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Workout', path: '/workout', icon: Dumbbell },
    { name: 'Form Check AI', path: '/form-check', icon: Camera, badge: 'USP' },
    { name: 'Food Vision', path: '/food-scan', icon: Utensils, badge: 'AI' },
    { name: 'Budget Diet', path: '/diet-planner', icon: Wallet },
    { name: 'Mess Assistant', path: '/mess-assistant', icon: Building2 },
    { name: 'AI Coach', path: '/coach', icon: Bot },
    { name: 'Progress', path: '/progress', icon: TrendingUp },
    { name: 'Supplements', path: '/supplements', icon: Pill },
    { name: 'Fitness Profile', path: '/profile', icon: UserCheck },
  ];

  if (user?.role === 'admin') {
    menuItems.unshift({ name: 'Admin Command', path: '/admin', icon: ShieldCheck, badge: 'ADMIN' });
  }

  return (
    <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-slate-800/80 p-4 space-y-6 min-h-[calc(100vh-4rem)]">
      <div className="px-3 pt-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">FITNESS SUITE</p>
      </div>
      <nav className="space-y-1.5 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? item.path === '/admin'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 font-semibold'
                      : 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/10 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/5 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 hover:border-slate-700/50 border border-transparent'
                }`
              }
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                  item.badge === 'ADMIN'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : item.badge === 'USP' 
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                    : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                }`}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Student Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-emerald-500/20 relative overflow-hidden">
        <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1">Indian Student Focus</h4>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Optimized for hostel mess menus, ₹100-200 daily budgets & affordable protein hacks.
        </p>
      </div>
    </aside>
  );
};
