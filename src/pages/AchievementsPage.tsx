import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Flame,
  Lock,
  Route as RouteIcon,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Tabs } from '../components/ui/Tabs';
import { SolvexEmptyState } from '../components/brand/SolvexBrandExtras';
import { useProgress } from '../contexts/ProgressContext';
import { ACHIEVEMENTS } from '../data/achievements';
import type { Achievement, AchievementTier } from '../types';

type FilterId = 'all' | 'unlocked' | 'locked' | AchievementTier;

const TIER_STYLES: Record<
  AchievementTier,
  { label: string; border: string; iconBg: string; badgeVariant: 'default' | 'warning' | 'primary' | 'info' }
> = {
  bronze: {
    label: 'Bronze',
    border: 'border-[#CD7F32]/40',
    iconBg: 'bg-[#CD7F32]/15 text-[#CD7F32]',
    badgeVariant: 'warning',
  },
  silver: {
    label: 'Silver',
    border: 'border-secondary/40',
    iconBg: 'bg-elevated text-foreground',
    badgeVariant: 'default',
  },
  gold: {
    label: 'Gold',
    border: 'border-[var(--color-warning)]/45',
    iconBg: 'bg-[var(--color-warning-muted)] text-warning',
    badgeVariant: 'warning',
  },
  crimson: {
    label: 'Platinum',
    border: 'border-[var(--color-accent-border)]',
    iconBg: 'bg-[var(--color-accent-muted)] text-primary-bright',
    badgeVariant: 'primary',
  },
};

function getCategoryIcon(category: Achievement['category']) {
  switch (category) {
    case 'problems':
      return <Code2 className="h-5 w-5" />;
    case 'streak':
      return <Flame className="h-5 w-5" />;
    case 'concepts':
      return <BookOpen className="h-5 w-5" />;
    case 'paths':
      return <RouteIcon className="h-5 w-5" />;
    case 'community':
      return <Users className="h-5 w-5" />;
    default:
      return <Award className="h-5 w-5" />;
  }
}

export function AchievementsPage() {
  const { progress } = useProgress();
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');

  const unlockedSet = useMemo(
    () => new Set(progress.unlockedAchievementIds),
    [progress.unlockedAchievementIds]
  );

  // Compute real progress for each achievement
  const enrichedAchievements = useMemo(() => {
    return ACHIEVEMENTS.map((achievement) => {
      const isUnlocked = unlockedSet.has(achievement.id);
      let currentValue = 0;

      if (achievement.category === 'problems') {
        currentValue = progress.solvedProblemSlugs.length;
      } else if (achievement.category === 'streak') {
        currentValue = Math.max(progress.streak, progress.maxStreak);
      } else if (achievement.category === 'concepts') {
        currentValue = progress.completedConceptIds.length;
      } else if (achievement.category === 'paths') {
        currentValue = progress.enrolledPathIds.length + progress.completedModuleIds.length;
      } else if (achievement.category === 'community') {
        currentValue = isUnlocked ? achievement.targetValue : Math.min(1, progress.submissions.length);
      }

      if (isUnlocked) {
        currentValue = Math.max(currentValue, achievement.targetValue);
      }

      const clamped = Math.min(currentValue, achievement.targetValue);
      const percent =
        achievement.targetValue > 0
          ? Math.round((clamped / achievement.targetValue) * 100)
          : isUnlocked
          ? 100
          : 0;

      return {
        achievement,
        isUnlocked,
        currentValue: clamped,
        percent,
      };
    });
  }, [progress, unlockedSet]);

  const unlockedCount = enrichedAchievements.filter((a) => a.isUnlocked).length;
  const totalCount = enrichedAchievements.length;
  const xpFromAchievements = enrichedAchievements
    .filter((a) => a.isUnlocked)
    .reduce((sum, a) => sum + a.achievement.xpReward, 0);
  const nextMilestoneXp = Math.ceil((progress.xp + 1) / 500) * 500;
  const currentLevel = Math.floor(progress.xp / 500) + 1;

  const filterTabs = useMemo(
    () => [
      { id: 'all', label: 'All', count: totalCount },
      { id: 'unlocked', label: 'Unlocked', count: unlockedCount },
      { id: 'locked', label: 'Locked', count: totalCount - unlockedCount },
      { id: 'bronze', label: 'Bronze' },
      { id: 'silver', label: 'Silver' },
      { id: 'gold', label: 'Gold' },
      { id: 'crimson', label: 'Platinum' },
    ],
    [totalCount, unlockedCount]
  );

  const filteredAchievements = useMemo(() => {
    return enrichedAchievements.filter(({ achievement, isUnlocked }) => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'unlocked') return isUnlocked;
      if (activeFilter === 'locked') return !isUnlocked;
      return achievement.tier === activeFilter;
    });
  }, [enrichedAchievements, activeFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary-bright uppercase">
          <Trophy className="h-3.5 w-3.5" />
          Milestones &amp; Badges
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Achievements
        </h1>
        <p className="text-sm text-secondary">
          Earn badges and bonus XP by solving challenges, keeping streaks, and completing paths.
        </p>
      </div>

      {/* XP Milestone Header Card */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <Zap className="h-4 w-4 text-primary-bright" />
                Level {currentLevel} Progress
              </span>
              <span className="tabular-nums text-secondary">
                {progress.xp.toLocaleString()} / {nextMilestoneXp.toLocaleString()} XP
              </span>
            </div>
            <ProgressBar
              value={progress.xp % 500}
              max={500}
              color="red"
              size="md"
            />
            <p className="text-xs text-muted">
              {(nextMilestoneXp - progress.xp).toLocaleString()} XP until Level {currentLevel + 1}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6 lg:border-l lg:border-border-subtle lg:pl-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success-muted)] text-success">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold tabular-nums text-foreground">
                  {unlockedCount} / {totalCount}
                </p>
                <p className="text-xs text-muted">Unlocked</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-muted)] text-primary-bright">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold tabular-nums text-foreground">
                  +{xpFromAchievements.toLocaleString()}
                </p>
                <p className="text-xs text-muted">Badge XP earned</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter Tabs */}
      <div className="overflow-x-auto pb-1">
        <Tabs
          items={filterTabs}
          activeId={activeFilter}
          onChange={(id) => setActiveFilter(id as FilterId)}
        />
      </div>

      {/* Badge Grid */}
      {filteredAchievements.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <SolvexEmptyState
              icon={<Award className="h-6 w-6" />}
              title="No achievements in this filter"
              description="Try switching back to All achievements to view your full badge roadmap."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAchievements.map(({ achievement, isUnlocked, currentValue, percent }) => {
            const tierMeta = TIER_STYLES[achievement.tier];

            return (
              <Card
                key={achievement.id}
                className={`transition-all ${
                  isUnlocked
                    ? `${tierMeta.border} bg-card`
                    : 'border-border-subtle bg-card/70 opacity-85 hover:opacity-100'
                }`}
              >
                <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                          isUnlocked
                            ? `${tierMeta.iconBg} ${tierMeta.border}`
                            : 'border-border-subtle bg-elevated text-muted'
                        }`}
                      >
                        {isUnlocked ? (
                          getCategoryIcon(achievement.category)
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Badge
                          variant={isUnlocked ? tierMeta.badgeVariant : 'outline'}
                          size="sm"
                        >
                          {tierMeta.label}
                        </Badge>
                        {isUnlocked && (
                          <Badge variant="success" size="sm">
                            Unlocked
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h3
                        className={`text-sm font-semibold ${
                          isUnlocked ? 'text-foreground' : 'text-secondary'
                        }`}
                      >
                        {achievement.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-muted">
                        {achievement.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border-subtle">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted">{achievement.requirementLabel}</span>
                      <span className="font-semibold tabular-nums text-primary-bright">
                        +{achievement.xpReward} XP
                      </span>
                    </div>

                    <ProgressBar
                      value={currentValue}
                      max={achievement.targetValue || 1}
                      color={isUnlocked ? 'green' : 'red'}
                      size="sm"
                    />

                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span className="tabular-nums">
                        {currentValue} / {achievement.targetValue}
                      </span>
                      <span className="tabular-nums">{percent}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
