import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Flame, 
  PlusCircle,
  Egg,
  Utensils,
  ShoppingBag,
  Info
} from 'lucide-react';

export const MessAssistantPage = () => {
  const { user } = useAuth();
  const [messInput, setMessInput] = useState('');
  const [targetProtein, setTargetProtein] = useState(35);
  const [selectedItems, setSelectedItems] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const messFoodDatabase = [
    { name: 'Rice', calories: 200, protein: 4, carbs: 45, fat: 0.5, type: 'carb' },
    { name: 'Dal / Sambar', calories: 120, protein: 7, carbs: 18, fat: 3, type: 'protein' },
    { name: 'Vegetable Curry', calories: 110, protein: 3, carbs: 12, fat: 6, type: 'veg' },
    { name: 'Chapati / Roti', calories: 140, protein: 4, carbs: 26, fat: 2, type: 'carb' },
    { name: 'Curd (100g)', calories: 60, protein: 4, carbs: 5, fat: 3, type: 'dairy' },
    { name: 'Boiled Egg (1 pc)', calories: 75, protein: 6, carbs: 0.5, fat: 5, type: 'protein' },
    { name: 'Paneer Curry', calories: 240, protein: 12, carbs: 8, fat: 18, type: 'protein' },
    { name: 'Chicken Curry', calories: 220, protein: 22, carbs: 6, fat: 12, type: 'protein' },
    { name: 'Idli (2 pcs)', calories: 140, protein: 4, carbs: 28, fat: 1, type: 'carb' },
    { name: 'Dosa (1 pc)', calories: 220, protein: 4, carbs: 36, fat: 8, type: 'carb' }
  ];

  const handleItemToggle = (foodName) => {
    setSelectedItems(prev => {
      const exists = prev.includes(foodName);
      const updated = exists ? prev.filter(f => f !== foodName) : [...prev, foodName];
      setMessInput(updated.join(' + '));
      return updated;
    });
  };

  const handleAnalyzeMess = async (overrideInput = null) => {
    const textToUse = overrideInput || messInput || selectedItems.join(' + ');
    if (!textToUse) return;

    setAnalyzing(true);
    setAnalysis(null);

    try {
      const res = await axios.post('/api/diet/mess-assistant', {
        messMealInput: textToUse,
        targetProtein
      });

      if (res.data.success) {
        setAnalysis(res.data.analysis);
      }
    } catch (err) {
      console.error('Mess assistant error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Calculate local estimates from selected mess database items
  const localItemsData = selectedItems.map(name => messFoodDatabase.find(f => f.name === name)).filter(Boolean);
  const totalCalEst = localItemsData.reduce((sum, item) => sum + item.calories, 0);
  const totalProtEst = localItemsData.reduce((sum, item) => sum + item.protein, 0);
  const totalCarbsEst = localItemsData.reduce((sum, item) => sum + item.carbs, 0);
  const totalFatEst = localItemsData.reduce((sum, item) => sum + item.fat, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">Hostel Mess Meal Assistant</h1>
              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                HOSTEL SPECIAL
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Select or enter your daily mess menu to estimate macros & discover cheap room protein additions.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Mess Menu Selector */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
        <h2 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
          <Utensils className="w-5 h-5 text-amber-400" />
          <span>Select Mess Food Items Available Today</span>
        </h2>

        {/* Food item chips */}
        <div className="flex flex-wrap gap-2.5">
          {messFoodDatabase.map((food, i) => {
            const isSelected = selectedItems.includes(food.name);
            return (
              <button
                key={i}
                onClick={() => handleItemToggle(food.name)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  isSelected
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10 font-bold'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <span>{food.name}</span>
                <span className="text-[10px] text-slate-500 ml-1">({food.protein}g P)</span>
              </button>
            );
          })}
        </div>

        {/* Text Input */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-400 uppercase">Or Describe Mess Meal</label>
          <input
            type="text"
            value={messInput}
            onChange={(e) => setMessInput(e.target.value)}
            placeholder="e.g. Rice + Dal + Vegetable Curry + Curd"
            className="w-full glass-input px-4 py-3 rounded-xl text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Target Meal Protein (Grams)</label>
            <input
              type="number"
              value={targetProtein}
              onChange={(e) => setTargetProtein(Number(e.target.value))}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-400"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => handleAnalyzeMess()}
              disabled={analyzing}
              className="w-full py-3 rounded-xl font-bold text-slate-950 gradient-btn shadow-lg shadow-amber-500/20 text-xs flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{analyzing ? 'Evaluating Mess Menu...' : 'Analyze Mess Meal & Get Top-ups'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selected Items Immediate Estimate Box */}
      {selectedItems.length > 0 && (
        <div className="glass-card p-6 rounded-3xl space-y-4 bg-slate-900/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase">Selected Mess Menu Items</span>
            <span className="text-[11px] text-amber-400 font-semibold">* Estimated Values</span>
          </div>

          <div className="grid grid-cols-4 gap-3 text-center text-xs">
            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Calories (Est)</span>
              <div className="text-base font-bold text-white mt-0.5">{totalCalEst} kcal</div>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
              <span className="text-[10px] text-emerald-400 font-semibold uppercase">Protein (Est)</span>
              <div className="text-base font-bold text-emerald-400 mt-0.5">{totalProtEst}g</div>
            </div>

            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30">
              <span className="text-[10px] text-cyan-400 font-semibold uppercase">Carbs (Est)</span>
              <div className="text-base font-bold text-cyan-400 mt-0.5">{totalCarbsEst}g</div>
            </div>

            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30">
              <span className="text-[10px] text-amber-400 font-semibold uppercase">Fats (Est)</span>
              <div className="text-base font-bold text-amber-400 mt-0.5">{totalFatEst}g</div>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Output Box */}
      {analysis && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase">MESS MEAL AI EVALUATION</span>
              <span className="text-xs font-semibold text-slate-400">Target: {analysis.targetProteinForMeal}g Protein</span>
            </div>
            <h3 className="text-xl font-bold text-white mt-1">{analysis.messMealEntered}</h3>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm space-y-1">
            <p className="font-semibold">{analysis.assessment}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-xs text-slate-400 uppercase">Est. Calories</div>
              <div className="text-xl font-bold text-white font-heading">{analysis.estimatedMealCalories} kcal</div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
              <div className="text-xs text-emerald-400 uppercase">Est. Protein</div>
              <div className="text-xl font-bold text-emerald-400 font-heading">{analysis.estimatedMealProtein}g</div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
              <div className="text-xs text-rose-400 uppercase">Protein Deficiency</div>
              <div className="text-xl font-bold text-rose-400 font-heading">-{analysis.proteinDeficiencyGrams}g</div>
            </div>
          </div>

          {analysis.recommendedAdditions?.length > 0 && (
            <div className="space-y-4 pt-2">
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <span>Affordable Hostel Room Top-ups</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {analysis.recommendedAdditions.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">{item.item}</span>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                        +{item.protein}g protein
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{item.note}</p>
                    <div className="text-xs font-bold text-amber-400">Est. Price ~₹{item.costINR}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 text-[11px] text-slate-400 flex items-center space-x-2">
            <Info className="w-4 h-4 text-slate-500 shrink-0" />
            <span>Nutritional values are general estimates and may vary based on hostel mess portion sizes and preparation oils.</span>
          </div>
        </div>
      )}
    </div>
  );
};
