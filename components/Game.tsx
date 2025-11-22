import React, { useState, useEffect, useMemo } from 'react';
import { calculateLoss, calculateFLOPs } from '../utils';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { RefreshCw, Zap, Trophy, TrendingDown, AlertTriangle } from 'lucide-react';

const BUDGETS = [
  { label: 'Small Lab (1e18)', budget: 600 }, // ~6e20 FLOPs simplified
  { label: 'University (1e20)', budget: 6000 },
  { label: 'DeepMind (1e23)', budget: 60000 },
];

const Game: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [selectedBudgetIdx, setSelectedBudgetIdx] = useState(0);
  const [params, setParams] = useState<number>(10); // N
  const [tokens, setTokens] = useState<number>(10); // D
  const [score, setScore] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>("");
  const [feedbackType, setFeedbackType] = useState<'neutral' | 'success' | 'warning' | 'error'>('neutral');

  const budget = BUDGETS[selectedBudgetIdx].budget;
  const currentFLOPs = calculateFLOPs(params, tokens);
  const usagePercent = (currentFLOPs / budget) * 100;
  const currentLoss = calculateLoss(params, tokens);

  // Determine optimal ratio (approx 20 tokens per param is a common rule of thumb derived, though paper says scale equally)
  // Paper Key Finding: N_opt and D_opt scale linearly with Compute C.
  // N_opt \propto C^a, D_opt \propto C^b where a \approx 0.5, b \approx 0.5.
  // So N and D should scale roughly 1:1 in log space, or specifically Ratio D/N should remain constant ~20.
  const ratio = tokens / params;

  useEffect(() => {
    // Game Logic Analysis
    if (usagePercent > 100) {
      setFeedback("预算超支 (Over Budget)! 你的计算资源不足以支持此训练配置。");
      setFeedbackType("error");
    } else {
        // Optimal D/N ratio is roughly 20 according to Hoffmann et al.
        const deviation = Math.abs(ratio - 20);
        
        if (deviation < 5) {
            setFeedback("完美平衡 (Optimal)! 你掌握了 Chinchilla 定律：参数量与数据量应等比例缩放。");
            setFeedbackType("success");
        } else if (ratio < 15) {
            setFeedback("过参数化 (Over-parameterized). 模型太大，数据太少。这是 Kaplan 时代的旧思维。");
            setFeedbackType("warning");
        } else {
            setFeedback("训练不足 (Undertrained). 模型太小，无法吸收如此庞大的数据。");
            setFeedbackType("warning");
        }
    }
  }, [params, tokens, usagePercent, ratio]);

  // Generate chart data for the current budget curve
  const chartData = useMemo(() => {
    const data = [];
    // We want to plot Loss vs Parameters for a FIXED budget C = 6ND -> D = C/6N
    for (let n = 1; n <= budget / 6; n += (budget/6)/50) {
      if (n < 1) continue;
      const d = budget / (6 * n);
      const l = calculateLoss(n, d);
      data.push({ n: n, loss: l });
    }
    return data;
  }, [budget]);

  return (
    <div className="min-h-screen p-8 pt-24 max-w-7xl mx-auto space-y-12 animate-fade-in text-gray-200">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-4xl font-thin tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">
            Chinchilla Simulator
          </h1>
          <p className="text-gray-400 mt-2">任务：在有限算力下，寻找参数(N)与数据(D)的黄金比例。</p>
        </div>
        <button 
            onClick={onBack}
            className="px-6 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-all text-sm uppercase tracking-widest"
        >
            Exit Simulation
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="col-span-1 space-y-8 glass-card p-6 rounded-2xl">
          <div>
            <label className="text-xs uppercase tracking-widest text-gray-500 mb-4 block">选择计算预算 (Compute Budget)</label>
            <div className="flex gap-2">
              {BUDGETS.map((b, idx) => (
                <button
                  key={idx}
                  onClick={() => { setSelectedBudgetIdx(idx); setParams(10); setTokens(10); }}
                  className={`flex-1 py-2 text-xs rounded transition-all ${
                    selectedBudgetIdx === idx 
                    ? 'bg-cyan-900/50 text-cyan-300 border border-cyan-500/30' 
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-purple-300">模型参数 (N)</span>
                <span className="font-mono">{params.toFixed(1)} B</span>
              </div>
              <input
                type="range"
                min="1"
                max={budget / 10} // Dynamic max based on budget roughly
                step="1"
                value={params}
                onChange={(e) => setParams(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-emerald-300">训练数据 (D)</span>
                <span className="font-mono">{tokens.toFixed(1)} B</span>
              </div>
              <input
                type="range"
                min="1"
                max={budget / 10}
                step="1"
                value={tokens}
                onChange={(e) => setTokens(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-white/10">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs uppercase text-gray-500">Compute Usage</span>
              <span className={`text-xs font-mono ${usagePercent > 100 ? 'text-red-400' : 'text-cyan-400'}`}>
                {usagePercent.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${usagePercent > 100 ? 'bg-red-500' : 'bg-cyan-500'}`} 
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Visualization & Feedback */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
            
            {/* The Score Card */}
            <div className={`glass-card p-6 rounded-2xl border-l-4 transition-colors duration-500 ${
                feedbackType === 'success' ? 'border-l-emerald-500 bg-emerald-900/10' :
                feedbackType === 'error' ? 'border-l-red-500 bg-red-900/10' :
                'border-l-yellow-500 bg-yellow-900/10'
            }`}>
                <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-full ${
                         feedbackType === 'success' ? 'bg-emerald-500/20 text-emerald-300' :
                         feedbackType === 'error' ? 'bg-red-500/20 text-red-300' :
                         'bg-yellow-500/20 text-yellow-300'
                    }`}>
                        {feedbackType === 'success' ? <Trophy size={24} /> : feedbackType === 'error' ? <AlertTriangle size={24} /> : <TrendingDown size={24} />}
                    </div>
                    <div>
                        <h3 className="text-lg font-medium mb-1">{feedback}</h3>
                        <p className="text-sm text-gray-400">
                            当前 Loss: <span className="text-white font-mono text-lg">{currentLoss.toFixed(4)}</span>
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                           Target: Minimize Loss while using 100% of budget. <br/>Current D/N Ratio: {ratio.toFixed(1)} (Optimal ~20)
                        </p>
                    </div>
                </div>
            </div>

            {/* The Iso-Compute Curve Chart */}
            <div className="glass-card p-6 rounded-2xl h-80 relative">
                <h4 className="absolute top-6 left-6 text-xs uppercase tracking-widest text-gray-500 z-10">Iso-Compute Loss Curve (Fixed FLOPs)</h4>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis 
                            dataKey="n" 
                            stroke="#555" 
                            label={{ value: 'Parameters (N)', position: 'insideBottom', offset: -5, fill: '#666' }} 
                            tick={{fill: '#444'}}
                            type="number"
                            domain={['auto', 'auto']}
                        />
                        <YAxis 
                            stroke="#555" 
                            domain={['dataMin', 'dataMax']} 
                            tick={false}
                            label={{ value: 'Loss', angle: -90, position: 'insideLeft', fill: '#666' }}
                        />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#05050a', border: '1px solid #333', borderRadius: '8px' }}
                            itemStyle={{ color: '#00f0ff' }}
                            formatter={(val: number) => val.toFixed(4)}
                            labelFormatter={(label) => `N: ${Number(label).toFixed(1)}B`}
                        />
                        <Area 
                            type="monotone" 
                            dataKey="loss" 
                            stroke="#00f0ff" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorLoss)" 
                        />
                        {/* Current Position Marker */}
                        <ReferenceLine x={params} stroke="#ec4899" strokeDasharray="3 3" label={{ position: 'top', value: 'YOU', fill: '#ec4899' }} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Game;