import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useVoice } from '../context/VoiceContext';
import { 
  Bot, 
  Sparkles, 
  Moon, 
  Activity, 
  Droplets, 
  Flame, 
  Volume2, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert,
  MessageSquare
} from 'lucide-react';

export const AICoachPage = () => {
  const { user } = useAuth();
  const { speak } = useVoice();

  const [sleepHours, setSleepHours] = useState(user?.profile?.sleepDuration || 7);
  const [stressLevel, setStressLevel] = useState('moderate');
  const [waterLiters, setWaterLiters] = useState(2.5);
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState(null);

  useEffect(() => {
    fetchCoachAdvice();
  }, []);

  const fetchCoachAdvice = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/ai/coach', {
        sleepHours,
        stressLevel,
        waterLiters
      });
      if (res.data.success) {
        setAdvice(res.data.coachAdvice);
        if (res.data.coachAdvice?.overallHeadline) {
          speak(`AI Coach Advice: ${res.data.coachAdvice.overallHeadline}`);
        }
      }
    } catch (err) {
      console.error('AI Coach error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Bot className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">AI Daily Fitness Coach</h1>
              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                PERSONALIZED ADVISOR
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Conversational intelligence analyzing recovery, sleep & stress to optimize your training day.
            </p>
          </div>
        </div>
      </div>

      {/* Inputs Card */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
        <h2 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
          <Activity className="w-5 h-5 text-indigo-400" />
          <span>Update Today's Body Status</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Last Night's Sleep (Hours)</label>
            <div className="relative">
              <input
                type="number"
                step="0.5"
                min="4"
                max="12"
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm font-bold text-indigo-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Stress Level</label>
            <select
              value={stressLevel}
              onChange={(e) => setStressLevel(e.target.value)}
              className="w-full glass-input px-4 py-3 rounded-xl text-sm"
            >
              <option value="low" className="bg-slate-900">Low (Feeling relaxed)</option>
              <option value="moderate" className="bg-slate-900">Moderate (Normal study/work load)</option>
              <option value="high" className="bg-slate-900">High (Exams / High pressure)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Water Consumed (Liters)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="8"
              value={waterLiters}
              onChange={(e) => setWaterLiters(Number(e.target.value))}
              className="w-full glass-input px-4 py-3 rounded-xl text-sm font-bold text-cyan-400"
            />
          </div>
        </div>

        <button
          onClick={fetchCoachAdvice}
          disabled={loading}
          className="w-full py-3.5 rounded-xl font-bold text-slate-950 gradient-btn shadow-lg shadow-indigo-500/20 text-xs flex items-center justify-center space-x-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>{loading ? 'Synthesizing Wellness Advice...' : 'Ask AI Coach For Today\'s Plan'}</span>
        </button>
      </div>

      {/* Advice Display Box */}
      {advice && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">AI READINESS REPORT</div>
              <h3 className="text-2xl font-bold font-heading text-white mt-1">{advice.overallHeadline}</h3>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400 font-semibold uppercase">Readiness Score</div>
              <div className="text-3xl font-extrabold text-emerald-400 font-heading">{advice.readinessScore}%</div>
            </div>
          </div>

          {/* Advice Cards List */}
          <div className="space-y-4">
            {advice.suggestions?.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border flex items-start space-x-3 text-xs leading-relaxed ${
                  item.type === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                    : item.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300'
                }`}
              >
                <MessageSquare className="w-5 h-5 shrink-0 mt-0.5 text-indigo-400" />
                <div>
                  <div className="font-bold text-white text-xs uppercase mb-0.5">{item.category}</div>
                  <p>{item.message}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Motivational Quote */}
          {advice.quote && (
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-center italic text-xs text-indigo-300">
              {advice.quote}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 text-[11px] text-slate-500 space-y-1">
            <div className="flex items-center space-x-1.5 font-bold text-slate-400">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>General Wellness Guidance</span>
            </div>
            <p>FitMentor AI provides coaching suggestions for general fitness. Consult a medical professional for clinical advice.</p>
          </div>
        </div>
      )}
    </div>
  );
};
