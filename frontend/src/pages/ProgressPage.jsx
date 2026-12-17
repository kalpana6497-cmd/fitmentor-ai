import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  TrendingUp, 
  Activity, 
  Flame, 
  Droplets, 
  Award, 
  Heart, 
  Plus, 
  CheckCircle2, 
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

export const ProgressPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form input for logging today's progress
  const [weight, setWeight] = useState(user?.profile?.weight || 68);
  const [waterLiters, setWaterLiters] = useState(2.5);
  const [sleepHours, setSleepHours] = useState(7);
  const [stressLevel, setStressLevel] = useState('moderate');
  const [workoutCompleted, setWorkoutCompleted] = useState(true);
  const [proteinGrams, setProteinGrams] = useState(90);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchProgressData();
  }, []);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/progress');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Progress data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogProgress = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    try {
      const res = await axios.post('/api/progress', {
        weight,
        waterLiters,
        sleepHours,
        stressLevel,
        workoutCompleted,
        proteinGrams
      });
      if (res.data.success) {
        setSuccessMsg('Daily metric logged successfully!');
        fetchProgressData();
      }
    } catch (err) {
      console.error('Log progress error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const summary = data?.summary || {
    recoveryScore: 82,
    habitScore: 78,
    streak: user?.streak || 1,
    latestWeight: user?.profile?.weight || 68
  };

  // Recharts Chart Data
  const chartData = (data?.progressHistory?.length > 0)
    ? data.progressHistory.map(p => ({
        date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weight: p.weight,
        habit: p.habitScore,
        protein: p.proteinGrams || 80,
        water: p.waterLiters
      }))
    : [
        { date: 'Mon', weight: 68.5, habit: 70, protein: 75, water: 2.0 },
        { date: 'Tue', weight: 68.3, habit: 75, protein: 95, water: 2.5 },
        { date: 'Wed', weight: 68.1, habit: 82, protein: 110, water: 3.5 },
        { date: 'Thu', weight: 68.0, habit: 78, protein: 85, water: 3.0 },
        { date: 'Fri', weight: 67.9, habit: 85, protein: 105, water: 3.5 },
        { date: 'Today', weight: summary.latestWeight, habit: summary.habitScore, protein: 110, water: 3.5 }
      ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">Progress Analytics & Scores</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Track Habit Scores, Recovery Index, Weight Trends & Protein Consistency over time.
            </p>
          </div>
        </div>
      </div>

      {/* Feature 8 & 9 Score Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Feature 8: Recovery Score */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-4 border border-amber-500/30 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-heading">Recovery Score</h3>
                <p className="text-xs text-slate-400">Calculated from Sleep, Hydration & Stress</p>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-400 font-heading">{summary.recoveryScore}%</div>
          </div>

          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${summary.recoveryScore}%` }}
            />
          </div>

          <p className="text-xs text-slate-300 leading-relaxed pt-1">
            {summary.recoveryScore > 80 
              ? '✅ Optimal recovery! CNS readiness is high for progressive overload.'
              : '⚠️ Moderate recovery state. Keep today’s volume controlled.'}
          </p>
        </div>

        {/* Feature 9: Habit Score */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-4 border border-emerald-500/30 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-heading">Habit Consistency Score</h3>
                <p className="text-xs text-slate-400">Workout, Protein, Water & Sleep matrix</p>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 font-heading">{summary.habitScore}%</div>
          </div>

          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${summary.habitScore}%` }}
            />
          </div>

          <p className="text-xs text-slate-300 leading-relaxed pt-1">
            🔥 {summary.streak} Day Active Streak! Building strong long-term fitness habits.
          </p>
        </div>
      </div>

      {/* Feature 10: Interactive Recharts Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Graph 1: Weight Trend */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white font-heading flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Weight Progress Curve (kg)</span>
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} fill="#10b981" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 2: Daily Protein Intake */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white font-heading flex items-center space-x-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Protein Intake Consistency (g)</span>
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                <Bar dataKey="protein" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Log Today's Progress Form */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
        <h2 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
          <Plus className="w-5 h-5 text-emerald-400" />
          <span>Log Today's Weight & Activity Metrics</span>
        </h2>

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogProgress} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Protein Consumed (g)</label>
            <input
              type="number"
              value={proteinGrams}
              onChange={(e) => setProteinGrams(Number(e.target.value))}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Water Intake (L)</label>
            <input
              type="number"
              step="0.5"
              value={waterLiters}
              onChange={(e) => setWaterLiters(Number(e.target.value))}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl font-bold text-slate-950 gradient-btn shadow-lg shadow-emerald-500/20 text-xs flex items-center justify-center space-x-2"
            >
              <span>{submitting ? 'Logging...' : 'Save Daily Metric Log'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
