import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Layers,
  Route as RouteIcon,
  Sparkles,
  Trophy,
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
import { useToast } from '../components/ui/Toast';
import { useProgress } from '../contexts/ProgressContext';
import { LEARNING_PATHS } from '../data/learningPaths';
import { CONCEPTS } from '../data/concepts';
import { PROBLEMS } from '../data/problems';
import type { Difficulty } from '../types';

const DIFFICULTY_LEVEL_LABEL: Record<Difficulty, string> = {
  Easy: 'Beginner',
  Medium: 'Intermediate',
  Hard: 'Advanced',
};

export function LearningPathsPage() {
  const { progress, markPathEnrolled } = useProgress();
  const { toast } = useToast();

  const [expandedPaths, setExpandedPaths] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (LEARNING_PATHS[0]) {
      initial[LEARNING_PATHS[0].id] = true;
    }
    return initial;
  });

  const conceptMap = useMemo(() => new Map(CONCEPTS.map((c) => [c.id, c])), []);
  const problemMap = useMemo(() => new Map(PROBLEMS.map((p) => [p.slug, p])), []);
  const completedConceptSet = useMemo(
    () => new Set(progress.completedConceptIds),
    [progress.completedConceptIds]
  );
  const solvedProblemSet = useMemo(
    () => new Set(progress.solvedProblemSlugs),
    [progress.solvedProblemSlugs]
  );

  const trackStats = useMemo(() => {
    return LEARNING_PATHS.map((path) => {
      const uniqueConcepts = Array.from(new Set(path.modules.flatMap((m) => m.conceptIds)));
      const uniqueProblems = Array.from(new Set(path.modules.flatMap((m) => m.problemSlugs)));
      const doneConcepts = uniqueConcepts.filter((id) => completedConceptSet.has(id)).length;
      const doneProblems = uniqueProblems.filter((slug) => solvedProblemSet.has(slug)).length;
      const totalItems = uniqueConcepts.length + uniqueProblems.length;
      const doneItems = doneConcepts + doneProblems;
      const percent = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
      const isEnrolled = progress.enrolledPathIds.includes(path.id) || doneItems > 0;
      return {
        path,
        uniqueConcepts,
        uniqueProblems,
        doneConcepts,
        doneProblems,
        totalItems,
        doneItems,
        percent,
        isEnrolled,
      };
    });
  }, [completedConceptSet, solvedProblemSet, progress.enrolledPathIds]);

  const overallSummary = useMemo(() => {
    const totalPaths = trackStats.length;
    const completedPaths = trackStats.filter((t) => t.percent === 100 && t.totalItems > 0).length;
    const enrolledPaths = trackStats.filter((t) => t.isEnrolled).length;
    const avgProgress =
      totalPaths > 0
        ? Math.round(trackStats.reduce((sum, t) => sum + t.percent, 0) / totalPaths)
        : 0;
    const totalXpAvailable = LEARNING_PATHS.reduce((sum, p) => sum + p.xpReward, 0);
    return { totalPaths, completedPaths, enrolledPaths, avgProgress, totalXpAvailable };
  }, [trackStats]);

  const toggleExpand = (pathId: string) => {
    setExpandedPaths((prev) => ({ ...prev, [pathId]: !prev[pathId] }));
  };

  const handleEnroll = (pathId: string, title: string) => {
    markPathEnrolled(pathId);
    setExpandedPaths((prev) => ({ ...prev, [pathId]: true }));
    toast({
      title: 'Enrolled in path',
      description: `You are now following "${title}".`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary-bright uppercase">
            <RouteIcon className="h-3.5 w-3.5" />
            Structured Tracks
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Learning Paths
          </h1>
          <p className="text-sm text-secondary">
            Step-by-step roadmaps taking you from core foundations to competitive mastery.
          </p>
        </div>

        {/* Progression pill */}
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-secondary">
          <span className="text-success">Beginner</span>
          <span className="text-muted">&rarr;</span>
          <span className="text-warning">Intermediate</span>
          <span className="text-muted">&rarr;</span>
          <span className="text-primary-bright">Advanced</span>
        </div>
      </div>

      {/* Overall Track Completion Summary */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-6 p-5 md:grid-cols-4 md:items-center">
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-secondary">Overall Track Completion</span>
              <span className="font-semibold tabular-nums text-foreground">
                {overallSummary.avgProgress}%
              </span>
            </div>
            <ProgressBar
              value={overallSummary.avgProgress}
              max={100}
              color={overallSummary.avgProgress === 100 ? 'green' : 'red'}
              size="md"
            />
            <p className="text-xs text-muted">
              {overallSummary.enrolledPaths} of {overallSummary.totalPaths} paths active &middot;{' '}
              {overallSummary.completedPaths} completed
            </p>
          </div>

          <div className="flex items-center gap-3 md:border-l md:border-border-subtle md:pl-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-muted)] text-primary-bright">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <p className="text-lg font-bold tabular-nums text-foreground">
                {overallSummary.totalPaths}
              </p>
              <p className="text-xs text-muted">Curated tracks</p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:border-l md:border-border-subtle md:pl-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-warning)]/30 bg-[var(--color-warning-muted)] text-warning">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <p className="text-lg font-bold tabular-nums text-foreground">
                {overallSummary.totalXpAvailable.toLocaleString()}
              </p>
              <p className="text-xs text-muted">Total track XP</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Path Cards */}
      <div className="space-y-5">
        {trackStats.map(
          ({
            path,
            uniqueConcepts,
            uniqueProblems,
            doneConcepts,
            doneProblems,
            totalItems,
            doneItems,
            percent,
            isEnrolled,
          }) => {
            const isExpanded = Boolean(expandedPaths[path.id]);
            const levelLabel = DIFFICULTY_LEVEL_LABEL[path.difficulty];

            return (
              <Card key={path.id} className="overflow-hidden border-border/90">
                <CardHeader className="pb-4">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <DifficultyBadge difficulty={path.difficulty} />
                        <Badge variant="outline" size="sm">
                          {levelLabel}
                        </Badge>
                        <Badge variant="default" size="sm">
                          {path.category}
                        </Badge>
                        {percent === 100 && (
                          <Badge variant="success" size="sm">
                            Completed
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-xl">{path.title}</CardTitle>
                      <CardDescription className="text-sm leading-relaxed">
                        {path.description}
                      </CardDescription>
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-secondary">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-muted" />
                          ~{path.estimatedHours} hrs
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-muted" />
                          {doneConcepts}/{uniqueConcepts.length} concepts
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Code2 className="h-3.5 w-3.5 text-muted" />
                          {doneProblems}/{uniqueProblems.length} problems
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-primary-bright font-medium">
                          <Sparkles className="h-3.5 w-3.5" />+{path.xpReward} XP
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpand(path.id)}
                        rightIcon={
                          isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )
                        }
                      >
                        {isExpanded ? 'Hide Modules' : `View ${path.modules.length} Modules`}
                      </Button>

                      {isEnrolled ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setExpandedPaths((prev) => ({ ...prev, [path.id]: true }))}
                          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                        >
                          {percent === 100 ? 'Review Path' : 'Continue'}
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleEnroll(path.id, path.title)}
                        >
                          Enroll in Path
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Path Progress Bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">
                        {doneItems} of {totalItems} milestones completed
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">{percent}%</span>
                    </div>
                    <ProgressBar
                      value={doneItems}
                      max={totalItems || 1}
                      color={percent === 100 ? 'green' : 'red'}
                      size="sm"
                    />
                  </div>
                </CardHeader>

                {/* Expandable Module Breakdown */}
                {isExpanded && (
                  <CardContent className="border-t border-border-subtle bg-deep/40 p-5 space-y-3">
                    {path.modules
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map((mod) => {
                        const modTotal = mod.conceptIds.length + mod.problemSlugs.length;
                        const modDone =
                          mod.conceptIds.filter((id) => completedConceptSet.has(id)).length +
                          mod.problemSlugs.filter((slug) => solvedProblemSet.has(slug)).length;
                        const modComplete = modTotal > 0 && modDone === modTotal;

                        return (
                          <div
                            key={mod.id}
                            className="rounded-xl border border-border bg-card p-4 transition-colors"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex items-start gap-3">
                                <div
                                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                    modComplete
                                      ? 'bg-[var(--color-success-muted)] text-success'
                                      : 'bg-elevated text-secondary border border-border'
                                  }`}
                                >
                                  {modComplete ? (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  ) : (
                                    mod.order
                                  )}
                                </div>
                                <div>
                                  <h3 className="text-sm font-semibold text-foreground">
                                    {mod.title}
                                  </h3>
                                  <p className="text-xs text-secondary mt-0.5">
                                    {mod.description}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 pl-9 sm:pl-0 shrink-0 text-xs text-muted">
                                <span>{mod.durationMinutes} min</span>
                                <span className="font-medium text-secondary">
                                  {modDone}/{modTotal} done
                                </span>
                              </div>
                            </div>

                            {/* Linked Concepts & Problems */}
                            <div className="mt-3 grid grid-cols-1 gap-2 pl-9 sm:grid-cols-2">
                              {mod.conceptIds.map((conceptId) => {
                                const concept = conceptMap.get(conceptId);
                                const isDone = completedConceptSet.has(conceptId);
                                return (
                                  <Link
                                    key={conceptId}
                                    to={`/concepts?id=${conceptId}`}
                                    className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-elevated px-3 py-2 text-xs transition-colors hover:border-[var(--color-accent-border)] hover:bg-hover"
                                  >
                                    <span className="flex items-center gap-2 min-w-0">
                                      <BookOpen
                                        className={`h-3.5 w-3.5 shrink-0 ${
                                          isDone ? 'text-success' : 'text-primary-bright'
                                        }`}
                                      />
                                      <span className="truncate font-medium text-foreground">
                                        {concept?.title ?? conceptId}
                                      </span>
                                    </span>
                                    {isDone ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                                    ) : (
                                      <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted">
                                        Concept
                                      </span>
                                    )}
                                  </Link>
                                );
                              })}

                              {mod.problemSlugs.map((slug) => {
                                const problem = problemMap.get(slug);
                                const isDone = solvedProblemSet.has(slug);
                                return (
                                  <Link
                                    key={slug}
                                    to={`/problems/${slug}`}
                                    className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-elevated px-3 py-2 text-xs transition-colors hover:border-[var(--color-accent-border)] hover:bg-hover"
                                  >
                                    <span className="flex items-center gap-2 min-w-0">
                                      <Code2
                                        className={`h-3.5 w-3.5 shrink-0 ${
                                          isDone ? 'text-success' : 'text-warning'
                                        }`}
                                      />
                                      <span className="truncate font-medium text-foreground">
                                        {problem?.title ?? slug}
                                      </span>
                                    </span>
                                    {isDone ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                                    ) : problem ? (
                                      <DifficultyBadge difficulty={problem.difficulty} />
                                    ) : (
                                      <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted">
                                        Problem
                                      </span>
                                    )}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                  </CardContent>
                )}
              </Card>
            );
          }
        )}
      </div>
    </div>
  );
}
