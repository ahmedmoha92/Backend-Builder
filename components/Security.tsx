import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Plus, Trash2, Copy, Check, Shield, Clock, AlertCircle } from 'lucide-react';
import { ApiToken } from '../types';
import { getTokens, generateToken, revokeToken } from '../services/tokenService';
import { cn } from '../services/utils';

const Security: React.FC = () => {
    const [tokens, setTokens] = useState<ApiToken[]>([]);
    const [newTokenName, setNewTokenName] = useState('');
    const [showGrantPanel, setShowGrantPanel] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        setTokens(getTokens());
    }, []);

    const handleGenerate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTokenName.trim()) return;

        generateToken(newTokenName);
        setTokens(getTokens());
        setNewTokenName('');
        setShowGrantPanel(false);
    };

    const handleRevoke = (id: string) => {
        revokeToken(id);
        setTokens(getTokens());
    };

    const copyToClipboard = (id: string, key: string) => {
        navigator.clipboard.writeText(key);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <header className="mb-12">
                <div className="flex items-center space-x-3 text-primary-500 mb-3">
                    <Shield className="w-5 h-5" />
                    <span className="text-sm font-bold uppercase tracking-widest">Security Layer</span>
                </div>
                <h1 className="text-4xl font-black text-white mb-4 tracking-tight">Access Control</h1>
                <p className="text-slate-400 text-lg max-w-2xl font-medium leading-relaxed">
                    Generate and manage secure access tokens for external client integration.
                    These keys are required for authorized API consumption.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-8">
                {/* Generation Panel */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[32px] p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-xl font-bold text-white">Active Tokens</h2>
                            <p className="text-slate-500 text-xs font-medium mt-1 uppercase tracking-wider">Authorize external microservices</p>
                        </div>
                        <button
                            onClick={() => setShowGrantPanel(!showGrantPanel)}
                            className="bg-primary-600 hover:bg-primary-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center shadow-lg shadow-primary-900/20"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Provision Key
                        </button>
                    </div>

                    <AnimatePresence>
                        {showGrantPanel && (
                            <motion.form
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                onSubmit={handleGenerate}
                                className="mb-8 overflow-hidden"
                            >
                                <div className="p-6 bg-slate-950/50 border border-slate-800 rounded-2xl flex items-center space-x-4">
                                    <input
                                        type="text"
                                        value={newTokenName}
                                        onChange={(e) => setNewTokenName(e.target.value)}
                                        placeholder="Token label (e.g. Production Mobile App)"
                                        className="flex-1 bg-transparent border-none text-white focus:outline-none font-medium placeholder:text-slate-700"
                                        autoFocus
                                    />
                                    <button
                                        type="submit"
                                        className="bg-white text-slate-950 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-colors"
                                    >
                                        Authorize
                                    </button>
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    <div className="space-y-4">
                        {tokens.length === 0 ? (
                            <div className="py-20 text-center border-2 border-dashed border-slate-800/50 rounded-3xl">
                                <div className="w-16 h-16 bg-slate-800/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <Key className="w-8 h-8 text-slate-600" />
                                </div>
                                <h3 className="text-slate-500 font-bold">No active credentials</h3>
                                <p className="text-slate-600 text-xs mt-1">Generate your first access token to begin</p>
                            </div>
                        ) : (
                            tokens.map((token) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    key={token.id}
                                    className="group flex flex-col md:flex-row items-start md:items-center justify-between p-6 bg-slate-950/40 border border-slate-800 hover:border-slate-700/50 rounded-2xl transition-all"
                                >
                                    <div className="flex items-center space-x-4 mb-4 md:mb-0">
                                        <div className="p-3 bg-slate-900 rounded-xl group-hover:bg-primary-500/10 transition-colors">
                                            <Key className="w-5 h-5 text-slate-500 group-hover:text-primary-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-200">{token.name}</h4>
                                            <div className="flex items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1 space-x-3">
                                                <span className="flex items-center">
                                                    <Clock className="w-3 h-3 mr-1" />
                                                    {new Date(token.createdAt).toLocaleDateString()}
                                                </span>
                                                {token.lastUsedAt && (
                                                    <span className="flex items-center text-emerald-500/70">
                                                        <Shield className="w-3 h-3 mr-1" />
                                                        Active
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-3 w-full md:w-auto">
                                        <div className="flex-1 md:flex-none flex items-center bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 font-mono text-xs text-slate-400 overflow-hidden relative">
                                            <span className="truncate pr-8">{token.key}</span>
                                            <button
                                                onClick={() => copyToClipboard(token.id, token.key)}
                                                className="absolute right-2 p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-all"
                                            >
                                                {copiedId === token.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => handleRevoke(token.id)}
                                            className="p-2.5 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 text-red-500/40 hover:text-red-500 rounded-xl transition-all"
                                            title="Revoke Token"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Info Panel */}
                <div className="bg-primary-600/5 border border-primary-500/20 rounded-[32px] p-8 flex items-start space-x-5">
                    <div className="p-3 bg-primary-500/10 rounded-2xl">
                        <AlertCircle className="w-6 h-6 text-primary-400" />
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-white mb-2 tracking-tight">Implementation Notice</h4>
                        <p className="text-slate-400 text-sm leading-relaxed font-medium">
                            Security tokens generated here must be passed in the <code className="bg-slate-800 px-1.5 py-0.5 rounded text-primary-400 font-bold">X-API-KEY</code> header for
                            all production requests. The exported Node.js projects include the necessary middleware to enforce this validation.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Security;
