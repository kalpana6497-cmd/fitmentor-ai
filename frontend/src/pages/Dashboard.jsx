import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Dumbbell, 
  Flame, 
  Droplets, 
  Sparkles, 
  TrendingUp, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Utensils, 
  Camera, 
  Building2, 
  Heart, 
  ShieldAlert,
  Bot
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingWater, setLoggingWater] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/progress');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWater = async () => {
    if (!data?.summary) return;
    setLoggingWater(true);
    const newWater = Math.min(6, (data.summary.waterLiters || 0) + 0.5);
    try {
      await axios.post('/api/progress', {
        waterLiters: newWater
      });
      fetchDashboardData();
    } catch (err) {
      console.error('Water log error:', err);
    } finally {
      setLoggingWater(false);
    }
  };

  const summary = data?.summary || {
    todayCalories: 640,
    todayProtein: 42,
    targetCalories: user?.profile?.targetCalories || 2200,
    targetProtein: user?.profile?.targetProtein || 110,
    targetWater: user?.profile?.targetWater || 3.5,
    waterLiters: 2.0,
    streak: user?.streak || 1,
    habitScore: 78,
    recoveryScore: 82,
    latestWeight: user?.profile?.weight || 68
  };

  const proteinShortage = Math.max(0, summary.targetProtein - summary.todayProtein);
  const caloriePct = Math.min(100, Math.round((summary.todayCalories / summary.targetCalories) * 100));
  const proteinPct = Math.min(100, Math.round((summary.todayProtein / summary.targetProtein) * 100));
  const waterPct = Math.min(100, Math.round((summary.waterLiters / summary.targetWater) * 100));

  // Dummy weight trend graph data if progress list empty
  const chartData = (data?.progressHistory?.length > 0)
    ? data.progressHistory.map(p => ({
        date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weight: p.weight,
        habit: p.habitScore
      }))
    : [
        { date: 'Mon', weight: summary.latestWeight + 0.8, habit: 70 },
        { date: 'Tue', weight: summary.latestWeight + 0.5, habit: 75 },
        { date: 'Wed', weight: summary.latestWeight + 0.2, habit: 80 },
        { date: 'Thu', weight: summary.latestWeight + 0.1, habit: 78 },
        { date: 'Fri', weight: summary.latestWeight, habit: 82 },
        { date: 'Today', weight: summary.latestWeight, habit: summary.habitScore }
      ];

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI TRAINER & NUTRITIONIST</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">
            Welcome back, <span className="gradient-text">{user?.name || 'Athlete'}</span>!
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Goal: <span className="text-emerald-400 font-medium uppercase">{user?.profile?.fitnessGoal?.replace('_', ' ') || 'Muscle Gain'}</span> • Budget: ₹{user?.profile?.dailyBudget || 150}/day • {user?.profile?.livingEnvironment === 'hostel' ? 'Hostel Mess' : 'Home'}
          </p>
        </div>

        {/* Quick Actions Row */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/workout"
            className="px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold flex items-center space-x-2 transition-all shadow-lg shadow-emerald-500/10"
          >
            <Dumbbell className="w-4 h-4" />
            <span>Start Workout</span>
          </Link>

          <Link
            to="/food-scan"
            className="px-4 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/30 text-xs font-bold flex items-center space-x-2 transition-all"
          >
            <Camera className="w-4 h-4" />
            <span>Scan Food</span>
          </Link>

          <Link
            to="/mess-assistant"
            className="px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30 text-xs font-bold flex items-center space-x-2 transition-all"
          >
            <Building2 className="w-4 h-4" />
            <span>Mess Helper</span>
          </Link>
        </div>
      </div>

      {/* AI Coach Specific Guidance Box (USP Core Idea) */}
      <div className="glass-card p-6 rounded-3xl border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-950/30 via-slate-900 to-slate-900 relative">
        <div className="flex items-start space-x-4">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
            <Bot className="w-6 h-6 animate-bounce" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">FITMENTOR AI COACH ADVICE</h3>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">REAL-TIME</span>
            </div>
            {proteinShortage > 0 ? (
              <p className="text-sm text-slate-200 leading-relaxed font-normal">
                "You consumed <span className="font-bold text-emerald-400">{summary.todayProtein}g</span> protein today and are approximately <span className="font-bold text-amber-400">{proteinShortage}g short</span> of your <span className="font-bold text-white">{summary.targetProtein}g target</span>. Consider adding <span className="text-emerald-400 font-semibold underline decoration-emerald-500/40">curd (₹12)</span>, <span className="text-emerald-400 font-semibold underline decoration-emerald-500/40">paneer (₹40)</span>, <span className="text-emerald-400 font-semibold underline decoration-emerald-500/40">2 eggs (₹14)</span>, <span className="text-emerald-400 font-semibold underline decoration-emerald-500/40">toned milk</span> or <span className="text-emerald-400 font-semibold underline decoration-emerald-500/40">dal</span>."
              </p>
            ) : (
              <p className="text-sm text-slate-200 leading-relaxed">
                "Outstanding job hitting your protein target ({summary.todayProtein}g)! Muscle recovery is optimized for today's session."
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Top Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Today's Workout */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Today's Workout</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Dumbbell className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white">Chest & Core Blast</div>
            <p className="text-xs text-slate-400 mt-1">4 Exercises • 35 Minutes</p>
          </div>
          <Link
            to="/workout"
            className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center space-x-1 group pt-2"
          >
            <span>Start AI Generator</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Card 2: Calories & Protein */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Nutrition Goal</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white">{summary.todayCalories} <span className="text-xs text-slate-400 font-normal">/ {summary.targetCalories} kcal</span></div>
            <div className="text-xs font-semibold text-emerald-400 mt-1">{summary.todayProtein}g Protein ({proteinPct}% target)</div>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-full rounded-full transition-all duration-500" style={{ width: `${proteinPct}%` }} />
          </div>
        </div>

        {/* Card 3: Water Intake */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Hydration</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Droplets className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-2xl font-bold font-heading text-white">{summary.waterLiters}L <span className="text-xs text-slate-400 font-normal">/ {summary.targetWater}L</span></div>
              <p className="text-xs text-slate-400 mt-1">{waterPct}% of daily goal</p>
            </div>
            <button
              onClick={handleAddWater}
              disabled={loggingWater}
              className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition-all text-xs font-bold flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>0.5L</span>
            </button>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-cyan-400 h-full rounded-full transition-all duration-500" style={{ width: `${waterPct}%` }} />
          </div>
        </div>

        {/* Card 4: Recovery & Habit Score */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Recovery & Habit</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Heart className="w-5 h-5" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-xs text-slate-400">Recovery Score</div>
              <div className="text-xl font-bold text-amber-400">{summary.recoveryScore}%</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Habit Score</div>
              <div className="text-xl font-bold text-emerald-400">{summary.habitScore}%</div>
            </div>
          </div>
          <div className="text-[11px] text-slate-400">
            {summary.recoveryScore > 80 ? 'Optimal state for heavy lifts today.' : 'Consider active recovery light workout.'}
          </div>
        </div>
      </div>

      {/* Main Charts & Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weight & Habit Progress Chart */}
        <div className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold font-heading text-white">Weight & Habit Progress Trend</h3>
              <p className="text-xs text-slate-400">Recorded performance over time</p>
            </div>
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              Current: {summary.latestWeight} kg
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Logged Meals */}
        <div className="glass-card p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Utensils className="w-4 h-4 text-emerald-400" />
                <span>Recent Meals Logged</span>
              </h3>
              <Link to="/food-scan" className="text-xs text-emerald-400 font-semibold hover:underline">
                + Scan
              </Link>
            </div>

            {data?.recentMeals?.length > 0 ? (
              <div className="space-y-3">
                {data.recentMeals.slice(0, 4).map((meal, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-200">{meal.mealName}</div>
                      <div className="text-[11px] text-slate-400">{meal.mealType?.toUpperCase()} • {meal.calories} kcal</div>
                    </div>
                    <div className="font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl">
                      +{meal.protein}g protein
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400 space-y-2">
                <p>No meals logged today yet.</p>
                <Link to="/food-scan" className="text-emerald-400 font-semibold underline block">
                  Scan Idli, Dosa or Biryani photo
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/diet-planner"
            className="w-full py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 hover:text-white text-xs font-bold text-center block transition-all"
          >
            View Student Budget Diet Plan →
          </Link>
        </div>
      </div>
    </div>
  );
};
