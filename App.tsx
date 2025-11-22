import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowRight, 
  Brain, 
  Database, 
  Scale, 
  Zap, 
  MessageSquare, 
  X, 
  Maximize2, 
  ChevronDown 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import Game from './components/Game';
import { askChinchillaTutor } from './services/geminiService';
import { Page, ChatMessage } from './types';

// --- DATA & CONSTANTS ---

const KAPLAN_DATA = [
  { size: 1, performance: 20 },
  { size: 10, performance: 45 },
  { size: 100, performance: 60 }, // Diminishing returns but focusing on scale
  { size: 175, performance: 65 }, // GPT-3 era
];

const CHINCHILLA_DATA = [
  { name: 'Gopher', params: 280, tokens: 300, loss: 1.99, efficiency: 30 },
  { name: 'Chinchilla', params: 70, tokens: 1400, loss: 1.95, efficiency: 95 },
];

// --- COMPONENTS ---

const ScrollIndicator = () => (
  <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 animate-pulse-slow">
    <span className="text-[10px] tracking-[0.2em] uppercase">Start Analysis</span>
    <ChevronDown size={16} />
  </div>
);

const Section: React.FC<{ 
  title: string; 
  subtitle: string; 
  children: React.ReactNode; 
  id?: string;
  className?: string; 
}> = ({ title, subtitle, children, id, className }) => (
  <section id={id} className={`min-h-screen flex flex-col justify-center py-20 relative ${className}`}>
    <div className="max-w-4xl mx-auto w-full px-6 z-10">
      <div className="mb-12">
        <h2 className="text-3xl md:text-5xl font-light mb-4 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-500">
          {title}
        </h2>
        <p className="text-lg text-accent-cyan/80 font-mono tracking-wide border-l-2 border-accent-cyan pl-4">
          {subtitle}
        </p>
      </div>
      {children}
    </div>
  </section>
);

const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={`glass-card rounded-2xl p-8 transition-all hover:bg-white/5 ${className}`}>
    {children}
  </div>
);

const ChatInterface: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: '你好，我是基于 Chinchilla 论文微调的学术助手。关于“模型参数与数据量的权衡”，你有什么想问的？' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const answer = await askChinchillaTutor(input);
    setMessages(prev => [...prev, { role: 'model', text: answer }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-24 right-6 w-96 h-[500px] glass-card flex flex-col rounded-2xl overflow-hidden shadow-2xl z-50 animate-fade-in-up">
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/20">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-accent-cyan" />
          <span className="text-sm font-medium">Chinchilla Academic Assistant</span>
        </div>
        <button onClick={onClose} className="hover:text-white text-gray-400"><X size={16}/></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-lg text-sm leading-relaxed ${
              m.role === 'user' ? 'bg-accent-violet/20 border border-accent-violet/30 text-white' : 'bg-white/5 border border-white/10 text-gray-300'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-gray-500 animate-pulse">Computing optimal response...</div>}
      </div>
      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex gap-2">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask about Iso-FLOP curves..."
            className="flex-1 bg-transparent border border-gray-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent-cyan transition-colors"
          />
          <button onClick={handleSend} disabled={loading} className="p-2 bg-accent-cyan/10 hover:bg-accent-cyan/20 text-accent-cyan rounded-md transition-colors">
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LEARN);
  const [showChat, setShowChat] = useState(false);
  const [activeTab, setActiveTab] = useState(0); // For method approach comparison

  // Render Logic
  if (currentPage === Page.SIMULATOR) {
    return <Game onBack={() => setCurrentPage(Page.LEARN)} />;
  }

  return (
    <div className="relative text-slate-300 selection:bg-accent-cyan/30 selection:text-white">
      {/* Ambient Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-blue-900/10 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-purple-900/10 rounded-full blur-[100px] animate-float delay-1000" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
      </div>

      {/* Floating Header */}
      <nav className="fixed top-0 w-full z-40 px-6 py-4 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent backdrop-blur-[2px]">
        <span className="font-mono text-xs tracking-widest text-gray-500 uppercase">Hoffmann et al. 2022</span>
        <button 
          onClick={() => setCurrentPage(Page.SIMULATOR)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
        >
          <span className="text-sm font-medium text-accent-cyan group-hover:text-white transition-colors">Enter Simulator</span>
          <Maximize2 size={14} className="text-accent-cyan group-hover:text-white" />
        </button>
      </nav>

      {/* Hero Section */}
      <header className="min-h-screen flex flex-col items-center justify-center relative z-10 px-6 text-center">
        <div className="inline-block mb-6 px-3 py-1 rounded-full border border-accent-cyan/30 bg-accent-cyan/5 text-accent-cyan text-xs tracking-widest uppercase">
          DeepMind Research Analysis
        </div>
        <h1 className="text-5xl md:text-8xl font-thin tracking-tighter mb-8 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600">
          Training <br className="hidden md:block" /> Compute-Optimal <br className="hidden md:block" /> Models
        </h1>
        <p className="max-w-xl mx-auto text-gray-400 text-lg md:text-xl font-light leading-relaxed">
          我们是否一直在错误地训练大模型？<br/>
          <span className="text-gray-500 text-base">Revisiting the scaling laws of Large Language Models.</span>
        </p>
        <ScrollIndicator />
      </header>

      {/* 1. The Conflict (Kaplan vs Chinchilla) */}
      <Section title="01. The Conflict" subtitle="旧时代的终结 (Kaplan 2020 vs Hoffmann 2022)">
        <div className="grid md:grid-cols-2 gap-8">
          <GlassCard className="relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all" />
            <h3 className="text-xl font-medium text-white mb-2">The Kaplan Era (2020)</h3>
            <p className="text-sm text-gray-400 mb-6">"Scale is all you need." 认为参数量(N)比数据量(D)更重要。增加模型大小是提升性能的最快路径。</p>
            <div className="h-40 w-full">
               {/* Abstract visual of parameter scaling dominating */}
               <div className="flex items-end h-full gap-2 px-4 pb-2 border-b border-gray-700">
                  {KAPLAN_DATA.map((d, i) => (
                    <div key={i} className="flex-1 bg-purple-500/30 hover:bg-purple-500/50 transition-all rounded-t-sm relative group/bar" style={{height: `${d.performance}%`}}>
                       <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover/bar:opacity-100 transition-opacity">{d.size}B</span>
                    </div>
                  ))}
               </div>
               <div className="text-center text-xs mt-2 text-gray-600">Model Size Scaling (Kaplan)</div>
            </div>
          </GlassCard>

          <GlassCard className="relative overflow-hidden group border-accent-cyan/30">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-accent-cyan/10 rounded-full blur-2xl group-hover:bg-accent-cyan/20 transition-all" />
            <h3 className="text-xl font-medium text-white mb-2">The Chinchilla Paradigm (2022)</h3>
            <p className="text-sm text-gray-400 mb-6">"Compute Optimal." 发现大多数模型被“过度参数化”了。对于固定的计算预算，模型大小和数据量应该<span className="text-accent-cyan font-bold">等比例放大</span>。</p>
            <div className="h-40 flex items-center justify-center gap-8">
                <div className="flex flex-col items-center gap-2 group/bal">
                    <Brain className="text-gray-400 group-hover/bal:text-accent-cyan transition-colors" size={48} />
                    <span className="text-xs tracking-widest">PARAMS (N)</span>
                </div>
                <div className="text-2xl text-gray-600">=</div>
                <div className="flex flex-col items-center gap-2 group/bal">
                    <Database className="text-gray-400 group-hover/bal:text-accent-cyan transition-colors" size={48} />
                    <span className="text-xs tracking-widest">TOKENS (D)</span>
                </div>
            </div>
            <div className="text-center text-xs mt-2 text-accent-cyan">Perfect Balance required</div>
          </GlassCard>
        </div>
      </Section>

      {/* 2. The Methodology */}
      <Section title="02. The Evidence" subtitle="DeepMind 是如何证明这一点的？三种方法的三角验证">
        <div className="space-y-6">
           <div className="flex gap-4 border-b border-white/10 pb-4">
              {['Approach 1: Fixed Size', 'Approach 2: Iso-FLOP', 'Approach 3: Parametric'].map((tab, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  className={`text-sm tracking-wide pb-2 transition-all ${
                    activeTab === idx 
                    ? 'text-white border-b-2 border-accent-cyan' 
                    : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
           </div>
           
           <div className="min-h-[200px] text-gray-300 leading-relaxed">
              {activeTab === 0 && (
                <div className="animate-fade-in">
                  <h4 className="text-lg text-white mb-2">固定模型大小，改变数据量</h4>
                  <p>研究人员训练了一系列固定大小的模型（从70M到10B参数），每个模型都在不同数量的数据上进行训练（4个不同的epoch数）。通过观察不同数据量下的Loss变化，初步拟合参数与数据的关系。</p>
                </div>
              )}
              {activeTab === 1 && (
                <div className="animate-fade-in">
                  <h4 className="text-lg text-white mb-2">固定计算预算 (Iso-FLOP) <span className="text-xs bg-accent-cyan text-black px-2 py-0.5 rounded ml-2">最直观</span></h4>
                  <p>这是最核心的视觉证明。设定一个固定的 FLOPs（计算总量），例如 $6 \times 10^{18}$。在这个预算下，你可以选择“大模型少数据”或者“小模型多数据”。<br/>结果显示：每一条 FLOP 曲线都有一个清晰的“碗底”（最低 Loss）。连接这些碗底，我们得到了最优扩展路径。</p>
                </div>
              )}
              {activeTab === 2 && (
                <div className="animate-fade-in">
                  <h4 className="text-lg text-white mb-2">参数化拟合 (Parametric Fit)</h4>
                  <p>从前两种方法得到的数据点出发，建立一个统一的数学公式 $L(N, D)$。通过梯度下降寻找最佳的系数 $A, B, E, \alpha, \beta$。这不仅验证了前两种方法，还给出了精确的扩展指数。</p>
                </div>
              )}
           </div>
        </div>
      </Section>

      {/* 3. The Formula */}
      <Section title="03. The Law" subtitle="宇宙的真理往往是一个简单的公式">
        <div className="flex flex-col items-center justify-center py-10">
            <div className="text-3xl md:text-5xl font-mono text-center space-y-4 md:space-y-0 text-gray-300 hover:text-white transition-colors cursor-default">
                <span>L(N, D) = </span>
                <span className="group relative inline-block mx-2">
                    E
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-gray-500 opacity-0 group-hover:opacity-100 whitespace-nowrap">不可约损失 (熵)</span>
                </span>
                <span> + </span>
                <span className="group relative inline-block mx-2">
                    <span className="text-purple-400">A</span> / N<sup className="text-sm">α</sup>
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-gray-500 opacity-0 group-hover:opacity-100 whitespace-nowrap">模型规模带来的收益</span>
                </span>
                <span> + </span>
                <span className="group relative inline-block mx-2">
                    <span className="text-emerald-400">B</span> / D<sup className="text-sm">β</sup>
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-gray-500 opacity-0 group-hover:opacity-100 whitespace-nowrap">数据规模带来的收益</span>
                </span>
            </div>
            <div className="mt-12 text-center max-w-2xl text-gray-400">
                <p className="mb-4">
                  这里的关键发现是 <span className="font-mono text-white">α ≈ 0.34</span> 和 <span className="font-mono text-white">β ≈ 0.28</span>。
                </p>
                <p>
                  因为这两个数值非常接近，这意味着：<br/>
                  <strong className="text-accent-cyan">要将计算量增加 10 倍，你需要将模型大小增加 3.1 倍，同时将数据量增加 3.1 倍。</strong>
                </p>
            </div>
        </div>
      </Section>

      {/* 4. The Result (Gopher vs Chinchilla) */}
      <Section title="04. The Result" subtitle="Gopher (280B) 输给了 Chinchilla (70B)">
         <div className="grid md:grid-cols-2 gap-12 items-center">
             <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={CHINCHILLA_DATA} layout="vertical">
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" stroke="#fff" width={80} />
                        <Tooltip 
                            cursor={{fill: 'rgba(255,255,255,0.05)'}}
                            contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }}
                        />
                        <Bar dataKey="efficiency" name="Training Efficiency" barSize={40} radius={[0, 4, 4, 0]}>
                            {CHINCHILLA_DATA.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 0 ? '#4b5563' : '#00f0ff'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
             </div>
             <div>
                 <h3 className="text-2xl font-light text-white mb-4">Smaller, but Smarter.</h3>
                 <p className="text-gray-400 mb-4">
                     Gopher 是当时 DeepMind 的旗舰模型，拥有 2800 亿参数，但只训练了 3000 亿个 Token。
                 </p>
                 <p className="text-gray-400">
                     Chinchilla 只有 700 亿参数（Gopher 的 1/4），但训练了 1.4 万亿个 Token（Gopher 的 4 倍）。
                 </p>
                 <div className="mt-6 p-4 border border-accent-cyan/20 bg-accent-cyan/5 rounded-lg">
                     <p className="text-accent-cyan text-sm font-bold">
                         结果：Chinchilla 在 MMLU 等几乎所有下游任务上都击败了 Gopher，且推理成本只有 Gopher 的 1/4。
                     </p>
                 </div>
             </div>
         </div>
      </Section>

      {/* 5. Interactive Demo Link */}
      <Section title="05. Your Turn" subtitle="纸上得来终觉浅，绝知此事要躬行">
        <div className="text-center">
            <p className="mb-8 text-gray-400 max-w-lg mx-auto">
                我已经为你准备了一个名为 <span className="text-white">"DeepMind Lab Simulator"</span> 的交互式页面。
                你需要扮演首席科学家，分配计算预算。你能找到比 Kaplan 更优的配置吗？
            </p>
            <button 
                onClick={() => setCurrentPage(Page.SIMULATOR)}
                className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-accent-violet font-lg rounded-full hover:bg-accent-violet/80 hover:scale-105 focus:outline-none ring-offset-2 focus:ring-2"
            >
                <span className="mr-2">启动模拟器</span>
                <Zap className="group-hover:text-yellow-300 transition-colors" />
                <div className="absolute inset-0 -z-10 rounded-full blur-lg bg-accent-violet/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            </button>
        </div>
      </Section>

      {/* Footer / Chat Trigger */}
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          onClick={() => setShowChat(!showChat)}
          className="p-4 bg-white text-black rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
        >
          <MessageSquare size={24} />
        </button>
      </div>

      {showChat && <ChatInterface onClose={() => setShowChat(false)} />}
    </div>
  );
};

export default App;