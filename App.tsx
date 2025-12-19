
import React, { useState, useCallback } from 'react';
import { TowerState, Move } from './types';

const INITIAL_DISKS = 3;
const COLORS = [
  'bg-amber-700', // Smallest
  'bg-orange-600', 
  'bg-rose-700'   // Largest
];

const App: React.FC = () => {
  const [towers, setTowers] = useState<TowerState>([
    Array.from({ length: INITIAL_DISKS }, (_, i) => INITIAL_DISKS - i),
    [],
    []
  ]);
  const [selectedTower, setSelectedTower] = useState<number | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [isSolving, setIsSolving] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const resetGame = () => {
    setTowers([
      Array.from({ length: INITIAL_DISKS }, (_, i) => INITIAL_DISKS - i),
      [],
      []
    ]);
    setSelectedTower(null);
    setMoveCount(0);
    setIsSolving(false);
  };

  const handleTowerClick = (index: number) => {
    if (isSolving) return;

    if (selectedTower === null) {
      if (towers[index].length > 0) {
        setSelectedTower(index);
      }
    } else {
      if (selectedTower === index) {
        setSelectedTower(null);
      } else {
        const fromTower = towers[selectedTower];
        const toTower = towers[index];
        const diskToMove = fromTower[fromTower.length - 1];

        if (toTower.length === 0 || toTower[toTower.length - 1] > diskToMove) {
          const newTowers = [...towers.map(t => [...t])];
          newTowers[selectedTower].pop();
          newTowers[index].push(diskToMove);
          setTowers(newTowers);
          setMoveCount(prev => prev + 1);
        }
        setSelectedTower(null);
      }
    }
  };

  const recursiveSolve = useCallback(async () => {
    if (towers[0].length !== INITIAL_DISKS) {
      alert("Please reset to start state for the demonstration!");
      return;
    }
    setIsSolving(true);
    const moves: Move[] = [];
    
    const hanoi = (n: number, from: number, to: number, aux: number) => {
      if (n === 0) return;
      hanoi(n - 1, from, aux, to);
      moves.push({ from, to });
      hanoi(n - 1, aux, to, from);
    };

    hanoi(INITIAL_DISKS, 0, 2, 1);

    for (const move of moves) {
      setTowers(prev => {
        const next = [...prev.map(t => [...t])];
        const disk = next[move.from].pop();
        if (disk) next[move.to].push(disk);
        return next;
      });
      setMoveCount(prev => prev + 1);
      await new Promise(r => setTimeout(r, 800));
    }
    setIsSolving(false);
  }, [towers]);

  const isSolved = towers[2].length === INITIAL_DISKS;

  const javaCodeSnippet = `
// RECURSIVE HANOI LOGIC (JAVA)
private void solve(int n, int from, int to, int aux) {
    if (n == 0) return;
    
    // Move n-1 disks to helper tower
    solve(n - 1, from, aux, to);
    
    // Move the nth disk to target tower
    moveDisk(from, to);
    
    // Move n-1 disks from helper to target
    solve(n - 1, aux, to, from);
}
  `;

  return (
    <div className="min-h-screen bg-[#f1efe7] text-stone-800 p-4 md:p-8 flex flex-col items-center">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-serif font-bold text-stone-900 mb-2">Classic Tower of Hanoi</h1>
        <p className="text-stone-500 font-medium italic">Standard 3-Plate Challenge</p>
      </header>

      {/* Game Board */}
      <div className="flex flex-col md:flex-row items-end justify-center gap-8 mb-12 w-full max-w-4xl h-80">
        {towers.map((tower, idx) => (
          <div 
            key={idx} 
            onClick={() => handleTowerClick(idx)}
            className="relative flex flex-col items-center w-48 h-full"
          >
            {/* The Rod */}
            <div className={`absolute bottom-0 w-4 h-60 rounded-t-lg transition-all duration-300 ${
              selectedTower === idx ? 'bg-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.5)]' : 'bg-stone-300'
            }`} />
            
            {/* The Base */}
            <div className="absolute bottom-0 w-full h-4 bg-stone-700 rounded-sm shadow-lg z-10" />

            {/* The Disks */}
            <div className="absolute bottom-4 left-0 w-full flex flex-col-reverse items-center z-20">
              {tower.map((size, dIdx) => (
                <div
                  key={dIdx}
                  style={{ width: `${(size / 4) * 100}%` }}
                  className={`h-10 rounded-lg shadow-md border-x-2 border-t border-black/20 transition-all duration-500 ${
                    COLORS[size - 1]
                  } ${selectedTower === idx && dIdx === tower.length - 1 ? '-translate-y-16 ring-4 ring-white/50' : ''}`}
                >
                  <div className="flex items-center justify-center h-full text-white/40 text-xs font-mono">
                    {size}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="absolute -bottom-8 font-serif italic text-stone-400">Tower {idx + 1}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-6 w-full max-w-xl bg-white/50 backdrop-blur-sm p-6 rounded-2xl border border-stone-200 shadow-xl">
        <div className="flex justify-between items-center">
          <div className="text-stone-500 font-serif">Moves: <span className="text-2xl font-bold text-stone-800">{moveCount}</span></div>
          <div className="flex gap-2">
            <button onClick={resetGame} className="px-4 py-2 bg-stone-800 text-stone-100 rounded-lg hover:bg-stone-700 transition-all">Reset</button>
            <button onClick={recursiveSolve} disabled={isSolving || isSolved} className="px-4 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-600 disabled:opacity-50 transition-all">Auto Solve</button>
          </div>
        </div>

        {isSolved && (
          <div className="py-2 text-center text-emerald-700 font-bold bg-emerald-100 rounded-lg animate-pulse">
            PERFECT! PUZZLE COMPLETED
          </div>
        )}

        <div className="pt-4 border-t border-stone-200">
          <button 
            onClick={() => setShowCode(!showCode)}
            className="w-full text-sm font-mono text-stone-400 hover:text-stone-600 underline"
          >
            {showCode ? 'Hide Source Code' : 'View Requested Java Implementation'}
          </button>
        </div>

        {showCode && (
          <div className="mt-4 p-4 bg-stone-900 rounded-xl overflow-hidden animate-in slide-in-from-top-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-stone-500 uppercase font-bold">Hanoi.java</span>
              <span className="text-xs text-stone-600 italic">3 Plates • Swing • Recursion</span>
            </div>
            <pre className="text-[10px] md:text-xs text-amber-200 font-mono overflow-x-auto">
              {javaCodeSnippet}
            </pre>
            <p className="mt-4 text-[10px] text-stone-500 italic">
              Full 180-line Java source file including graphics is available in the project structure.
            </p>
          </div>
        )}
      </div>

      <footer className="mt-12 text-stone-400 text-[10px] tracking-widest uppercase">
        Recursion • Graphics • Java Logic Reference
      </footer>
    </div>
  );
};

export default App;
