import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Plus, List, ShieldCheck, Settings, X, Key, Github, ExternalLink, LayoutDashboard, PlusCircle, Shield, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../services/utils';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans selection:bg-primary-500/30 bg-slate-950 text-slate-200">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-950/50 backdrop-blur-xl border-r border-slate-800/50 flex-shrink-0 relative z-20">
        <div className="p-6 flex items-center space-x-3 border-b border-slate-800/30">
          <div className="bg-gradient-to-br from-primary-500 to-indigo-600 p-2 rounded-xl shadow-lg shadow-primary-900/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            AI Engine
          </span>
        </div>

        <nav className="p-4 space-y-1.5 mt-4">
          <NavItem to="/" icon={<List className="w-5 h-5" />} label="Endpoints" active={isActive('/')} />
          <NavItem to="/create" icon={<Plus className="w-5 h-5" />} label="New Function" active={isActive('/create')} />
          <NavItem to="/crud" icon={<Database className="w-5 h-5" />} label="CRUD Gen" active={isActive('/crud')} />
          <NavItem to="/security" icon={<ShieldCheck className="w-5 h-5" />} label="API Keys" active={isActive('/security')} />
          <NavItem to="/settings" icon={<Settings className="w-5 h-5" />} label="Settings" active={isActive('/settings')} />
        </nav>

        <div className="p-4 mt-auto absolute bottom-0 w-full hidden md:block">
          <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/50 backdrop-blur-md">
            <div className="flex items-center space-x-2 text-emerald-400 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Client-Side Secure</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              Functions execute locally in your browser environment.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-950 p-4 md:p-8 relative">
        {/* Background glow effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/5 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/5 blur-[120px] rounded-full"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={location.pathname}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="max-w-5xl mx-auto relative z-10"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
};

const NavItem = ({ to, icon, label, active }: { to: string, icon: React.ReactNode, label: string, active: boolean }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group relative",
      active
        ? "text-white bg-primary-600/10 border border-primary-500/20"
        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent"
    )}
  >
    {active && (
      <motion.div
        layoutId="nav-active"
        className="absolute inset-0 bg-primary-600/5 rounded-xl -z-10"
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
      />
    )}
    <span className={cn("transition-transform duration-200", active ? "scale-110 text-primary-400" : "group-hover:scale-110")}>
      {icon}
    </span>
    <span className="font-semibold tracking-wide">{label}</span>
  </Link>
);

export default Layout;