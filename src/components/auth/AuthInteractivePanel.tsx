import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Route,
  Eye,
  Cpu,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import { PROBLEMS } from '../../data/problems';
import { CONCEPTS } from '../../data/concepts';
import { LEARNING_PATHS } from '../../data/learningPaths';

interface Capability {
  num: string;
  label: string;
  title: string;
  description: string;
  metric: string;
  highlight: string;
  icon: React.FC<{ className?: string }>;
}

const CAPABILITIES: Capability[] = [
  {
    num: '01',
    label: 'ROADMAP',
    title: 'Structured Learning Paths',
    description:
      'Progress smoothly from Big-O foundations to advanced DP and graphs through curated, milestone-tracked tracks.',
    metric: '4 Curated Tracks',
    highlight: 'Beginner → Pro',
    icon: Route,
  },
  {
    num: '02',
    label: 'VISUALIZE',
    title: 'Interactive Concept Studio',
    description:
      'Grasp tough algorithms immediately with step-by-step visualizers, worked examples, and GeeksforGeeks & CP-Algorithms links.',
    metric: '12 Visualizers',
    highlight: 'Step-by-Step',
    icon: Eye,
  },
  {
    num: '03',
    label: 'EXECUTE',
    title: 'Real Multi-Language Arena',
    description:
      'Test JavaScript in a sandboxed Web Worker and compile C++ 20 (GCC 14) & Python 3.12 live via Judge0 CE right from your browser.',
    metric: '3 Live Engines',
    highlight: 'JS · PY · C++ 20',
    icon: Cpu,
  },
  {
    num: '04',
    label: 'COMPETE',
    title: 'Secure Progress & Rankings',
    description:
      'Every account starts at zero with private Firebase Auth & strict Firestore isolation — real XP, streaks, badges, and leaderboard.',
    metric: '100% Real Data',
    highlight: 'Cloud Isolated',
    icon: ShieldCheck,
  },
];

const QUICK_STATS = [
  { value: String(LEARNING_PATHS.length), label: 'Paths' },
  { value: String(CONCEPTS.length), label: 'Visualizers' },
  { value: String(PROBLEMS.length), label: 'Problems' },
  { value: 'GCC 14', label: 'Live Engine' },
];

export const AuthInteractivePanel: React.FC = () => {
  const containerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetMouse = useRef({ x: 340, y: 280, active: false });
  const smoothMouse = useRef({ x: 340, y: 280 });

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Gentle auto-advance through the 4 capabilities (pauses on hover)
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CAPABILITIES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused]);

  // Interactive silk wave & cursor glow background canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let rafId = 0;
    let time = 0;

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      smoothMouse.current.x += (targetMouse.current.x - smoothMouse.current.x) * 0.1;
      smoothMouse.current.y += (targetMouse.current.y - smoothMouse.current.y) * 0.1;
      const { x, y } = smoothMouse.current;

      // Flowing luxury crimson wave lines bending toward cursor
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const baseY = height * (0.28 + w * 0.24);
        for (let px = 0; px <= width; px += 12) {
          const distToMouse = Math.abs(px - x);
          const pull = targetMouse.current.active
            ? Math.max(0, 1 - distToMouse / 220) * ((y - baseY) * 0.18)
            : 0;
          const py =
            baseY +
            Math.sin(px * 0.008 + time + w * 1.4) * (20 + w * 6) +
            Math.cos(px * 0.004 - time * 0.8) * 12 +
            pull;
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle =
          w === 1 ? 'rgba(229, 57, 53, 0.22)' : 'rgba(255, 82, 82, 0.09)';
        ctx.lineWidth = w === 1 ? 1.5 : 1;
        ctx.stroke();
      }

      // Soft mouse spotlight glow
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 290);
      glow.addColorStop(0, 'rgba(229, 57, 53, 0.2)');
      glow.addColorStop(0.5, 'rgba(255, 82, 82, 0.06)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    targetMouse.current = { x, y, active: true };
    const px = x / rect.width;
    const py = y / rect.height;
    setTilt({
      rx: (0.5 - py) * 5,
      ry: (px - 0.5) * 5,
    });
  };

  const handleMouseLeave = () => {
    targetMouse.current.active = false;
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <aside
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative hidden overflow-hidden border-l border-border-subtle bg-[#0C0C0F] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:gap-7 lg:px-10 lg:py-8 xl:col-span-7 xl:px-14 xl:py-9 select-none"
    >
      {/* Interactive Silk Wave & Cursor Glow Canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary-muted/80 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-bright backdrop-blur-md">
          <Sparkles className="h-3 w-3" />
          Inside SOLVEX
        </span>
        <span className="font-mono text-[11px] text-muted">
          Hover or select a stage
        </span>
      </div>

      {/* Centerpiece: Sleek Editorial Capability Showcase */}
      <div className="relative z-10 flex flex-col items-center gap-5 py-2">
        <div className="w-full max-w-xl space-y-1.5">
          <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-foreground xl:text-[32px]">
            Built for Serious{' '}
            <span className="bg-gradient-to-r from-[#FF5252] via-[#E53935] to-[#FF8A80] bg-clip-text text-transparent">
              Problem Solvers.
            </span>
          </h2>
          <p className="text-[13px] leading-relaxed text-secondary">
            Everything you need to think clearly, master patterns, and execute real code — in one arena.
          </p>
        </div>

        {/* Luxury 3D-Tilt Obsidian Console */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-[#141418]/80 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.8)] backdrop-blur-2xl transition-transform duration-200 ease-out"
          style={{
            transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="solvex-accent-line h-[2px] w-full" />

          {/* Vertical Interactive Index */}
          <div className="divide-y divide-white/[0.06]">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              const isActive = idx === activeIdx;

              return (
                <button
                  key={cap.num}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`group relative flex w-full flex-col text-left transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-primary/[0.12] via-primary/[0.04] to-transparent px-5 py-3.5'
                      : 'px-5 py-2.5 hover:bg-white/[0.02]'
                  }`}
                >
                  {/* Active Left Glow Rail */}
                  <span
                    className={`absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-b from-[#FF5252] to-[#E53935] shadow-[0_0_14px_rgba(229,57,53,0.8)]'
                        : 'bg-transparent'
                    }`}
                  />

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold transition-colors ${
                          isActive ? 'text-primary-bright' : 'text-muted'
                        }`}
                      >
                        {cap.num}
                      </span>

                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 ${
                          isActive
                            ? 'border-primary/40 bg-primary/15 text-primary-bright scale-105'
                            : 'border-white/10 bg-deep/60 text-muted group-hover:text-foreground'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <div className="min-w-0">
                        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted block">
                          {cap.label}
                        </span>
                        <span
                          className={`block truncate text-sm font-bold transition-colors ${
                            isActive ? 'text-foreground' : 'text-secondary group-hover:text-foreground'
                          }`}
                        >
                          {cap.title}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                          isActive
                            ? 'border-primary/40 bg-primary-muted text-primary-bright'
                            : 'border-white/10 bg-deep/50 text-muted'
                        }`}
                      >
                        {cap.highlight}
                      </span>
                      <ArrowUpRight
                        className={`h-4 w-4 transition-all duration-300 ${
                          isActive
                            ? 'translate-x-0 text-primary-bright opacity-100'
                            : '-translate-x-1 opacity-0'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Smooth Expandable Detail */}
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isActive ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden pl-[74px]">
                      <p className="text-[11.5px] leading-relaxed text-secondary">
                        {cap.description}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px] text-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_6px_#22C55E]" />
                        <span>{cap.metric}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Integrated Stats Strip */}
          <div className="grid grid-cols-4 border-t border-white/[0.08] bg-deep/75">
            {QUICK_STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={`px-4 py-3 text-center ${
                  i < QUICK_STATS.length - 1 ? 'border-r border-white/[0.06]' : ''
                }`}
              >
                <div className="font-mono text-sm font-extrabold text-foreground">
                  {stat.value}
                </div>
                <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-wider text-muted">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Credit */}
      <div className="relative z-10 flex items-center justify-between text-xs text-muted">
        <span className="font-mono tracking-widest uppercase">
          THINK. <span className="text-primary-bright">CODE.</span> SOLVE.
        </span>
        <span>
          Developed &amp; Designed by <strong className="text-foreground">Uotham Samir</strong>
        </span>
      </div>
    </aside>
  );
};
