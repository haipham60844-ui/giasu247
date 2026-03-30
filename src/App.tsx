/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  BookOpen, 
  ClipboardList, 
  BarChart3, 
  Send, 
  BrainCircuit, 
  ChevronRight, 
  GraduationCap,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Info
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from './lib/utils';
import { CURRICULUM, Lesson, QuizQuestion, QuizResult, Subject } from './types';
import { askTutor, generateQuiz, getQuickReview, getPersonalizedSuggestions } from './services/geminiService';

type Tab = 'tutor' | 'quiz' | 'review' | 'results';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('tutor');
  const [results, setResults] = useState<QuizResult[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('khtn9_results');
    if (saved) setResults(JSON.parse(saved));
  }, []);

  const saveResult = (result: QuizResult) => {
    const newResults = [result, ...results];
    setResults(newResults);
    localStorage.setItem('khtn9_results', JSON.stringify(newResults));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Gia Sư KHTN 9</h1>
              <p className="text-xs text-slate-500">Chân trời sáng tạo</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Tác giả</p>
            <p className="text-sm font-medium text-slate-700">Thầy Phạm Minh Hải</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-6 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'tutor' && <TutorTab key="tutor" />}
          {activeTab === 'quiz' && <QuizTab key="quiz" onQuizComplete={saveResult} />}
          {activeTab === 'review' && <ReviewTab key="review" />}
          {activeTab === 'results' && <ResultsTab key="results" results={results} />}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 z-50">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <NavButton 
            active={activeTab === 'tutor'} 
            onClick={() => setActiveTab('tutor')} 
            icon={<MessageSquare size={20} />} 
            label="Hỏi gia sư" 
          />
          <NavButton 
            active={activeTab === 'quiz'} 
            onClick={() => setActiveTab('quiz')} 
            icon={<ClipboardList size={20} />} 
            label="Trắc nghiệm" 
          />
          <NavButton 
            active={activeTab === 'review'} 
            onClick={() => setActiveTab('review')} 
            icon={<BookOpen size={20} />} 
            label="Ôn tập" 
          />
          <NavButton 
            active={activeTab === 'results'} 
            onClick={() => setActiveTab('results')} 
            icon={<BarChart3 size={20} />} 
            label="Kết quả" 
          />
        </div>
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all duration-200",
        active ? "text-blue-600 bg-blue-50" : "text-slate-500 hover:text-slate-800"
      )}
    >
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

// --- Tab Components ---

function TutorTab() {
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([
    { role: 'ai', content: 'Chào em! Anh là gia sư AI môn KHTN 9. Em có thắc mắc gì về bài học hay bài tập nào không? Anh sẵn sàng hỗ trợ em 24/7!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [level, setLevel] = useState<'quick' | 'detailed' | 'step-by-step'>('detailed');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await askTutor(userMsg, level);
      setMessages(prev => [...prev, { role: 'ai', content: response || 'Xin lỗi, anh gặp chút trục trặc. Em thử lại nhé!' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Có lỗi xảy ra khi kết nối với gia sư. Em vui lòng kiểm tra lại mạng.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col h-[calc(100vh-12rem)]"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <MessageSquare className="text-blue-600" /> Hỏi gia sư 24/7
        </h2>
        <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-medium">
          {(['quick', 'detailed', 'step-by-step'] as const).map(l => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={cn(
                "px-3 py-1.5 rounded-md transition-all",
                level === l ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
              )}
            >
              {l === 'quick' ? 'Nhanh' : l === 'detailed' ? 'Chi tiết' : 'Gợi mở'}
            </button>
          ))}
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide"
      >
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
            <div className={cn(
              "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed",
              msg.role === 'user' 
                ? "bg-blue-600 text-white rounded-tr-none" 
                : "bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm"
            )}>
              <div className="markdown-body">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 relative">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Nhập câu hỏi của em tại đây..."
          className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-5 pr-14 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
        />
        <button 
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="absolute right-2 top-2 bottom-2 w-10 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Send size={18} />
        </button>
      </div>
    </motion.div>
  );
}

function QuizTab({ onQuizComplete }: { onQuizComplete: (res: QuizResult) => void }) {
  const [step, setStep] = useState<'setup' | 'loading' | 'active' | 'finished'>('setup');
  const [subject, setSubject] = useState<Subject>('Vật lí');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);

  const filteredLessons = CURRICULUM.filter(l => l.subject === subject);

  const startQuiz = async () => {
    if (!selectedLesson) return;
    setStep('loading');
    try {
      const rawQuestions = await generateQuiz(subject, selectedLesson.title, questionCount);
      
      // Shuffle options for each question
      const shuffledQuestions = rawQuestions.map(q => {
        const optionsWithMetadata = q.options.map((opt, idx) => ({
          text: opt,
          isCorrect: idx === q.correctAnswer
        }));
        
        // Fisher-Yates shuffle
        for (let i = optionsWithMetadata.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [optionsWithMetadata[i], optionsWithMetadata[j]] = [optionsWithMetadata[j], optionsWithMetadata[i]];
        }
        
        return {
          ...q,
          options: optionsWithMetadata.map(o => o.text),
          correctAnswer: optionsWithMetadata.findIndex(o => o.isCorrect)
        };
      });

      setQuestions(shuffledQuestions);
      setUserAnswers(new Array(shuffledQuestions.length).fill(null));
      setStep('active');
    } catch (error) {
      alert('Không thể tạo bài tập. Vui lòng thử lại!');
      setStep('setup');
    }
  };

  const handleAnswer = (optionIndex: number) => {
    if (userAnswers[currentIndex] !== null) return;
    const newAnswers = [...userAnswers];
    newAnswers[currentIndex] = optionIndex;
    setUserAnswers(newAnswers);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowExplanation(false);
    } else {
      const score = userAnswers.reduce((acc, val, idx) => acc + (val === questions[idx].correctAnswer ? 1 : 0), 0);
      onQuizComplete({
        score,
        total: questions.length,
        date: new Date().toISOString(),
        subject,
        lessonTitle: selectedLesson?.title || ''
      });
      setStep('finished');
    }
  };

  if (step === 'setup') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ClipboardList className="text-blue-600" /> Luyện tập trắc nghiệm
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-500 uppercase mb-2 block">Chọn mạch nội dung</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Vật lí', 'Hóa học', 'Sinh học'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => { setSubject(s); setSelectedLesson(null); }}
                  className={cn(
                    "py-3 rounded-xl border-2 transition-all text-sm font-medium",
                    subject === s ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-100 bg-white text-slate-500 hover:border-slate-200"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-500 uppercase mb-2 block">Chọn bài học</label>
            <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-2">
              {filteredLessons.map(l => (
                <button
                  key={l.id}
                  onClick={() => setSelectedLesson(l)}
                  className={cn(
                    "p-4 rounded-xl border text-left transition-all text-sm",
                    selectedLesson?.id === l.id ? "border-blue-600 bg-blue-50 text-blue-700 font-medium" : "border-slate-100 bg-white text-slate-600 hover:border-slate-200"
                  )}
                >
                  {l.title}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-500 uppercase mb-2 block">Số lượng câu hỏi</label>
            <div className="flex gap-2">
              {[5, 10, 15].map(n => (
                <button
                  key={n}
                  onClick={() => setQuestionCount(n)}
                  className={cn(
                    "flex-1 py-2 rounded-lg border transition-all text-sm font-medium",
                    questionCount === n ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200"
                  )}
                >
                  {n} câu
                </button>
              ))}
            </div>
          </div>

          <button
            disabled={!selectedLesson}
            onClick={startQuiz}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 mt-4"
          >
            Bắt đầu làm bài
          </button>
        </div>
      </motion.div>
    );
  }

  if (step === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Đang tạo bộ câu hỏi trắc nghiệm...</p>
      </div>
    );
  }

  if (step === 'active') {
    const q = questions[currentIndex];
    const selected = userAnswers[currentIndex];

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Câu {currentIndex + 1} / {questions.length}
          </span>
          <div className="flex-1 h-1.5 bg-slate-100 mx-4 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-300" 
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} 
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="text-lg font-bold text-slate-800 mb-6">
            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{q.question}</ReactMarkdown>
          </div>
          <div className="space-y-3">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.correctAnswer;
              const isSelected = i === selected;
              
              let variant = "border-slate-100 bg-white hover:border-slate-300";
              if (selected !== null) {
                if (isCorrect) variant = "border-green-500 bg-green-50 text-green-700 ring-1 ring-green-500";
                else if (isSelected) variant = "border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500";
                else variant = "border-slate-100 bg-white opacity-50";
              }

              return (
                <button
                  key={i}
                  disabled={selected !== null}
                  onClick={() => handleAnswer(i)}
                  className={cn(
                    "w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between group",
                    variant
                  )}
                >
                  <div className="font-medium">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{opt}</ReactMarkdown>
                  </div>
                  {selected !== null && isCorrect && <CheckCircle2 className="text-green-600 shrink-0" size={20} />}
                  {selected !== null && isSelected && !isCorrect && <XCircle className="text-red-600 shrink-0" size={20} />}
                </button>
              );
            })}
          </div>
        </div>

        {showExplanation && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="bg-blue-50 p-5 rounded-2xl border border-blue-100"
          >
            <div className="flex items-start gap-3">
              <Info className="text-blue-600 shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">Giải thích</p>
                <div className="text-sm text-blue-800 leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{q.explanation}</ReactMarkdown>
                </div>
              </div>
            </div>
            <button
              onClick={nextQuestion}
              className="w-full mt-4 bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
            >
              {currentIndex === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'}
              <ChevronRight size={18} />
            </button>
          </motion.div>
        )}
      </motion.div>
    );
  }

  if (step === 'finished') {
    const score = userAnswers.reduce((acc, val, idx) => acc + (val === questions[idx].correctAnswer ? 1 : 0), 0);
    const percentage = (score / questions.length) * 100;

    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6 py-8">
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-full border-8 border-slate-100 flex items-center justify-center">
            <span className="text-4xl font-black text-slate-800">{score}/{questions.length}</span>
          </div>
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={{ delay: 0.3 }}
            className="absolute -top-2 -right-2 bg-yellow-400 p-2 rounded-full shadow-lg"
          >
            <GraduationCap className="text-white" size={24} />
          </motion.div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-800">Hoàn thành bài tập!</h2>
          <p className="text-slate-500 mt-1">
            {percentage >= 80 ? 'Tuyệt vời! Em nắm bài rất chắc.' : 
             percentage >= 50 ? 'Khá tốt! Em cần ôn tập thêm một chút nhé.' : 
             'Đừng nản lòng, hãy xem lại phần ôn tập nhanh.'}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setStep('setup')}
            className="flex-1 bg-slate-100 text-slate-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} /> Làm bài khác
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-200"
          >
            Về trang chủ
          </button>
        </div>
      </motion.div>
    );
  }

  return null;
}

function ReviewTab() {
  const [subject, setSubject] = useState<Subject>('Vật lí');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [review, setReview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const filteredLessons = CURRICULUM.filter(l => l.subject === subject);

  const fetchReview = async (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setLoading(true);
    try {
      const content = await getQuickReview(lesson.title);
      setReview(content || 'Không có dữ liệu.');
    } catch (error) {
      setReview('Lỗi khi tải nội dung ôn tập.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <BookOpen className="text-blue-600" /> Ôn tập nhanh theo bài
      </h2>

      {!selectedLesson ? (
        <div className="space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {(['Vật lí', 'Hóa học', 'Sinh học'] as const).map(s => (
              <button
                key={s}
                onClick={() => setSubject(s)}
                className={cn(
                  "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                  subject === s ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                )}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {filteredLessons.map(l => (
              <button
                key={l.id}
                onClick={() => fetchReview(l)}
                className="p-4 bg-white border border-slate-100 rounded-2xl text-left hover:border-blue-300 transition-all flex items-center justify-between group"
              >
                <span className="text-sm font-medium text-slate-700">{l.title}</span>
                <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <button 
            onClick={() => { setSelectedLesson(null); setReview(null); }}
            className="text-sm font-bold text-blue-600 flex items-center gap-1"
          >
            <RotateCcw size={14} /> Chọn bài khác
          </button>
          
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-4">{selectedLesson.title}</h3>
            {loading ? (
              <div className="py-12 flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-3 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-xs text-slate-400 font-medium">Đang tóm tắt kiến thức...</p>
              </div>
            ) : (
              <div className="markdown-body prose prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{review || ''}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function ResultsTab({ results }: { results: QuizResult[] }) {
  const [suggestions, setSuggestions] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchSuggestions = async () => {
    if (results.length === 0) return;
    setLoading(true);
    try {
      const content = await getPersonalizedSuggestions(results.slice(0, 5));
      setSuggestions(content || 'Không có gợi ý.');
    } catch (error) {
      setSuggestions('Lỗi khi tải gợi ý.');
    } finally {
      setLoading(false);
    }
  };

  const averageScore = results.length > 0 
    ? (results.reduce((acc, r) => acc + (r.score / r.total), 0) / results.length * 10).toFixed(1)
    : 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <BarChart3 className="text-blue-600" /> Kết quả học tập
      </h2>

      {results.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-200 text-center">
          <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="text-slate-300" size={32} />
          </div>
          <p className="text-slate-500 font-medium">Em chưa có kết quả làm bài nào.</p>
          <p className="text-xs text-slate-400 mt-1">Hãy làm trắc nghiệm để theo dõi tiến độ nhé!</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-600 p-5 rounded-3xl text-white">
              <p className="text-[10px] uppercase tracking-wider font-bold opacity-80">Điểm trung bình</p>
              <p className="text-3xl font-black mt-1">{averageScore}<span className="text-sm font-normal opacity-60">/10</span></p>
            </div>
            <div className="bg-slate-800 p-5 rounded-3xl text-white">
              <p className="text-[10px] uppercase tracking-wider font-bold opacity-80">Bài đã làm</p>
              <p className="text-3xl font-black mt-1">{results.length}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <BrainCircuit className="text-purple-500" size={18} /> Gợi ý từ AI
              </h3>
              {!suggestions && (
                <button 
                  onClick={fetchSuggestions}
                  disabled={loading}
                  className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  {loading ? 'Đang phân tích...' : 'Xem gợi ý'}
                </button>
              )}
            </div>
            {suggestions ? (
              <div className="markdown-body text-sm text-slate-600 leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{suggestions}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Nhấn "Xem gợi ý" để AI phân tích kết quả của em.</p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-800 px-1">Lịch sử làm bài</h3>
            {results.map((r, i) => (
              <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold",
                    r.subject === 'Vật lí' ? "bg-orange-50 text-orange-600" :
                    r.subject === 'Hóa học' ? "bg-blue-50 text-blue-600" :
                    "bg-green-50 text-green-600"
                  )}>
                    {r.subject[0]}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 line-clamp-1">{r.lessonTitle}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{new Date(r.date).toLocaleDateString('vi-VN')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-800">{r.score}/{r.total}</p>
                  <p className="text-[10px] font-bold text-blue-600">{(r.score/r.total*100).toFixed(0)}%</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
