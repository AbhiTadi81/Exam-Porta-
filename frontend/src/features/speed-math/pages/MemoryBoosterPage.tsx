import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MemoryIcon } from '@/features/speed-math/components/ModuleCard';
import { MEMORY_BOOSTERS } from '@/features/speed-math/data/modules';
import { pickRandom, randomInt, shuffleArray } from '@/features/speed-math/engine/mathUtils';
import { useSpeedMathHistory } from '@/features/speed-math/hooks/useSpeedMathHistory';
import type { MemoryGameId } from '@/features/speed-math/types/speedMath';
import { cn } from '@/utils/cn';

const VOCAB_BANK = [
  'ephemeral',
  'lucid',
  'pragmatic',
  'resilient',
  'cogent',
  'tenacious',
  'alacrity',
  'candid',
  'mitigate',
  'prolific',
  'astute',
  'fervent',
  'concise',
  'ardent',
  'veracity',
  'zealous',
];

const STROOP_COLORS = [
  { name: 'RED', hex: '#ba1a1a' },
  { name: 'GREEN', hex: '#2e9e5b' },
  { name: 'ORANGE', hex: '#d97757' },
  { name: 'CHARCOAL', hex: '#201b18' },
] as const;

export function MemoryBoosterPage() {
  const { gameId: rawGameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { memoryScores, updateMemoryScore } = useSpeedMathHistory();

  const gameId: MemoryGameId =
    MEMORY_BOOSTERS.some((g) => g.id === rawGameId)
      ? (rawGameId as MemoryGameId)
      : 'number-memory';
  const meta = MEMORY_BOOSTERS.find((g) => g.id === gameId) ?? MEMORY_BOOSTERS[0];

  return (
    <div className="max-w-4xl mx-auto w-full px-gutter sm:px-gutter-lg py-space-xl flex flex-col gap-space-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/speed-math#memory-booster"
          className="inline-flex items-center gap-space-xs text-primary font-label-lg text-label-lg hover:text-secondary transition-colors group"
        >
          <ArrowLeft
            className="w-5 h-5 transition-transform group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Back to Memory Booster</span>
        </Link>

        <div className="flex flex-wrap gap-1.5">
          {MEMORY_BOOSTERS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => navigate(`/speed-math/memory/${g.id}`)}
              className={cn(
                'px-3 py-1.5 rounded-full font-label-md text-label-md transition-colors cursor-pointer',
                g.id === gameId
                  ? 'bg-primary text-on-primary font-bold'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
              )}
            >
              {g.title}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-surface-container-lowest p-space-lg sm:p-space-xl shadow-sm flex items-center gap-space-md">
        <div className="w-14 h-14 rounded-xl bg-surface-container-low flex items-center justify-center text-primary shrink-0">
          <MemoryIcon name={meta.iconName} className="w-7 h-7" />
        </div>
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">
            {meta.title}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">{meta.description}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-surface-container-low p-space-lg sm:p-space-xl shadow-sm">
        {gameId === 'number-memory' && (
          <NumberMemoryGame
            bestDigits={memoryScores['number-memory']?.digits ?? 0}
            onNewBest={(digits) =>
              updateMemoryScore((prev) => ({
                ...prev,
                'number-memory': { digits, updatedAt: new Date().toISOString() },
              }))
            }
          />
        )}
        {gameId === 'verbal-memory' && (
          <VerbalMemoryGame
            bestScore={memoryScores['verbal-memory']?.score ?? 0}
            onNewBest={(score) =>
              updateMemoryScore((prev) => ({
                ...prev,
                'verbal-memory': { score, updatedAt: new Date().toISOString() },
              }))
            }
          />
        )}
        {gameId === 'visual-memory' && (
          <VisualMemoryGame
            bestLevel={memoryScores['visual-memory']?.level ?? 0}
            onNewBest={(level, grid) =>
              updateMemoryScore((prev) => ({
                ...prev,
                'visual-memory': { level, grid, updatedAt: new Date().toISOString() },
              }))
            }
          />
        )}
        {gameId === 'focus-stroop' && (
          <FocusStroopGame
            bestAvgMs={memoryScores['focus-stroop']?.bestAvgMs ?? null}
            onFinish={(avgMs, accuracy) =>
              updateMemoryScore((prev) => {
                const prevBest = prev['focus-stroop']?.bestAvgMs;
                const nextBest = prevBest ? Math.min(prevBest, avgMs) : avgMs;
                return {
                  ...prev,
                  'focus-stroop': {
                    bestAvgMs: nextBest,
                    accuracy,
                    updatedAt: new Date().toISOString(),
                  },
                };
              })
            }
          />
        )}
        {gameId === 'cross-math' && (
          <CrossMathGame
            solvedTotal={memoryScores['cross-math']?.solved ?? 0}
            onSolved={() =>
              updateMemoryScore((prev) => ({
                ...prev,
                'cross-math': {
                  solved: (prev['cross-math']?.solved ?? 0) + 1,
                  updatedAt: new Date().toISOString(),
                },
              }))
            }
          />
        )}
      </div>
    </div>
  );
}

function NumberMemoryGame({
  bestDigits,
  onNewBest,
}: {
  bestDigits: number;
  onNewBest: (digits: number) => void;
}) {
  const [phase, setPhase] = useState<'idle' | 'show' | 'input' | 'result'>('idle');
  const [digitsCount, setDigitsCount] = useState(4);
  const [target, setTarget] = useState('');
  const [answer, setAnswer] = useState('');
  const [lastPassed, setLastPassed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const startRound = (len: number) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    let seq = '';
    for (let i = 0; i < len; i++) {
      seq += String(i === 0 ? randomInt(1, 9) : randomInt(0, 9));
    }
    setDigitsCount(len);
    setTarget(seq);
    setAnswer('');
    setPhase('show');
    timerRef.current = window.setTimeout(() => {
      setPhase('input');
    }, Math.min(4500, 1200 + len * 350));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = answer.trim() === target;
    setLastPassed(ok);
    if (ok && digitsCount > bestDigits) {
      onNewBest(digitsCount);
    }
    setPhase('result');
  };

  return (
    <div className="flex flex-col items-center text-center gap-space-md">
      <span className="font-label-md text-label-md text-primary uppercase font-bold">
        Best Span: {bestDigits > 0 ? `${bestDigits} Digits` : 'Not set yet'}
      </span>

      {phase === 'idle' && (
        <button
          type="button"
          onClick={() => startRound(4)}
          className="px-space-xl py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer hover:bg-secondary"
        >
          <Play className="w-5 h-5" aria-hidden="true" />
          <span>Start 4-Digit Recall</span>
        </button>
      )}

      {phase === 'show' && (
        <div className="py-6">
          <div className="font-label-md text-label-md text-on-surface-variant mb-2">
            Memorize ({digitsCount} digits)
          </div>
          <div className="font-display text-5xl font-bold tracking-widest text-on-surface">
            {target}
          </div>
        </div>
      )}

      {phase === 'input' && (
        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-3 w-full max-w-xs">
          <label htmlFor="num-mem-input" className="font-label-lg text-label-lg text-on-surface">
            Type the sequence you saw:
          </label>
          <input
            id="num-mem-input"
            autoFocus
            type="text"
            inputMode="numeric"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))}
            className="w-full h-14 rounded-xl bg-surface-container-lowest border border-outline-variant text-center font-metric-num text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold cursor-pointer hover:bg-secondary"
          >
            Submit
          </button>
        </form>
      )}

      {phase === 'result' && (
        <div className="flex flex-col items-center gap-3">
          <div
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-xl font-label-lg font-bold',
              lastPassed ? 'bg-success-container text-success' : 'bg-error-container text-error'
            )}
          >
            {lastPassed ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            <span>
              {lastPassed ? `Matched ${digitsCount} digits!` : `Expected ${target} (got ${answer || 'empty'})`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => startRound(lastPassed ? digitsCount + 1 : 4)}
            className="px-space-lg py-2.5 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold cursor-pointer hover:bg-secondary"
          >
            {lastPassed ? `Next Level (${digitsCount + 1} Digits)` : 'Try Again (4 Digits)'}
          </button>
        </div>
      )}
    </div>
  );
}

function VerbalMemoryGame({
  bestScore,
  onNewBest,
}: {
  bestScore: number;
  onNewBest: (score: number) => void;
}) {
  const [active, setActive] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [currentWord, setCurrentWord] = useState(() => pickRandom(VOCAB_BANK));
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  const nextWord = (updatedSeen: Set<string>) => {
    const showSeen = updatedSeen.size > 0 && Math.random() < 0.45;
    if (showSeen) {
      setCurrentWord(pickRandom([...updatedSeen]));
    } else {
      const unseen = VOCAB_BANK.filter((w) => !updatedSeen.has(w));
      setCurrentWord(unseen.length > 0 ? pickRandom(unseen) : pickRandom(VOCAB_BANK));
    }
  };

  const handleChoice = (claimedSeen: boolean) => {
    const isActuallySeen = seen.has(currentWord);
    const updatedSeen = new Set(seen);
    updatedSeen.add(currentWord);
    setSeen(updatedSeen);

    if (claimedSeen === isActuallySeen) {
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore > bestScore) onNewBest(nextScore);
      nextWord(updatedSeen);
    } else {
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        setActive(false);
      } else {
        nextWord(updatedSeen);
      }
    }
  };

  const start = () => {
    setSeen(new Set());
    setScore(0);
    setLives(3);
    setCurrentWord(pickRandom(VOCAB_BANK));
    setActive(true);
  };

  return (
    <div className="flex flex-col items-center text-center gap-space-md">
      <div className="flex items-center gap-4 font-label-md text-label-md text-on-surface-variant">
        <span>Best: <strong className="text-primary">{bestScore} Words</strong></span>
        {active && (
          <>
            <span>•</span>
            <span>Score: <strong>{score}</strong></span>
            <span>•</span>
            <span>Lives: <strong>{lives}</strong></span>
          </>
        )}
      </div>

      {!active ? (
        <div className="flex flex-col items-center gap-3">
          {lives === 0 && (
            <p className="font-title-lg text-on-surface font-semibold">
              Final Verbal Score: {score} words
            </p>
          )}
          <button
            type="button"
            onClick={start}
            className="px-space-xl py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-secondary"
          >
            <Play className="w-5 h-5" aria-hidden="true" />
            <span>{lives === 0 ? 'Play Again' : 'Start Verbal Drill'}</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-space-md">
          <div className="font-display text-4xl font-bold text-on-surface py-3">{currentWord}</div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleChoice(true)}
              className="px-6 py-3 rounded-xl bg-surface-container-lowest text-on-surface font-label-lg font-bold shadow-sm hover:bg-primary-fixed hover:text-primary cursor-pointer"
            >
              SEEN
            </button>
            <button
              type="button"
              onClick={() => handleChoice(false)}
              className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold shadow-sm hover:bg-secondary cursor-pointer"
            >
              NEW
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function VisualMemoryGame({
  bestLevel,
  onNewBest,
}: {
  bestLevel: number;
  onNewBest: (level: number, grid: string) => void;
}) {
  const [level, setLevel] = useState(1);
  const [phase, setPhase] = useState<'idle' | 'show' | 'play' | 'done'>('idle');
  const [targets, setTargets] = useState<number[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [failed, setFailed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const gridSize = level <= 2 ? 3 : level <= 5 ? 4 : 5;
  const totalCells = gridSize * gridSize;
  const targetCount = Math.min(totalCells - 1, level + 2);

  const startLevel = (nextLvl: number) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    const g = nextLvl <= 2 ? 3 : nextLvl <= 5 ? 4 : 5;
    const cells = Array.from({ length: g * g }, (_, i) => i);
    const chosen = shuffleArray(cells).slice(0, Math.min(g * g - 1, nextLvl + 2));
    setLevel(nextLvl);
    setTargets(chosen);
    setPicked([]);
    setFailed(false);
    setPhase('show');
    timerRef.current = window.setTimeout(() => setPhase('play'), 1300);
  };

  const handleCellClick = (idx: number) => {
    if (phase !== 'play' || picked.includes(idx)) return;
    if (!targets.includes(idx)) {
      setFailed(true);
      setPhase('done');
      return;
    }
    const nextPicked = [...picked, idx];
    setPicked(nextPicked);
    if (nextPicked.length === targets.length) {
      if (level > bestLevel) {
        onNewBest(level, `${gridSize}×${gridSize}`);
      }
      setPhase('done');
    }
  };

  return (
    <div className="flex flex-col items-center gap-space-md text-center">
      <div className="font-label-md text-label-md text-on-surface-variant">
        Best Level: <strong className="text-primary">{bestLevel > 0 ? `Level ${bestLevel}` : 'Not set'}</strong>
        {phase !== 'idle' && <> • Current: Level {level} ({gridSize}×{gridSize})</>}
      </div>

      {phase === 'idle' ? (
        <button
          type="button"
          onClick={() => startLevel(1)}
          className="px-space-xl py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-secondary"
        >
          <Play className="w-5 h-5" aria-hidden="true" />
          <span>Start Visual Grid</span>
        </button>
      ) : (
        <>
          <div
            className="grid gap-2 w-full max-w-[260px]"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: totalCells }, (_, idx) => {
              const isTarget = targets.includes(idx);
              const isPicked = picked.includes(idx);
              const lit = (phase === 'show' && isTarget) || isPicked;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={phase !== 'play'}
                  onClick={() => handleCellClick(idx)}
                  aria-label={`Grid cell ${idx + 1}`}
                  className={cn(
                    'aspect-square rounded-xl transition-all cursor-pointer shadow-xs',
                    lit
                      ? 'bg-primary-container'
                      : 'bg-surface-container-lowest hover:bg-surface-container'
                  )}
                />
              );
            })}
          </div>

          {phase === 'done' && (
            <div className="flex flex-col items-center gap-2">
              <p className="font-label-lg font-bold text-on-surface">
                {failed
                  ? `Missed pattern on Level ${level}`
                  : `Level ${level} cleared (${targetCount} tiles)!`}
              </p>
              <button
                type="button"
                onClick={() => startLevel(failed ? 1 : level + 1)}
                className="px-space-lg py-2.5 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold cursor-pointer hover:bg-secondary"
              >
                {failed ? 'Restart Level 1' : `Continue to Level ${level + 1}`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FocusStroopGame({
  bestAvgMs,
  onFinish,
}: {
  bestAvgMs: number | null;
  onFinish: (avgMs: number, accuracy: number) => void;
}) {
  const TOTAL_TRIALS = 8;
  const [running, setRunning] = useState(false);
  const [trial, setTrial] = useState(0);
  const [wordText, setWordText] = useState<(typeof STROOP_COLORS)[number]['name']>(
    STROOP_COLORS[0].name
  );
  const [inkColor, setInkColor] = useState<(typeof STROOP_COLORS)[number]>(STROOP_COLORS[1]);
  const [latencies, setLatencies] = useState<number[]>([]);
  const [correct, setCorrect] = useState(0);
  const [summary, setSummary] = useState<{ avgMs: number; acc: number } | null>(null);
  const shownAtRef = useRef<number>(Date.now());

  const rollPrompt = () => {
    const word = pickRandom(STROOP_COLORS);
    const ink = pickRandom(STROOP_COLORS);
    setWordText(word.name);
    setInkColor(ink);
    shownAtRef.current = Date.now();
  };

  const start = () => {
    setTrial(0);
    setLatencies([]);
    setCorrect(0);
    setSummary(null);
    setRunning(true);
    rollPrompt();
  };

  const handlePick = (chosenName: string) => {
    const dt = Math.max(80, Date.now() - shownAtRef.current);
    const nextLatencies = [...latencies, dt];
    const nextCorrect = chosenName === inkColor.name ? correct + 1 : correct;
    const nextTrial = trial + 1;

    setLatencies(nextLatencies);
    setCorrect(nextCorrect);

    if (nextTrial >= TOTAL_TRIALS) {
      const avgMs = Math.round(nextLatencies.reduce((a, b) => a + b, 0) / nextLatencies.length);
      const acc = Math.round((nextCorrect / TOTAL_TRIALS) * 100);
      setSummary({ avgMs, acc });
      setRunning(false);
      onFinish(avgMs, acc);
    } else {
      setTrial(nextTrial);
      rollPrompt();
    }
  };

  return (
    <div className="flex flex-col items-center gap-space-md text-center">
      <div className="font-label-md text-label-md text-on-surface-variant">
        Best Avg Latency:{' '}
        <strong className="text-secondary">{bestAvgMs ? `${bestAvgMs} ms` : 'Not set'}</strong>
      </div>

      {!running ? (
        <div className="flex flex-col items-center gap-3">
          {summary && (
            <p className="font-title-lg text-on-surface font-semibold">
              Result: {summary.avgMs} ms avg • {summary.acc}% accuracy
            </p>
          )}
          <button
            type="button"
            onClick={start}
            className="px-space-xl py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-secondary"
          >
            <Play className="w-5 h-5" aria-hidden="true" />
            <span>{summary ? 'Run Again' : 'Start Stroop Focus'}</span>
          </button>
        </div>
      ) : (
        <>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Trial {trial + 1} / {TOTAL_TRIALS} — Select the <strong>INK COLOR</strong>, ignore the word text:
          </p>
          <div
            className="font-display text-5xl font-bold py-4 select-none"
            style={{ color: inkColor.hex }}
          >
            {wordText}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-md">
            {STROOP_COLORS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => handlePick(c.name)}
                className="py-3 rounded-xl bg-surface-container-lowest hover:bg-surface-container font-label-lg font-bold text-on-surface shadow-sm cursor-pointer"
              >
                {c.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function CrossMathGame({
  solvedTotal,
  onSolved,
}: {
  solvedTotal: number;
  onSolved: () => void;
}) {
  const createPuzzle = () => {
    const a = randomInt(3, 18);
    const b = randomInt(3, 18);
    const c = randomInt(2, 14);
    return {
      a,
      b,
      c,
      rowSum: a + b,
      colSum: a + c,
    };
  };

  const [puzzle, setPuzzle] = useState(createPuzzle);
  const [guessA, setGuessA] = useState('');
  const [guessB, setGuessB] = useState('');
  const [guessC, setGuessC] = useState('');
  const [status, setStatus] = useState<'idle' | 'solved' | 'wrong'>('idle');

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const na = Number(guessA);
    const nb = Number(guessB);
    const nc = Number(guessC);
    if (na + nb === puzzle.rowSum && na + nc === puzzle.colSum && na > 0 && nb > 0 && nc > 0) {
      setStatus('solved');
      onSolved();
    } else {
      setStatus('wrong');
    }
  };

  const nextPuzzle = () => {
    setPuzzle(createPuzzle());
    setGuessA('');
    setGuessB('');
    setGuessC('');
    setStatus('idle');
  };

  return (
    <form onSubmit={check} className="flex flex-col items-center gap-space-md text-center">
      <div className="font-label-md text-label-md text-on-surface-variant">
        Cross Puzzles Solved: <strong className="text-primary">{solvedTotal}</strong>
      </div>

      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Fill positive integers for A, B, C satisfying both interlocking equations:
      </p>

      <div className="grid grid-cols-5 gap-2 items-center max-w-sm bg-surface-container-lowest p-space-lg rounded-xl shadow-xs">
        <input
          aria-label="Value A"
          type="number"
          min={1}
          value={guessA}
          onChange={(e) => setGuessA(e.target.value)}
          placeholder="A"
          className="h-12 rounded-lg bg-surface-container-low text-center font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
        />
        <span className="font-bold text-lg">+</span>
        <input
          aria-label="Value B"
          type="number"
          min={1}
          value={guessB}
          onChange={(e) => setGuessB(e.target.value)}
          placeholder="B"
          className="h-12 rounded-lg bg-surface-container-low text-center font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
        />
        <span className="font-bold text-lg">=</span>
        <span className="font-metric-num text-xl font-bold text-primary">{puzzle.rowSum}</span>

        <span className="font-bold text-lg">+</span>
        <span />
        <span />
        <span />
        <span />

        <input
          aria-label="Value C"
          type="number"
          min={1}
          value={guessC}
          onChange={(e) => setGuessC(e.target.value)}
          placeholder="C"
          className="h-12 rounded-lg bg-surface-container-low text-center font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
        />
        <span />
        <span />
        <span />
        <span />

        <span className="font-bold text-lg">=</span>
        <span />
        <span />
        <span />
        <span />

        <span className="font-metric-num text-xl font-bold text-primary">{puzzle.colSum}</span>
        <span />
        <span />
        <span />
        <span />
      </div>

      {status === 'solved' && (
        <div className="text-success font-label-lg font-bold">
          Interlocking solution verified!
        </div>
      )}
      {status === 'wrong' && (
        <div className="text-error font-label-lg font-bold">
          Check sums: A + B must equal {puzzle.rowSum} and A + C must equal {puzzle.colSum}.
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-primary-container text-on-primary font-label-lg font-bold cursor-pointer hover:bg-secondary"
        >
          Verify Solution
        </button>
        <button
          type="button"
          onClick={nextPuzzle}
          className="px-5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-label-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-surface-container"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>New Puzzle</span>
        </button>
      </div>
    </form>
  );
}
