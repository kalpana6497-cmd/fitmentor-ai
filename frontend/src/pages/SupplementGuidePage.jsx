import React from 'react';
import { Pill, ShieldCheck, CheckCircle2, AlertCircle, Info, Sparkles, HeartHandshake } from 'lucide-react';

export const SupplementGuidePage = () => {
  const supplements = [
    {
      title: 'Whey Protein',
      subtitle: 'Fast-digesting Dairy Protein Concentrate / Isolate',
      summary: 'A convenient, filtered protein source extracted from milk during cheese production.',
      isMandatory: false,
      benefits: [
        'Helps reach daily protein targets conveniently without extra cooking',
        'High bioavailability and complete amino acid profile (BCAAs)',
        'Ideal for post-workout recovery when on the go'
      ],
      budgetAlternatives: 'Curd (₹12/pouch), 3 Boiled Eggs (₹21), 50g Soy Chunks (₹7), Toned Milk (₹18)',
      dosageTip: '1 scoop (approx 24g-27g protein) mixed with 250ml water or milk.'
    },
    {
      title: 'Creatine Monohydrate',
      subtitle: 'Naturally Occurring Energy Compound for Muscle Cells',
      summary: 'One of the most extensively researched fitness supplements in sports science.',
      isMandatory: false,
      benefits: [
        'Increases phosphocreatine stores in muscle for high-intensity lifting',
        'Supports strength gains and muscle cell hydration',
        'Extremely cost-effective per serving (approx ₹12-15 per scoop)'
      ],
      budgetAlternatives: 'Found naturally in small amounts in red meat & fish; monohydrate powder is cheapest source.',
      dosageTip: '3g - 5g daily taken consistently with plenty of water.'
    },
    {
      title: 'Multivitamins & Omega-3 Fish Oil',
      subtitle: 'Micronutrient & Fatty Acid Support',
      summary: 'Fills potential vitamin or essential fatty acid gaps when diet variety is limited.',
      isMandatory: false,
      benefits: [
        'Supports general immunity & joint health during intense training',
        'Useful when mess food lacks varied fresh green vegetables'
      ],
      budgetAlternatives: 'Seasonal fresh vegetables, flaxseeds, walnuts, citrus fruits.',
      dosageTip: 'Take 1 capsule daily with a meal.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Pill className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">Student Supplement Education Guide</h1>
              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                UNBIASED & EDUCATIONAL
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Evidence-based information on Whey Protein, Creatine & affordable real-food substitutes.
            </p>
          </div>
        </div>
      </div>

      {/* Philosophy Banner */}
      <div className="glass-card p-6 rounded-3xl border-l-4 border-l-cyan-400 bg-slate-900/60 space-y-2">
        <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400 uppercase">
          <ShieldCheck className="w-4 h-4" />
          <span>Core Principle: Food First Strategy</span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">
          Supplements are <span className="font-bold text-white">not mandatory</span> to build muscle or lose weight. Real whole foods like eggs, dal, curd, peanuts, milk, and paneer should form 90%+ of your daily nutrition foundation.
        </p>
      </div>

      {/* Supplement Cards */}
      <div className="space-y-6">
        {supplements.map((supp, idx) => (
          <div key={idx} className="glass-card p-6 sm:p-8 rounded-3xl space-y-6 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-bold font-heading text-white">{supp.title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{supp.subtitle}</p>
              </div>
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                OPTIONAL SUPPLEMENT
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{supp.summary}</p>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Key Science Benefits</span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {supp.benefits.map((b, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Budget Alternatives Box */}
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
              <div className="font-bold text-emerald-400 flex items-center space-x-1.5">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Student Budget Whole Food Alternatives</span>
              </div>
              <p className="text-slate-200">{supp.budgetAlternatives}</p>
            </div>

            <div className="text-xs text-slate-400 border-t border-slate-800/80 pt-3">
              <span className="font-bold text-slate-300">Dosage Consideration: </span>
              {supp.dosageTip}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
