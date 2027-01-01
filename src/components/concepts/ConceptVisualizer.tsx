import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Plus, Minus, Eye } from 'lucide-react';
import { Button } from '../ui/Button';

interface ConceptVisualizerProps {
  conceptId: string;
}

const StepControls: React.FC<{
  step: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  caption: string;
}> = ({ step, total, onPrev, onNext, onReset, caption }) => (
  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-border-subtle pt-3">
    <p className="text-xs font-mono text-secondary leading-relaxed">{caption}</p>
    <div className="flex shrink-0 items-center gap-1.5">
      <Button variant="ghost" size="sm" onClick={onReset} title="Reset" aria-label="Reset visualization">
        <RotateCcw className="h-3.5 w-3.5" />
      </Button>
      <Button variant="secondary" size="sm" onClick={onPrev} disabled={step <= 0} aria-label="Previous step">
        <ChevronLeft className="h-3.5 w-3.5" />
      </Button>
      <span className="min-w-[42px] text-center font-mono text-[11px] text-muted">
        {step + 1}/{total}
      </span>
      <Button variant="primary" size="sm" onClick={onNext} disabled={step >= total - 1} aria-label="Next step">
        <ChevronRight className="h-3.5 w-3.5" />
      </Button>
    </div>
  </div>
);

/* 1. Big-O Growth Comparison */
const BigOVisualizer: React.FC = () => {
  const [n, setN] = useState(16);
  const items = [
    { label: 'O(1)', ops: 1, color: '#22C55E', desc: 'Constant' },
    { label: 'O(log n)', ops: Math.max(1, Math.round(Math.log2(n))), color: '#3B82F6', desc: 'Logarithmic' },
    { label: 'O(n)', ops: n, color: '#F59E0B', desc: 'Linear' },
    { label: 'O(n log n)', ops: Math.round(n * Math.log2(n)), color: '#FF7043', desc: 'Linearithmic' },
    { label: 'O(n²)', ops: n * n, color: '#E53935', desc: 'Quadratic' },
  ];
  const maxOps = n * n;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="text-secondary">
          Input size <strong className="text-foreground">n = {n}</strong>
        </span>
        <input
          type="range"
          min={4}
          max={64}
          step={4}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="w-40 accent-[#E53935] cursor-pointer"
          aria-label="Adjust input size n"
        />
      </div>
      <div className="space-y-2.5">
        {items.map((item) => {
          const pct = Math.max(3, Math.round((item.ops / maxOps) * 100));
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="font-semibold text-foreground">
                  {item.label} <span className="font-normal text-muted">({item.desc})</span>
                </span>
                <span style={{ color: item.color }}>{item.ops.toLocaleString()} ops</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-deep border border-border-subtle">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 2. Arrays & Prefix Sums */
const PrefixSumVisualizer: React.FC = () => {
  const nums = [2, 4, 1, 7, 3, 5];
  const prefix = [0, 2, 6, 7, 14, 17, 22];
  const [range, setRange] = useState<[number, number]>([1, 4]);
  const [l, r] = range;
  const sum = prefix[r + 1] - prefix[l];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted font-mono">Select Range [L, R]:</span>
        {([[0, 2], [1, 4], [2, 5], [0, 5]] as [number, number][]).map(([a, b]) => (
          <button
            key={`${a}-${b}`}
            type="button"
            onClick={() => setRange([a, b])}
            className={`rounded-md border px-2 py-1 font-mono text-[11px] cursor-pointer ${
              l === a && r === b
                ? 'border-primary bg-primary-muted text-primary-bright'
                : 'border-border bg-deep text-secondary hover:bg-hover'
            }`}
          >
            [{a}, {b}]
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted">nums[]</div>
        <div className="grid grid-cols-6 gap-1.5">
          {nums.map((val, i) => {
            const active = i >= l && i <= r;
            return (
              <div
                key={i}
                className={`rounded-lg border p-2 text-center font-mono transition-all ${
                  active
                    ? 'border-primary bg-primary-muted text-foreground scale-[1.03]'
                    : 'border-border bg-deep text-muted'
                }`}
              >
                <div className="text-[10px] text-muted">[{i}]</div>
                <div className="text-sm font-bold">{val}</div>
              </div>
            );
          })}
        </div>

        <div className="font-mono text-[10px] uppercase tracking-wider text-muted pt-1">prefix[]</div>
        <div className="grid grid-cols-7 gap-1">
          {prefix.map((val, i) => {
            const isEnd = i === r + 1;
            const isStart = i === l;
            return (
              <div
                key={i}
                className={`rounded-lg border py-1.5 text-center font-mono text-xs transition-all ${
                  isEnd
                    ? 'border-success bg-[var(--color-success-muted)] text-success font-bold'
                    : isStart
                    ? 'border-warning bg-[var(--color-warning-muted)] text-warning font-bold'
                    : 'border-border bg-deep text-secondary'
                }`}
              >
                <div className="text-[9px] text-muted">P[{i}]</div>
                <div>{val}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-border-subtle bg-deep px-3 py-2 font-mono text-xs text-foreground">
        sum({l}, {r}) = <span className="text-success font-bold">P[{r + 1}] ({prefix[r + 1]})</span> −{' '}
        <span className="text-warning font-bold">P[{l}] ({prefix[l]})</span> ={' '}
        <span className="text-primary-bright font-bold">{sum}</span> in O(1)
      </div>
    </div>
  );
};

/* 3. Hash Map Bucket Lookup */
const HashMapVisualizer: React.FC = () => {
  const entries = [
    { key: 2, val: 'idx 0', bucket: 2 },
    { key: 7, val: 'idx 1', bucket: 2 },
    { key: 11, val: 'idx 2', bucket: 1 },
    { key: 15, val: 'idx 3', bucket: 0 },
  ];
  const [step, setStep] = useState(0);
  const visible = entries.slice(0, step + 1);
  const current = entries[step];

  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {[0, 1, 2, 3, 4].map((b) => {
          const bucketItems = visible.filter((e) => e.bucket === b);
          const isTarget = current.bucket === b;
          return (
            <div
              key={b}
              className={`rounded-lg border p-2 min-h-[82px] transition-all ${
                isTarget ? 'border-primary bg-primary-muted/50' : 'border-border bg-deep'
              }`}
            >
              <div className="font-mono text-[10px] text-muted mb-1">Bucket {b}</div>
              <div className="space-y-1">
                {bucketItems.map((item) => (
                  <div
                    key={item.key}
                    className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] text-foreground"
                  >
                    {item.key}→{item.val}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <StepControls
        step={step}
        total={entries.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(entries.length - 1, s + 1))}
        onReset={() => setStep(0)}
        caption={`hash(${current.key}) = ${current.key} % 5 → Bucket ${current.bucket} (${current.key === 7 ? 'collision chained! O(1) lookup' : 'stored in O(1)'})`}
      />
    </div>
  );
};

/* 4. Two Pointers */
const TwoPointersVisualizer: React.FC = () => {
  const nums = [1, 3, 4, 6, 8, 11];
  const steps = [
    { l: 0, r: 5, note: '1 + 11 = 12 > 10 → move R left' },
    { l: 0, r: 4, note: '1 + 8 = 9 < 10 → move L right' },
    { l: 1, r: 4, note: '3 + 8 = 11 > 10 → move R left' },
    { l: 1, r: 3, note: '3 + 6 = 9 < 10 → move L right' },
    { l: 2, r: 3, note: '4 + 6 = 10 == target! FOUND!' },
  ];
  const [step, setStep] = useState(0);
  const cur = steps[step];
  const found = nums[cur.l] + nums[cur.r] === 10;

  return (
    <div>
      <div className="mb-2 font-mono text-xs text-muted">Target sum: <strong className="text-primary-bright">10</strong></div>
      <div className="grid grid-cols-6 gap-2">
        {nums.map((v, i) => {
          const isL = i === cur.l;
          const isR = i === cur.r;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="h-4 font-mono text-[10px] font-bold">
                {isL && <span className="text-info">L ↓</span>}
                {isR && <span className="text-primary-bright">R ↓</span>}
              </div>
              <div
                className={`w-full rounded-lg border py-2.5 text-center font-mono text-sm font-bold transition-all ${
                  (isL || isR) && found
                    ? 'border-success bg-[var(--color-success-muted)] text-success scale-105'
                    : isL
                    ? 'border-info bg-[var(--color-info-muted)] text-foreground'
                    : isR
                    ? 'border-primary bg-primary-muted text-foreground'
                    : 'border-border bg-deep text-muted'
                }`}
              >
                {v}
              </div>
            </div>
          );
        })}
      </div>
      <StepControls
        step={step}
        total={steps.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
        onReset={() => setStep(0)}
        caption={cur.note}
      />
    </div>
  );
};

/* 5. Sliding Window */
const SlidingWindowVisualizer: React.FC = () => {
  const nums = [2, 1, 5, 1, 3, 2];
  const k = 3;
  const maxStep = nums.length - k;
  const [step, setStep] = useState(0);
  const windowSum = nums.slice(step, step + k).reduce((a, b) => a + b, 0);
  const bestSoFar = Math.max(
    ...Array.from({ length: step + 1 }, (_, i) =>
      nums.slice(i, i + k).reduce((a, b) => a + b, 0),
    ),
  );

  return (
    <div>
      <div className="mb-2 flex justify-between font-mono text-xs">
        <span className="text-muted">Window size k = {k}</span>
        <span className="text-foreground">
          Sum: <strong className="text-primary-bright">{windowSum}</strong> · Best:{' '}
          <strong className="text-success">{bestSoFar}</strong>
        </span>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {nums.map((v, i) => {
          const inWin = i >= step && i < step + k;
          return (
            <div
              key={i}
              className={`rounded-lg border py-3 text-center font-mono text-sm font-bold transition-all ${
                inWin
                  ? 'border-primary bg-primary-muted text-foreground ring-1 ring-primary/40 scale-[1.03]'
                  : 'border-border bg-deep text-muted opacity-60'
              }`}
            >
              {v}
            </div>
          );
        })}
      </div>
      <StepControls
        step={step}
        total={maxStep + 1}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(maxStep, s + 1))}
        onReset={() => setStep(0)}
        caption={
          step === 0
            ? `Initial window [${nums.slice(0, k).join(', ')}] = ${windowSum}`
            : `Drop ${nums[step - 1]}, add ${nums[step + k - 1]} → sum = ${windowSum}`
        }
      />
    </div>
  );
};

/* 6. Binary Search */
const BinarySearchVisualizer: React.FC = () => {
  const nums = [2, 5, 8, 12, 16, 23, 38, 56];
  const steps = [
    { low: 0, mid: 3, high: 7, note: 'mid=3 (12 < 23) → discard left half, low = 4' },
    { low: 4, mid: 5, high: 7, note: 'mid=5 (23 == 23) → FOUND in just 2 steps!' },
  ];
  const [step, setStep] = useState(0);
  const cur = steps[step];
  const found = nums[cur.mid] === 23;

  return (
    <div>
      <div className="mb-2 font-mono text-xs text-muted">Target: <strong className="text-primary-bright">23</strong></div>
      <div className="grid grid-cols-8 gap-1.5">
        {nums.map((v, i) => {
          const eliminated = i < cur.low || i > cur.high;
          const isMid = i === cur.mid;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="h-3.5 font-mono text-[9px] font-bold">
                {isMid && <span className={found ? 'text-success' : 'text-primary-bright'}>MID</span>}
              </div>
              <div
                className={`w-full rounded-lg border py-2 text-center font-mono text-xs font-bold transition-all ${
                  isMid && found
                    ? 'border-success bg-[var(--color-success-muted)] text-success scale-105'
                    : isMid
                    ? 'border-primary bg-primary-muted text-foreground'
                    : eliminated
                    ? 'border-border-subtle bg-deep/40 text-muted/40 line-through'
                    : 'border-border bg-deep text-secondary'
                }`}
              >
                {v}
              </div>
              <div className="font-mono text-[9px] text-muted">{i}</div>
            </div>
          );
        })}
      </div>
      <StepControls
        step={step}
        total={steps.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
        onReset={() => setStep(0)}
        caption={cur.note}
      />
    </div>
  );
};

/* 7. Stack (LIFO) Interactive */
const StackVisualizer: React.FC = () => {
  const [stack, setStack] = useState<string[]>(['(', '{']);
  const tokens = ['(', '{', '[', ']', '}', ')'];
  const [nextIdx, setNextIdx] = useState(2);

  const push = () => {
    const token = tokens[nextIdx % tokens.length];
    setStack((s) => [...s.slice(-4), token]);
    setNextIdx((i) => i + 1);
  };
  const pop = () => setStack((s) => s.slice(0, -1));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button variant="primary" size="sm" onClick={push} leftIcon={<Plus className="h-3.5 w-3.5" />}>
          Push "{tokens[nextIdx % tokens.length]}"
        </Button>
        <Button variant="secondary" size="sm" onClick={pop} disabled={stack.length === 0} leftIcon={<Minus className="h-3.5 w-3.5" />}>
          Pop Top
        </Button>
      </div>
      <div className="flex min-h-[56px] items-center gap-2 rounded-lg border border-border bg-deep p-3 overflow-x-auto">
        <span className="font-mono text-[10px] uppercase text-muted mr-1">Bottom →</span>
        {stack.length === 0 ? (
          <span className="font-mono text-xs text-muted">Empty Stack</span>
        ) : (
          stack.map((item, idx) => (
            <div
              key={`${idx}-${item}`}
              className={`rounded-md border px-3 py-1.5 font-mono text-sm font-bold ${
                idx === stack.length - 1
                  ? 'border-primary bg-primary-muted text-primary-bright'
                  : 'border-border bg-card text-foreground'
              }`}
            >
              {item}
            </div>
          ))
        )}
        {stack.length > 0 && (
          <span className="font-mono text-[10px] uppercase text-primary-bright ml-1">← TOP (LIFO)</span>
        )}
      </div>
    </div>
  );
};

/* 8. Linked List Pointer Reversal */
const LinkedListVisualizer: React.FC = () => {
  const nodes = [1, 2, 3, 4];
  const [step, setStep] = useState(0);
  const descriptions = [
    'Initial list: 1 → 2 → 3 → 4 → null',
    'Reverse node 1: null ← 1   2 → 3 → 4 → null',
    'Reverse node 2: null ← 1 ← 2   3 → 4 → null',
    'Reverse node 3: null ← 1 ← 2 ← 3   4 → null',
    'Done! New head = 4: 4 → 3 → 2 → 1 → null',
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-border bg-deep p-4">
        <span className="font-mono text-[10px] text-muted">null</span>
        {nodes.map((val, idx) => {
          const reversed = idx < step;
          const current = idx === step;
          return (
            <React.Fragment key={val}>
              <span className={`font-mono text-sm font-bold ${reversed ? 'text-success' : 'text-muted'}`}>
                {reversed ? '←' : idx === 0 ? '·' : '→'}
              </span>
              <div
                className={`rounded-lg border px-3.5 py-2 font-mono text-sm font-bold transition-all ${
                  current
                    ? 'border-primary bg-primary-muted text-primary-bright scale-105'
                    : reversed
                    ? 'border-success bg-[var(--color-success-muted)] text-success'
                    : 'border-border bg-card text-foreground'
                }`}
              >
                {val}
              </div>
            </React.Fragment>
          );
        })}
        <span className="font-mono text-sm text-muted">→ null</span>
      </div>
      <StepControls
        step={step}
        total={descriptions.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(descriptions.length - 1, s + 1))}
        onReset={() => setStep(0)}
        caption={descriptions[step]}
      />
    </div>
  );
};

/* 9. Recursion Call Tree */
const RecursionVisualizer: React.FC = () => {
  const [step, setStep] = useState(0);
  const paths = [
    { active: ['root'], caption: 'Start with empty path [] — record subset []' },
    { active: ['root', '1'], caption: 'Choose 1 → path [1] — record [1]' },
    { active: ['root', '1', '12'], caption: 'Choose 2 → path [1, 2] — record [1, 2], then backtrack!' },
    { active: ['root', '2'], caption: 'Skip 1, choose 2 → path [2] — record [2]. Complete!' },
  ];
  const active = new Set(paths[step].active);
  const nodeCls = (id: string) =>
    `rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-all ${
      active.has(id)
        ? 'border-primary bg-primary-muted text-foreground scale-105'
        : 'border-border bg-deep text-muted opacity-55'
    }`;

  return (
    <div>
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-deep p-4">
        <div className={nodeCls('root')}>[]</div>
        <div className="flex gap-8">
          <div className="flex flex-col items-center gap-3">
            <div className={nodeCls('1')}>[1]</div>
            <div className={nodeCls('12')}>[1, 2]</div>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className={nodeCls('2')}>[2]</div>
          </div>
        </div>
      </div>
      <StepControls
        step={step}
        total={paths.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(paths.length - 1, s + 1))}
        onReset={() => setStep(0)}
        caption={paths[step].caption}
      />
    </div>
  );
};

/* 10. Dynamic Programming Table */
const DpTableVisualizer: React.FC = () => {
  const dp = [1, 1, 2, 3, 5, 8];
  const [step, setStep] = useState(2);

  return (
    <div>
      <div className="grid grid-cols-6 gap-1.5">
        {dp.map((val, i) => {
          const filled = i <= step;
          const isCur = i === step;
          const isSrc = i === step - 1 || i === step - 2;
          return (
            <div
              key={i}
              className={`rounded-lg border p-2 text-center font-mono transition-all ${
                isCur
                  ? 'border-primary bg-primary-muted text-primary-bright scale-105'
                  : isSrc && step >= 2
                  ? 'border-warning bg-[var(--color-warning-muted)] text-warning'
                  : filled
                  ? 'border-success/60 bg-[var(--color-success-muted)] text-foreground'
                  : 'border-border bg-deep text-muted/40'
              }`}
            >
              <div className="text-[10px] text-muted">dp[{i}]</div>
              <div className="text-sm font-bold">{filled ? val : '?'}</div>
            </div>
          );
        })}
      </div>
      <StepControls
        step={step}
        total={dp.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(dp.length - 1, s + 1))}
        onReset={() => setStep(2)}
        caption={
          step < 2
            ? `Base case: dp[${step}] = 1`
            : `dp[${step}] = dp[${step - 1}] (${dp[step - 1]}) + dp[${step - 2}] (${dp[step - 2]}) = ${dp[step]}`
        }
      />
    </div>
  );
};

/* 11. Graph BFS / DFS */
const GraphVisualizer: React.FC = () => {
  const [mode, setMode] = useState<'bfs' | 'dfs'>('bfs');
  const order = mode === 'bfs' ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['A', 'B', 'D', 'F', 'E', 'C'];
  const [step, setStep] = useState(0);
  const visited = new Set(order.slice(0, step + 1));
  const current = order[step];

  const pos: Record<string, { x: number; y: number }> = {
    A: { x: 160, y: 24 },
    B: { x: 85, y: 74 },
    C: { x: 235, y: 74 },
    D: { x: 55, y: 128 },
    E: { x: 265, y: 128 },
    F: { x: 160, y: 146 },
  };
  const edges: [string, string][] = [
    ['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F'],
  ];

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        {(['bfs', 'dfs'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setStep(0); }}
            className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase cursor-pointer ${
              mode === m
                ? 'border-primary bg-primary-muted text-primary-bright'
                : 'border-border bg-deep text-secondary hover:bg-hover'
            }`}
          >
            {m} {m === 'bfs' ? '(Queue)' : '(Stack)'}
          </button>
        ))}
      </div>
      <div className="flex justify-center rounded-lg border border-border bg-deep p-2">
        <svg viewBox="0 0 320 172" className="w-full max-w-[340px] h-auto">
          {edges.map(([u, v]) => (
            <line
              key={`${u}-${v}`}
              x1={pos[u].x}
              y1={pos[u].y}
              x2={pos[v].x}
              y2={pos[v].y}
              stroke="var(--color-border)"
              strokeWidth="2"
            />
          ))}
          {Object.entries(pos).map(([id, p]) => {
            const isCur = id === current;
            const isVis = visited.has(id);
            return (
              <g key={id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="17"
                  fill={isCur ? '#E53935' : isVis ? 'rgba(34,197,94,0.22)' : 'var(--color-bg-card)'}
                  stroke={isCur ? '#FF5252' : isVis ? '#22C55E' : 'var(--color-border)'}
                  strokeWidth="2"
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  fill={isCur ? '#FFFFFF' : 'var(--color-text-primary)'}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <StepControls
        step={step}
        total={order.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(order.length - 1, s + 1))}
        onReset={() => setStep(0)}
        caption={`${mode.toUpperCase()} visit order: ${order.slice(0, step + 1).join(' → ')}`}
      />
    </div>
  );
};

/* 12. Greedy Interval Scheduling */
const GreedyVisualizer: React.FC = () => {
  const intervals = [
    { id: 0, start: 1, end: 3, picked: true },
    { id: 1, start: 2, end: 5, picked: false },
    { id: 2, start: 4, end: 7, picked: true },
    { id: 3, start: 6, end: 9, picked: false },
    { id: 4, start: 8, end: 10, picked: true },
  ];
  const [step, setStep] = useState(0);
  const current = intervals[step];

  return (
    <div>
      <div className="space-y-2 rounded-lg border border-border bg-deep p-3">
        {intervals.map((iv, idx) => {
          const decided = idx <= step;
          const isCur = idx === step;
          const leftPct = (iv.start / 11) * 100;
          const widthPct = ((iv.end - iv.start) / 11) * 100;
          return (
            <div key={iv.id} className="relative h-6 rounded bg-card/60">
              <div
                className={`absolute top-0.5 bottom-0.5 flex items-center justify-center rounded font-mono text-[10px] font-bold transition-all ${
                  decided && iv.picked
                    ? 'bg-success text-white'
                    : decided && !iv.picked
                    ? 'bg-danger/30 text-danger line-through border border-danger/40'
                    : 'bg-elevated text-secondary border border-border'
                } ${isCur ? 'ring-2 ring-primary' : ''}`}
                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
              >
                [{iv.start},{iv.end}]
              </div>
            </div>
          );
        })}
      </div>
      <StepControls
        step={step}
        total={intervals.length}
        onPrev={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(intervals.length - 1, s + 1))}
        onReset={() => setStep(0)}
        caption={
          current.picked
            ? `PICK [${current.start}, ${current.end}] — earliest finish time without overlap!`
            : `SKIP [${current.start}, ${current.end}] — overlaps previously chosen interval`
        }
      />
    </div>
  );
};

export const ConceptVisualizer: React.FC<ConceptVisualizerProps> = ({ conceptId }) => {
  // Reset internal child state when switching concepts via React key
  const [renderKey, setRenderKey] = useState(conceptId);
  useEffect(() => {
    setRenderKey(conceptId);
  }, [conceptId]);

  const content = (() => {
    switch (conceptId) {
      case 'big-o-notation':
        return <BigOVisualizer />;
      case 'arrays-and-strings':
        return <PrefixSumVisualizer />;
      case 'hash-maps-and-sets':
        return <HashMapVisualizer />;
      case 'two-pointers-technique':
        return <TwoPointersVisualizer />;
      case 'sliding-window':
        return <SlidingWindowVisualizer />;
      case 'binary-search':
        return <BinarySearchVisualizer />;
      case 'stacks-and-queues':
        return <StackVisualizer />;
      case 'linked-lists-basics':
        return <LinkedListVisualizer />;
      case 'recursion-and-backtracking':
        return <RecursionVisualizer />;
      case 'dynamic-programming-intro':
        return <DpTableVisualizer />;
      case 'graphs-bfs-dfs':
        return <GraphVisualizer />;
      case 'greedy-algorithms':
        return <GreedyVisualizer />;
      default:
        return null;
    }
  })();

  if (!content) return null;

  return (
    <div
      key={renderKey}
      className="rounded-xl border border-primary/30 bg-elevated/80 p-4 space-y-3"
    >
      <div className="flex items-center justify-between">
        <h4 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary-bright uppercase font-mono">
          <Eye className="h-3.5 w-3.5" />
          Interactive Visualization
        </h4>
        <span className="rounded-full border border-border bg-deep px-2 py-0.5 font-mono text-[10px] text-muted">
          Step-by-Step
        </span>
      </div>
      {content}
    </div>
  );
};
