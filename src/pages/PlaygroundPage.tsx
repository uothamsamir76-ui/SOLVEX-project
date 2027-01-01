import React, { useState, useRef, useCallback } from 'react';
import {
  Play,
  Copy,
  RotateCcw,
  Save,
  Trash2,
  Terminal,
  Clock,
  FolderOpen,
  Info,
  Eraser,
  Code2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Select } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { useProgress } from '../contexts/ProgressContext';
import { runJavaScript, runRemoteCode } from '../lib/codeRunner';
import type { Language, SavedSnippet } from '../types';

const STARTER_TEMPLATES: Record<Language, Array<{ id: string; name: string; code: string }>> = {
  javascript: [
    {
      id: 'js-hello',
      name: 'Two Sum Quick Test',
      code: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n\nconsole.log("Result:", twoSum([2, 7, 11, 15], 9));\nconsole.log("Result:", twoSum([3, 2, 4], 6));`,
    },
    {
      id: 'js-fib',
      name: 'Fibonacci (Memoized)',
      code: `function fib(n, memo = {}) {\n  if (n <= 1) return n;\n  if (memo[n] !== undefined) return memo[n];\n  memo[n] = fib(n - 1, memo) + fib(n - 2, memo);\n  return memo[n];\n}\n\nfor (let i = 0; i <= 10; i++) {\n  console.log(\`fib(\${i}) = \${fib(i)}\`);\n}`,
    },
    {
      id: 'js-bfs',
      name: 'BFS Graph Traversal',
      code: `const graph = {\n  A: ['B', 'C'],\n  B: ['D', 'E'],\n  C: ['F'],\n  D: [], E: ['F'], F: []\n};\n\nfunction bfs(start) {\n  const queue = [start];\n  const visited = new Set([start]);\n  const order = [];\n  while (queue.length) {\n    const node = queue.shift();\n    order.push(node);\n    for (const next of graph[node]) {\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push(next);\n      }\n    }\n  }\n  return order;\n}\n\nconsole.log("BFS Order:", bfs('A').join(' -> '));`,
    },
  ],
  python: [
    {
      id: 'py-two-sum',
      name: 'Two Sum (Hash Map)',
      code: `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], i]\n        seen[num] = i\n    return []\n\nprint("Result:", two_sum([2, 7, 11, 15], 9))`,
    },
    {
      id: 'py-binary',
      name: 'Binary Search',
      code: `def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n\nprint("Index:", binary_search([1, 3, 5, 7, 9, 11], 7))`,
    },
  ],
  cpp: [
    {
      id: 'cpp-hello',
      name: 'Fast I/O Template',
      code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    vector<int> nums = {2, 7, 11, 15};\n    cout << "SOLVEX C++ Ready! Size = " << nums.size() << "\\n";\n    return 0;\n}`,
    },
    {
      id: 'cpp-sort',
      name: 'Sort & Prefix Sum',
      code: `#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> a = {5, 2, 9, 1, 5, 6};\n    sort(a.begin(), a.end());\n    int sum = 0;\n    for (int x : a) {\n        sum += x;\n        cout << sum << " ";\n    }\n    cout << "\\n";\n    return 0;\n}`,
    },
  ],
};

export const PlaygroundPage: React.FC = () => {
  const { toast } = useToast();
  const { snippets, settings, saveSnippet, deleteSnippet } = useProgress();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const initialLang: Language = settings?.defaultLanguage ?? 'javascript';
  const [language, setLanguage] = useState<Language>(initialLang);
  const [code, setCode] = useState<string>(STARTER_TEMPLATES[initialLang][0].code);
  const [snippetTitle, setSnippetTitle] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [stdout, setStdout] = useState<string[]>([]);
  const [stderr, setStderr] = useState<string[]>([]);
  const [runtimeMs, setRuntimeMs] = useState<number | null>(null);

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    setCode(STARTER_TEMPLATES[nextLang][0].code);
    setStdout([]);
    setStderr([]);
    setRuntimeMs(null);
  };

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    setStdout([]);
    setStderr([]);
    try {
      if (language === 'javascript') {
        const res = await runJavaScript(code, { timeoutMs: 3000 });
        setStdout(res.stdout);
        setStderr(res.error ? [...res.stderr, res.error] : res.stderr);
        setRuntimeMs(res.runtimeMs);
        toast({
          title: res.error ? 'Finished with error' : 'Executed successfully',
          description: `Runtime: ${res.runtimeMs}ms`,
          variant: res.error ? 'error' : 'success',
        });
      } else {
        const res = await runRemoteCode(language, code);
        setStdout(res.stdout);
        setStderr(res.error && res.stderr.length === 0 ? [res.error] : res.stderr);
        setRuntimeMs(res.runtimeMs);
        toast({
          title: res.error ? res.error : 'Compiled & executed successfully',
          description: `${language === 'cpp' ? 'GCC 14 (C++ 20)' : 'Python 3.12'} · ${res.runtimeMs}ms`,
          variant: res.error ? 'error' : 'success',
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected execution error';
      setStderr([msg]);
    } finally {
      setRunning(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast({ title: 'Copied to clipboard', variant: 'success' });
    } catch {
      toast({ title: 'Could not copy code', variant: 'error' });
    }
  };

  const handleReset = () => {
    setCode(STARTER_TEMPLATES[language][0].code);
    setStdout([]);
    setStderr([]);
    setRuntimeMs(null);
  };

  const handleSaveSnippet = () => {
    const title = snippetTitle.trim() || `${language.toUpperCase()} Snippet ${snippets.length + 1}`;
    const now = new Date().toISOString();
    const snippet: SavedSnippet = {
      id: `snip_${Date.now()}`,
      title,
      language,
      code,
      input: '',
      createdAt: now,
      updatedAt: now,
    };
    saveSnippet(snippet);
    setSnippetTitle('');
    toast({
      title: 'Snippet saved',
      description: `"${title}" added to your saved snippets.`,
      variant: 'success',
    });
  };

  const handleLoadSnippet = (snippet: SavedSnippet) => {
    setLanguage(snippet.language);
    setCode(snippet.code);
    setSnippetTitle(snippet.title);
    setStdout([]);
    setStderr([]);
    setRuntimeMs(null);
    toast({ title: 'Snippet loaded', description: snippet.title, variant: 'info' });
  };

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

  const lineCount = Math.max(code.split('\n').length, 1);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Code Playground</h1>
          <p className="mt-1 text-sm text-secondary">
            Write and run JavaScript (Web Worker), Python 3.12, and C++ 20 (GCC 14) live in real time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">
            {language === 'javascript'
              ? 'Live Web Worker'
              : language === 'cpp'
              ? 'Live GCC 14'
              : 'Live Python 3.12'}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Main Editor & Console */}
        <div className="space-y-4 xl:col-span-8">
          <Card className="overflow-hidden">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-elevated/50 px-3 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as Language)}
                  className="h-8 min-w-[140px] py-1 text-xs"
                  aria-label="Language"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python 3</option>
                  <option value="cpp">C++ 20</option>
                </Select>
                <Select
                  value=""
                  onChange={(e) => {
                    const tpl = STARTER_TEMPLATES[language].find((t) => t.id === e.target.value);
                    if (tpl) setCode(tpl.code);
                  }}
                  className="h-8 min-w-[160px] py-1 text-xs"
                  aria-label="Starter template"
                >
                  <option value="" disabled>
                    Load template...
                  </option>
                  {STARTER_TEMPLATES[language].map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleCopy} leftIcon={<Copy className="h-3.5 w-3.5" />}>
                  Copy
                </Button>
                <Button variant="ghost" size="sm" onClick={handleReset} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
                  Reset
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  loading={running}
                  onClick={handleRun}
                  leftIcon={<Play className="h-3.5 w-3.5" />}
                >
                  Run Code
                </Button>
              </div>
            </div>

            {language !== 'javascript' && (
              <div className="flex items-center gap-2 border-b border-border bg-warning/10 px-4 py-2 text-xs text-warning">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {language === 'python' ? 'Python 3' : 'C++ 20'} runs in simulated browser mode. Switch to <strong>JavaScript</strong> for full sandboxed execution.
                </span>
              </div>
            )}

            {/* Code Editor */}
            <div className="flex min-h-[360px] overflow-auto bg-deep">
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
                style={{ fontSize: `${settings?.editorFontSize ?? 13}px` }}
                className="w-full flex-1 resize-none bg-transparent p-4 font-mono leading-6 text-foreground outline-none focus:ring-0"
              />
            </div>
          </Card>

          {/* Console Output */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border bg-elevated/50 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Terminal className="h-3.5 w-3.5 text-primary-bright" />
                Console Output
              </div>
              <div className="flex items-center gap-3">
                {runtimeMs !== null && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-secondary">
                    <Clock className="h-3 w-3" />
                    {runtimeMs}ms
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setStdout([]);
                    setStderr([]);
                    setRuntimeMs(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
            </div>
            <div className="min-h-[140px] max-h-64 overflow-y-auto bg-deep p-4 font-mono text-xs leading-6">
              {stdout.length === 0 && stderr.length === 0 ? (
                <span className="text-muted">Click &ldquo;Run Code&rdquo; to see stdout and stderr here.</span>
              ) : (
                <>
                  {stdout.map((line, idx) => (
                    <div key={`out-${idx}`} className="text-foreground whitespace-pre-wrap">
                      {line}
                    </div>
                  ))}
                  {stderr.map((line, idx) => (
                    <div key={`err-${idx}`} className="text-danger whitespace-pre-wrap">
                      {line}
                    </div>
                  ))}
                </>
              )}
            </div>
          </Card>
        </div>

        {/* Saved Snippets Sidebar */}
        <div className="xl:col-span-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Save className="h-4 w-4 text-primary-bright" />
                Save Current Snippet
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                value={snippetTitle}
                onChange={(e) => setSnippetTitle(e.target.value)}
                placeholder="e.g. Sliding Window Template"
              />
              <Button
                variant="primary"
                className="w-full"
                onClick={handleSaveSnippet}
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Snippet
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-primary-bright" />
                  Saved Snippets
                </span>
                <Badge variant="outline" size="sm">
                  {snippets.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {snippets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted">
                  <Code2 className="mx-auto mb-2 h-5 w-5 opacity-60" />
                  No saved snippets yet. Save your code above for quick reuse.
                </div>
              ) : (
                snippets.map((snippet) => (
                  <div
                    key={snippet.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated/40 p-3 transition-colors hover:bg-hover/60"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadSnippet(snippet)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-sm font-medium text-foreground">
                        {snippet.title}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted">
                        <span className="uppercase">{snippet.language}</span>
                        <span>•</span>
                        <span>{new Date(snippet.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteSnippet(snippet.id);
                        toast({ title: 'Snippet deleted', variant: 'info' });
                      }}
                      className="rounded-md p-1.5 text-muted hover:bg-danger/10 hover:text-danger"
                      aria-label={`Delete ${snippet.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
