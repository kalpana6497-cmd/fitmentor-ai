import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserCheck, Save, CheckCircle, Flame, Shield, Clock, HeartHandshake } from 'lucide-react';

export const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    age: 20,
    gender: 'male',
    height: 172,
    weight: 68,
    fitnessGoal: 'muscle_gain',
    fitnessLevel: 'beginner',
    dietPreference: 'vegetarian',
    dailyBudget: 150,
    livingEnvironment: 'hostel',
    equipment: ['bodyweight'],
    availableTime: 45,
    allergies: 'None',
    sleepDuration: 7
  });

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (user?.profile) {
      setFormData({
        age: user.profile.age || 20,
        gender: user.profile.gender || 'male',
        height: user.profile.height || 172,
        weight: user.profile.weight || 68,
        fitnessGoal: user.profile.fitnessGoal || 'muscle_gain',
        fitnessLevel: user.profile.fitnessLevel || 'beginner',
        dietPreference: user.profile.dietPreference || 'vegetarian',
        dailyBudget: user.profile.dailyBudget || 150,
        livingEnvironment: user.profile.livingEnvironment || 'hostel',
        equipment: user.profile.equipment || ['bodyweight'],
        availableTime: user.profile.availableTime || 45,
        allergies: user.profile.allergies || 'None',
        sleepDuration: user.profile.sleepDuration || 7
      });
    }
  }, [user]);

  const handleEquipmentToggle = (item) => {
    setFormData(prev => {
      const exists = prev.equipment.includes(item);
      const updated = exists ? prev.equipment.filter(e => e !== item) : [...prev.equipment, item];
      return { ...prev, equipment: updated.length === 0 ? ['bodyweight'] : updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    const res = await updateUserProfile(formData);
    setSaving(false);
    if (res.success) {
      setSuccessMsg('Profile & Target Macros updated!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1200);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <UserCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">Your Fitness & Nutrition Profile</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Used across FitMentor AI to generate tailored workouts, budget meal plans, and mess recommendations.
            </p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold flex items-center space-x-2">
          <CheckCircle className="w-5 h-5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Demographics */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Flame className="w-5 h-5 text-emerald-400" />
            <span>1. Body Metrics & Demographics</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Age</label>
              <input
                type="number"
                min="14"
                max="80"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              >
                <option value="male" className="bg-slate-900 text-slate-100">Male</option>
                <option value="female" className="bg-slate-900 text-slate-100">Female</option>
                <option value="other" className="bg-slate-900 text-slate-100">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Height (cm)</label>
              <input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Weight (kg)</label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Fitness Goals & Level */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span>2. Goals & Experience</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Fitness Goal</label>
              <select
                value={formData.fitnessGoal}
                onChange={(e) => setFormData({ ...formData, fitnessGoal: e.target.value })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              >
                <option value="weight_loss" className="bg-slate-900 text-slate-100">Weight Loss / Fat Burn</option>
                <option value="muscle_gain" className="bg-slate-900 text-slate-100">Muscle Gain / Hypertrophy</option>
                <option value="general_fitness" className="bg-slate-900 text-slate-100">General Fitness & Mobility</option>
                <option value="strength" className="bg-slate-900 text-slate-100">Strength Building</option>
                <option value="endurance" className="bg-slate-900 text-slate-100">Stamina & Endurance</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Fitness Level</label>
              <select
                value={formData.fitnessLevel}
                onChange={(e) => setFormData({ ...formData, fitnessLevel: e.target.value })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              >
                <option value="beginner" className="bg-slate-900 text-slate-100">Beginner (0-6 months)</option>
                <option value="intermediate" className="bg-slate-900 text-slate-100">Intermediate (6-24 months)</option>
                <option value="advanced" className="bg-slate-900 text-slate-100">Advanced (2+ years)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Indian Student Nutrition Constraints */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <HeartHandshake className="w-5 h-5 text-amber-400" />
            <span>3. Indian Diet & Student Constraints</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Diet Preference</label>
              <select
                value={formData.dietPreference}
                onChange={(e) => setFormData({ ...formData, dietPreference: e.target.value })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              >
                <option value="vegetarian" className="bg-slate-900 text-slate-100">Vegetarian</option>
                <option value="non_vegetarian" className="bg-slate-900 text-slate-100">Non-Vegetarian</option>
                <option value="eggetarian" className="bg-slate-900 text-slate-100">Eggetarian</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Daily Food Budget (₹ INR)</label>
              <input
                type="number"
                step="10"
                min="50"
                max="1000"
                value={formData.dailyBudget}
                onChange={(e) => setFormData({ ...formData, dailyBudget: Number(e.target.value) })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Living Environment</label>
              <select
                value={formData.livingEnvironment}
                onChange={(e) => setFormData({ ...formData, livingEnvironment: e.target.value })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              >
                <option value="hostel" className="bg-slate-900 text-slate-100">Hostel Mess / PG</option>
                <option value="home" className="bg-slate-900 text-slate-100">Home Kitchen</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Allergies / Dietary Restrictions</label>
            <input
              type="text"
              value={formData.allergies}
              onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
              placeholder="e.g. Lactose intolerant, Nuts, None"
              className="w-full glass-input px-4 py-3 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* Section 4: Equipment & Time */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Clock className="w-5 h-5 text-indigo-400" />
            <span>4. Equipment & Schedule</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-3">Available Equipment (Select all that apply)</label>
            <div className="flex flex-wrap gap-3">
              {[
                { id: 'bodyweight', label: 'Bodyweight Only' },
                { id: 'dumbbells', label: 'Dumbbells' },
                { id: 'resistance_bands', label: 'Resistance Bands' },
                { id: 'full_gym', label: 'Full Commercial Gym' }
              ].map(eq => {
                const isSelected = formData.equipment.includes(eq.id);
                return (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => handleEquipmentToggle(eq.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-md shadow-emerald-500/10'
                        : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {eq.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Daily Workout Time (Minutes)</label>
              <input
                type="number"
                step="5"
                min="15"
                max="120"
                value={formData.availableTime}
                onChange={(e) => setFormData({ ...formData, availableTime: Number(e.target.value) })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Average Nightly Sleep (Hours)</label>
              <input
                type="number"
                step="0.5"
                min="4"
                max="12"
                value={formData.sleepDuration}
                onChange={(e) => setFormData({ ...formData, sleepDuration: Number(e.target.value) })}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 rounded-2xl font-bold text-slate-950 gradient-btn shadow-xl shadow-emerald-500/20 flex items-center justify-center space-x-2 text-base disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? 'Saving Profile & Recalculating Macros...' : 'Save Profile & Calculate Macro Targets'}</span>
        </button>
      </form>
    </div>
  );
};
