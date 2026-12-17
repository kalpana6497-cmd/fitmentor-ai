import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  Users, 
  Dumbbell, 
  Utensils, 
  TrendingUp, 
  Search, 
  Filter, 
  User, 
  Trash2, 
  Eye, 
  UserPlus, 
  CheckCircle2, 
  AlertTriangle,
  X,
  Flame,
  Calendar,
  Lock
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Selected User Activity Modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [userActivity, setUserActivity] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, roleFilter, usersList]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (usersRes.data.success) {
        setUsersList(usersRes.data.users);
        setFilteredUsers(usersRes.data.users);
      }
    } catch (err) {
      console.error('Failed to fetch admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let result = [...usersList];

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(u => 
        u.name?.toLowerCase().includes(q) || 
        u.email?.toLowerCase().includes(q)
      );
    }

    if (roleFilter !== 'all') {
      result = result.filter(u => u.role === roleFilter);
    }

    setFilteredUsers(result);
  };

  const handleInspectUser = async (userId) => {
    try {
      setModalLoading(true);
      const res = await axios.get(`/api/admin/users/${userId}`);
      if (res.data.success) {
        setSelectedUser(res.data.user);
        setUserActivity(res.data.activity);
      }
    } catch (err) {
      console.error('Failed to load user details:', err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await axios.put(`/api/admin/users/${userId}`, { role: newRole });
      if (res.data.success) {
        fetchAdminData();
        if (selectedUser && (selectedUser._id === userId || selectedUser.id === userId)) {
          setSelectedUser(prev => ({ ...prev, role: newRole }));
        }
      }
    } catch (err) {
      console.error('Role update error:', err);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}" and all linked fitness records?`)) {
      return;
    }
    try {
      const res = await axios.delete(`/api/admin/users/${userId}`);
      if (res.data.success) {
        if (selectedUser && (selectedUser._id === userId || selectedUser.id === userId)) {
          setSelectedUser(null);
        }
        fetchAdminData();
      }
    } catch (err) {
      console.error('Delete user error:', err);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">Admin Command Dashboard</h1>
              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                ROLE-BASED ACCESS CONTROL
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              System-wide metrics, user management, and detailed fitness activity inspection.
            </p>
          </div>
        </div>
      </div>

      {/* System Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-3xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
            <span>Total Registered Users</span>
            <Users className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-bold font-heading text-white">{stats?.totalUsers || 0}</div>
          <p className="text-[11px] text-emerald-400">Active accounts in MongoDB</p>
        </div>

        <div className="glass-card p-6 rounded-3xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
            <span>Total Workouts Logged</span>
            <Dumbbell className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-3xl font-bold font-heading text-white">{stats?.totalWorkouts || 0}</div>
          <p className="text-[11px] text-purple-400">Routines completed</p>
        </div>

        <div className="glass-card p-6 rounded-3xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
            <span>Meals Analyzed</span>
            <Utensils className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="text-3xl font-bold font-heading text-white">{stats?.totalMealsAnalyzed || 0}</div>
          <p className="text-[11px] text-cyan-400">Indian food vision scans</p>
        </div>

        <div className="glass-card p-6 rounded-3xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase font-semibold">
            <span>Progress Metric Logs</span>
            <TrendingUp className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-3xl font-bold font-heading text-white">{stats?.totalProgressRecords || 0}</div>
          <p className="text-[11px] text-amber-400">Weight & habit records</p>
        </div>
      </div>

      {/* User Management Section */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold font-heading text-white flex items-center space-x-2">
              <Users className="w-5 h-5 text-rose-400" />
              <span>Registered User Management</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Filter by role or search by name & email</p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full glass-input pl-9 pr-3 py-2 rounded-xl text-xs"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="glass-input px-3 py-2 rounded-xl text-xs bg-slate-900"
            >
              <option value="all">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Fitness Goal</th>
                <th className="px-4 py-3">Age / Weight</th>
                <th className="px-4 py-3">Registered Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => {
                  const uId = u._id || u.id;
                  const isCurUser = user?.id === uId || user?._id === uId;
                  return (
                    <tr key={uId} className="hover:bg-slate-900/40 transition-colors">
                      <td className="px-4 py-3 font-semibold text-white">
                        <div>{u.name}</div>
                        <div className="text-[11px] text-slate-400 font-normal">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          u.role === 'admin' 
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}>
                          {u.role || 'user'}
                        </span>
                      </td>
                      <td className="px-4 py-3 uppercase text-emerald-400 font-medium">
                        {u.profile?.fitnessGoal?.replace('_', ' ') || 'Muscle Gain'}
                      </td>
                      <td className="px-4 py-3">
                        {u.profile?.age || 20} yrs • {u.profile?.weight || 68} kg
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleInspectUser(uId)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white font-semibold transition-all"
                          title="Inspect Activity"
                        >
                          <Eye className="w-3.5 h-3.5 inline mr-1" />
                          <span>View</span>
                        </button>

                        <button
                          onClick={() => handleToggleRole(uId, u.role)}
                          className="px-2.5 py-1.5 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20 hover:bg-purple-500/20 font-semibold transition-all"
                          title="Toggle Role"
                        >
                          {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                        </button>

                        {!isCurUser && (
                          <button
                            onClick={() => handleDeleteUser(uId, u.name)}
                            className="p-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 transition-all"
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                    No registered users match your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected User Detailed Activity Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-3xl space-y-6 relative border border-slate-700 shadow-2xl">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* User Profile Header */}
            <div className="flex items-center space-x-4 border-b border-slate-800 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-lg border border-rose-500/30">
                {selectedUser.name?.charAt(0) || 'U'}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-bold font-heading text-white">{selectedUser.name}</h3>
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-extrabold uppercase">
                    {selectedUser.role || 'user'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{selectedUser.email}</p>
              </div>
            </div>

            {/* Profile Demographics Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Fitness Goal</span>
                <div className="font-bold text-emerald-400 capitalize mt-0.5">{selectedUser.profile?.fitnessGoal?.replace('_', ' ') || 'Muscle Gain'}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Age / Gender</span>
                <div className="font-bold text-white mt-0.5">{selectedUser.profile?.age || 20} yrs • {selectedUser.profile?.gender || 'male'}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Height / Weight</span>
                <div className="font-bold text-white mt-0.5">{selectedUser.profile?.height || 172} cm • {selectedUser.profile?.weight || 68} kg</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Daily Budget</span>
                <div className="font-bold text-amber-400 mt-0.5">₹{selectedUser.profile?.dailyBudget || 150} / day ({selectedUser.profile?.livingEnvironment || 'hostel'})</div>
              </div>
            </div>

            {/* User Activity Tabs */}
            <div className="space-y-6">
              {/* Workouts */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Dumbbell className="w-4 h-4" />
                  <span>Logged Workout History ({userActivity?.workouts?.length || 0})</span>
                </h4>
                {userActivity?.workouts?.length > 0 ? (
                  <div className="space-y-2">
                    {userActivity.workouts.map((w, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs flex justify-between items-center">
                        <div>
                          <span className="font-bold text-white">{w.title}</span>
                          <span className="text-slate-400 ml-2">({w.durationMins} mins • {w.caloriesBurned} kcal)</span>
                        </div>
                        <span className="text-emerald-400 font-semibold">{new Date(w.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No workout records logged yet.</p>
                )}
              </div>

              {/* Meals */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Utensils className="w-4 h-4" />
                  <span>Meal Scans & History ({userActivity?.meals?.length || 0})</span>
                </h4>
                {userActivity?.meals?.length > 0 ? (
                  <div className="space-y-2">
                    {userActivity.meals.map((m, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs flex justify-between items-center">
                        <div>
                          <span className="font-bold text-white">{m.mealName}</span>
                          <span className="text-slate-400 ml-2">({m.calories} kcal • {m.protein}g protein)</span>
                        </div>
                        <span className="text-cyan-400 font-semibold">{new Date(m.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No meal records logged yet.</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 text-slate-200 hover:text-white text-xs font-bold"
              >
                Close Activity View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
