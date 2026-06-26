import React, { useState, useEffect, useCallback } from 'react';
import { Trophy, Heart, RefreshCw, Volume2, CheckCircle2, XCircle, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WORDS = [
  { word: 'bicycle', hint: 'Two-wheeled vehicle' },
  { word: 'rhythm', hint: 'A strong, regular repeated pattern' },
  { word: 'necessary', hint: 'Needed to be done' },
  { word: 'separate', hint: 'Not together' },
  { word: 'accommodate', hint: 'To provide lodging' },
  { word: 'calendar', hint: 'Used to check dates' },
  { word: 'government', hint: 'The governing body' },
  { word: 'misspell', hint: 'To spell incorrectly' },
  { word: 'occurrence', hint: 'An instance of happening' },
  { word: 'lightning', hint: 'Flash of electricity in the sky' }
];

export default function App() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');

  const playWord = useCallback(() => {
    const msg = new SpeechSynthesisUtterance(WORDS[currentIdx].word);
    window.speechSynthesis.speak(msg);
  }, [currentIdx]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInput.toLowerCase() === WORDS[currentIdx].word.toLowerCase()) {
      setFeedback('correct');
      setScore(s => s + 10);
      setTimeout(() => {
        setFeedback('none');
        setUserInput('');
        if (currentIdx < WORDS.length - 1) setCurrentIdx(idx => idx + 1);
        else setGameState('gameover');
      }, 1000);
    } else {
      setFeedback('wrong');
      setLives(l => l - 1);
      if (lives - 1 <= 0) setGameState('gameover');
      setTimeout(() => setFeedback('none'), 1000);
    }
  };

  useEffect(() => {
    if (gameState === 'playing') playWord();
  }, [currentIdx, gameState, playWord]);

  return (
    <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border-4 border-indigo-100">
        {gameState === 'idle' && (
          <div className="text-center space-y-6">
            <Trophy className="w-20 h-20 mx-auto text-yellow-400" />
            <h1 className="text-3xl font-bold text-indigo-900">SpellMaster</h1>
            <button onClick={() => { setGameState('playing'); setScore(0); setLives(3); setCurrentIdx(0); }} className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 flex items-center justify-center gap-2">
              <Play /> Start Game
            </button>
          </div>
        )}

        {gameState === 'playing' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex gap-1">{[...Array(lives)].map((_, i) => <Heart key={i} className="fill-red-500 text-red-500" />)}</div>
              <div className="font-bold text-indigo-800">Score: {score}</div>
            </div>
            <div className="h-40 flex flex-col items-center justify-center bg-indigo-50 rounded-2xl border-2 border-dashed border-indigo-200">
              <button onClick={playWord} className="p-4 bg-white rounded-full shadow-md text-indigo-600 mb-2"><Volume2 size={32}/></button>
              <p className="text-sm text-indigo-400 italic">{WORDS[currentIdx].hint}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input autoFocus value={userInput} onChange={(e) => setUserInput(e.target.value)} className="w-full text-center text-2xl font-bold p-4 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 outline-none" placeholder="Type here..." />
              <button type="submit" className="w-full py-4 bg-emerald-500 text-white font-bold rounded-2xl">Submit</button>
            </form>
            <AnimatePresence>
              {feedback !== 'none' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`text-center font-bold text-lg ${feedback === 'correct' ? 'text-emerald-500' : 'text-red-500'}`}>
                  {feedback === 'correct' ? 'Excellent!' : 'Try Again!'}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="text-center space-y-6">
            <h2 className="text-3xl font-bold text-indigo-900">Game Over!</h2>
            <p className="text-xl">Final Score: {score}</p>
            <button onClick={() => setGameState('idle')} className="w-full py-4 bg-indigo-100 text-indigo-700 font-bold rounded-2xl flex items-center justify-center gap-2"><RefreshCw /> Play Again</button>
          </div>
        )}
      </div>
    </div>
  );
}