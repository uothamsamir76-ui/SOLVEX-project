import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Circle,
  Code2,
  Play,
  Send,
  RotateCcw,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  Clock,
  Cpu,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Terminal,
  Sparkles,
  Check,
  X,
  Info,
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Input, Select } from '../components/ui/Input';
import { Tabs } from '../components/ui/Tabs';
import { useToast } from '../components/ui/Toast';
import { SolvexEmptyState } from '../components/brand/SolvexBrandExtras';
import { useProgress } from '../contexts/ProgressContext';
import { runProblemTests } from '../lib/codeRunner';
import { PROBLEMS } from '../data/problems';
import type { Difficulty, Language, Problem, RunResult } from '../types';

const LANGUAGE_META: Record<Language, { label: string; short: string; simulated: boolean }> = {
  javascript: { label: 'JavaScript (ES2022)', short: 'JS', simulated: false },
  python: { label: 'Python 3', short: 'PY', simulated: true },
  cpp: { label: 'C++ 20', short: 'C++', simulated: true },
};

const ALL_DIFFICULTIES: Array<'All' | Difficulty> = ['All', 'Easy', 'Medium', 'Hard'];
const ALL_STATUSES = ['All', 'Solved', 'Unsolved'] as const;
type StatusFilter = (typeof ALL_STATUSES)[number];

export const ProblemsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();

  if (slug) {
    return <ProblemSolver slug={slug} />;
  }

  return <ProblemsCatalog />;
};

/* -------------------------------------------------------------------------- */
/*                             Problems Catalog                               */
/* -------------------------------------------------------------------------- */

const ProblemsCatalog: React.FC = () => {
  const { progress } = useProgress();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [topic, setTopic] = useState<string>('All');
  const [status, setStatus] = useState<StatusFilter>('All');

  const solvedSet = useMemo(
    () => new Set(progress.solvedProblemSlugs ?? []),
    [progress.solvedProblemSlugs],
  );
  const attemptedSet = useMemo(
    () => new Set(progress.attemptedProblemSlugs ?? []),
    [progress.attemptedProblemSlugs],
  );

  const topics = useMemo(() => {
    const set = new Set<string>();
    PROBLEMS.forEach((p) => {
      if (p.category) set.add(p.category);
      p.tags.forEach((t) => set.add(t));
    });
    return ['All', ...Array.from(set).sort()];
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROBLEMS.filter((problem) => {
      if (difficulty !== 'All' && problem.difficulty !== difficulty) return false;
      if (topic !== 'All' && problem.category !== topic && !problem.tags.includes(topic)) {
        return false;
      }
      const isSolved = solvedSet.has(problem.slug);
      if (status === 'Solved' && !isSolved) return false;
      if (status === 'Unsolved' && isSolved) return false;
      if (q) {
        const hay = `${problem.title} ${problem.category} ${problem.tags.join(' ')} ${problem.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, difficulty, topic, status, solvedSet]);

  const counts = useMemo(() => {
    const solvedTotal = PROBLEMS.filter((p) => solvedSet.has(p.slug)).length;
    const easySolved = PROBLEMS.filter((p) => p.difficulty === 'Easy' && solvedSet.has(p.slug)).length;
    const easyTotal = PROBLEMS.filter((p) => p.difficulty === 'Easy').length;
    const medSolved = PROBLEMS.filter((p) => p.difficulty === 'Medium' && solvedSet.has(p.slug)).length;
    const medTotal = PROBLEMS.filter((p) => p.difficulty === 'Medium').length;
    const hardSolved = PROBLEMS.filter((p) => p.difficulty === 'Hard' && solvedSet.has(p.slug)).length;
    const hardTotal = PROBLEMS.filter((p) => p.difficulty === 'Hard').length;
    return { solvedTotal, easySolved, easyTotal, medSolved, medTotal, hardSolved, hardTotal };
  }, [solvedSet]);

  const resetFilters = () => {
    setSearch('');
    setDifficulty('All');
    setTopic('All');
    setStatus('All');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header + Stats */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Practice Problems</h1>
          <p className="mt-1 text-sm text-secondary">
            Sharpen your algorithmic thinking with curated problems and instant in-browser test execution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs">
            <span className="font-semibold text-foreground">
              {counts.solvedTotal}/{PROBLEMS.length}
            </span>
            <span className="text-secondary">Solved</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs">
            <span className="h-2 w-2 rounded-full bg-success" />
            <span className="font-medium text-foreground">
              {counts.easySolved}/{counts.easyTotal}
            </span>
            <span className="text-secondary">Easy</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs">
            <span className="h-2 w-2 rounded-full bg-warning" />
            <span className="font-medium text-foreground">
              {counts.medSolved}/{counts.medTotal}
            </span>
            <span className="text-secondary">Medium</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="font-medium text-foreground">
              {counts.hardSolved}/{counts.hardTotal}
            </span>
            <span className="text-secondary">Hard</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problems by title, topic, or tag..."
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="md:col-span-2">
              <Select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'All' | Difficulty)}
                aria-label="Filter by difficulty"
              >
                {ALL_DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Difficulties' : d}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-3">
              <Select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                aria-label="Filter by topic"
              >
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Topics' : t}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusFilter)}
                aria-label="Filter by status"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All Statuses' : s}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Problem Table */}
      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10">
            <SolvexEmptyState
              icon={<Code2 className="h-6 w-6" />}
              title="No matching problems"
              description="Try adjusting your search query, difficulty, topic, or status filter."
              action={
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-elevated/60 text-xs font-medium uppercase tracking-wider text-muted">
                  <th className="w-12 px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3">Problem</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="hidden px-4 py-3 md:table-cell">Topic</th>
                  <th className="hidden px-4 py-3 text-right sm:table-cell">Acceptance</th>
                  <th className="hidden px-4 py-3 text-right lg:table-cell">Points</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((problem) => {
                  const isSolved = solvedSet.has(problem.slug);
                  const isAttempted = !isSolved && attemptedSet.has(problem.slug);

                  return (
                    <tr
                      key={problem.id}
                      className="group transition-colors hover:bg-hover/60"
                    >
                      <td className="px-4 py-3.5 text-center">
                        {isSolved ? (
                          <CheckCircle2
                            className="mx-auto h-4 w-4 text-success"
                            aria-label="Solved"
                          />
                        ) : isAttempted ? (
                          <Clock
                            className="mx-auto h-4 w-4 text-warning"
                            aria-label="Attempted"
                          />
                        ) : (
                          <Circle
                            className="mx-auto h-4 w-4 text-border"
                            aria-label="Unsolved"
                          />
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/problems/${problem.slug}`}
                          className="font-medium text-foreground transition-colors group-hover:text-primary-bright"
                        >
                          {problem.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap gap-1.5 md:hidden">
                          <span className="text-xs text-muted">{problem.category}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </td>
                      <td className="hidden px-4 py-3.5 md:table-cell">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline" size="sm">
                            {problem.category}
                          </Badge>
                          {problem.tags
                            .filter((t) => t !== problem.category)
                            .slice(0, 1)
                            .map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-elevated px-1.5 py-0.5 text-[11px] text-secondary"
                              >
                                {tag}
                              </span>
                            ))}
                        </div>
                      </td>
                      <td className="hidden px-4 py-3.5 text-right font-mono text-xs text-secondary sm:table-cell">
                        {problem.acceptanceRate.toFixed(1)}%
                      </td>
                      <td className="hidden px-4 py-3.5 text-right font-mono text-xs text-secondary lg:table-cell">
                        +{problem.points} XP
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link to={`/problems/${problem.slug}`}>
                          <Button
                            variant={isSolved ? 'outline' : 'secondary'}
                            size="sm"
                          >
                            {isSolved ? 'Review' : 'Solve'}
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Problem Solver                                */
/* -------------------------------------------------------------------------- */

const ProblemSolver: React.FC<{ slug: string }> = ({ slug }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { progress, settings, recordSubmission } = useProgress();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const problem: Problem | undefined = useMemo(
    () => PROBLEMS.find((p) => p.slug === slug),
    [slug],
  );

  const defaultLang: Language = settings?.defaultLanguage ?? 'javascript';
  const [language, setLanguage] = useState<Language>(defaultLang);
  const [code, setCode] = useState<string>('');
  const [leftTab, setLeftTab] = useState<'description' | 'hints' | 'submissions'>('description');
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [runningMode, setRunningMode] = useState<'run' | 'submit' | null>(null);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [selectedTestIdx, setSelectedTestIdx] = useState<number>(0);
  const [bookmarked, setBookmarked] = useState(false);

  const isSolved = useMemo(
    () => (problem ? (progress.solvedProblemSlugs ?? []).includes(problem.slug) : false),
    [problem, progress.solvedProblemSlugs],
  );

  const problemSubmissions = useMemo(
    () =>
      problem
        ? (progress.submissions ?? []).filter((s) => s.problemId === problem.id)
        : [],
    [problem, progress.submissions],
  );

  useEffect(() => {
    if (!problem) return;
    const saved = progress.savedCodeByProblem?.[problem.slug]?.[language];
    setCode(saved ?? problem.starterCode[language] ?? '');
    setRunResult(null);
    setSelectedTestIdx(0);
    setBookmarked((progress.bookmarkedProblemSlugs ?? []).includes(problem.slug));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem?.slug, language]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const el = e.currentTarget;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const indent = ' '.repeat(settings?.editorTabSize ?? 2);
        const next = code.slice(0, start) + indent + code.slice(end);
        setCode(next);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = start + indent.length;
            textareaRef.current.selectionEnd = start + indent.length;
          }
        });
      }
    },
    [code, settings?.editorTabSize],
  );

  const handleReset = () => {
    if (!problem) return;
    setCode(problem.starterCode[language] ?? '');
    setRunResult(null);
    toast({
      title: 'Code reset',
      description: `Restored ${LANGUAGE_META[language].label} starter template.`,
      variant: 'info',
    });
  };

  const execute = async (mode: 'run' | 'submit') => {
    if (!problem || runningMode) return;
    setRunningMode(mode);
    try {
      const result = await runProblemTests(problem, language, code);
      setRunResult(result);
      setSelectedTestIdx(0);

      if (mode === 'submit') {
        recordSubmission({
          problemSlug: problem.slug,
          problemTitle: problem.title,
          language,
          code,
          status: result.status,
          runtimeMs: result.runtimeMs,
          memoryKb: result.memoryKb,
          passedTests: result.passedTests,
          totalTests: result.totalTests,
          output: result.stdout || result.stderr,
        });

        if (result.status === 'Accepted') {
          toast({
            title: isSolved ? 'Accepted!' : `Accepted! +${problem.points} XP`,
            description: `Passed ${result.passedTests}/${result.totalTests} test cases in ${result.runtimeMs}ms.`,
            variant: 'success',
          });
        } else {
          toast({
            title: result.status,
            description: `Passed ${result.passedTests}/${result.totalTests} test cases.`,
            variant: 'error',
          });
        }
      } else {
        toast({
          title: result.status === 'Accepted' ? 'Sample tests passed' : result.status,
          description: `${result.passedTests}/${result.totalTests} test cases passed (${result.runtimeMs}ms).`,
          variant: result.status === 'Accepted' ? 'success' : 'warning',
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Execution failed unexpectedly.';
      toast({
        title: 'Execution error',
        description: message,
        variant: 'error',
      });
    } finally {
      setRunningMode(null);
    }
  };

  if (!problem) {
    return (
      <Card className="p-10 animate-fade-in">
        <SolvexEmptyState
          icon={<AlertTriangle className="h-6 w-6" />}
          title="Problem not found"
          description={`We couldn't find a problem matching "${slug}".`}
          action={
            <Button variant="primary" onClick={() => navigate('/problems')}>
              Back to Problems
            </Button>
          }
        />
      </Card>
    );
  }

  const lineCount = Math.max(code.split('\n').length, 1);
  const activeTest = runResult?.testResults[selectedTestIdx];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top Solver Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <Link
            to="/problems"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-secondary hover:bg-hover hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            Problems
          </Link>
          <span className="h-4 w-px bg-border" />
          <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
            {problem.title}
          </h1>
          <DifficultyBadge difficulty={problem.difficulty} />
          {isSolved && (
            <Badge variant="success" size="sm">
              <CheckCircle2 className="mr-1 h-3 w-3" />
              Solved
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-md bg-elevated px-2.5 py-1 font-mono text-xs text-secondary sm:inline-flex">
            +{problem.points} XP
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setBookmarked((prev) => !prev);
              toast({
                title: bookmarked ? 'Bookmark removed' : 'Problem bookmarked',
                variant: 'info',
              });
            }}
            aria-label="Toggle bookmark"
          >
            {bookmarked ? (
              <BookmarkCheck className="h-4 w-4 text-primary-bright" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Split Pane */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left Pane: Problem Details */}
        <Card className="flex flex-col overflow-hidden xl:col-span-5 xl:max-h-[calc(100vh-11rem)]">
          <div className="border-b border-border px-3 pt-2">
            <Tabs
              items={[
                { id: 'description', label: 'Description' },
                { id: 'hints', label: 'Hints', count: problem.hints.length },
                { id: 'submissions', label: 'Submissions', count: problemSubmissions.length },
              ]}
              activeId={leftTab}
              onChange={(id) => setLeftTab(id as 'description' | 'hints' | 'submissions')}
            />
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm leading-relaxed">
            {leftTab === 'description' && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" size="sm">
                    {problem.category}
                  </Badge>
                  {problem.tags
                    .filter((t) => t !== problem.category)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-elevated px-2 py-0.5 text-xs text-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                </div>

                <div className="whitespace-pre-line text-foreground/95">
                  {problem.description}
                </div>

                {/* Examples */}
                <div className="space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Examples
                  </h2>
                  {problem.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border bg-elevated/60 p-3.5 font-mono text-xs space-y-1.5"
                    >
                      <div className="font-sans text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Example {i + 1}
                      </div>
                      <div>
                        <span className="text-muted">Input: </span>
                        <span className="text-foreground">{ex.input}</span>
                      </div>
                      <div>
                        <span className="text-muted">Output: </span>
                        <span className="text-success">{ex.output}</span>
                      </div>
                      {ex.explanation && (
                        <div className="pt-1 font-sans text-xs text-secondary">
                          <span className="font-medium text-muted">Explanation: </span>
                          {ex.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Constraints */}
                <div className="space-y-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Constraints
                  </h2>
                  <ul className="space-y-1.5 text-xs text-secondary">
                    {problem.constraints.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        <code className="text-foreground/90">{c}</code>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Complexity Targets */}
                {(problem.timeComplexity || problem.spaceComplexity) && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {problem.timeComplexity && (
                      <div className="rounded-lg border border-border bg-deep/60 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted">
                          <Clock className="h-3.5 w-3.5" />
                          Target Time
                        </div>
                        <div className="mt-1 font-mono text-xs font-semibold text-foreground">
                          {problem.timeComplexity}
                        </div>
                      </div>
                    )}
                    {problem.spaceComplexity && (
                      <div className="rounded-lg border border-border bg-deep/60 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted">
                          <Cpu className="h-3.5 w-3.5" />
                          Target Space
                        </div>
                        <div className="mt-1 font-mono text-xs font-semibold text-foreground">
                          {problem.spaceComplexity}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {leftTab === 'hints' && (
              <div className="space-y-3">
                <p className="text-xs text-secondary">
                  Reveal hints one at a time if you get stuck. Try solving it on your own first!
                </p>
                {problem.hints.map((hint, idx) => {
                  const isOpen = !!openHints[idx] || !!settings?.showHintsByDefault;
                  return (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-lg border border-border bg-elevated/40"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-foreground hover:bg-hover/60"
                      >
                        <span className="flex items-center gap-2">
                          <Lightbulb className="h-3.5 w-3.5 text-warning" />
                          Hint {idx + 1}
                        </span>
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-muted" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="border-t border-border-subtle px-4 py-3 text-xs text-secondary">
                          {hint}
                        </div>
                      )}
                    </div>
                  );
                })}
                {problem.solutionOutline && (
                  <div className="mt-4 rounded-lg border border-primary/25 bg-primary-muted p-4 text-xs">
                    <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-primary-bright">
                      <Sparkles className="h-3.5 w-3.5" />
                      Approach Overview
                    </div>
                    <p className="text-foreground/90">{problem.solutionOutline}</p>
                  </div>
                )}
              </div>
            )}

            {leftTab === 'submissions' && (
              <div className="space-y-2.5">
                {problemSubmissions.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted">
                    No submissions yet for this problem. Click <strong className="text-foreground">Submit Solution</strong> when ready!
                  </div>
                ) : (
                  problemSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-elevated/40 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Badge
                          variant={sub.status === 'Accepted' ? 'success' : 'danger'}
                          size="sm"
                        >
                          {sub.status}
                        </Badge>
                        <span className="font-mono text-secondary">
                          {sub.passedTests}/{sub.totalTests} tests
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-muted">
                        <span className="uppercase">{LANGUAGE_META[sub.language]?.short ?? sub.language}</span>
                        <span className="font-mono">{sub.runtimeMs}ms</span>
                        <span>{new Date(sub.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Right Pane: Code Editor + Test Results */}
        <div className="flex flex-col gap-4 xl:col-span-7 xl:max-h-[calc(100vh-11rem)]">
          <Card className="flex flex-1 flex-col overflow-hidden">
            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-elevated/50 px-3 py-2">
              <div className="flex items-center gap-2">
                <Select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  aria-label="Select programming language"
                  className="h-8 min-w-[168px] py-1 text-xs"
                >
                  {(Object.keys(LANGUAGE_META) as Language[]).map((lang) => (
                    <option key={lang} value={lang}>
                      {LANGUAGE_META[lang].label}
                    </option>
                  ))}
                </Select>
                {LANGUAGE_META[language].simulated && (
                  <Badge variant="warning" size="sm">
                    <Info className="mr-1 h-3 w-3" />
                    Simulated mode
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Reset
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={runningMode === 'run'}
                  disabled={runningMode !== null}
                  onClick={() => execute('run')}
                  leftIcon={<Play className="h-3.5 w-3.5" />}
                >
                  Run Code
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  loading={runningMode === 'submit'}
                  disabled={runningMode !== null}
                  onClick={() => execute('submit')}
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                >
                  Submit Solution
                </Button>
              </div>
            </div>

            {LANGUAGE_META[language].simulated && (
              <div className="flex items-center gap-2 border-b border-border bg-warning/10 px-4 py-2 text-xs text-warning">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Use <strong>JavaScript</strong> for live automated test-case judging here, or open the{' '}
                  <Link to="/playground" className="font-semibold underline hover:text-primary-bright">
                    Code Playground
                  </Link>{' '}
                  to compile &amp; run {LANGUAGE_META[language].label} live via Judge0 CE.
                </span>
              </div>
            )}

            {/* Code Textarea with line numbers */}
            <div className="relative flex min-h-[300px] flex-1 overflow-auto bg-deep">
              <div
                aria-hidden="true"
                className="select-none border-r border-border-subtle bg-charcoal/70 px-3 py-4 text-right font-mono text-xs leading-6 text-muted"
              >
                {Array.from({ length: lineCount }).map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                style={{ fontSize: `${settings?.editorFontSize ?? 13}px` }}
                className="w-full flex-1 resize-none bg-transparent p-4 font-mono leading-6 text-foreground outline-none focus:ring-0"
                placeholder="Write your solution here..."
              />
            </div>
          </Card>

          {/* Test Results Panel */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-elevated/50 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Terminal className="h-3.5 w-3.5 text-primary-bright" />
                Test Results
                {runResult && (
                  <Badge
                    variant={runResult.status === 'Accepted' ? 'success' : 'danger'}
                    size="sm"
                  >
                    {runResult.status}
                  </Badge>
                )}
              </div>
              {runResult && (
                <div className="flex items-center gap-3 font-mono text-[11px] text-secondary">
                  <span>
                    {runResult.passedTests}/{runResult.totalTests} passed
                  </span>
                  <span>{runResult.runtimeMs}ms</span>
                  {runResult.simulated && <span className="text-warning">simulated</span>}
                </div>
              )}
            </div>

            <div className="max-h-60 overflow-y-auto p-4 text-xs">
              {!runResult ? (
                <p className="text-muted">
                  Run your code to inspect live test-case outputs, expected values, and runtime metrics.
                </p>
              ) : (
                <div className="space-y-3">
                  {runResult.stderr && (
                    <div className="rounded-lg border border-danger/30 bg-danger/10 p-3 font-mono text-danger whitespace-pre-wrap">
                      {runResult.stderr}
                    </div>
                  )}

                  {runResult.testResults.length > 0 && (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {runResult.testResults.map((tc, idx) => (
                          <button
                            key={tc.testCaseId ?? idx}
                            type="button"
                            onClick={() => setSelectedTestIdx(idx)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              selectedTestIdx === idx
                                ? 'border-primary bg-primary-muted text-foreground'
                                : 'border-border bg-elevated/60 text-secondary hover:bg-hover'
                            }`}
                          >
                            {tc.passed ? (
                              <Check className="h-3 w-3 text-success" />
                            ) : (
                              <X className="h-3 w-3 text-danger" />
                            )}
                            Case {idx + 1}
                          </button>
                        ))}
                      </div>

                      {activeTest && (
                        <div className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-deep/70 p-3 font-mono">
                          <div>
                            <div className="mb-0.5 font-sans text-[11px] uppercase tracking-wider text-muted">
                              Input
                            </div>
                            <div className="text-foreground break-all">
                              {activeTest.isHidden ? '(Hidden test case)' : activeTest.input}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                              <div className="mb-0.5 font-sans text-[11px] uppercase tracking-wider text-muted">
                                Expected
                              </div>
                              <div className="text-success break-all">
                                {activeTest.isHidden ? '••••' : activeTest.expectedOutput}
                              </div>
                            </div>
                            <div>
                              <div className="mb-0.5 font-sans text-[11px] uppercase tracking-wider text-muted">
                                Actual
                              </div>
                              <div
                                className={`break-all ${
                                  activeTest.passed ? 'text-success' : 'text-danger'
                                }`}
                              >
                                {activeTest.error
                                  ? activeTest.error
                                  : activeTest.isHidden
                                    ? activeTest.passed
                                      ? 'Passed'
                                      : 'Mismatch'
                                    : activeTest.actualOutput || '(empty)'}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {runResult.stdout && (
                    <div className="rounded-lg border border-border bg-charcoal p-3 font-mono text-secondary whitespace-pre-wrap">
                      <div className="mb-1 font-sans text-[10px] uppercase tracking-wider text-muted">
                        Console Output
                      </div>
                      {runResult.stdout}
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
