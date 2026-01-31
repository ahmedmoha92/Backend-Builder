import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Key, Shield, Check, Save, Info, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../services/utils';

const Settings: React.FC = () => {
    const [geminiKey, setGeminiKey] = useState('');
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        setGeminiKey(localStorage.getItem('gemini_api_key') || '');
    }, []);

    const handleSave = () => {
        localStorage.setItem('gemini_api_key', geminiKey);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <header className="mb-12">
                <div className="flex items-center space-x-3 text-primary-500 mb-3">
                    <SettingsIcon className="w-5 h-5" />
                    <span className="text-sm font-bold uppercase tracking-widest">Configuration</span>
                </div>
                <h1 className="text-4xl font-black text-white mb-4 tracking-tight">System Settings</h1>
                <p className="text-slate-400 text-lg max-w-2xl font-medium leading-relaxed">
                    Configure your Gemini API key to enable AI-powered code generation for your endpoints.
                </p>
            </header>

            <div className="space-y-8">
                {/* Gemini API Key */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[32px] p-8">
                    <div className="flex items-center space-x-4 mb-8">
                        <div className="p-3 bg-blue-500/10 rounded-2xl">
                            <Shield className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-tight">Gemini AI Engine</h2>
                            <p className="text-slate-500 text-xs font-medium mt-1">Required for generating function logic</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="relative group">
                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="password"
                                value={geminiKey}
                                onChange={(e) => setGeminiKey(e.target.value)}
                                placeholder="Paste your Gemini API Key..."
                                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-12 pr-5 py-4 text-white font-mono text-sm focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-800"
                            />
                        </div>
                        <div className="flex items-center space-x-2 text-[10px] text-slate-600 font-bold uppercase tracking-widest px-1">
                            <Info className="w-3 h-3" />
                            <span>Keys are stored locally in your browser</span>
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex items-center justify-between p-8 bg-slate-900/20 border border-slate-800/50 rounded-[32px]">
                    <div className="flex items-center space-x-3 text-slate-500">
                        <AlertTriangle className="w-4 h-4" />
                        <p className="text-xs font-medium">Changes apply immediately to all active modules.</p>
                    </div>
                    <button
                        onClick={handleSave}
                        className={cn(
                            "flex items-center space-x-3 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all",
                            isSaved
                                ? "bg-emerald-500 text-white"
                                : "bg-primary-600 hover:bg-primary-500 text-white shadow-xl shadow-primary-900/20"
                        )}
                    >
                        {isSaved ? (
                            <>
                                <Check className="w-4 h-4" />
                                <span>Settings Saved</span>
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                <span>Persist Configuration</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Settings;
