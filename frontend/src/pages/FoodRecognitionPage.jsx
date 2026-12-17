import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Utensils, 
  Upload, 
  Camera, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Flame, 
  Info,
  Save,
  Plus
} from 'lucide-react';

export const FoodRecognitionPage = () => {
  const { user } = useAuth();
  const [imagePreview, setImagePreview] = useState(null);
  const [dishHint, setDishHint] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [mealType, setMealType] = useState('lunch');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const sampleDishes = [
    { name: 'Idli & Sambar', hint: 'idli sambar chutney' },
    { name: 'Masala Dosa', hint: 'masala dosa' },
    { name: 'Chicken Biryani', hint: 'chicken biryani raita' },
    { name: 'Paneer & Chapati', hint: 'paneer chapati' },
    { name: 'Andhra Thali Meal', hint: 'andhra meal rice dal' }
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async (overrideHint = null) => {
    const hintToUse = overrideHint || dishHint;
    setAnalyzing(true);
    setAnalysis(null);
    setSavedSuccess(false);

    try {
      const res = await axios.post('/api/meals/analyze', {
        imageBase64: imagePreview,
        dishHint: hintToUse
      });

      if (res.data.success) {
        setAnalysis(res.data.analysis);
      }
    } catch (err) {
      console.error('Food analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveMeal = async () => {
    if (!analysis) return;
    try {
      const res = await axios.post('/api/meals', {
        mealName: analysis.dishName,
        mealType,
        calories: analysis.calories,
        protein: analysis.protein,
        carbs: analysis.carbs,
        fat: analysis.fat,
        estimatedCost: analysis.estimatedCost || 40,
        items: analysis.items || [],
        imageUrl: imagePreview || '',
        recognizedByAI: true
      });

      if (res.data.success) {
        setSavedSuccess(true);
      }
    } catch (err) {
      console.error('Save meal error:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Utensils className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">AI Indian Food Scanner</h1>
              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                VISION AI
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Snap or upload your meal photo to estimate calories, protein & practical Indian dietary additions.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Meal Photo Capture / Preset Input */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Camera className="w-5 h-5 text-emerald-400" />
            <span>Upload Meal Photo or Select Sample</span>
          </h2>

          {/* Photo Dropzone */}
          <div className="relative border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-3xl p-6 text-center transition-all bg-slate-900/40">
            {imagePreview ? (
              <div className="space-y-4">
                <img
                  src={imagePreview}
                  alt="Meal Preview"
                  className="w-full h-48 object-cover rounded-2xl mx-auto shadow-lg"
                />
                <button
                  onClick={() => setImagePreview(null)}
                  className="text-xs text-rose-400 underline font-semibold"
                >
                  Remove & Take Another Photo
                </button>
              </div>
            ) : (
              <label className="cursor-pointer block space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-400">Click to upload photo</span>
                  <p className="text-[11px] text-slate-500 mt-1">Supports JPG, PNG (or capture from camera)</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Text Hint / Fast Select */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-400 uppercase">Or Select Common Indian Dish</label>
            <div className="flex flex-wrap gap-2">
              {sampleDishes.map((dish, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setDishHint(dish.hint);
                    handleAnalyze(dish.hint);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-emerald-500/50 text-xs font-medium text-slate-300 hover:text-white transition-all"
                >
                  {dish.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase">Meal Type</label>
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
              className="w-full glass-input px-4 py-2.5 rounded-xl text-xs"
            >
              <option value="breakfast" className="bg-slate-900">Breakfast</option>
              <option value="lunch" className="bg-slate-900">Lunch</option>
              <option value="snack" className="bg-slate-900">Snack</option>
              <option value="dinner" className="bg-slate-900">Dinner</option>
            </select>
          </div>

          <button
            onClick={() => handleAnalyze()}
            disabled={analyzing}
            className="w-full py-3.5 rounded-xl font-bold text-slate-950 gradient-btn shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2 text-xs"
          >
            <Sparkles className="w-4 h-4" />
            <span>{analyzing ? 'Scanning Indian Food Image...' : 'Analyze Meal Macros'}</span>
          </button>
        </div>

        {/* Right: Recognized Dish Macro Card */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6 flex flex-col justify-between">
          {analysis ? (
            <>
              <div className="space-y-6">
                <div className="border-b border-slate-800 pb-4">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">RECOGNIZED DISH</div>
                  <h2 className="text-2xl font-bold font-heading text-white">{analysis.dishName}</h2>
                  <p className="text-xs text-slate-400 mt-1">{analysis.portionSize} • Est. Cost ~₹{analysis.estimatedCost || 40}</p>
                </div>

                {/* Macro Breakdown Grid */}
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Calories</div>
                    <div className="text-lg font-bold text-white font-heading">{analysis.calories}</div>
                    <div className="text-[9px] text-slate-500">kcal</div>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                    <div className="text-[10px] text-emerald-400 font-semibold uppercase">Protein</div>
                    <div className="text-lg font-bold text-emerald-400 font-heading">{analysis.protein}g</div>
                    <div className="text-[9px] text-emerald-400/70">Muscle</div>
                  </div>

                  <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30">
                    <div className="text-[10px] text-cyan-400 font-semibold uppercase">Carbs</div>
                    <div className="text-lg font-bold text-cyan-400 font-heading">{analysis.carbs}g</div>
                    <div className="text-[9px] text-cyan-400/70">Energy</div>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                    <div className="text-[10px] text-amber-400 font-semibold uppercase">Fat</div>
                    <div className="text-lg font-bold text-amber-400 font-heading">{analysis.fat}g</div>
                    <div className="text-[9px] text-amber-400/70">Fats</div>
                  </div>
                </div>

                {/* AI Advice Box */}
                {analysis.aiAdvice && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-1">
                    <div className="font-bold flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>FITMENTOR AI NUTRITIONIST TIP</span>
                    </div>
                    <p className="leading-relaxed text-slate-200">{analysis.aiAdvice}</p>
                  </div>
                )}

                {/* Itemized breakdown */}
                {analysis.items?.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-400 uppercase">Item Breakdown</span>
                    <div className="space-y-1.5">
                      {analysis.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-slate-900/40 border border-slate-800">
                          <span className="text-slate-300">{item.name} ({item.portion})</span>
                          <span className="font-semibold text-emerald-400">{item.protein}g protein • {item.calories} kcal</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Save Meal to History Button */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <button
                  onClick={handleSaveMeal}
                  disabled={savedSuccess}
                  className={`w-full py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
                    savedSuccess 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                      : 'bg-emerald-500 text-slate-950 font-bold gradient-btn shadow-lg shadow-emerald-500/20'
                  }`}
                >
                  {savedSuccess ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Saved to Daily Meal Log!</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Meal to Nutrition History</span>
                    </>
                  )}
                </button>

                <p className="text-[11px] text-slate-500 text-center">
                  * Nutritional values are estimates and vary based on oil, gravy & portion size.
                </p>
              </div>
            </>
          ) : (
            <div className="py-20 text-center space-y-4 text-slate-400">
              <Utensils className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="text-sm">Upload a meal photo or select a sample dish to see real-time macro analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
