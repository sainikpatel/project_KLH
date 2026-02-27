// src/components/QuizComponent.jsx — MCQ quiz UI with scoring and explanations

import { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, Trophy, Loader2, ChevronRight, RotateCcw } from 'lucide-react';
import { generateQuiz, submitQuiz } from '../api/api';
import LanguageSelector from './LanguageSelector';

const TOPICS = [
    'HR Policy', 'Code of Conduct', 'Leave & Attendance',
    'Safety & Health', 'Data Privacy', 'Finance & Expenses',
    'IT & Security', 'Compliance & Legal',
];

export default function QuizComponent({ employeeId }) {
    const [step, setStep] = useState('setup');       // setup | loading | quiz | results
    const [topic, setTopic] = useState(TOPICS[0]);
    const [numQ, setNumQ] = useState(5);
    const [language, setLanguage] = useState('english');
    const [quizData, setQuizData] = useState(null);  // Full quiz with answers
    const [questions, setQuestions] = useState([]);  // Client-side questions (no answers)
    const [answers, setAnswers] = useState({});       // { "0": "B", "1": "A", ... }
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);

    // Start a new quiz
    const handleStart = async () => {
        setLoading(true);
        setStep('loading');
        try {
            const data = await generateQuiz({ topic, numQuestions: numQ, language, employeeId });
            setQuizData(data._questions_full);   // Full questions (with answers) for submission
            setQuestions(data.questions);        // Display questions (no answers)
            setAnswers({});
            setStep('quiz');
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to generate quiz. Please upload a PDF first.');
            setStep('setup');
        } finally {
            setLoading(false);
        }
    };

    // Select an answer option
    const handleSelect = (questionId, option) => {
        if (results) return; // Prevent changing after submission
        setAnswers((prev) => ({ ...prev, [String(questionId)]: option }));
    };

    // Submit quiz for evaluation
    const handleSubmit = async () => {
        if (Object.keys(answers).length < questions.length) {
            alert('Please answer all questions before submitting.');
            return;
        }
        setLoading(true);
        try {
            const result = await submitQuiz({
                questions: quizData,
                userAnswers: answers,
                topic,
                language,
                employeeId,
            });
            setResults(result);
            setStep('results');
        } catch (err) {
            alert(err.response?.data?.detail || 'Submission failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setStep('setup');
        setResults(null);
        setQuizData(null);
        setQuestions([]);
        setAnswers({});
    };

    // ── Setup Screen ──────────────────────────────────────────────────────────
    if (step === 'setup') {
        return (
            <div className="max-w-xl mx-auto space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-white mb-1">Training Quiz</h2>
                    <p className="text-slate-400 text-sm">Test your knowledge of company policies</p>
                </div>

                <div className="glass-card p-6 space-y-5">
                    {/* Topic */}
                    <div>
                        <label className="text-sm font-medium text-slate-300 block mb-2">Policy Topic</label>
                        <select
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            className="input-field"
                        >
                            {TOPICS.map((t) => <option key={t} value={t} className="bg-slate-900">{t}</option>)}
                        </select>
                    </div>

                    {/* Number of questions */}
                    <div>
                        <label className="text-sm font-medium text-slate-300 block mb-2">
                            Number of Questions: <span className="text-brand-400 font-bold">{numQ}</span>
                        </label>
                        <input
                            type="range" min="3" max="10" value={numQ}
                            onChange={(e) => setNumQ(Number(e.target.value))}
                            className="w-full accent-brand-500"
                        />
                        <div className="flex justify-between text-xs text-slate-600 mt-1">
                            <span>3</span><span>10</span>
                        </div>
                    </div>

                    {/* Language */}
                    <div>
                        <label className="text-sm font-medium text-slate-300 block mb-2">Quiz Language</label>
                        <LanguageSelector value={language} onChange={setLanguage} />
                    </div>

                    <button onClick={handleStart} disabled={loading} className="btn-primary w-full">
                        {loading ? <><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Generating...</> : 'Start Quiz'}
                    </button>
                </div>
            </div>
        );
    }

    // ── Loading Screen ─────────────────────────────────────────────────────────
    if (step === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center gap-4 py-16">
                <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
                <p className="text-slate-300 font-medium">Generating quiz from policy document...</p>
                <p className="text-slate-500 text-sm">AI is crafting {numQ} questions on "{topic}"</p>
            </div>
        );
    }

    // ── Results Screen ─────────────────────────────────────────────────────────
    if (step === 'results' && results) {
        const scoreColor = results.score_percent >= 80 ? 'text-emerald-400' : results.score_percent >= 60 ? 'text-amber-400' : 'text-red-400';
        return (
            <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
                {/* Score card */}
                <div className="glass-card p-6 text-center">
                    <Trophy className={`w-10 h-10 mx-auto mb-3 ${scoreColor}`} />
                    <div className={`text-5xl font-black mb-1 ${scoreColor}`}>{results.score_percent}%</div>
                    <p className="text-slate-300">{results.correct_answers} / {results.total_questions} correct</p>
                    <p className="text-slate-400 text-sm mt-3">{results.feedback}</p>
                    {results.weak_topics?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2 justify-center">
                            {results.weak_topics.map((t) => (
                                <span key={t} className="text-xs px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-300">
                                    ⚠ {t}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Per-question breakdown */}
                <div className="space-y-3">
                    {results.results?.map((r, i) => (
                        <div key={i} className={`glass-card p-4 border ${r.is_correct ? 'border-emerald-500/20' : 'border-red-500/20'}`}>
                            <div className="flex items-start gap-3">
                                {r.is_correct
                                    ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                                    : <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
                                <div className="flex-1">
                                    <p className="text-slate-200 text-sm font-medium">{r.question}</p>
                                    <div className="flex gap-4 mt-2 text-xs">
                                        <span className="text-slate-400">Your answer: <span className={r.is_correct ? 'text-emerald-400' : 'text-red-400'}>{r.user_answer || '—'}</span></span>
                                        {!r.is_correct && <span className="text-slate-400">Correct: <span className="text-emerald-400">{r.correct_answer}</span></span>}
                                    </div>
                                    <div className="mt-2 p-2.5 bg-white/5 rounded-lg">
                                        <p className="text-slate-400 text-xs leading-relaxed">
                                            <HelpCircle className="w-3 h-3 inline mr-1 text-brand-400" />
                                            {r.explanation}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Recommendations */}
                {results.recommendations?.length > 0 && (
                    <div className="glass-card p-4">
                        <h4 className="text-sm font-semibold text-slate-300 mb-3">📚 Recommended Actions</h4>
                        <ul className="space-y-2">
                            {results.recommendations.map((rec, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                                    <ChevronRight className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                                    {rec}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <button onClick={handleReset} className="btn-secondary w-full flex items-center justify-center gap-2">
                    <RotateCcw className="w-4 h-4" /> Take Another Quiz
                </button>
            </div>
        );
    }

    // ── Quiz Screen ────────────────────────────────────────────────────────────
    const answered = Object.keys(answers).length;
    return (
        <div className="max-w-2xl mx-auto space-y-5">
            {/* Progress bar */}
            <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                    <span>{topic}</span>
                    <span>{answered}/{questions.length} answered</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full transition-all duration-300"
                        style={{ width: `${(answered / questions.length) * 100}%` }}
                    />
                </div>
            </div>

            {/* Questions */}
            {questions.map((q, idx) => (
                <div key={q.id} className="glass-card p-5 animate-fade-in">
                    <p className="text-slate-200 font-medium mb-4">
                        <span className="text-brand-400 font-bold mr-2">Q{idx + 1}.</span>
                        {q.question}
                    </p>
                    <div className="space-y-2">
                        {Object.entries(q.options || {}).map(([key, val]) => {
                            const selected = answers[String(q.id)] === key;
                            return (
                                <button
                                    key={key}
                                    onClick={() => handleSelect(q.id, key)}
                                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all duration-200
                    ${selected
                                            ? 'border-brand-500 bg-brand-500/20 text-brand-200'
                                            : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30 hover:bg-white/10'
                                        }`}
                                >
                                    <span className={`font-bold mr-2 ${selected ? 'text-brand-400' : 'text-slate-500'}`}>{key}.</span>
                                    {val}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}

            {/* Submit button */}
            <button
                onClick={handleSubmit}
                disabled={answered < questions.length || loading}
                className="btn-primary w-full"
            >
                {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Evaluating...</>
                ) : (
                    `Submit Quiz (${answered}/${questions.length} answered)`
                )}
            </button>
        </div>
    );
}
