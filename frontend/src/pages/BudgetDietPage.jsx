import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Wallet, 
  ShoppingBag, 
  Sparkles, 
  Utensils, 
  CheckCircle2, 
  IndianRupee, 
  Flame, 
  TrendingUp,
  HeartHandshake
} from 'lucide-react';

export const BudgetDietPage = () => {
  const { user } = useAuth();

  const [dailyBudget, setDailyBudget] = useState(user?.profile?.dailyBudget || 150);
  const [dietPreference, setDietPreference] = useState(user?.profile?.dietPreference || 'vegetarian');
  const [livingEnvironment, setLivingEnvironment] = useState(user?.profile?.livingEnvironment || 'hostel');
  const [allergies, setAllergies] = useState(user?.profile?.allergies || 'None');

  const [loading, setLoading] = useState(false);
  const [dietPlan, setDietPlan] = useState(null);

  useEffect(() => {
    fetchExistingDietPlan();
  }, []);

  const fetchExistingDietPlan = async () => {
    try {
      const res = await axios.get('/api/diet/plan');
      if (res.data.success && res.data.dietPlan) {
        setDietPlan(res.data.dietPlan);
      } else {
        handleGeneratePlan();
      }
    } catch (err) {
      console.warn('Diet plan fetch error:', err);
      handleGeneratePlan();
    }
  };

  const handleGeneratePlan = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/diet/generate', {
        dailyBudget,
        dietPreference,
        livingEnvironment,
        allergies
      });
      if (res.data.success) {
        setDietPlan(res.data.dietPlan);
      }
    } catch (err) {
      console.error('Failed to generate budget diet:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Wallet className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">AI Student Budget Diet Planner</h1>
              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                ₹ BUDGET OPTIMIZED
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              High-protein Indian meal plans optimized for ₹100-200 daily student limits & hostel environments.
            </p>
          </div>
        </div>
      </div>

      {/* Inputs Bar */}
      <div className="glass-card p-6 rounded-3xl space-y-4">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Customize Budget & Diet Preferences</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Daily Budget (₹ INR)</label>
            <input
              type="number"
              step="10"
              value={dailyBudget}
              onChange={(e) => setDailyBudget(Number(e.target.value))}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Diet Type</label>
            <select
              value={dietPreference}
              onChange={(e) => setDietPreference(e.target.value)}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs"
            >
              <option value="vegetarian" className="bg-slate-900">Vegetarian</option>
              <option value="non_vegetarian" className="bg-slate-900">Non-Vegetarian</option>
              <option value="eggetarian" className="bg-slate-900">Eggetarian</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Living Environment</label>
            <select
              value={livingEnvironment}
              onChange={(e) => setLivingEnvironment(e.target.value)}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs"
            >
              <option value="hostel" className="bg-slate-900">Hostel Mess / Room</option>
              <option value="home" className="bg-slate-900">Home Kitchen</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full py-2.5 rounded-xl font-bold text-slate-950 gradient-btn shadow-lg shadow-cyan-500/20 text-xs flex items-center justify-center space-x-1"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Calculating Plan...' : 'Generate New Plan'}</span>
            </button>
          </div>
        </div>
      </div>

      {dietPlan && (
        <div className="space-y-8">
          {/* Summary Banner */}
          <div className="glass-card p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-white font-heading">{dietPlan.title}</h2>
              <p className="text-xs text-slate-400 mt-1">
                Target Calories: <span className="text-emerald-400 font-bold">{dietPlan.totalCalories} kcal</span> • Target Protein: <span className="text-emerald-400 font-bold">{dietPlan.totalProtein}g</span>
              </p>
            </div>

            <div className="flex items-center space-x-6 text-center">
              <div>
                <div className="text-xs text-slate-400 font-semibold uppercase">Daily Cost</div>
                <div className="text-2xl font-bold text-emerald-400 font-heading">₹{dietPlan.estimatedDailyCost}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 font-semibold uppercase">Weekly Grocery</div>
                <div className="text-2xl font-bold text-cyan-400 font-heading">₹{dietPlan.totalWeeklyGroceryCost}</div>
              </div>
            </div>
          </div>

          {/* Feature 4: Daily Meal Schedule Cards */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Utensils className="w-5 h-5 text-emerald-400" />
              <span>Daily High-Protein Indian Meal Plan</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dietPlan.meals?.map((meal, idx) => (
                <div key={idx} className="glass-card p-6 rounded-3xl space-y-4 border border-slate-800 hover:border-emerald-500/30 transition-all">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="text-xs font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {meal.type}
                    </span>
                    <span className="text-xs font-bold text-amber-400">Est. Cost ~₹{meal.cost}</span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-white mb-1">{meal.title}</h4>
                    <div className="text-xs font-semibold text-emerald-400 mb-3">
                      {meal.protein}g Protein • {meal.calories} Calories
                    </div>

                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {meal.items?.map((item, i) => (
                        <li key={i} className="flex items-center space-x-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feature 5: AI Grocery Planner List */}
          <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white font-heading">Weekly Student Grocery Planner</h3>
                  <p className="text-xs text-slate-400">Smart shopping list with estimated prices in ₹ & protein contribution</p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400">Total Weekly Cost</div>
                <div className="text-xl font-bold text-cyan-400 font-heading">₹{dietPlan.totalWeeklyGroceryCost}</div>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80">
              {dietPlan.groceryList?.map((g, i) => (
                <div key={i} className="py-3 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-white text-sm">{g.item}</span>
                    <div className="text-slate-400">Quantity: {g.quantity}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-400">₹{g.estimatedPrice}</div>
                    <div className="text-[10px] text-cyan-400/80 font-medium">{g.proteinContribution}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
