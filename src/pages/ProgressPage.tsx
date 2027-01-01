import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Flame,
  History,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Select } from '../components/ui/Input';
import { SolvexEmptyState } from '../components/brand/SolvexBrandExtras';
import { useProgress } from '../contexts/ProgressContext';
import { PROBLEMS } from '../data/problems';
import { CONCEPTS } from '../data/concepts';
import { ACHIEVEMENTS } from '../data/achievements';
import type { Language, SubmissionStatus } from '../types';

const HEATMAP_WEEKS = 12;
const HEATMAP_DAYS = HEATMAP_WEEKS * 7;

function getHeatColorClass(count: number): string {
  if (count <= 0) return 'bg-elevated border border-border-subtle';
  if (count === 1) return 'bg-[#E53935]/25 border border-[#E53935]/35';
  if (count === 2) return 'bg-[#E53935]/50 border border-[#E53935]/60';
  if (count === 3) return 'bg-[#E53935]/75 border border-[#E53935]/85';
  return 'bg-[#FF5252] border border-[#FF5252]';
}

function getStatusVariant(status: SubmissionStatus) {
  if (status === 'Accepted') return 'success' as const;
  if (status === 'Time Limit Exceeded') return 'warning' as const;
  return 'danger' as const;
}

export function ProgressPage() {
  const { progress } = useProgress();
  const [statusFilter, setStatusFilter] = useState<'All' | SubmissionStatus>('All');
  const [langFilter, setLangFilter] = useState<'All' | Language>('All');

  const solvedSet = useMemo(() => new Set(progress.solvedProblemSlugs), [progress.solvedProblemSlugs]);
  const completedConceptSet = useMemo(
    () => new Set(progress.completedConceptIds),
    [progress.completedConceptIds]
  );

  // Overall stats
  const totalSolved = solvedSet.size;
  const totalProblems = PROBLEMS.length;
  const totalConceptsDone = completedConceptSet.size;
  const totalConcepts = CONCEPTS.length;
  const acceptedSubmissions = progress.submissions.filter((s) => s.status === 'Accepted').length;
  const acceptancePct =
    progress.submissions.length > 0
      ? Math.round((acceptedSubmissions / progress.submissions.length) * 100)
      : 0;

  // Difficulty breakdown
  const difficultyBreakdown = useMemo(() => {
    const groups = {
      Easy: { total: 0, solved: 0, color: '#22C55E', barColor: 'green' as const },
      Medium: { total: 0, solved: 0, color: '#F59E0B', barColor: 'amber' as const },
      Hard: { total: 0, solved: 0, color: '#E53935', barColor: 'red' as const },
    };
    for (const problem of PROBLEMS) {
      groups[problem.difficulty].total += 1;
      if (solvedSet.has(problem.slug)) {
        groups[problem.difficulty].solved += 1;
      }
    }
    return groups;
  }, [solvedSet]);

  // Topic Mastery computed from PROBLEMS + CONCEPTS
  const topicMastery = useMemo(() => {
    const map = new Map<
      string,
      { topic: string; problemsTotal: number; problemsSolved: number; conceptsTotal: number; conceptsDone: number }
    >();

    for (const p of PROBLEMS) {
      const entry = map.get(p.category) ?? {
        topic: p.category,
        problemsTotal: 0,
        problemsSolved: 0,
        conceptsTotal: 0,
        conceptsDone: 0,
      };
      entry.problemsTotal += 1;
      if (solvedSet.has(p.slug)) entry.problemsSolved += 1;
      map.set(p.category, entry);
    }

    for (const c of CONCEPTS) {
      const entry = map.get(c.category) ?? {
        topic: c.category,
        problemsTotal: 0,
        problemsSolved: 0,
        conceptsTotal: 0,
        conceptsDone: 0,
      };
      entry.conceptsTotal += 1;
      if (completedConceptSet.has(c.id)) entry.conceptsDone += 1;
      map.set(c.category, entry);
    }

    return Array.from(map.values())
      .map((item) => {
        const total = item.problemsTotal + item.conceptsTotal;
        const done = item.problemsSolved + item.conceptsDone;
        const percent = total > 0 ? Math.round((done / total) * 100) : 0;
        return { ...item, total, done, percent };
      })
      .sort((a, b) => b.percent - a.percent || b.total - a.total);
  }, [solvedSet, completedConceptSet]);

  // 12-week heatmap grid (columns = weeks, rows = days Mon..Sun or rolling 7)
  const heatmapData = useMemo(() => {
    const activityMap = new Map<string, { count: number; xp: number }>();
    for (const entry of progress.activityLog) {
      activityMap.set(entry.date, { count: entry.count, xp: entry.xp });
    }

    const days: { date: string; label: string; count: number; xp: number }[] = [];
    for (let i = HEATMAP_DAYS - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const stats = activityMap.get(iso) ?? { count: 0, xp: 0 };
      days.push({ date: iso, label, count: stats.count, xp: stats.xp });
    }

    const weeks: (typeof days)[] = [];
    for (let w = 0; w < HEATMAP_WEEKS; w++) {
      weeks.push(days.slice(w * 7, w * 7 + 7));
    }

    const totalActions = days.reduce((sum, d) => sum + d.count, 0);
    const activeDays = days.filter((d) => d.count > 0).length;

    return { weeks, totalActions, activeDays };
  }, [progress.activityLog]);

  // Filtered submissions
  const filteredSubmissions = useMemo(() => {
    return progress.submissions.filter((sub) => {
      if (statusFilter !== 'All' && sub.status !== statusFilter) return false;
      if (langFilter !== 'All' && sub.language !== langFilter) return false;
      return true;
    });
  }, [progress.submissions, statusFilter, langFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary-bright uppercase">
          <TrendingUp className="h-3.5 w-3.5" />
          Analytics &amp; Insights
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Progress
        </h1>
        <p className="text-sm text-secondary">
          Track your coding consistency, topic mastery, and submission performance over time.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-muted)] text-primary-bright">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Problems Solved</p>
              <p className="text-xl font-bold tabular-nums text-foreground">
                {totalSolved}{' '}
                <span className="text-xs font-normal text-muted">/ {totalProblems}</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success-muted)] text-success">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Concepts Completed</p>
              <p className="text-xl font-bold tabular-nums text-foreground">
                {totalConceptsDone}{' '}
                <span className="text-xs font-normal text-muted">/ {totalConcepts}</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-warning)]/30 bg-[var(--color-warning-muted)] text-warning">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Current / Best Streak</p>
              <p className="text-xl font-bold tabular-nums text-foreground">
                {progress.streak}d{' '}
                <span className="text-xs font-normal text-muted">/ {progress.maxStreak}d</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-muted)] text-primary-bright">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted">Total XP &amp; Badges</p>
              <p className="text-xl font-bold tabular-nums text-foreground">
                {progress.xp.toLocaleString()}{' '}
                <span className="text-xs font-normal text-muted">
                  ({progress.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 12-Week Activity Heatmap */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary-bright" />
              12-Week Activity Heatmap
            </CardTitle>
            <CardDescription>
              {heatmapData.totalActions} actions across {heatmapData.activeDays} active days in the
              last 12 weeks
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={`h-3 w-3 rounded-[3px] ${getHeatColorClass(level)}`}
              />
            ))}
            <span>More</span>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto pb-5">
          <div className="inline-flex gap-1.5 min-w-max py-1">
            {heatmapData.weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.label}: ${day.count} ${
                      day.count === 1 ? 'action' : 'actions'
                    } (${day.xp} XP)`}
                    className={`h-4 w-4 rounded-[4px] transition-transform hover:scale-125 ${getHeatColorClass(
                      day.count
                    )}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Difficulty Breakdown + Topic Mastery */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Difficulty Breakdown */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Difficulty Breakdown</CardTitle>
            <CardDescription>Solved challenges by difficulty tier</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {(['Easy', 'Medium', 'Hard'] as const).map((tier) => {
              const data = difficultyBreakdown[tier];
              const pct = data.total > 0 ? Math.round((data.solved / data.total) * 100) : 0;
              return (
                <div key={tier} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-foreground">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: data.color }}
                      />
                      {tier}
                    </span>
                    <span className="tabular-nums text-secondary">
                      <span className="font-semibold text-foreground">{data.solved}</span> /{' '}
                      {data.total} ({pct}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={data.solved}
                    max={data.total || 1}
                    color={data.barColor}
                    size="md"
                  />
                </div>
              );
            })}

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border-subtle pt-4">
              <div className="rounded-lg border border-border-subtle bg-elevated p-3">
                <p className="text-[11px] text-muted">Acceptance Rate</p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">
                  {acceptancePct}%
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-elevated p-3">
                <p className="text-[11px] text-muted">Total Submissions</p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">
                  {progress.submissions.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Topic Mastery */}
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="h-4 w-4 text-primary-bright" />
              Topic Mastery
            </CardTitle>
            <CardDescription>Combined completion across problems and concepts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topicMastery.map((item) => (
              <div key={item.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{item.topic}</span>
                  <span className="tabular-nums text-muted">
                    {item.done}/{item.total} ({item.percent}%)
                  </span>
                </div>
                <ProgressBar
                  value={item.done}
                  max={item.total || 1}
                  color={item.percent === 100 ? 'green' : item.percent >= 50 ? 'amber' : 'red'}
                  size="sm"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Submission History Table */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-primary-bright" />
              Submission History
            </CardTitle>
            <CardDescription>
              Filter and review your previous code submissions
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | SubmissionStatus)}
              aria-label="Filter submissions by status"
              className="w-40"
            >
              <option value="All">All Statuses</option>
              <option value="Accepted">Accepted</option>
              <option value="Wrong Answer">Wrong Answer</option>
              <option value="Runtime Error">Runtime Error</option>
              <option value="Time Limit Exceeded">Time Limit Exceeded</option>
              <option value="Compile Error">Compile Error</option>
            </Select>
            <Select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value as 'All' | Language)}
              aria-label="Filter submissions by language"
              className="w-36"
            >
              <option value="All">All Languages</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="cpp">C++</option>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {filteredSubmissions.length === 0 ? (
            <div className="py-12 px-4">
              <SolvexEmptyState
                icon={<CheckCircle2 className="h-6 w-6" />}
                title="No matching submissions"
                description={
                  progress.submissions.length === 0
                    ? 'Solve your first practice problem to build your submission history.'
                    : 'Try clearing the status or language filters.'
                }
                action={
                  progress.submissions.length === 0 ? (
                    <Link
                      to="/problems"
                      className="text-xs font-semibold text-primary-bright hover:underline"
                    >
                      Browse Practice Problems &rarr;
                    </Link>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-border-subtle bg-elevated text-[11px] font-semibold tracking-wider text-muted uppercase">
                  <tr>
                    <th className="px-5 py-3">Problem</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Language</th>
                    <th className="px-4 py-3">Tests</th>
                    <th className="px-4 py-3">Runtime</th>
                    <th className="px-5 py-3 text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredSubmissions.map((sub) => (
                    <tr
                      key={sub.id}
                      className="transition-colors hover:bg-hover/50"
                    >
                      <td className="px-5 py-3.5 font-medium text-foreground">
                        {sub.problemTitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusVariant(sub.status)} size="sm">
                          {sub.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 uppercase text-secondary">
                        {sub.language}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-secondary">
                        {sub.passedTests}/{sub.totalTests}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-secondary">
                        {sub.runtimeMs} ms
                      </td>
                      <td className="px-5 py-3.5 text-right text-muted whitespace-nowrap">
                        {new Date(sub.timestamp).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
