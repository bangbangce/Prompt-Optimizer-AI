import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Copy, Check, Send, RefreshCw, Terminal, Info } from 'lucide-react';
import { optimizePrompt } from './services/geminiService';

interface OptimizationResult {
  optimizedPrompt: string;
  explanation: string;
}

interface HistoryItem extends OptimizationResult {
  id: string;
  timestamp: number;
  originalInput: string;
  options: {
    role: string;
    tone: string;
    audience: string;
    format: string;
    detail: string;
    reasoning: string;
  };
}

export default function App() {
  const [input, setInput] = useState('');
  const [role, setRole] = useState('通用助手');
  const [tone, setTone] = useState('专业');
  const [audience, setAudience] = useState('普通大众');
  const [format, setFormat] = useState('Markdown');
  const [detail, setDetail] = useState('标准');
  const [reasoning, setReasoning] = useState('直接回答');
  
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load history from localStorage on mount
  React.useEffect(() => {
    const savedHistory = localStorage.getItem('prompt_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  const roles = ['通用助手', '创意作家', '技术专家', '营销顾问', '严谨学者', '亲切导师', '代码专家', '法律顾问'];
  const tones = ['专业', '幽默', '严肃', '亲切', '简洁', '富有激情', '挑剔', '同情'];
  const audiences = ['普通大众', '专业人士', '初学者', '决策者', '青少年', '技术团队', '投资者'];
  const formats = ['Markdown', 'JSON', '表格', '列表', '纯文本', '代码块', '思维导图格式'];
  const details = ['精简', '标准', '详细', '极尽详实'];
  const reasonings = ['直接回答', '逐步思考 (CoT)', '批判性分析', '多角度辩论'];

  const handleOptimize = async () => {
    if (!input.trim()) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const options = { role, tone, audience, format, detail, reasoning };
      const data = await optimizePrompt(input, options);
      setResult(data);
      
      // Add to history
      const newItem: HistoryItem = {
        ...data,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        originalInput: input,
        options
      };
      const updatedHistory = [newItem, ...history].slice(0, 50); // Keep last 50
      setHistory(updatedHistory);
      localStorage.setItem('prompt_history', JSON.stringify(updatedHistory));
    } catch (err) {
      setError('优化失败，请稍后重试。');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setInput(item.originalInput);
    setRole(item.options.role);
    setTone(item.options.tone);
    setAudience(item.options.audience);
    setFormat(item.options.format);
    setDetail(item.options.detail);
    setReasoning(item.options.reasoning);
    setResult({ optimizedPrompt: item.optimizedPrompt, explanation: item.explanation });
    setShowHistory(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearHistory = () => {
    if (confirm('确定要清空所有历史记录吗？')) {
      setHistory([]);
      localStorage.removeItem('prompt_history');
    }
  };

  const copyToClipboard = (text?: string) => {
    const targetText = text || result?.optimizedPrompt;
    if (targetText) {
      navigator.clipboard.writeText(targetText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#1a1a1a] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="border-b border-black/5 bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">AI 提示词优化专家 Pro</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl hover:bg-black/5 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${showHistory ? 'rotate-180' : ''} transition-transform`} />
              历史记录
            </button>
            <div className="hidden sm:block text-xs font-mono text-gray-400 uppercase tracking-widest">Advanced Prompt Engineering</div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 relative">
        {/* History Sidebar/Overlay */}
        <AnimatePresence>
          {showHistory && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHistory(false)}
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30"
              />
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-40 flex flex-col"
              >
                <div className="p-6 border-b border-black/5 flex items-center justify-between">
                  <h2 className="font-bold text-xl flex items-center gap-2">
                    <Terminal className="w-5 h-5" />
                    历史记录
                  </h2>
                  <div className="flex gap-2">
                    <button onClick={clearHistory} className="text-xs text-red-500 hover:underline">清空</button>
                    <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-gray-100 rounded-full">
                      <Check className="w-5 h-5 rotate-45" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {history.length === 0 ? (
                    <div className="text-center py-20 text-gray-400 italic">暂无历史记录</div>
                  ) : (
                    history.map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => loadFromHistory(item)}
                        className="p-4 border border-black/5 rounded-2xl hover:border-black/20 hover:bg-gray-50 transition-all cursor-pointer group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-mono text-gray-400">{new Date(item.timestamp).toLocaleString()}</span>
                          <div className="flex gap-1">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] rounded-full">{item.options.role}</span>
                          </div>
                        </div>
                        <p className="text-sm font-medium line-clamp-2 mb-2">{item.originalInput}</p>
                        <div className="text-[10px] text-gray-400 flex gap-2">
                          <span>{item.options.tone}</span>
                          <span>•</span>
                          <span>{item.options.format}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="space-y-12">
          {/* Controls Section */}
          <section className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">赋予 AI 的角色</label>
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-black outline-none transition-all cursor-pointer text-sm"
                >
                  {roles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">语调风格</label>
                <select 
                  value={tone} 
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-black outline-none transition-all cursor-pointer text-sm"
                >
                  {tones.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">目标受众</label>
                <select 
                  value={audience} 
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-black outline-none transition-all cursor-pointer text-sm"
                >
                  {audiences.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">期望输出格式</label>
                <select 
                  value={format} 
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-black outline-none transition-all cursor-pointer text-sm"
                >
                  {formats.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">详细程度</label>
                <select 
                  value={detail} 
                  onChange={(e) => setDetail(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-black outline-none transition-all cursor-pointer text-sm"
                >
                  {details.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">思考模式</label>
                <select 
                  value={reasoning} 
                  onChange={(e) => setReasoning(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-black outline-none transition-all cursor-pointer text-sm"
                >
                  {reasonings.map(rs => <option key={rs} value={rs}>{rs}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* Input Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wider">
              <Terminal className="w-4 h-4" />
              <span>输入原始提示词</span>
            </div>
            <div className="relative group">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="例如：写一个关于机器人的故事..."
                className="w-full h-32 p-6 bg-white border border-black/10 rounded-2xl shadow-sm focus:ring-2 focus:ring-black/5 focus:border-black outline-none transition-all resize-none text-lg leading-relaxed"
              />
              <button
                onClick={handleOptimize}
                disabled={isLoading || !input.trim()}
                className="absolute bottom-4 right-4 px-6 py-2 bg-black text-white rounded-xl font-medium flex items-center gap-2 hover:bg-zinc-800 disabled:bg-gray-200 disabled:text-gray-400 transition-all shadow-lg active:scale-95"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isLoading ? '优化中...' : '立即优化'}
              </button>
            </div>
          </section>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-center gap-2"
              >
                <Info className="w-4 h-4" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result Section */}
          <AnimatePresence mode="wait">
            {result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Optimized Prompt Card */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-emerald-500" />
                      <span>优化后的 AI 提示词</span>
                    </div>
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-lg border border-black/5 hover:bg-white transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? '已复制' : '复制提示词'}
                    </button>
                  </div>
                  <div className="p-8 bg-white border border-black/10 rounded-3xl shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-50" />
                    <p className="text-xl leading-relaxed text-zinc-800 whitespace-pre-wrap">
                      {result.optimizedPrompt}
                    </p>
                  </div>
                </div>

                {/* Explanation Card */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wider">
                    <Info className="w-4 h-4" />
                    <span>优化逻辑解析</span>
                  </div>
                  <div className="p-6 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
                    <p className="text-emerald-900 leading-relaxed">
                      {result.explanation}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {!result && !isLoading && (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 flex flex-col items-center justify-center text-center space-y-4 opacity-30"
              >
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <Terminal className="w-8 h-8" />
                </div>
                <div>
                  <p className="font-medium">准备就绪</p>
                  <p className="text-sm">在上方输入简单的提示词并选择偏好，见证 AI 的魔力</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-6 py-12 border-t border-black/5 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-gray-400">
          <p>© 2026 Prompt Optimizer AI. 助力更高效的人机交互。</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-black transition-colors">最佳实践</a>
            <a href="#" className="hover:text-black transition-colors">使用文档</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
