import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Zap, 
  Sparkles, 
  Camera, 
  Utensils, 
  Wallet, 
  Building2, 
  Bot, 
  ArrowRight, 
  CheckCircle2, 
  Flame, 
  Dumbbell, 
  ShieldCheck,
  TrendingUp,
  Volume2
} from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950 overflow-hidden">
      {/* Background Neon Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-emerald-500/15 via-cyan-500/10 to-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {/* Capstone Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-8 backdrop-blur-md shadow-lg shadow-emerald-500/10">
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
          <span>FSD LAB CAPSTONE PROJECT — FITMENTOR AI</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-heading max-w-5xl mx-auto leading-[1.15]">
          Your trainer. Your nutritionist. <br className="hidden sm:inline" />
          <span className="gradient-text">Your gym buddy.</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto font-normal leading-relaxed">
          The all-in-one AI fitness coach crafted specifically for Indian college students and busy fitness enthusiasts. Real-time camera form correction, Indian meal food vision, mess menu hacks & student-budget diet plans.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold text-slate-950 gradient-btn shadow-xl shadow-emerald-500/25 flex items-center justify-center space-x-2 group"
          >
            <span>Start Free Trial</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-semibold text-slate-200 bg-slate-900/80 border border-slate-700/80 hover:bg-slate-800 transition-all flex items-center justify-center space-x-2"
          >
            <span>Sign In to Dashboard</span>
          </Link>
        </div>

        {/* Quick Highlights Pill Row */}
        <div className="mt-12 flex flex-wrap justify-center items-center gap-6 text-xs font-medium text-slate-400">
          <div className="flex items-center space-x-2 bg-slate-900/60 px-3.5 py-1.5 rounded-full border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Webcam MediaPipe Pose Check</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-900/60 px-3.5 py-1.5 rounded-full border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Indian Food Vision Recognition</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-900/60 px-3.5 py-1.5 rounded-full border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>₹100-200 Daily Budget Diets</span>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold font-heading">
            Built Different. Built for <span className="text-emerald-400">Practical Results.</span>
          </h2>
          <p className="mt-3 text-slate-400 max-w-2xl mx-auto">
            Forget generic calorie trackers that recommend expensive salmon or avocado. FitMentor AI speaks your language.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1: Camera Form Check */}
          <div className="glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Camera className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 mb-3 inline-block">
              USP FEATURE
            </span>
            <h3 className="text-xl font-bold text-white mb-2">AI Camera Exercise Form Detection</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Use your laptop or mobile camera for live pose tracking. Get real-time squat depth alerts, knee alignment feedback, and accurate rep counters.
            </p>
            <div className="text-xs text-purple-400 font-semibold flex items-center space-x-1">
              <span>Supports Squats, Push-ups & Deadlifts</span>
            </div>
          </div>

          {/* Card 2: Food Vision */}
          <div className="glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Utensils className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-3 inline-block">
              INDIAN NUTRITION
            </span>
            <h3 className="text-xl font-bold text-white mb-2">AI Indian Food Scanner</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Snap a meal photo of Idli, Dosa, Biryani, Chapati, Dal or Paneer. Instantly receive estimated calories, protein, carbs, and practical protein boost tips.
            </p>
            <div className="text-xs text-emerald-400 font-semibold">
              Instant macro logging & protein deficiency alerts
            </div>
          </div>

          {/* Card 3: Budget Diet */}
          <div className="glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Wallet className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 mb-3 inline-block">
              STUDENT SAVER
            </span>
            <h3 className="text-xl font-bold text-white mb-2">Student Budget Diet & Grocery Planner</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Set a daily budget (₹100, ₹150, ₹200). Generates delicious Indian meals using affordable protein staples like eggs, curd, peanuts, soy chunks & dal.
            </p>
            <div className="text-xs text-cyan-400 font-semibold">
              Includes weekly grocery list with exact price estimates in ₹
            </div>
          </div>

          {/* Card 4: Hostel Mess Assistant */}
          <div className="glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Hostel Mess Meal Assistant</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Enter your mess menu (e.g., Rice + Dal + Sabzi). FitMentor AI pinpoints your protein shortage and suggests ₹10-15 room additions to hit your goal.
            </p>
          </div>

          {/* Card 5: AI Daily Coach */}
          <div className="glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Daily Coach & Recovery Score</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Evaluates sleep, stress, water, and workout load. "Slept only 5 hours? Switch to active mobility." Personalized daily guidance tailored to your energy.
            </p>
          </div>

          {/* Card 6: Voice Coach */}
          <div className="glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Volume2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Interactive Voice Coach</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Browser text-to-speech guides your workouts hands-free. Hear set announcements, rest countdowns, and motivational prompts.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-800/80 px-4 text-center text-xs text-slate-500">
        <p>© 2026 FitMentor AI — FSD Lab Capstone Project. Built for College Demonstration.</p>
      </footer>
    </div>
  );
};
