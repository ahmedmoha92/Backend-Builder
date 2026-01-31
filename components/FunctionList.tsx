import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ApiFunction } from '../types';
import { getFunctions, deleteFunction } from '../services/storageService';
import { downloadProject } from '../services/downloadService';
import { Code2, Trash2, Play, Calendar, Terminal, Download, Search, Plus, Boxes } from 'lucide-react';
import { cn } from '../services/utils';

const FunctionList: React.FC = () => {
  const [functions, setFunctions] = useState<ApiFunction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setFunctions(getFunctions());
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this endpoint?")) {
      deleteFunction(id);
      setFunctions(getFunctions());
    }
  };

  const filteredFunctions = functions.filter(f =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight">API Endpoints</h1>
          <p className="text-slate-400 text-lg font-medium">Manage and deploy your AI-synthesized microservices.</p>
        </div>
        <Link
          to="/create"
          className="group relative bg-primary-600 hover:bg-primary-500 text-white px-8 py-3.5 rounded-2xl font-bold transition-all flex items-center shadow-2xl shadow-primary-900/40 hover:scale-[1.02] active:scale-[0.98]"
        >
          <div className="absolute inset-0 bg-white/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <Plus className="w-5 h-5 mr-2" />
          Provision New
        </Link>
      </div>

      <div className="relative mb-10 group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-primary-400 transition-colors" />
        <input
          type="text"
          placeholder="Search by name or logic..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-[24px] pl-14 pr-6 py-5 text-white focus:outline-none focus:border-primary-500/50 transition-all font-medium placeholder:text-slate-600 shadow-lg"
        />
      </div>

      {filteredFunctions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-32 bg-slate-900/20 backdrop-blur-sm border-2 border-dashed border-slate-800/50 rounded-[40px]"
        >
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-[32px] bg-slate-800/50 mb-8 border border-slate-700/50 shadow-inner">
            <Boxes className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">
            {searchTerm ? "No matching engines" : "Registry is empty"}
          </h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-10 font-medium leading-relaxed">
            {searchTerm
              ? `No functions found matching "${searchTerm}". Try different keywords.`
              : "Your AI-powered microservices registry is waiting for its first deployment."}
          </p>
          {!searchTerm && (
            <Link
              to="/create"
              className="text-primary-400 hover:text-primary-300 font-bold flex items-center justify-center space-x-2 transition-all hover:translate-x-1"
            >
              <span>Initialize your first engine</span>
              <Terminal className="w-4 h-4" />
            </Link>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredFunctions.map((func, index) => (
              <motion.div
                key={func.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="group relative bg-slate-900/30 backdrop-blur-xl border border-slate-800 rounded-[32px] p-8 hover:border-slate-700/50 transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="px-3 py-1 text-[10px] font-black bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 tracking-tighter shadow-sm">
                      POST
                    </div>
                    <h3 className="text-xl font-bold text-white font-mono tracking-tight transition-colors group-hover:text-primary-400">
                      /{func.name}
                    </h3>
                  </div>
                  <button
                    onClick={(e) => handleDelete(func.id, e)}
                    className="text-slate-600 hover:text-red-400 transition-all p-2 rounded-xl hover:bg-red-400/5 group/del"
                    title="Delete function"
                  >
                    <Trash2 className="w-5 h-5 group-hover/del:scale-110" />
                  </button>
                </div>

                <p className="text-slate-400 text-sm mb-8 line-clamp-2 font-medium leading-relaxed h-10 group-hover:text-slate-300 transition-colors">
                  {func.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-8">
                  {func.parameters.slice(0, 3).map(p => (
                    <span key={p.id} className="px-3 py-1.5 text-[11px] font-bold bg-slate-950/60 text-slate-400 rounded-xl border border-slate-800/80 shadow-inner">
                      {p.name} <span className="text-slate-600 ml-1 opacity-60 font-medium">{p.type}</span>
                    </span>
                  ))}
                  {func.parameters.length > 3 && (
                    <span className="px-3 py-1.5 text-[11px] font-bold text-slate-600">
                      +{func.parameters.length - 3} more
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-slate-800/50">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => downloadProject(func)}
                      className="flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors group/btn"
                    >
                      <Download className="w-4 h-4 group-hover/btn:-translate-y-0.5 transition-transform" />
                      <span>Export Project</span>
                    </button>
                  </div>

                  <Link
                    to={`/test/${func.id}`}
                    className="flex items-center space-x-2 bg-slate-950/40 hover:bg-primary-600 hover:text-white border border-slate-800 hover:border-primary-500 px-5 py-2.5 rounded-2xl text-xs font-bold text-primary-400 transition-all shadow-lg hover:shadow-primary-900/20 active:scale-95"
                  >
                    <Play className="w-4 h-4" />
                    <span>Run Test</span>
                  </Link>
                </div>

                {/* Hover Glow */}
                <div className="absolute inset-0 rounded-[32px] bg-gradient-to-br from-primary-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default FunctionList;
