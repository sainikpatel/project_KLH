// src/components/ChatInterface.jsx — RAG-powered multilingual chat UI

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, AlertTriangle, FileText, Loader2, Sparkles } from 'lucide-react';
import { askQuestion } from '../api/api';
import AudioPlayer from './AudioPlayer';
import LanguageSelector from './LanguageSelector';

export default function ChatInterface({ employeeId, initialLanguage = 'english' }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [language, setLanguage] = useState(initialLanguage);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Auto-scroll to newest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async () => {
        const q = input.trim();
        if (!q || isLoading) return;

        // Add user message immediately
        const userMsg = { role: 'user', content: q, id: Date.now() };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        // Add placeholder AI message
        const aiMsgId = Date.now() + 1;
        setMessages((prev) => [...prev, { role: 'ai', id: aiMsgId, loading: true }]);

        try {
            const result = await askQuestion({
                question: q,
                language,
                employeeId,
                generateAudio: true,
            });

            setMessages((prev) =>
                prev.map((m) =>
                    m.id === aiMsgId
                        ? {
                            ...m,
                            loading: false,
                            content: result.answer,
                            audioUrl: result.audio_url,
                            isConsequence: result.is_consequence_mode,
                            sourceDocs: result.source_docs || [],
                            resources: result.resources || [],
                            language,
                        }
                        : m
                )
            );
        } catch (err) {
            const errMsg = err.response?.data?.detail || 'Error getting response. Please try again.';
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === aiMsgId
                        ? { ...m, loading: false, content: errMsg, isError: true }
                        : m
                )
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Chat area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-12">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600
                            flex items-center justify-center shadow-xl shadow-brand-900/50">
                            <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h3 className="text-slate-200 font-semibold text-lg">Ask anything about your policy</h3>
                            <p className="text-slate-500 text-sm mt-1 max-w-sm">
                                Ask questions in any language. Try asking about leave policy, code of conduct, or consequences of violations.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 justify-center mt-2">
                            {['What is the leave policy?', 'Explain code of conduct', 'What happens if I violate data policy?'].map((suggestion) => (
                                <button
                                    key={suggestion}
                                    onClick={() => setInput(suggestion)}
                                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10
                             border border-white/10 text-slate-400 hover:text-slate-200 transition-all"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-3 animate-fade-in ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        {/* Avatar */}
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1
              ${msg.role === 'user'
                                ? 'bg-brand-600'
                                : msg.isConsequence
                                    ? 'bg-amber-500/20 border border-amber-500/30'
                                    : 'bg-white/10'
                            }`}>
                            {msg.role === 'user'
                                ? <User className="w-4 h-4 text-white" />
                                : msg.isConsequence
                                    ? <AlertTriangle className="w-4 h-4 text-amber-400" />
                                    : <Bot className="w-4 h-4 text-brand-400" />
                            }
                        </div>

                        {/* Bubble */}
                        <div className={`max-w-2xl ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
                            {msg.loading ? (
                                <div className="chat-bubble-ai flex items-center gap-3 px-5 py-3">
                                    <Loader2 className="w-4 h-4 text-brand-400 animate-spin" />
                                    <span className="text-slate-400 text-sm">Thinking in {language}...</span>
                                </div>
                            ) : msg.role === 'user' ? (
                                <div className="chat-bubble-user">
                                    <p className="text-sm leading-relaxed">{msg.content}</p>
                                </div>
                            ) : (
                                <div>
                                    {/* Consequence mode banner */}
                                    {msg.isConsequence && (
                                        <div className="flex items-center gap-2 mb-2 px-3 py-1.5 rounded-lg
                                    bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium">
                                            <AlertTriangle className="w-3 h-3" />
                                            Consequence Teaching Mode
                                        </div>
                                    )}
                                    {msg.isError ? (
                                        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-sm">
                                            <AlertTriangle className="w-4 h-4 shrink-0" /> {msg.content}
                                        </div>
                                    ) : (
                                        <div className="chat-bubble-ai">
                                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                        </div>
                                    )}

                                    {/* Audio player */}
                                    {msg.audioUrl && (
                                        <AudioPlayer audioPath={msg.audioUrl} language={msg.language} />
                                    )}

                                    {/* Source docs */}
                                    {msg.sourceDocs?.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {msg.sourceDocs.map((doc, i) => (
                                                <div key={i}
                                                    className="flex items-center gap-1.5 text-xs text-slate-500
                                     bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                                                    <FileText className="w-3 h-3" />
                                                    Page {doc.page + 1}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3">
                    <LanguageSelector value={language} onChange={setLanguage} />
                    <div className="flex-1 flex items-center gap-2 bg-white/5 border border-white/20
                          rounded-xl px-4 py-2 focus-within:border-brand-500 focus-within:ring-2
                          focus-within:ring-brand-500/20 transition-all duration-200">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask about company policy..."
                            rows={1}
                            className="flex-1 bg-transparent text-slate-100 placeholder:text-slate-500 text-sm
                         resize-none focus:outline-none leading-relaxed"
                            style={{ maxHeight: '120px' }}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={!input.trim() || isLoading}
                            className="w-8 h-8 rounded-lg bg-brand-600 hover:bg-brand-500 flex items-center justify-center
                         transition-all duration-200 hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed
                         disabled:transform-none shrink-0"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 text-white animate-spin" />
                            ) : (
                                <Send className="w-3.5 h-3.5 text-white" />
                            )}
                        </button>
                    </div>
                </div>
                <p className="text-slate-600 text-xs mt-2 text-center">
                    Press Enter to send · Shift+Enter for new line
                </p>
            </div>
        </div>
    );
}
