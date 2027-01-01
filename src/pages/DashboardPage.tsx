import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Play,
  Route as RouteIcon,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { LEARNING_PATHS } from '../data/learningPaths';
import { CONCEPTS } from '../data/concepts';
import { PROBLEMS } from '../data/problems';
import { ACHIEVEMENTS } from '../data/achievements';
import type { SubmissionStatus } from '../types';

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getSubmissionVariant(status: SubmissionStatus) {
  if (status === 'Accepted') return 'success' as const;
  if (status === 'Wrong Answer') return 'danger' as const;
  if (status === 'Time Limit Exceeded') return 'warning' as const;
  return 'danger' as const;
}

function getLevelInfo(xp: number) {
  const level = Math.floor(xp / 500) + 1;
  const currentXp = xp % 500;
  return { level, currentXp, nextLevelXp: 500, percent: Math.round((currentXp / 500) * 100) };
}

export function DashboardPage() {
  const { user } = useAuth();
  const { progress } = useProgress();

  const firstName = useMemo(() => {
    if (!user?.displayName) return 'Developer';
    return user.displayName.trim().split(/\s+/)[0] || 'Developer';
  }, [user]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const solvedSet = useMemo(() => new Set(progress.solvedProblemSlugs), [progress.solvedProblemSlugs]);
  const completedConceptSet = useMemo(
    () => new Set(progress.completedConceptIds),
    [progress.completedConceptIds]
  );

  const solvedCount = progress.solvedProblemSlugs.length;
  const totalProblems = PROBLEMS.length;
  const completedConceptsCount = progress.completedConceptIds.length;
  const totalConcepts = CONCEPTS.length;
  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  // Active learning path to continue
  const activePathData = useMemo(() => {
    const enrolled = LEARNING_PATHS.filter((p) => progress.enrolledPathIds.includes(p.id));
    const candidates = enrolled.length > 0 ? enrolled : LEARNING_PATHS;

    const computed = candidates.map((path) => {
      const conceptIds = Array.from(new Set(path.modules.flatMap((m) => m.conceptIds)));
      const problemSlugs = Array.from(new Set(path.modules.flatMap((m) => m.problemSlugs)));
      const totalItems = conceptIds.length + problemSlugs.length;
      const doneItems =
        conceptIds.filter((id) => completedConceptSet.has(id)).length +
        problemSlugs.filter((slug) => solvedSet.has(slug)).length;
      const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
      const nextModule =
        path.modules.find(
          (m) =>
            m.conceptIds.some((id) => !completedConceptSet.has(id)) ||
            m.problemSlugs.some((slug) => !solvedSet.has(slug))
        ) ?? path.modules[0];

      return { path, totalItems, doneItems, pct, nextModule };
    });

    return computed.find((c) => c.pct < 100) ?? computed[0];
  }, [progress.enrolledPathIds, completedConceptSet, solvedSet]);

  // Weekly activity (last 7 days)
  const weeklyActivity = useMemo(() => {
    const map = new Map<string, { count: number; xp: number }>();
    for (const entry of progress.activityLog) {
      map.set(entry.date, { count: entry.count, xp: entry.xp });
    }
    const days: { date: string; label: string; count: number; xp: number; isToday: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const stats = map.get(iso) ?? { count: 0, xp: 0 };
      days.push({
        date: iso,
        label,
        count: stats.count,
        xp: stats.xp,
        isToday: i === 0,
      });
    }
    return days;
  }, [progress.activityLog]);

  const maxWeeklyCount = useMemo(
    () => Math.max(4, ...weeklyActivity.map((d) => d.count)),
    [weeklyActivity]
  );

  const weeklyTotal = useMemo(
    () => weeklyActivity.reduce((sum, d) => sum + d.count, 0),
    [weeklyActivity]
  );

  // Recommended problems: prioritize unsolved Easy -> Medium -> Hard
  const recommendedProblems = useMemo(() => {
    const order = { Easy: 0, Medium: 1, Hard: 2 };
    return [...PROBLEMS]
      .filter((p) => !solvedSet.has(p.slug))
      .sort((a, b) => order[a.difficulty] - order[b.difficulty])
      .slice(0, 5);
  }, [solvedSet]);

  const recentSubmissions = useMemo(() => progress.submissions.slice(0, 5), [progress.submissions]);

  const unlockedAchievementsCount = progress.unlockedAchievementIds.length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Compact Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-muted)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-primary-bright uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              THINK. CODE. SOLVE.
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {greeting}, <span className="text-primary-bright">{firstName}</span>
          </h1>
          <p className="text-sm text-secondary">
            Level {levelInfo.level} problem solver &middot;{' '}
            <span className="font-medium text-foreground">{solvedCount}</span> of {totalProblems}{' '}
            challenges solved
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/playground">
            <Button variant="secondary" size="sm" leftIcon={<Play className="h-3.5 w-3.5" />}>
              Playground
            </Button>
          </Link>
          <Link to="/problems">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Practice Now
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card interactive className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wide text-secondary uppercase">
                  Problems Solved
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold tabular-nums text-foreground">
                    {solvedCount}
                  </span>
                  <span className="text-xs text-muted">/ {totalProblems}</span>
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-muted)] text-primary-bright">
                <Code2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3.5">
              <ProgressBar
                value={solvedCount}
                max={totalProblems || 1}
                color="red"
                size="sm"
              />
            </div>
          </CardContent>
        </Card>

        <Card interactive className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wide text-secondary uppercase">
                  Current Streak
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold tabular-nums text-foreground">
                    {progress.streak}
                  </span>
                  <span className="text-xs text-muted">
                    {progress.streak === 1 ? 'day' : 'days'}
                  </span>
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-warning)]/30 bg-[var(--color-warning-muted)] text-warning">
                <Flame className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              Best streak: <span className="font-medium text-secondary">{progress.maxStreak} days</span>
            </p>
          </CardContent>
        </Card>

        <Card interactive className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wide text-secondary uppercase">
                  Total XP
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold tabular-nums text-foreground">
                    {progress.xp.toLocaleString()}
                  </span>
                  <span className="text-xs text-muted">Lv. {levelInfo.level}</span>
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-muted)] text-primary-bright">
                <Zap className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3.5">
              <ProgressBar
                value={levelInfo.currentXp}
                max={levelInfo.nextLevelXp}
                color="red"
                size="sm"
              />
            </div>
          </CardContent>
        </Card>

        <Card interactive className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wide text-secondary uppercase">
                  Concepts Mastered
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold tabular-nums text-foreground">
                    {completedConceptsCount}
                  </span>
                  <span className="text-xs text-muted">/ {totalConcepts}</span>
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success-muted)] text-success">
                <BookOpen className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3.5">
              <ProgressBar
                value={completedConceptsCount}
                max={totalConcepts || 1}
                color="green"
                size="sm"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid: Continue Path + Weekly Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Continue Learning Path */}
        {activePathData && (
          <Card className="lg:col-span-7 flex flex-col justify-between overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary-bright uppercase">
                  <RouteIcon className="h-3.5 w-3.5" />
                  Continue Learning Path
                </div>
                <DifficultyBadge difficulty={activePathData.path.difficulty} />
              </div>
              <CardTitle className="mt-2 text-xl">{activePathData.path.title}</CardTitle>
              <CardDescription>{activePathData.path.subtitle}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-secondary">
                    {activePathData.doneItems} of {activePathData.totalItems} items completed
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {activePathData.pct}%
                  </span>
                </div>
                <ProgressBar
                  value={activePathData.doneItems}
                  max={activePathData.totalItems || 1}
                  color={activePathData.pct === 100 ? 'green' : 'red'}
                  size="md"
                />
              </div>

              {activePathData.nextModule && (
                <div className="rounded-xl border border-border bg-elevated p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium tracking-wider text-muted uppercase">
                        Up Next &middot; Module {activePathData.nextModule.order}
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {activePathData.nextModule.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-secondary">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-muted" />
                          {activePathData.nextModule.durationMinutes} min
                        </span>
                        <span>
                          {activePathData.nextModule.conceptIds.length} concepts &middot;{' '}
                          {activePathData.nextModule.problemSlugs.length} problems
                        </span>
                      </div>
                    </div>
                    <Link to="/paths" className="shrink-0">
                      <Button
                        variant="primary"
                        size="sm"
                        rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                      >
                        Resume Path
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4 text-xs text-secondary">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-warning" />
                    {unlockedAchievementsCount}/{ACHIEVEMENTS.length} achievements
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary-bright" />+
                    {activePathData.path.xpReward} XP reward
                  </span>
                </div>
                <Link
                  to="/paths"
                  className="font-medium text-primary-bright hover:underline"
                >
                  View all paths
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Weekly Activity Bar Chart */}
        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Weekly Activity</CardTitle>
                <CardDescription>Last 7 days of coding sessions</CardDescription>
              </div>
              <Badge variant="primary" size="sm">
                {weeklyTotal} {weeklyTotal === 1 ? 'action' : 'actions'}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-end pt-4">
            <div className="relative flex h-44 items-end justify-between gap-2.5 px-1 pt-6">
              {/* Subtle horizontal guide lines */}
              <div className="pointer-events-none absolute inset-x-0 top-6 bottom-7 flex flex-col justify-between">
                <div className="border-b border-dashed border-border-subtle" />
                <div className="border-b border-dashed border-border-subtle" />
                <div className="border-b border-border-subtle" />
              </div>

              {weeklyActivity.map((day) => {
                const heightPct = day.count > 0 ? Math.max(12, Math.round((day.count / maxWeeklyCount) * 100)) : 4;
                return (
                  <div
                    key={day.date}
                    className="group relative z-10 flex flex-1 flex-col items-center gap-2 h-full justify-end"
                  >
                    {/* Hover tooltip */}
                    <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full rounded-md border border-border bg-charcoal px-2 py-1 text-[10px] font-medium text-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100 whitespace-nowrap">
                      {day.count} {day.count === 1 ? 'task' : 'tasks'} &middot; {day.xp} XP
                    </div>

                    <div className="flex w-full flex-1 items-end justify-center pb-0.5">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[32px] rounded-t-md transition-all duration-300 ${
                          day.count > 0
                            ? day.isToday
                              ? 'bg-[#FF5252] shadow-[0_0_12px_rgba(229,57,53,0.35)]'
                              : 'bg-[#E53935]/80 group-hover:bg-[#FF5252]'
                            : 'bg-elevated border border-border-subtle'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-medium ${
                        day.isToday ? 'text-primary-bright' : 'text-muted'
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-muted">
              <span>Daily goal: 1+ solved problem</span>
              <Link to="/progress" className="font-medium text-secondary hover:text-foreground">
                Full analytics &rarr;
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Recommended Practice Problems + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recommended Practice Problems */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base">Recommended Practice</CardTitle>
              <CardDescription>Hand-picked unsolved problems to level up</CardDescription>
            </div>
            <Link to="/problems">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                All Problems
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recommendedProblems.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <CheckCircle2 className="h-8 w-8 text-success mb-2" />
                <p className="text-sm font-medium text-foreground">All problems solved!</p>
                <p className="text-xs text-muted mt-1">
                  Head to the Playground to sharpen your solutions.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {recommendedProblems.map((problem) => (
                  <div
                    key={problem.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-hover/60"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2.5">
                        <Link
                          to={`/problems/${problem.slug}`}
                          className="truncate text-sm font-medium text-foreground hover:text-primary-bright"
                        >
                          {problem.title}
                        </Link>
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                        <span>{problem.category}</span>
                        <span>&middot;</span>
                        <span>{problem.acceptanceRate}% acceptance</span>
                        <span>&middot;</span>
                        <span>+{problem.points} XP</span>
                      </div>
                    </div>

                    <Link to={`/problems/${problem.slug}`} className="shrink-0">
                      <Button variant="secondary" size="sm">
                        Solve
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Submissions Feed */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base">Recent Submissions</CardTitle>
              <CardDescription>Your latest code evaluations</CardDescription>
            </div>
            <Link to="/progress">
              <Button variant="ghost" size="sm">
                History
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentSubmissions.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <Code2 className="h-8 w-8 text-muted mb-2" />
                <p className="text-sm font-medium text-foreground">No submissions yet</p>
                <p className="text-xs text-muted mt-1">
                  Submit a solution in Practice Problems to see it here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {recentSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-hover/60"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {sub.problemTitle}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <span className="uppercase">{sub.language}</span>
                        <span>&middot;</span>
                        <span>
                          {sub.passedTests}/{sub.totalTests} tests
                        </span>
                        <span>&middot;</span>
                        <span>{formatRelativeDate(sub.timestamp)}</span>
                      </div>
                    </div>
                    <Badge variant={getSubmissionVariant(sub.status)} size="sm">
                      {sub.status === 'Accepted' ? 'Accepted' : sub.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
