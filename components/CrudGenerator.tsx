import React, { useState } from 'react';
import { Database, Server, Code2, Save, Copy, Check, Wand2, Loader2, Info, Trash2, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '../services/utils';
import { generateCrudAssets } from '../services/geminiService';
import { downloadCrudProject } from '../services/downloadService';

interface HistoryItem {
    id: number;
    timestamp: number;
    tableName: string;
    description: string;
    dbType: string;
    language: 'node' | 'python';
}

const CrudGenerator: React.FC = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [activeTab, setActiveTab] = useState<'sql' | 'microservice' | 'recent'>('sql');
    const [error, setError] = useState<string | null>(null);

    const [language, setLanguage] = useState<'node' | 'python'>('node');

    // History State
    const [recentHistory, setRecentHistory] = useState<HistoryItem[]>(() => {
        try {
            const saved = localStorage.getItem('crud_history');
            return saved ? JSON.parse(saved) : [];
        } catch (e) { return []; }
    });

    // Database Connection State
    const [dbType, setDbType] = useState('mysql');
    const [host, setHost] = useState('localhost');
    const [port, setPort] = useState('3306');
    const [dbName, setDbName] = useState('my_database');
    const [user, setUser] = useState('root');
    const [password, setPassword] = useState('');

    // Schema State
    const [tableName, setTableName] = useState('');
    const [description, setDescription] = useState('');

    // Generated Output State
    const [generatedSql, setGeneratedSql] = useState('');
    const [generatedMicroservice, setGeneratedMicroservice] = useState('');
    const [copied, setCopied] = useState(false);

    const handleGenerate = async () => {
        setIsGenerating(true);
        setError(null);

        try {
            const connectionString = `Host: ${host}, Port: ${port}, User: ${user}, DB: ${dbName}`;
            const assets = await generateCrudAssets(dbType, tableName, description, connectionString, language);

            setGeneratedSql(assets.sql);
            setGeneratedMicroservice(assets.microservice);

            // Save to History
            const newItem: HistoryItem = {
                id: Date.now(),
                timestamp: Date.now(),
                tableName,
                description,
                dbType,
                language
            };
            const updatedHistory = [newItem, ...recentHistory].slice(0, 5); // Keep last 5
            setRecentHistory(updatedHistory);
            localStorage.setItem('crud_history', JSON.stringify(updatedHistory));
        } catch (err: any) {
            setError(err.message || "Failed to generate assets.");
        } finally {
            setIsGenerating(false);
        }
    };

    const loadHistoryItem = (item: HistoryItem) => {
        setTableName(item.tableName);
        setDescription(item.description);
        setDbType(item.dbType);
        setLanguage(item.language);
    };

    const clearHistory = () => {
        setRecentHistory([]);
        localStorage.removeItem('crud_history');
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const getActiveCode = () => {
        switch (activeTab) {
            case 'sql': return generatedSql;
            case 'microservice': return generatedMicroservice;
            default: return '';
        }
    };

    const loadExample = () => {
        setDbType('postgresql');
        setHost('db.production.app');
        setPort('5432');
        setDbName('ecommerce_db');
        setUser('admin_user');
        setPassword('sup3r_s3cur3_p@ss');
        setTableName('products');
        setLanguage('node');
        setDescription('A comprehensive product catalog table. It should include:\n- Primary Key: id (UUID)\n- Basic Info: name (VARCHAR), description (TEXT), slug (unique)\n- Pricing: price (DECIMAL), discount_percentage (INT)\n- Inventory: stock_quantity (INT), is_active (BOOLEAN), low_stock_threshold (INT)\n- Metadata: created_at, updated_at\n- Relationships: category_id (Foreign Key)');
        setError(null);
    };

    return (
        <div className="max-w-6xl mx-auto pb-20">
            <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center space-x-2 text-primary-500 mb-3"
                    >
                        <Database className="w-5 h-5" />
                        <span className="text-sm font-bold uppercase tracking-widest">Database Tools</span>
                    </motion.div>
                    <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">CRUD Generator</h1>
                    <p className="text-slate-400 text-lg max-w-2xl font-medium leading-relaxed">
                        Design your database schema and instantly generate SQL, Microservices code, and AI prompts.
                    </p>
                </div>
                <button
                    onClick={loadExample}
                    className="flex-shrink-0 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-700 transition-all active:scale-95"
                >
                    Load Example
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Inputs Column */}
                <div className="lg:col-span-5 space-y-8">
                    {/* Database Config */}
                    <Section number="1" title="Database Connection" description="Target environment details">
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Database Type</Label>
                                    <select
                                        value={dbType}
                                        onChange={(e) => setDbType(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium"
                                    >
                                        <option value="mysql">MySQL</option>
                                        <option value="postgresql">PostgreSQL</option>
                                        <option value="mssql">SQL Server</option>
                                        <option value="mongodb">MongoDB</option>
                                    </select>
                                </div>
                                <div>
                                    <Label>Generated Language</Label>
                                    <div className="flex bg-slate-950/50 border border-slate-800 rounded-xl p-1">
                                        <button
                                            onClick={() => setLanguage('node')}
                                            className={cn(
                                                "flex-1 flex items-center justify-center py-2 rounded-lg text-xs font-bold transition-all",
                                                language === 'node' ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            Node.js
                                        </button>
                                        <button
                                            onClick={() => setLanguage('python')}
                                            className={cn(
                                                "flex-1 flex items-center justify-center py-2 rounded-lg text-xs font-bold transition-all",
                                                language === 'python' ? "bg-blue-900/40 text-blue-200 border border-blue-800/50 shadow-sm" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            Python
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-2">
                                    <Label>Host</Label>
                                    <input
                                        type="text"
                                        value={host}
                                        onChange={(e) => setHost(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium"
                                    />
                                </div>
                                <div>
                                    <Label>Port</Label>
                                    <input
                                        type="text"
                                        value={port}
                                        onChange={(e) => setPort(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium"
                                    />
                                </div>
                            </div>
                            <div>
                                <Label>Database Name</Label>
                                <input
                                    type="text"
                                    value={dbName}
                                    onChange={(e) => setDbName(e.target.value)}
                                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label>User</Label>
                                    <input
                                        type="text"
                                        value={user}
                                        onChange={(e) => setUser(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium"
                                    />
                                </div>
                                <div>
                                    <Label>Password</Label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium"
                                    />
                                </div>
                            </div>
                        </div>
                    </Section>

                    {/* Schema Definition */}
                    <Section number="2" title="Schema Definition" description="Describe your data structure">
                        <div className="space-y-4">
                            <div>
                                <Label>Table Name</Label>
                                <input
                                    type="text"
                                    placeholder="e.g. products"
                                    value={tableName}
                                    onChange={(e) => setTableName(e.target.value)}
                                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium"
                                />
                            </div>
                            <div>
                                <Label>Description / Requirements</Label>
                                <textarea
                                    rows={5}
                                    placeholder="Describe the columns and relationships. E.g., 'A product has a name, price (decimal), is_active (boolean), and category_id link.'"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 font-medium leading-relaxed"
                                />
                            </div>
                        </div>
                    </Section>

                    {/* History Section */}
                    {recentHistory.length > 0 && (
                        <div className="space-y-3 pt-4 border-t border-slate-800/50">
                            <div className="flex items-center justify-between px-1">
                                <Label>Recent Generations</Label>
                                <button onClick={clearHistory} className="text-[10px] text-slate-600 hover:text-red-400 font-bold uppercase tracking-wider flex items-center transition-colors">
                                    <Trash2 className="w-3 h-3 mr-1" /> Clear
                                </button>
                            </div>
                            <div className="space-y-2">
                                {recentHistory.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => loadHistoryItem(item)}
                                        className="w-full text-left p-3 rounded-xl bg-slate-900/30 border border-slate-800/50 hover:bg-slate-800 hover:border-slate-700 transition-all group"
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">{item.tableName}</span>
                                            <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">{new Date(item.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-medium">
                                            <span>{item.dbType}</span>
                                            <span className="w-1 h-1 rounded-full bg-slate-700" />
                                            <span className={item.language === 'python' ? 'text-blue-400' : 'text-green-400'}>
                                                {item.language === 'node' ? 'Node.js' : 'Python'}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating || !tableName || !description}
                        className={cn(
                            "w-full py-5 rounded-2xl font-bold text-lg transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed",
                            "bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-xl shadow-primary-900/40 hover:scale-[1.02] active:scale-[0.98]"
                        )}
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                                Generating Assets...
                            </>
                        ) : (
                            <>
                                <Wand2 className="w-6 h-6 mr-2" />
                                Generate CRUD
                            </>
                        )}
                    </button>
                    {error && (
                        <div className="mt-4 p-4 bg-red-900/20 border border-red-900/50 rounded-xl text-red-400 text-sm font-medium flex items-center">
                            <Info className="w-4 h-4 mr-2 flex-shrink-0" />
                            {error}
                        </div>
                    )}
                </div>

                {/* Output Column */}
                <div className="lg:col-span-7">
                    <div className="bg-slate-900/30 backdrop-blur-xl border border-slate-800 rounded-[32px] h-[800px] flex flex-col shadow-2xl overflow-hidden relative">
                        {/* Tabs */}
                        <div className="flex border-b border-slate-800/50">
                            {[
                                { id: 'sql', label: 'SQL Architecture', icon: Database },
                                { id: 'microservice', label: 'Microservice File', icon: Server },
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

                        {/* Code View */}
                        <div className="flex-1 bg-[#1a1b26]/80 p-0 relative overflow-hidden group">
                            {getActiveCode() && (
                                <div className="absolute top-4 right-4 z-10 flex space-x-2">
                                    <button
                                        onClick={() => downloadCrudProject(tableName, generatedSql, generatedMicroservice, language)}
                                        className="p-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg border border-primary-500 transition-all shadow-lg flex items-center space-x-2 px-3"
                                        title="Download All Assets"
                                    >
                                        <Save className="w-4 h-4" />
                                        <span className="text-xs font-bold uppercase">Download</span>
                                    </button>
                                    <button
                                        onClick={() => copyToClipboard(getActiveCode())}
                                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-all shadow-lg"
                                        title="Copy Code"
                                    >
                                        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                            )}

                            <div className="absolute inset-0 overflow-auto">
                                {activeTab === 'recent' ? (
                                    <div className="p-8">
                                        {recentHistory.length > 0 ? (
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between mb-6">
                                                    <h3 className="text-lg font-bold text-slate-300">Recent Generations</h3>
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
                                                                <h4 className="text-lg font-bold text-white mb-1">{item.tableName}</h4>
                                                                <div className="flex items-center space-x-3 text-xs text-slate-500 font-medium">
                                                                    <span className="flex items-center">
                                                                        <Database className="w-3 h-3 mr-1" />
                                                                        {item.dbType}
                                                                    </span>
                                                                    <span className="w-1 h-1 rounded-full bg-slate-700" />
                                                                    <span className={item.language === 'python' ? 'text-blue-400' : 'text-green-400'}>
                                                                        {item.language === 'node' ? 'Node.js' : 'Python'}
                                                                    </span>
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
                                                        Generate your first CRUD to see it here
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : getActiveCode() ? (
                                    <SyntaxHighlighter
                                        language={activeTab === 'sql' ? 'sql' : language === 'python' ? 'python' : 'javascript'}
                                        style={atomDark}
                                        customStyle={{
                                            background: 'transparent',
                                            padding: '2rem',
                                            margin: 0,
                                            fontSize: '13px',
                                            lineHeight: '1.6'
                                        }}
                                        wrapLongLines={true}
                                    >
                                        {getActiveCode()}
                                    </SyntaxHighlighter>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-slate-600 space-y-4">
                                        <Code2 className="w-16 h-16 opacity-20" />
                                        <div className="text-center">
                                            <p className="font-bold text-slate-400">Ready to Generate</p>
                                            <p className="text-xs text-slate-600 font-medium mt-1">
                                                Enter database details and schema to view output
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

function Section({ number, title, description, children }: { number: string, title: string, description: string, children: React.ReactNode }) {
    return (
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 p-7 rounded-[28px] shadow-lg">
            <div className="flex items-center space-x-4 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-primary-400 font-bold shadow-inner">
                    {number}
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-100">{title}</h2>
                    <p className="text-slate-500 text-xs font-medium tracking-tight mt-0.5">{description}</p>
                </div>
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

export default CrudGenerator;
