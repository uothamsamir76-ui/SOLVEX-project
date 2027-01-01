import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Lightbulb,
  ListChecks,
  Search,
  Sparkles,
  X,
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
import { Input, Select } from '../components/ui/Input';
import { Tabs } from '../components/ui/Tabs';
import { useToast } from '../components/ui/Toast';
import { SolvexEmptyState } from '../components/brand/SolvexBrandExtras';
import { ConceptVisualizer } from '../components/concepts/ConceptVisualizer';
import { useProgress } from '../contexts/ProgressContext';
import { CONCEPTS } from '../data/concepts';
import { CONCEPT_EXTRAS } from '../data/conceptExtras';
import { PROBLEMS } from '../data/problems';
import type { ConceptLesson, Difficulty, Language } from '../types';

const LANGUAGE_LABELS: Record<Language, string> = {
  javascript: 'JavaScript',
  python: 'Python',
  cpp: 'C++',
};

export function ConceptsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { progress, toggleConceptComplete } = useProgress();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [selectedId, setSelectedId] = useState<string | null>(
    () => searchParams.get('id') || CONCEPTS[0]?.id || null
  );
  const [activeLang, setActiveLang] = useState<Language>('javascript');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam && CONCEPTS.some((c) => c.id === idParam)) {
      setSelectedId(idParam);
    }
  }, [searchParams]);

  const completedSet = useMemo(
    () => new Set(progress.completedConceptIds),
    [progress.completedConceptIds]
  );

  const topics = useMemo(
    () => ['All', ...Array.from(new Set(CONCEPTS.map((c) => c.category))).sort()],
    []
  );

  const filteredConcepts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CONCEPTS.filter((concept) => {
      if (topicFilter !== 'All' && concept.category !== topicFilter) return false;
      if (difficultyFilter !== 'All' && concept.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        concept.title.toLowerCase().includes(q) ||
        concept.summary.toLowerCase().includes(q) ||
        concept.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, topicFilter, difficultyFilter]);

  const selectedConcept: ConceptLesson | null = useMemo(() => {
    if (!selectedId) return null;
    return CONCEPTS.find((c) => c.id === selectedId) ?? null;
  }, [selectedId]);

  const activeSample = useMemo(() => {
    if (!selectedConcept) return null;
    return (
      selectedConcept.codeSamples.find((s) => s.language === activeLang) ??
      selectedConcept.codeSamples[0] ??
      null
    );
  }, [selectedConcept, activeLang]);

  const languageTabs = useMemo(() => {
    if (!selectedConcept) return [];
    return selectedConcept.codeSamples.map((sample) => ({
      id: sample.language,
      label: LANGUAGE_LABELS[sample.language],
    }));
  }, [selectedConcept]);

  const problemMap = useMemo(() => new Map(PROBLEMS.map((p) => [p.slug, p])), []);

  const handleSelectConcept = (conceptId: string) => {
    setSelectedId(conceptId);
    setSearchParams({ id: conceptId }, { replace: true });
    const next = CONCEPTS.find((c) => c.id === conceptId);
    if (next && !next.codeSamples.some((s) => s.language === activeLang) && next.codeSamples[0]) {
      setActiveLang(next.codeSamples[0].language);
    }
  };

  const handleToggleComplete = (concept: ConceptLesson) => {
    const wasCompleted = completedSet.has(concept.id);
    toggleConceptComplete(concept.id);
    toast({
      title: wasCompleted ? 'Concept marked incomplete' : 'Concept completed!',
      description: wasCompleted
        ? `Removed "${concept.title}" from completed lessons.`
        : `Mastered "${concept.title}" (+${concept.xpReward} XP).`,
      variant: wasCompleted ? 'info' : 'success',
    });
  };

  const handleCopyCode = async (code: string, key: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      toast({ title: 'Code copied to clipboard', variant: 'success' });
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      toast({
        title: 'Copy failed',
        description: 'Please select and copy the code manually.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary-bright uppercase">
            <BookOpen className="h-3.5 w-3.5" />
            Core Curriculum
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            All Concepts
          </h1>
          <p className="text-sm text-secondary">
            Master essential algorithms and data structures with annotated multi-language examples.
          </p>
        </div>

        <Badge variant="success" size="md">
          {completedSet.size} / {CONCEPTS.length} Completed
        </Badge>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <Input
              placeholder="Search concepts (e.g., Binary Search, DP, Graphs)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              rightIcon={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-muted hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : undefined
              }
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              aria-label="Filter by topic"
            >
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic === 'All' ? 'All Topics' : topic}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'All' | Difficulty)}
              aria-label="Filter by difficulty"
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Split Layout: Concept Catalog + Interactive Lesson Viewer */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Concept Cards List */}
        <div className="xl:col-span-5 space-y-3">
          {filteredConcepts.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <SolvexEmptyState
                  icon={<BookOpen className="h-6 w-6" />}
                  title="No matching concepts"
                  description="Try adjusting your search or clearing the active filters."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSearchQuery('');
                        setTopicFilter('All');
                        setDifficultyFilter('All');
                      }}
                    >
                      Reset Filters
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              {filteredConcepts.map((concept) => {
                const isSelected = selectedConcept?.id === concept.id;
                const isDone = completedSet.has(concept.id);

                return (
                  <button
                    key={concept.id}
                    type="button"
                    onClick={() => handleSelectConcept(concept.id)}
                    className={`w-full text-left rounded-xl border p-4 transition-all ${
                      isSelected
                        ? 'border-[var(--color-accent-primary)] bg-[var(--color-accent-muted)] shadow-sm'
                        : 'border-border bg-card hover:border-border hover:bg-hover/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <DifficultyBadge difficulty={concept.difficulty} />
                        <Badge variant="default" size="sm">
                          {concept.category}
                        </Badge>
                      </div>
                      {isDone && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                      )}
                    </div>

                    <h3 className="mt-2.5 text-sm font-semibold text-foreground">
                      {concept.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-secondary">
                      {concept.summary}
                    </p>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {concept.durationMinutes} min read
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-primary-bright">
                        <Sparkles className="h-3 w-3" />+{concept.xpReward} XP
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Interactive Lesson Viewer */}
        <div className="xl:col-span-7">
          {selectedConcept ? (
            <Card className="xl:sticky xl:top-20 overflow-hidden">
              <CardHeader className="border-b border-border-subtle pb-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <DifficultyBadge difficulty={selectedConcept.difficulty} />
                      <Badge variant="outline" size="sm">
                        {selectedConcept.category}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Clock className="h-3 w-3" />
                        {selectedConcept.durationMinutes} min
                      </span>
                    </div>
                    <CardTitle className="text-xl">{selectedConcept.title}</CardTitle>
                    <CardDescription>{selectedConcept.summary}</CardDescription>
                  </div>

                  <Button
                    variant={completedSet.has(selectedConcept.id) ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => handleToggleComplete(selectedConcept)}
                    leftIcon={
                      completedSet.has(selectedConcept.id) ? (
                        <CheckCircle2 className="h-4 w-4 text-success" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )
                    }
                    className="shrink-0"
                  >
                    {completedSet.has(selectedConcept.id) ? 'Completed' : 'Mark Complete'}
                  </Button>
                </div>

                {(selectedConcept.timeComplexity || selectedConcept.spaceComplexity) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {selectedConcept.timeComplexity && (
                      <Badge variant="info" size="sm">
                        Time: {selectedConcept.timeComplexity}
                      </Badge>
                    )}
                    {selectedConcept.spaceComplexity && (
                      <Badge variant="default" size="sm">
                        Space: {selectedConcept.spaceComplexity}
                      </Badge>
                    )}
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-6 p-5">
                {/* Interactive Visualization right at the top so learners grasp the idea instantly */}
                <ConceptVisualizer conceptId={selectedConcept.id} />

                {/* Explanation Paragraphs */}
                <div className="space-y-3 text-sm leading-relaxed text-secondary">
                  {selectedConcept.content.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {/* Step-by-step Worked Example */}
                {(() => {
                  const extra = CONCEPT_EXTRAS[selectedConcept.id];
                  const example = selectedConcept.workedExample ?? extra?.workedExample;
                  if (!example) return null;
                  return (
                    <div className="rounded-xl border border-border bg-elevated p-4 space-y-3">
                      <h4 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase font-mono">
                        <ListChecks className="h-3.5 w-3.5 text-success" />
                        Worked Example: {example.title}
                      </h4>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="rounded-lg border border-border-subtle bg-deep px-3 py-2">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">Input</div>
                          <div className="mt-0.5 font-mono text-xs text-foreground">{example.input}</div>
                        </div>
                        <div className="rounded-lg border border-border-subtle bg-deep px-3 py-2">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-muted">Output</div>
                          <div className="mt-0.5 font-mono text-xs text-success font-semibold">{example.output}</div>
                        </div>
                      </div>
                      <ol className="space-y-1.5 list-decimal list-inside text-xs leading-relaxed text-secondary">
                        {example.steps.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ol>
                    </div>
                  );
                })()}

                {/* Key Takeaways */}
                {selectedConcept.keyTakeaways.length > 0 && (
                  <div className="rounded-xl border border-border bg-elevated p-4 space-y-2.5">
                    <h4 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-foreground uppercase">
                      <Lightbulb className="h-3.5 w-3.5 text-warning" />
                      Key Takeaways
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedConcept.keyTakeaways.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-secondary">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tabbed Code Examples */}
                {activeSample && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Tabs
                        items={languageTabs}
                        activeId={activeSample.language}
                        onChange={(id) => setActiveLang(id as Language)}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleCopyCode(
                            activeSample.code,
                            `${selectedConcept.id}-${activeSample.language}`
                          )
                        }
                        leftIcon={
                          copiedKey === `${selectedConcept.id}-${activeSample.language}` ? (
                            <Check className="h-3.5 w-3.5 text-success" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )
                        }
                      >
                        {copiedKey === `${selectedConcept.id}-${activeSample.language}`
                          ? 'Copied'
                          : 'Copy Code'}
                      </Button>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-border bg-deep">
                      <div className="flex items-center justify-between border-b border-border-subtle bg-charcoal px-4 py-2 text-[11px] font-medium text-muted">
                        <span>{LANGUAGE_LABELS[activeSample.language]}</span>
                        {activeSample.caption && (
                          <span className="truncate max-w-[70%] text-right">
                            {activeSample.caption}
                          </span>
                        )}
                      </div>
                      <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-foreground font-mono">
                        <code>{activeSample.code}</code>
                      </pre>
                    </div>
                  </div>
                )}

                {/* Trusted External References */}
                {(() => {
                  const extra = CONCEPT_EXTRAS[selectedConcept.id];
                  const refs = selectedConcept.references ?? extra?.references ?? [];
                  if (refs.length === 0) return null;
                  return (
                    <div className="space-y-2.5 border-t border-border-subtle pt-4">
                      <h4 className="text-xs font-semibold tracking-wider text-muted uppercase font-mono">
                        Learn More · Trusted References
                      </h4>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {refs.map((ref) => (
                          <a
                            key={ref.url}
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col justify-between gap-1.5 rounded-lg border border-border bg-elevated px-3 py-2.5 text-xs transition-colors hover:border-[var(--color-accent-border)] hover:bg-hover"
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <Badge variant="outline" size="sm">
                                {ref.source}
                              </Badge>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-primary-bright" />
                            </div>
                            <span className="font-medium text-foreground leading-snug line-clamp-2">
                              {ref.title}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Related Problems */}
                {selectedConcept.relatedProblemSlugs.length > 0 && (
                  <div className="space-y-2.5 border-t border-border-subtle pt-4">
                    <h4 className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Practice This Concept
                    </h4>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {selectedConcept.relatedProblemSlugs.map((slug) => {
                        const problem = problemMap.get(slug);
                        return (
                          <Link
                            key={slug}
                            to={`/problems/${slug}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated px-3 py-2.5 text-xs transition-colors hover:border-[var(--color-accent-border)] hover:bg-hover"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Code2 className="h-3.5 w-3.5 shrink-0 text-primary-bright" />
                              <span className="truncate font-medium text-foreground">
                                {problem?.title ?? slug}
                              </span>
                            </span>
                            {problem ? (
                              <DifficultyBadge difficulty={problem.difficulty} />
                            ) : (
                              <ArrowRight className="h-3.5 w-3.5 text-muted" />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-16">
                <SolvexEmptyState
                  icon={<BookOpen className="h-6 w-6" />}
                  title="Select a concept to study"
                  description="Choose any lesson from the catalog to read the full explanation and code examples."
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
