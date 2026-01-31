import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Clock, CheckCircle, AlertTriangle, Code2, Download, Package, Send, Shield, Info, ChevronDown, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { getFunctionById } from '../services/storageService';
import { executeApiFunction } from '../services/executionService';
import { downloadProject } from '../services/downloadService';
import { ApiFunction, ExecutionResult } from '../types';
import { cn } from '../services/utils';

const TestFunction: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [func, setFunc] = useState<ApiFunction | undefined>();
    const [args, setArgs] = useState<Record<string, any>>({});
    const [result, setResult] = useState<ExecutionResult | null>(null);
    const [isExecuting, setIsExecuting] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [showSource, setShowSource] = useState(false);
    const [apiKey, setApiKey] = useState('');

    useEffect(() => {
        if (id) {
            const found = getFunctionById(id);
            setFunc(found);
            if (found) {
                const initialArgs: Record<string, any> = {};
                found.parameters.forEach(p => {
                    if (p.type === 'boolean') initialArgs[p.name] = false;
                    else if (p.type === 'number') initialArgs[p.name] = 0;
                    else initialArgs[p.name] = '';
                });
                setArgs(initialArgs);
            }
        }
    }, [id]);

    const handleArgChange = (name: string, value: any) => {
        setArgs(prev => ({ ...prev, [name]: value }));
    };

    const handleExecute = async () => {
        if (!func) return;
        setIsExecuting(true);
        setResult(null);

        await new Promise(r => setTimeout(r, 600));

        const execResult = await executeApiFunction(func, args, apiKey);
        setResult(execResult);
        setIsExecuting(false);
    };

    if (!func) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
                <Package className="w-12 h-12 mb-4 text-primary-500 animate-pulse" />
                <p className="font-bold text-lg">Initializing Runtime...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Header Section */}
            <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                <div className="flex items-center space-x-6">
                    <Link to="/" className="p-3 bg-slate-900/50 hover:bg-slate-800 rounded-2xl border border-slate-800 text-slate-400 hover:text-white transition-all">
                        <ArrowLeft className="w-6 h-6" />
                    </Link>
                    <div>
                        <div className="flex items-center space-x-3 mb-1">
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-black tracking-widest border border-emerald-500/20">POST</span>
                            <h1 className="text-2xl font-black text-white font-mono tracking-tight">/api/{func.name}</h1>
                        </div>
                        <p className="text-slate-500 text-sm font-medium">{func.description}</p>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => downloadProject(func)}
                        disabled={isDownloading}
                        className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white px-5 py-3 rounded-2xl text-sm font-bold border border-primary-500 transition-all active:scale-95 disabled:opacity-50"
                    >
                        <Download className="w-4 h-4" />
                        <span>Export Project</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Input Configuration */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 rounded-[32px] overflow-hidden shadow-2xl">
                        <div className="px-8 py-6 border-b border-slate-800/50 flex items-center justify-between bg-slate-800/20">
                            <div className="flex items-center space-x-3">
                                <Send className="w-5 h-5 text-primary-500" />
                                <h3 className="font-bold text-white tracking-wide">Request Payload</h3>
                            </div>
                            <Shield className="w-4 h-4 text-emerald-500/50" />
                        </div>

                        <div className="p-8 space-y-6">
                            {func.parameters.length === 0 ? (
                                <div className="text-center py-12 px-6 border-2 border-dashed border-slate-800 rounded-[24px]">
                                    <Info className="w-8 h-8 text-slate-700 mx-auto mb-4" />
                                    <p className="text-slate-500 font-bold text-sm italic">Minimalist Endpoint</p>
                                    <p className="text-slate-600 text-xs mt-1">This function requires no parameters.</p>
                                </div>
                            ) : (
                                func.parameters.map(param => (
                                    <div key={param.id} className="space-y-3">
                                        <div className="flex items-center justify-between px-1">
                                            <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest leading-none">
                                                {param.name}
                                            </label>
                                            <span className="text-[10px] bg-slate-800/80 px-2 py-0.5 rounded-md text-slate-400 font-bold border border-slate-700/50 shadow-inner">
                                                {param.type}
                                            </span>
                                        </div>

                                        {param.type === 'boolean' ? (
                                            <div className="grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() => handleArgChange(param.name, true)}
                                                    className={cn(
                                                        "py-3 rounded-xl text-sm font-bold border transition-all",
                                                        args[param.name] === true
                                                            ? 'bg-primary-600/20 border-primary-500/50 text-white'
                                                            : 'bg-slate-950/50 border-slate-800 text-slate-500 hover:border-slate-700'
                                                    )}
                                                >
                                                    Boolean: True
                                                </button>
                                                <button
                                                    onClick={() => handleArgChange(param.name, false)}
                                                    className={cn(
                                                        "py-3 rounded-xl text-sm font-bold border transition-all",
                                                        args[param.name] === false
                                                            ? 'bg-primary-600/20 border-primary-500/50 text-white'
                                                            : 'bg-slate-950/50 border-slate-800 text-slate-500 hover:border-slate-700'
                                                    )}
                                                >
                                                    Boolean: False
                                                </button>
                                            </div>
                                        ) : (
                                            <input
                                                type={param.type === 'number' ? 'number' : 'text'}
                                                value={args[param.name]}
                                                onChange={(e) => handleArgChange(param.name, param.type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                                                placeholder={`Value for ${param.name}...`}
                                                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-white font-mono text-sm focus:outline-none focus:border-primary-500/50 transition-all placeholder:text-slate-700"
                                            />
                                        )}
                                    </div>
                                ))
                            )}

                            <button
                                onClick={handleExecute}
                                disabled={isExecuting}
                                className="w-full py-5 bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-2xl font-black text-lg shadow-2xl shadow-primary-900/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 mt-4"
                            >
                                {isExecuting ? (
                                    <div className="flex items-center justify-center space-x-3">
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        <span>Invoking Engine...</span>
                                    </div>
                                ) : (
                                    "Execute Logic"
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Security Integration */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 rounded-[32px] overflow-hidden shadow-2xl">
                        <div className="px-8 py-6 border-b border-slate-800/50 flex items-center justify-between bg-primary-600/5">
                            <div className="flex items-center space-x-3">
                                <Key className="w-5 h-5 text-primary-400" />
                                <h3 className="font-bold text-white tracking-wide">Security Context</h3>
                            </div>
                            <div className={cn(
                                "text-[10px] font-black tracking-widest px-2 py-0.5 rounded-md border",
                                func.rateLimit?.enabled ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-800 text-slate-500 border-slate-700"
                            )}>
                                {func.rateLimit?.enabled ? `RPM LIMIT: ${func.rateLimit.requestsPerMinute}` : "OPEN ACCESS"}
                            </div>
                        </div>
                        <div className="p-8 space-y-4">
                            <div>
                                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-3 px-1">
                                    Access Token (Optional)
                                </label>
                                <div className="relative group">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="password"
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        placeholder="Paste nx_... token to validate"
                                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-12 pr-5 py-4 text-white font-mono text-xs focus:outline-none focus:border-primary-500/50 transition-all placeholder:text-slate-800"
                                    />
                                </div>
                                <p className="mt-3 text-[10px] text-slate-600 font-medium leading-relaxed italic">
                                    * Testing with an invalid key will return a 401 response simulation.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Source Preview */}
                    <div className="bg-slate-900/30 border border-slate-800/60 rounded-[24px] overflow-hidden">
                        <button
                            onClick={() => setShowSource(!showSource)}
                            className="w-full px-6 py-4 flex items-center justify-between text-slate-500 hover:text-slate-300 transition-colors"
                        >
                            <div className="flex items-center space-x-2 font-bold text-[10px] uppercase tracking-[0.2em]">
                                <Code2 className="w-4 h-4" />
                                <span>Inspect Source</span>
                            </div>
                            <ChevronDown className={cn("w-4 h-4 transition-transform", showSource ? "rotate-180" : "")} />
                        </button>
                        <AnimatePresence>
                            {showSource && (
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: 'auto' }}
                                    exit={{ height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="p-6 pt-0">
                                        <div className="rounded-xl bg-slate-950/80 border border-slate-800/80 p-1">
                                            <SyntaxHighlighter
                                                language="javascript"
                                                style={atomDark}
                                                customStyle={{ background: 'transparent', padding: '1rem', fontSize: '12px', margin: 0 }}
                                            >
                                                {func.generatedCode}
                                            </SyntaxHighlighter>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Response Area */}
                <div className="lg:col-span-7 flex flex-col h-full space-y-6">
                    <div className="flex-1 bg-slate-950/80 backdrop-blur-2xl border border-slate-800 rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col min-h-[500px]">
                        <div className="px-10 py-8 border-b border-slate-800/50 flex items-center justify-between bg-white/[0.02]">
                            <div className="flex items-center space-x-4">
                                <div className={cn(
                                    "w-3 h-3 rounded-full blur-[2px] animate-pulse",
                                    !result ? "bg-slate-700" : (result.success ? "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" : "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]")
                                )}></div>
                                <h3 className="font-bold text-white text-lg tracking-tight">System Output</h3>
                            </div>

                            {result && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center space-x-4"
                                >
                                    <div className={cn(
                                        "px-3 py-1 rounded-lg text-[10px] font-black tracking-widest border",
                                        result.success ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                                    )}>
                                        {result.success ? "200 SUCCESS" : "500 RUNTIME ERROR"}
                                    </div>
                                    <div className="flex items-center bg-slate-900 border border-slate-800 px-3 py-1 rounded-lg text-[10px] font-bold text-slate-500">
                                        <Clock className="w-3 h-3 mr-1.5" />
                                        {result.executionTime?.toFixed(0)}MS
                                    </div>
                                </motion.div>
                            )}
                        </div>

                        <div className="flex-1 p-8 overflow-auto font-mono scrollbar-thin scrollbar-thumb-slate-800 transition-all">
                            <AnimatePresence mode="wait">
                                {!result ? (
                                    <motion.div
                                        key="idle"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="h-full flex flex-col items-center justify-center text-center"
                                    >
                                        <div className="p-8 bg-slate-900/40 rounded-[32px] border border-slate-800/50 mb-6 group hover:border-slate-700 transition-all">
                                            <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center animate-bounce">
                                                <Play className="w-6 h-6 text-slate-600 fill-slate-700" />
                                            </div>
                                        </div>
                                        <p className="text-slate-400 font-bold mb-1">Awaiting Execution</p>
                                        <p className="text-slate-600 text-xs font-medium">Configure parameters and trigger the runtime</p>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="result"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="h-full"
                                    >
                                        <SyntaxHighlighter
                                            language="json"
                                            style={atomDark}
                                            customStyle={{ background: 'transparent', padding: 0, margin: 0, fontSize: '14px', lineHeight: '1.7' }}
                                        >
                                            {JSON.stringify(result.success ? result.data : result.error, null, 2)}
                                        </SyntaxHighlighter>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="p-8 bg-slate-900/30 border-t border-slate-800/50">
                            <div className="flex items-center space-x-2 text-slate-600">
                                <Shield className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Isolated Environment</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TestFunction;