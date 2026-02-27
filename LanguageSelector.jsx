// src/components/LanguageSelector.jsx — Language picker dropdown

import { Globe } from 'lucide-react';

const LANGUAGES = [
    { code: 'english', label: 'English', flag: '🇺🇸' },
    { code: 'hindi', label: 'हिंदी', flag: '🇮🇳' },
    { code: 'telugu', label: 'తెలుగు', flag: '🏳️' },
    { code: 'tamil', label: 'தமிழ்', flag: '🏳️' },
];

export default function LanguageSelector({ value, onChange, className = '' }) {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <Globe className="w-4 h-4 text-slate-400 shrink-0" />
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="bg-white/5 border border-white/20 text-slate-200 text-sm rounded-xl
                   px-3 py-2 focus:outline-none focus:border-brand-500 focus:ring-2
                   focus:ring-brand-500/20 transition-all duration-200 cursor-pointer
                   appearance-none pr-8"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.75rem center',
                }}
            >
                {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code} className="bg-slate-900 text-slate-100">
                        {lang.flag} {lang.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

export { LANGUAGES };
