import React, { useMemo, useState } from 'react';
import { Trophy, Flame, Search, Crown, Medal, Award, Zap } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Tabs } from '../components/ui/Tabs';
import { SolvexEmptyState } from '../components/brand/SolvexBrandExtras';
import { useProgress } from '../contexts/ProgressContext';
import type { LeaderboardEntry } from '../types';

type LeaderboardTab = 'global' | 'weekly' | 'streak';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');
}

function getLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / 500) + 1);
}

export const LeaderboardPage: React.FC = () => {
  const { leaderboard } = useProgress();
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('global');
  const [search, setSearch] = useState('');

  const rankedEntries = useMemo(() => {
    const base = [...leaderboard];

    const sorted = base.sort((a, b) => {
      if (activeTab === 'streak') {
        return b.streak - a.streak || b.xp - a.xp;
      }
      if (activeTab === 'weekly') {
        // Deterministic weekly score derived from streak + solved + xp slice
        const scoreA = a.streak * 45 + a.solvedCount * 12 + (a.xp % 300);
        const scoreB = b.streak * 45 + b.solvedCount * 12 + (b.xp % 300);
        return scoreB - scoreA;
      }
      return b.xp - a.xp || b.solvedCount - a.solvedCount;
    });

    return sorted.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));
  }, [leaderboard, activeTab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rankedEntries;
    return rankedEntries.filter(
      (entry) =>
        entry.displayName.toLowerCase().includes(q) ||
        entry.username.toLowerCase().includes(q) ||
        entry.country.toLowerCase().includes(q),
    );
  }, [rankedEntries, search]);

  const topThree = rankedEntries.slice(0, 3);
  const currentUserEntry = rankedEntries.find((e) => e.isCurrentUser);

  const podiumStyles = [
    {
      ring: 'border-primary/60 bg-primary-muted/60',
      badge: 'bg-primary text-white',
      icon: <Crown className="h-4 w-4 text-primary-bright" />,
      order: 'md:order-2 md:-translate-y-2',
    },
    {
      ring: 'border-border bg-elevated/60',
      badge: 'bg-zinc-400 text-zinc-950',
      icon: <Medal className="h-4 w-4 text-zinc-300" />,
      order: 'md:order-1',
    },
    {
      ring: 'border-warning/40 bg-warning/10',
      badge: 'bg-warning text-zinc-950',
      icon: <Award className="h-4 w-4 text-warning" />,
      order: 'md:order-3',
    },
  ];

  const renderMetric = (entry: LeaderboardEntry) => {
    if (activeTab === 'streak') return `${entry.streak} days`;
    if (activeTab === 'weekly') return `${entry.streak * 45 + entry.solvedCount * 12 + (entry.xp % 300)} XP`;
    return `${entry.xp.toLocaleString()} XP`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Leaderboard</h1>
          <p className="mt-1 text-sm text-secondary">
            Compare your progress, streaks, and XP with top problem solvers on SOLVEX.
          </p>
        </div>

        {currentUserEntry && (
          <div className="flex items-center gap-3 rounded-xl border border-primary/35 bg-primary-muted px-4 py-2.5 text-sm">
            <Trophy className="h-4 w-4 text-primary-bright" />
            <div>
              <span className="text-xs text-secondary">Your Rank: </span>
              <span className="font-mono font-bold text-foreground">#{currentUserEntry.rank}</span>
              <span className="mx-2 text-border">•</span>
              <span className="font-mono text-xs text-foreground">
                {currentUserEntry.xp.toLocaleString()} XP
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Tabs
          items={[
            { id: 'global', label: 'Global XP', icon: <Trophy className="h-3.5 w-3.5" /> },
            { id: 'weekly', label: 'Weekly Movers', icon: <Zap className="h-3.5 w-3.5" /> },
            { id: 'streak', label: 'Top Streaks', icon: <Flame className="h-3.5 w-3.5" /> },
          ]}
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as LeaderboardTab)}
        />
        <div className="w-full md:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search solvers..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {/* Top 3 Podium */}
      {topThree.length > 0 && !search.trim() && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 pt-2">
          {topThree.map((entry, index) => {
            const style = podiumStyles[index];
            return (
              <Card
                key={entry.uid}
                className={`relative overflow-hidden border transition-all ${style.ring} ${style.order}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card font-mono text-sm font-bold text-foreground">
                        {getInitials(entry.displayName)}
                        <span
                          className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${style.badge}`}
                        >
                          {entry.rank}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                          {entry.displayName}
                          {entry.isCurrentUser && (
                            <Badge variant="primary" size="sm">
                              You
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-secondary">@{entry.username}</div>
                      </div>
                    </div>
                    {style.icon}
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border-subtle pt-4 text-center">
                    <div>
                      <div className="font-mono text-sm font-bold text-foreground">
                        {renderMetric(entry)}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted">
                        {activeTab === 'streak' ? 'Streak' : activeTab === 'weekly' ? 'Week' : 'Total XP'}
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-sm font-bold text-foreground">
                        {entry.solvedCount}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted">Solved</div>
                    </div>
                    <div>
                      <div className="font-mono text-sm font-bold text-foreground">
                        Lv.{getLevelFromXp(entry.xp)}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted">Level</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Full Rankings Table */}
      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10">
            <SolvexEmptyState
              icon={<Trophy className="h-6 w-6" />}
              title="No solvers found"
              description="No leaderboard entries matched your search query."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-elevated/60 text-xs font-medium uppercase tracking-wider text-muted">
                  <th className="w-16 px-4 py-3 text-center">Rank</th>
                  <th className="px-4 py-3">Solver</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Country</th>
                  <th className="px-4 py-3 text-right">Solved</th>
                  <th className="px-4 py-3 text-right">Streak</th>
                  <th className="px-4 py-3 text-right">
                    {activeTab === 'weekly' ? 'Weekly Score' : 'XP'}
                  </th>
                  <th className="hidden px-4 py-3 text-right md:table-cell">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((entry) => (
                  <tr
                    key={entry.uid}
                    className={`transition-colors ${
                      entry.isCurrentUser
                        ? 'bg-primary-muted/70 hover:bg-primary-muted'
                        : 'hover:bg-hover/60'
                    }`}
                  >
                    <td className="px-4 py-3.5 text-center font-mono text-xs font-bold">
                      <span
                        className={
                          entry.rank === 1
                            ? 'text-primary-bright'
                            : entry.rank === 2
                              ? 'text-foreground'
                              : entry.rank === 3
                                ? 'text-warning'
                                : 'text-secondary'
                        }
                      >
                        #{entry.rank}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-elevated font-mono text-xs font-semibold text-foreground">
                          {getInitials(entry.displayName)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 truncate font-medium text-foreground">
                            {entry.displayName}
                            {entry.isCurrentUser && (
                              <Badge variant="primary" size="sm">
                                You
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted">@{entry.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 text-xs text-secondary sm:table-cell">
                      {entry.country}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-foreground">
                      {entry.solvedCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs">
                      <span className="inline-flex items-center gap-1 text-warning">
                        <Flame className="h-3.5 w-3.5" />
                        {entry.streak}d
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-foreground">
                      {activeTab === 'weekly'
                        ? (entry.streak * 45 + entry.solvedCount * 12 + (entry.xp % 300)).toLocaleString()
                        : entry.xp.toLocaleString()}
                    </td>
                    <td className="hidden px-4 py-3.5 text-right md:table-cell">
                      <Badge variant="outline" size="sm">
                        Lv.{getLevelFromXp(entry.xp)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
