import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Wand2, Loader2, Save, Copy, Check, Info, Code2, AlertTriangle, ShieldCheck, History, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ParamType, ApiParameter, ApiFunction } from '../types';
import { generateFunctionCode } from '../services/geminiService';
import { saveFunction } from '../services/storageService';
import { cn } from '../services/utils';

interface HistoryItem {
  id: number;
  timestamp: number;
  name: string;
  description: string;
  outputType: string;
  params: ApiParameter[];
  rateLimitEnabled: boolean;
  requestsPerMinute: number;
  language?: 'nodejs' | 'python';
}

const CreateFunction: React.FC = () => {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'validating' | 'saving' | 'error' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [outputType, setOutputType] = useState('object');
  const [params, setParams] = useState<ApiParameter[]>([]);
  const [generatedCode, setGeneratedCode] = useState('');
  const [rateLimitEnabled, setRateLimitEnabled] = useState(false);
  const [requestsPerMinute, setRequestsPerMinute] = useState(60);
  const [activeTab, setActiveTab] = useState<'code' | 'recent'>('code');
  const [language, setLanguage] = useState<'nodejs' | 'python'>('nodejs');

  // History State
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('endpoint_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const addParameter = () => {
    const newParam: ApiParameter = {
      id: Date.now().toString(),
      name: '',
      type: 'string',
      required: true,
      description: ''
    };
    setParams([...params, newParam]);
  };

  const updateParameter = (id: string, field: keyof ApiParameter, value: any) => {
    setParams(params.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const removeParameter = (id: string) => {
    setParams(params.filter(p => p.id !== id));
  };

  const handleGenerate = async () => {
    if (!name || !description) {
      setError("Please provide a name and description.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedCode('');

    try {
      const code = await generateFunctionCode(name, description, params, outputType, language);
      setGeneratedCode(code);

      // Save to History
      const newItem: HistoryItem = {
        id: Date.now(),
        timestamp: Date.now(),
        name,
        description,
        outputType,
        params: JSON.parse(JSON.stringify(params)), // Deep copy
        rateLimitEnabled,
        requestsPerMinute,
        language
      };
      const updatedHistory = [newItem, ...recentHistory].slice(0, 5); // Keep last 5
      setRecentHistory(updatedHistory);
      localStorage.setItem('endpoint_history', JSON.stringify(updatedHistory));
    } catch (err: any) {
      setError(err.message || "Failed to generate code.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!generatedCode) return;

    setSaveStatus('validating');
    setErrorMessage(null);

    // Dynamic syntax validation check (only for JavaScript)
    if (language === 'nodejs') {
      try {
        const paramNames = params.map(p => p.name);
        new Function(...paramNames, generatedCode);
      } catch (e: any) {
        setSaveStatus('error');
        setErrorMessage(`Syntax Error detected in synthesized logic: ${e.message}. Please try regenerating.`);
        return;
      }
    }
    // Python validation would require a Python interpreter, so we skip it for now

    setSaveStatus('saving');
    try {
      const newFunction: ApiFunction = {
        id: Date.now().toString(),
        name: name.replace(/\s+/g, '_').toLowerCase(),
        description,
        parameters: params,
        outputType,
        generatedCode,
        createdAt: Date.now(),
        rateLimit: rateLimitEnabled ? { enabled: true, requestsPerMinute } : { enabled: false, requestsPerMinute: 60 },
        language
      };

      saveFunction(newFunction);
      setSaveStatus('success');
      setTimeout(() => navigate('/'), 1200);
    } catch (e: any) {
      setSaveStatus('error');
      setErrorMessage(`Failed to persist engine: ${e.message}`);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setName(item.name);
    setDescription(item.description);
    setOutputType(item.outputType);
    setParams(JSON.parse(JSON.stringify(item.params))); // Deep copy
    setRateLimitEnabled(item.rateLimitEnabled);
    setRequestsPerMinute(item.requestsPerMinute);
    if (item.language) setLanguage(item.language);
    setGeneratedCode(''); // Clear generated code
  };

  const clearHistory = () => {
    setRecentHistory([]);
    localStorage.removeItem('endpoint_history');
  };

  const loadExample = () => {
    setName('calculateShipping');
    setDescription('Calculate shipping cost based on weight, distance, and delivery speed. Apply discounts for bulk orders over 50kg.');
    setOutputType('object');
    setParams([
      { id: '1', name: 'weight', type: 'number', required: true, description: 'Package weight in kg' },
      { id: '2', name: 'distance', type: 'number', required: true, description: 'Distance in km' },
      { id: '3', name: 'speed', type: 'string', required: true, description: 'Delivery speed: standard, express, overnight' },
    ]);
    setRateLimitEnabled(true);
    setRequestsPerMinute(100);
    setGeneratedCode('');
    setError(null);
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2 text-primary-500 mb-3"
          >
            <Code2 className="w-5 h-5" />
            <span className="text-sm font-bold uppercase tracking-widest">Logic Designer</span>
          </motion.div>
          <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Create New Engine</h1>
          <p className="text-slate-400 text-lg max-w-2xl font-medium leading-relaxed">
            Define your business logic in plain English and let our AI engine synthesize optimized, secure {language === 'python' ? 'Python' : 'JavaScript'} code for your endpoint.
          </p>
        </div>
        <button
          onClick={loadExample}
          className="flex-shrink-0 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-700 transition-all active:scale-95"
        >
          Load Example
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Left Column: Definition */}
        <div className="lg:col-span-2 space-y-8">
          <Section
            number="1"
            title="Specification"
            description="Define the function identity and core logic."
          >
            <div className="space-y-5">
              <div>
                <Label>Function Identity</Label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., validate_payment"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium placeholder:text-slate-600"
                />
              </div>

              <div>
                <Label>Business Logic Prompt</Label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Describe the logic in detail..."
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium placeholder:text-slate-600 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Return Type</Label>
                  <select
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition-all font-medium appearance-none"
                  >
                    <option value="string" className="bg-slate-900">String</option>
                    <option value="number" className="bg-slate-900">Number</option>
                    <option value="boolean" className="bg-slate-900">Boolean</option>
                    <option value="object" className="bg-slate-900">Object (JSON)</option>
                    <option value="array" className="bg-slate-900">Array</option>
                  </select>
                </div>
                <div>
                  <Label>Language</Label>
                  <div className="flex items-center space-x-2 bg-slate-950/50 border border-slate-800 rounded-xl p-1">
                    <button
                      onClick={() => setLanguage('nodejs')}
                      className={cn(
                        "flex-1 py-2.5 px-3 rounded-lg text-sm font-bold transition-all",
                        language === 'nodejs'
                          ? "bg-primary-600 text-white shadow-lg shadow-primary-900/30"
                          : "text-slate-400 hover:text-slate-200"
                      )}
                    >
                      Node.js
                    </button>
                    <button
                      onClick={() => setLanguage('python')}
                      className={cn(
                        "flex-1 py-2.5 px-3 rounded-lg text-sm font-bold transition-all",
                        language === 'python'
                          ? "bg-primary-600 text-white shadow-lg shadow-primary-900/30"
                          : "text-slate-400 hover:text-slate-200"
                      )}
                    >
                      Python
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          <Section
            number="2"
            title="Parameters"
            description="Define input variables for your logic."
            action={
              <button
                onClick={addParameter}
                className="text-[11px] font-bold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors flex items-center"
              >
                <Plus className="w-3 h-3 mr-1.5" /> Add Field
              </button>
            }
          >
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {params.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm text-slate-500 font-medium text-center py-10 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-950/30"
                  >
                    No parameters defined yet.
                  </motion.div>
                ) : (
                  params.map((param) => (
                    <motion.div
                      key={param.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 relative group hover:border-slate-700 transition-all"
                    >
                      <button
                        onClick={() => removeParameter(param.id)}
                        className="absolute -top-2 -right-2 bg-slate-800 text-slate-400 hover:text-red-400 p-1 rounded-full border border-slate-700 opacity-0 group-hover:opacity-100 transition-all shadow-xl"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>

                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <input
                          type="text"
                          placeholder="Name"
                          value={param.name}
                          onChange={(e) => updateParameter(param.id, 'name', e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:border-primary-500 focus:outline-none font-medium"
                        />
                        <select
                          value={param.type}
                          onChange={(e) => updateParameter(param.id, 'type', e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:border-primary-500 focus:outline-none font-medium"
                        >
                          <option value="string">String</option>
                          <option value="number">Number</option>
                          <option value="boolean">Boolean</option>
                          <option value="array">Array</option>
                          <option value="object">Object</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Brief explanation..."
                        value={param.description || ''}
                        onChange={(e) => updateParameter(param.id, 'description', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-400 focus:border-primary-500 focus:outline-none font-medium"
                      />
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </Section>

          <Section
            number="3"
            title="Throttle Policy"
            description="Control request density and prevent abuse."
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-800/20 rounded-2xl border border-slate-800/50">
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                    rateLimitEnabled ? "bg-primary-500/10 text-primary-400" : "bg-slate-800 text-slate-500"
                  )}>
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">Rate Limiting</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Enforce throughput limits</p>
                  </div>
                </div>
                <button
                  onClick={() => setRateLimitEnabled(!rateLimitEnabled)}
                  className={cn(
                    "w-12 h-6 rounded-full p-1 transition-all duration-300",
                    rateLimitEnabled ? "bg-primary-600" : "bg-slate-800"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full transition-transform duration-300",
                    rateLimitEnabled ? "translate-x-6" : "translate-x-0"
                  )} />
                </button>
              </div>

              <AnimatePresence>
                {rateLimitEnabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl space-y-3">
                      <Label>Requests Per Minute (RPM)</Label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          min="1"
                          max="300"
                          value={requestsPerMinute}
                          onChange={(e) => setRequestsPerMinute(parseInt(e.target.value))}
                          className="flex-1 accent-primary-500"
                        />
                        <span className="font-mono text-xs text-primary-400 font-bold w-12 text-center bg-slate-900 border border-slate-800 py-1 rounded">
                          {requestsPerMinute}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Section>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={cn(
              "w-full py-5 rounded-2xl font-bold text-lg transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed",
              "bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-xl shadow-primary-900/40 hover:scale-[1.02] active:scale-[0.98]"
            )}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                Synthesizing Engine...
              </>
            ) : (
              <>
                <Wand2 className="w-6 h-6 mr-2" />
                Generate Core Logic
              </>
            )}
          </button>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-4 bg-red-900/20 border border-red-900/50 rounded-2xl text-red-400 text-sm font-medium flex items-center"
              >
                <Info className="w-4 h-4 mr-2 flex-shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Preview */}
        <div className="lg:col-span-3">
          <div className="bg-slate-900/30 backdrop-blur-xl border border-slate-800 rounded-[32px] h-full flex flex-col shadow-2xl overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-slate-800/50">
              {[
                { id: 'code', label: 'Generated Code', icon: Code2 },
                { id: 'recent', label: 'Recent', icon: History },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "flex-1 py-4 text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors",
                    activeTab === tab.id
                      ? "bg-slate-800/50 text-white border-b-2 border-primary-500"
                      : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/20"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 p-8 relative overflow-hidden">
              {activeTab === 'recent' ? (
                <div className="h-full overflow-auto">
                  {recentHistory.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-slate-300">Recent Endpoints</h3>
                        <button onClick={clearHistory} className="text-xs text-slate-600 hover:text-red-400 font-bold uppercase tracking-wider flex items-center transition-colors px-3 py-1.5 rounded-lg hover:bg-red-900/10">
                          <Trash2 className="w-3 h-3 mr-1" /> Clear All
                        </button>
                      </div>
                      {recentHistory.map((item) => (
                        <div
                          key={item.id}
                          className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/50 hover:bg-slate-800/50 hover:border-slate-700 transition-all"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="text-lg font-bold text-white mb-1">{item.name}</h4>
                              <div className="flex items-center space-x-3 text-xs text-slate-500 font-medium">
                                <span>{item.params.length} params</span>
                                <span className="w-1 h-1 rounded-full bg-slate-700" />
                                <span>Returns: {item.outputType}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-700" />
                                <span className="font-mono">{new Date(item.timestamp).toLocaleString()}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => loadHistoryItem(item)}
                              className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-all"
                            >
                              Load
                            </button>
                          </div>
                          <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">{item.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-600 space-y-4">
                      <History className="w-16 h-16 opacity-20" />
                      <div className="text-center">
                        <p className="font-bold text-slate-400">No History Yet</p>
                        <p className="text-xs text-slate-600 font-medium mt-1">
                          Generate your first endpoint to see it here
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Code2 className="w-32 h-32" />
                  </div>

                  <div className="flex justify-between items-center mb-8 relative z-10">
                      <div>
                        <h2 className="text-2xl font-bold text-white mb-1">Generated Output</h2>
                        <p className="text-slate-500 text-sm font-medium">Synthesized {language === 'python' ? 'Python' : 'JavaScript'} runtime</p>
                      </div>
                    <div className="flex items-center space-x-2">
                      {generatedCode && (
                        <button
                          onClick={copyToClipboard}
                          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-all active:scale-95"
                          title="Copy to Clipboard"
                        >
                          {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                        </button>
                      )}
                      <div className={cn(
                        "px-3 py-1.5 rounded-lg border font-bold text-[10px] uppercase tracking-widest transition-all",
                        generatedCode
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-lg shadow-emerald-500/5"
                          : "bg-slate-800/50 text-slate-500 border-slate-700/50"
                      )}>
                        {generatedCode ? "Status: Ready" : "Status: Pending"}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 bg-[#1a1b26]/80 rounded-2xl border border-slate-800/80 p-1 font-mono text-[13px] overflow-hidden relative group/code shadow-inner">
                    <AnimatePresence mode="wait">
                      {generatedCode ? (
                        <motion.div
                          key="code"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="h-full overflow-auto"
                        >
                          <SyntaxHighlighter
                            language={language === 'python' ? 'python' : 'javascript'}
                            style={atomDark}
                            customStyle={{
                              background: 'transparent',
                              padding: '1.5rem',
                              margin: 0,
                              fontSize: '13px',
                              lineHeight: '1.6'
                            }}
                          >
                            {generatedCode}
                          </SyntaxHighlighter>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex flex-col items-center justify-center h-full text-slate-600 space-y-4"
                        >
                          <div className="p-5 bg-slate-800/30 rounded-3xl border border-slate-800/50">
                            <CodePlaceholder />
                          </div>
                          <div className="text-center">
                            <p className="font-bold text-slate-400">Awaiting Generation</p>
                            <p className="text-xs text-slate-600 font-medium mt-1">Configure parameters to begin synthesis</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              )}
            </div>

            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start space-x-3"
              >
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-400 font-medium leading-relaxed">{errorMessage}</p>
              </motion.div>
            )}

            {generatedCode && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 pt-8 border-t border-slate-800/50"
              >
                <button
                  onClick={handleSave}
                  disabled={saveStatus === 'saving' || saveStatus === 'validating'}
                  className={cn(
                    "w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center shadow-xl disabled:opacity-50 disabled:cursor-not-allowed",
                    saveStatus === 'success'
                      ? "bg-emerald-600 text-white"
                      : saveStatus === 'error'
                        ? "bg-slate-800 text-red-400 border border-red-900/30"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30 hover:scale-[1.01] active:scale-[0.99]"
                  )}
                >
                  {saveStatus === 'validating' ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                      Verifying Engine Logic...
                    </>
                  ) : saveStatus === 'saving' ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                      Synthesizing...
                    </>
                  ) : saveStatus === 'success' ? (
                    <>
                      <Check className="w-5 h-5 mr-3" />
                      Engine Provisioned
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-3" />
                      Provision Endpoint
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div >
  );
};

function Section({ number, title, description, children, action }: {
  number: string,
  title: string,
  description: string,
  children: React.ReactNode,
  action?: React.ReactNode
}) {
  return (
    <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 p-7 rounded-[28px] shadow-lg">
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-primary-400 font-bold shadow-inner">
            {number}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">{title}</h2>
            <p className="text-slate-500 text-xs font-medium tracking-tight mt-0.5">{description}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">
      {children}
    </label>
  );
}

function CodePlaceholder() {
  return (
    <svg className="w-12 h-12 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

export default CreateFunction;