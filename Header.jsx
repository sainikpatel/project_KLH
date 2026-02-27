// src/components/Header.jsx — App navigation header

import { Link, useLocation } from 'react-router-dom';
import { BookOpen, BarChart3, Home, Mic2 } from 'lucide-react';

const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/training', label: 'Training', icon: BookOpen },
    { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
];

export default function Header() {
    const location = useLocation();

    return (
        <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600
                          flex items-center justify-center shadow-lg shadow-brand-900/50
                          group-hover:scale-110 transition-transform duration-200">
                        <Mic2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <span className="font-bold text-white text-sm leading-none block">VernaTrain</span>
                        <span className="text-slate-400 text-xs">Employee Training Bot</span>
                    </div>
                </Link>

                {/* Navigation */}
                <nav className="flex items-center gap-1">
                    {navItems.map(({ path, label, icon: Icon }) => {
                        const isActive = location.pathname === path;
                        return (
                            <Link
                                key={path}
                                to={path}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                                        ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30'
                                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}
