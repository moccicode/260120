
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import { GameStatus, LeaderboardEntry, GuessHistory } from './types';
import { Trophy, Send, RotateCcw, User, Clock, Hash, Heart, Sparkles, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.STARTING);
  const [playerName, setPlayerName] = useState('');
  const [targetNumber, setTargetNumber] = useState<number>(0);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [history, setHistory] = useState<GuessHistory[]>([]);
  const [bestRecord, setBestRecord] = useState<LeaderboardEntry | null>(null);
  const [message, setMessage] = useState('1부터 100 사이의 행운의 숫자는?');
  
  const [startTime, setStartTime] = useState<number>(0);
  const [timer, setTimer] = useState<number>(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    fetchBestRecord();
  }, []);

  const fetchBestRecord = async () => {
    const { data, error } = await supabase
      .from('leaderboard')
      .select('*')
      .order('attempts', { ascending: true })
      .order('duration_seconds', { ascending: true })
      .limit(1);

    if (!error && data && data.length > 0) {
      setBestRecord(data[0]);
    }
  };

  const startGame = () => {
    if (!playerName.trim()) {
      alert('여러분의 예쁜 이름을 알려주세요! ✨');
      return;
    }
    setTargetNumber(Math.floor(Math.random() * 100) + 1);
    setStatus(GameStatus.PLAYING);
    setHistory([]);
    setCurrentGuess('');
    setMessage('행운의 숫자를 맞춰보세요!');
    setStartTime(Date.now());
    setTimer(0);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => setTimer(prev => prev + 1), 1000);
  };

  const handleGuess = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(currentGuess);
    if (isNaN(val) || val < 1 || val > 100) return;

    let result: 'up' | 'down' | 'correct';
    if (val < targetNumber) {
      result = 'up';
      setMessage('조금 더 큰 숫자에요! ⬆️');
    } else if (val > targetNumber) {
      result = 'down';
      setMessage('조금 더 작은 숫자에요! ⬇️');
    } else {
      result = 'correct';
      if (timerRef.current) clearInterval(timerRef.current);
      const finalDuration = Math.floor((Date.now() - startTime) / 1000);
      const totalAttempts = history.length + 1;
      
      setStatus(GameStatus.FINISHED);
      setMessage('정답이에요! 정말 대단해요! 🎉');
      
      await supabase.from('leaderboard').insert([{
        player_name: playerName,
        attempts: totalAttempts,
        duration_seconds: finalDuration
      }]);
      fetchBestRecord();
    }

    setHistory(prev => [{ value: val, result }, ...prev]);
    setCurrentGuess('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Bubbles */}
      <div className="absolute top-[-10%] left-[-5%] w-64 h-64 bg-purple-100 rounded-full blur-3xl opacity-60"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-80 h-80 bg-pink-100 rounded-full blur-3xl opacity-60"></div>

      <div className="w-full max-w-md glass-card rounded-[2.5rem] shadow-2xl overflow-hidden z-10 border border-white/60">
        {/* Header */}
        <div className="marshmallow-gradient p-10 text-white text-center relative">
          <Sparkles className="absolute top-6 left-6 w-5 h-5 opacity-50 animate-pulse" />
          <Heart className="absolute bottom-6 right-6 w-5 h-5 opacity-50 animate-pulse" />
          <h1 className="text-4xl font-black tracking-tight mb-2">Guess Me!</h1>
          <p className="text-purple-50 font-medium opacity-90 text-sm tracking-wide">MY LOVELY NUMBER GAME</p>
        </div>

        <div className="p-8 space-y-8">
          {status === GameStatus.STARTING && (
            <div className="space-y-8 animate-in fade-in duration-700">
              {/* Leaderboard Summary */}
              <div className="bg-white/50 rounded-3xl p-6 border border-purple-50 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-purple-600 font-bold">
                  <Trophy className="w-5 h-5" />
                  <span>현재 1등 도전자</span>
                </div>
                {bestRecord ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white p-3 rounded-2xl shadow-sm border border-purple-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-500">
                          <User className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-gray-700">{bestRecord.player_name}님</span>
                      </div>
                      <span className="text-xs font-bold text-purple-400 bg-purple-50 px-3 py-1 rounded-full">TOP</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="bg-pink-50/50 p-3 rounded-2xl flex items-center gap-2 text-pink-600 font-semibold">
                        <Hash className="w-4 h-4" /> {bestRecord.attempts}회 시도
                      </div>
                      <div className="bg-blue-50/50 p-3 rounded-2xl flex items-center gap-2 text-blue-600 font-semibold">
                        <Clock className="w-4 h-4" /> {bestRecord.duration_seconds}초
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-400 text-sm italic">
                    첫 번째 주인공이 되어보세요! ✨
                  </div>
                )}
              </div>

              {/* Name Input Form */}
              <div className="space-y-4">
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-300 w-5 h-5 group-focus-within:text-purple-500 transition-colors" />
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="도전자 이름 입력"
                    className="w-full pl-12 pr-4 py-4 bg-white border-2 border-purple-50 focus:border-purple-200 rounded-3xl outline-none transition-all text-gray-700 font-medium placeholder:text-gray-300"
                  />
                </div>
                <button
                  onClick={startGame}
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white py-4 rounded-3xl font-bold shadow-lg shadow-purple-100 transition-all flex items-center justify-center gap-2 group active:scale-95"
                >
                  게임 시작하기 <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {status === GameStatus.PLAYING && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              {/* Stats Bar */}
              <div className="flex gap-3">
                <div className="flex-1 bg-purple-50 p-3 rounded-2xl flex items-center justify-center gap-2 text-purple-600 font-bold text-sm">
                  <Clock className="w-4 h-4" /> {timer}s
                </div>
                <div className="flex-1 bg-pink-50 p-3 rounded-2xl flex items-center justify-center gap-2 text-pink-600 font-bold text-sm">
                  <Hash className="w-4 h-4" /> {history.length}회
                </div>
              </div>

              {/* Message Bubble */}
              <div className="text-center py-6 px-4 bg-white border-2 border-dashed border-purple-100 rounded-[2rem] text-purple-600 font-bold text-lg float">
                {message}
              </div>

              {/* Input Form */}
              <form onSubmit={handleGuess} className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={currentGuess}
                  onChange={(e) => setCurrentGuess(e.target.value)}
                  placeholder="?"
                  autoFocus
                  className="flex-1 px-6 py-4 bg-white border-2 border-purple-50 focus:border-purple-300 rounded-3xl outline-none text-2xl font-black text-center text-purple-600"
                />
                <button
                  type="submit"
                  className="bg-pink-500 text-white w-16 h-16 rounded-3xl flex items-center justify-center shadow-lg shadow-pink-100 hover:bg-pink-600 active:scale-90 transition-all"
                >
                  <Send className="w-6 h-6" />
                </button>
              </form>

              {/* History List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-sm font-bold text-gray-500">최근 입력 기록</h3>
                  <span className="text-[10px] text-gray-300 uppercase tracking-widest">Newest First</span>
                </div>
                <div className="max-h-52 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {history.length === 0 ? (
                    <div className="text-center py-8 text-gray-300 text-sm font-medium border-2 border-dotted border-gray-50 rounded-2xl">
                      첫 숫자를 기다리고 있어요.. ☁️
                    </div>
                  ) : (
                    history.map((item, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-4 rounded-2xl transition-all border animate-in slide-in-from-top-2 duration-300 ${
                          idx === 0 
                          ? 'bg-purple-50 border-purple-100 scale-[1.02] shadow-sm' 
                          : 'bg-white border-gray-50 opacity-60 scale-100'
                        }`}
                      >
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-purple-200 text-purple-700' : 'bg-gray-100 text-gray-400'}`}>
                          {history.length - idx}
                        </span>
                        <span className="text-xl font-black text-gray-700">{item.value}</span>
                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                          item.result === 'up' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {item.result === 'up' ? 'UP' : 'DOWN'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {status === GameStatus.FINISHED && (
            <div className="text-center space-y-8 py-4 animate-in zoom-in-95 duration-500">
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 bg-yellow-100 rounded-[2rem] flex items-center justify-center mb-4 shadow-inner">
                  <Trophy className="w-12 h-12 text-yellow-500 drop-shadow-md" />
                </div>
                <h2 className="text-3xl font-black text-gray-800 mb-2">대단해요, {playerName}님!</h2>
                <p className="text-gray-400 font-medium">숫자를 완벽하게 찾으셨어요!</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-purple-50/50 p-5 rounded-3xl border border-purple-100/50">
                  <p className="text-[10px] font-bold text-purple-400 uppercase tracking-tighter mb-1">Total Attempts</p>
                  <p className="text-3xl font-black text-purple-600">{history.length}회</p>
                </div>
                <div className="bg-pink-50/50 p-5 rounded-3xl border border-pink-100/50">
                  <p className="text-[10px] font-bold text-pink-400 uppercase tracking-tighter mb-1">Time Taken</p>
                  <p className="text-3xl font-black text-pink-600">{timer}초</p>
                </div>
              </div>

              <button
                onClick={() => setStatus(GameStatus.STARTING)}
                className="w-full bg-gray-800 text-white py-5 rounded-3xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl active:scale-95"
              >
                <RotateCcw className="w-5 h-5" /> 다시 시작하기
              </button>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e9d5ff; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d8b4fe; }
      `}</style>
    </div>
  );
};

export default App;
