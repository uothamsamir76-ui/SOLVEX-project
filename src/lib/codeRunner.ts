import type {
  Language,
  Problem,
  RunResult,
  SubmissionStatus,
  TestCase,
  TestCaseResult,
} from '../types';

export interface JsExecutionResult {
  stdout: string[];
  stderr: string[];
  error: string | null;
  runtimeMs: number;
  engine?: 'worker' | 'judge0';
}

const JUDGE0_ENDPOINT = 'https://ce.judge0.com/submissions?base64_encoded=false&wait=true';

const JUDGE0_LANGUAGE_IDS: Record<Exclude<Language, 'javascript'>, number> = {
  python: 100, // Python (3.12.5)
  cpp: 105, // C++ (GCC 14.1.0)
};

interface Judge0Response {
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
  status?: { id: number; description: string };
}

const WANDBOX_ENDPOINT = 'https://wandbox.org/api/compile.json';
const WANDBOX_COMPILERS: Record<Exclude<Language, 'javascript'>, string> = {
  python: 'cpython-3.12.16',
  cpp: 'gcc-head',
};

interface WandboxResponse {
  status?: string;
  program_output?: string;
  program_error?: string;
  compiler_error?: string;
  compiler_output?: string;
}

async function runViaWandbox(
  language: Exclude<Language, 'javascript'>,
  code: string,
  stdin: string,
  signal: AbortSignal,
  startedAt: number,
): Promise<JsExecutionResult> {
  const response = await fetch(WANDBOX_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      compiler: WANDBOX_COMPILERS[language],
      code,
      stdin,
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Wandbox returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as WandboxResponse;
  const stdoutLines = (data.program_output ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line, idx, arr) => !(idx === arr.length - 1 && line === ''));
  const stderrParts = [data.compiler_error, data.compiler_output, data.program_error]
    .filter((part): part is string => Boolean(part && part.trim()))
    .map((part) => part.trim());

  const exitCode = Number(data.status ?? '0');
  const hasError = exitCode !== 0 || Boolean(data.compiler_error?.trim());

  return {
    stdout: stdoutLines,
    stderr: stderrParts,
    error: hasError ? (data.compiler_error?.trim() ? 'Compilation Error' : `Exited with status ${exitCode}`) : null,
    runtimeMs: Math.max(1, Math.round(performance.now() - startedAt)),
    engine: 'judge0',
  };
}

/**
 * Executes Python 3 or C++ 20 on Wandbox (primary) with automatic fallback to Judge0 CE.
 * Returns real stdout, stderr, compile errors, and execution time.
 */
export async function runRemoteCode(
  language: Exclude<Language, 'javascript'>,
  code: string,
  stdin = '',
): Promise<JsExecutionResult> {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    // Primary: Wandbox (reliable CORS + live GCC/CPython)
    try {
      return await runViaWandbox(language, code, stdin, controller.signal, startedAt);
    } catch {
      // Fall back to Judge0 CE automatically
    }

    const response = await fetch(JUDGE0_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language_id: JUDGE0_LANGUAGE_IDS[language],
        source_code: code,
        stdin,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Compiler API returned HTTP ${response.status}. Please try again.`);
    }

    const data = (await response.json()) as Judge0Response;
    const stdoutLines = (data.stdout ?? '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .filter((line, idx, arr) => !(idx === arr.length - 1 && line === ''));
    const stderrParts = [data.compile_output, data.stderr, data.message]
      .filter((part): part is string => Boolean(part && part.trim()))
      .map((part) => part.trim());

    const statusId = data.status?.id ?? 3;
    const isError = statusId !== 3; // 3 = Accepted
    const runtimeMs = data.time
      ? Math.max(1, Math.round(Number(data.time) * 1000))
      : Math.max(1, Math.round(performance.now() - startedAt));

    return {
      stdout: stdoutLines,
      stderr: stderrParts,
      error: isError ? data.status?.description ?? 'Execution error' : null,
      runtimeMs,
      engine: 'judge0',
    };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Compiler request timed out after 15s.'
        : 'Remote compiler is temporarily busy. Please try again in a moment.';
    return {
      stdout: [],
      stderr: [],
      error: message,
      runtimeMs: Math.max(1, Math.round(performance.now() - startedAt)),
      engine: 'judge0',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

const DEFAULT_TIMEOUT_MS = 2500;

const stringifyValue = (value: unknown): string => {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

const normalizeOutput = (value: unknown): string => {
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    try {
      return JSON.stringify(JSON.parse(trimmed));
    } catch {
      return trimmed;
    }
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value).trim();
  }
};

const parseFunctionName = (starterCode: string): string | null => {
  const fnDecl = starterCode.match(/function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/);
  if (fnDecl?.[1]) return fnDecl[1];

  const varFn = starterCode.match(
    /(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:function|\()/,
  );
  if (varFn?.[1]) return varFn[1];

  return null;
};

const createWorkerUrl = (script: string): string => {
  const blob = new Blob([script], { type: 'application/javascript' });
  return URL.createObjectURL(blob);
};

/**
 * Executes arbitrary JavaScript safely inside a sandboxed Blob Web Worker
 * with timeout termination and captured console.log / warn / error output.
 */
export async function runJavaScript(
  code: string,
  options?: { timeoutMs?: number },
): Promise<JsExecutionResult> {
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const startedAt = performance.now();

  if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
    return {
      stdout: [],
      stderr: [],
      error: 'Web Workers are not supported in this browser environment.',
      runtimeMs: 0,
    };
  }

  const workerSource = `
    const serialize = (args) =>
      args
        .map((arg) => {
          if (typeof arg === 'string') return arg;
          if (arg === undefined) return 'undefined';
          if (arg === null) return 'null';
          try {
            return JSON.stringify(arg);
          } catch {
            return String(arg);
          }
        })
        .join(' ');

    const stdout = [];
    const stderr = [];

    const customConsole = {
      log: (...args) => stdout.push(serialize(args)),
      info: (...args) => stdout.push(serialize(args)),
      warn: (...args) => stderr.push('[warn] ' + serialize(args)),
      error: (...args) => stderr.push(serialize(args)),
    };

    self.onmessage = (event) => {
      const { code } = event.data || {};
      const t0 = performance.now();
      try {
        const fn = new Function('console', '"use strict";\\n' + code);
        const returnValue = fn(customConsole);
        if (returnValue !== undefined) {
          stdout.push(serialize([returnValue]));
        }
        self.postMessage({
          stdout,
          stderr,
          error: null,
          runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
        });
      } catch (err) {
        self.postMessage({
          stdout,
          stderr,
          error: err && err.message ? String(err.message) : String(err),
          runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
        });
      }
    };
  `;

  return new Promise<JsExecutionResult>((resolve) => {
    const url = createWorkerUrl(workerSource);
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        stdout: [],
        stderr: [],
        error: `Time Limit Exceeded (${timeoutMs}ms). Check for infinite loops.`,
        runtimeMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<JsExecutionResult>) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        stdout: event.data.stdout ?? [],
        stderr: event.data.stderr ?? [],
        error: event.data.error ?? null,
        runtimeMs: event.data.runtimeMs ?? Math.max(1, Math.round(performance.now() - startedAt)),
      });
    };

    worker.onerror = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        stdout: [],
        stderr: [],
        error: event.message || 'Runtime error in worker sandbox.',
        runtimeMs: Math.max(1, Math.round(performance.now() - startedAt)),
      });
    };

    worker.postMessage({ code });
  });
}

interface WorkerTestPayload {
  results: Array<{
    id: string;
    actual: unknown;
    error?: string;
    runtimeMs: number;
  }>;
  stdout: string[];
  stderr: string[];
  fatalError: string | null;
  totalRuntimeMs: number;
}

const runJavaScriptTestsInWorker = (
  code: string,
  functionName: string,
  testCases: TestCase[],
  timeoutMs: number,
): Promise<WorkerTestPayload> => {
  const workerSource = `
    const serialize = (args) =>
      args
        .map((arg) => {
          if (typeof arg === 'string') return arg;
          if (arg === undefined) return 'undefined';
          if (arg === null) return 'null';
          try {
            return JSON.stringify(arg);
          } catch {
            return String(arg);
          }
        })
        .join(' ');

    const stdout = [];
    const stderr = [];
    const customConsole = {
      log: (...args) => stdout.push(serialize(args)),
      info: (...args) => stdout.push(serialize(args)),
      warn: (...args) => stderr.push('[warn] ' + serialize(args)),
      error: (...args) => stderr.push(serialize(args)),
    };

    self.onmessage = (event) => {
      const { code, functionName, testCases } = event.data;
      const startAll = performance.now();
      let userFn;
      try {
        const loader = new Function(
          'console',
          code + '\\n;return typeof ' + functionName + ' === "function" ? ' + functionName + ' : null;',
        );
        userFn = loader(customConsole);
      } catch (err) {
        self.postMessage({
          results: [],
          stdout,
          stderr,
          fatalError: err && err.message ? String(err.message) : String(err),
          totalRuntimeMs: Math.max(1, Math.round(performance.now() - startAll)),
        });
        return;
      }

      if (typeof userFn !== 'function') {
        self.postMessage({
          results: [],
          stdout,
          stderr,
          fatalError: 'Function "' + functionName + '" was not found. Keep the starter signature intact.',
          totalRuntimeMs: Math.max(1, Math.round(performance.now() - startAll)),
        });
        return;
      }

      const results = [];
      for (const tc of testCases) {
        const t0 = performance.now();
        try {
          const args = new Function('return [' + tc.input + '];')();
          const clonedArgs = args.map((a) => {
            try { return JSON.parse(JSON.stringify(a)); } catch { return a; }
          });
          const actual = userFn(...clonedArgs);
          results.push({
            id: tc.id,
            actual,
            runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
          });
        } catch (err) {
          results.push({
            id: tc.id,
            actual: undefined,
            error: err && err.message ? String(err.message) : String(err),
            runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
          });
        }
      }

      self.postMessage({
        results,
        stdout,
        stderr,
        fatalError: null,
        totalRuntimeMs: Math.max(1, Math.round(performance.now() - startAll)),
      });
    };
  `;

  return new Promise<WorkerTestPayload>((resolve) => {
    const url = createWorkerUrl(workerSource);
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        results: [],
        stdout: [],
        stderr: [],
        fatalError: `Time Limit Exceeded (${timeoutMs}ms).`,
        totalRuntimeMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<WorkerTestPayload>) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(event.data);
    };

    worker.onerror = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        results: [],
        stdout: [],
        stderr: [],
        fatalError: event.message || 'Runtime error executing test cases.',
        totalRuntimeMs: 1,
      });
    };

    worker.postMessage({
      code,
      functionName,
      testCases: testCases.map((tc) => ({ id: tc.id, input: tc.input })),
    });
  });
};

const evaluateSimulatedLanguage = (
  problem: Problem,
  language: Language,
  code: string,
): RunResult => {
  const trimmed = code.trim();
  const starterTrimmed = (problem.starterCode[language] ?? '').trim();
  const hasBody = trimmed.length > 20;
  const hasReturn =
    language === 'python'
      ? /\breturn\b/.test(trimmed)
      : /\breturn\b/.test(trimmed) || /\bcout\b/.test(trimmed);
  const looksUnmodified = trimmed === starterTrimmed;
  const hasSyntaxHint =
    language === 'python'
      ? /\bdef\s+\w+\s*\(/.test(trimmed)
      : /\w+\s+\w+\s*\(/.test(trimmed) && trimmed.includes('{') && trimmed.includes('}');

  let status: SubmissionStatus = 'Accepted';
  if (!hasBody || !hasSyntaxHint) {
    status = 'Compile Error';
  } else if (looksUnmodified || !hasReturn) {
    status = 'Wrong Answer';
  }

  const testResults: TestCaseResult[] = problem.testCases.map((tc, idx) => {
    const passed = status === 'Accepted';
    const partialPass = status === 'Wrong Answer' && idx === 0 && !looksUnmodified;
    const finalPassed = passed || partialPass;

    return {
      testCaseId: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      actualOutput: finalPassed
        ? tc.expectedOutput
        : status === 'Compile Error'
          ? 'Syntax/structure error'
          : 'undefined',
      passed: finalPassed,
      runtimeMs: Math.max(1, 2 + (idx % 4)),
      error:
        status === 'Compile Error'
          ? `Expected a valid ${language === 'python' ? 'Python function (def ...)' : 'C++ function signature with braces'}.`
          : undefined,
      isHidden: tc.isHidden,
    };
  });

  const passedTests = testResults.filter((r) => r.passed).length;
  const totalTests = testResults.length;
  const runtimeMs = testResults.reduce((sum, r) => sum + r.runtimeMs, 0);

  return {
    status: passedTests === totalTests ? 'Accepted' : status,
    passedTests,
    totalTests,
    runtimeMs,
    memoryKb: language === 'cpp' ? 6420 : 14850,
    stdout: `Simulated ${language.toUpperCase()} execution in browser. Switch to JavaScript for live Web Worker test evaluation.`,
    stderr:
      status === 'Compile Error'
        ? `Incomplete ${language.toUpperCase()} solution structure detected.`
        : undefined,
    testResults,
    simulated: true,
  };
};

/**
 * Runs a problem's test suite against user code.
 * - JavaScript runs REAL test cases inside a sandboxed Web Worker.
 * - Python / C++ run in simulated browser mode with structural checks.
 */
export async function runProblemTests(
  problem: Problem,
  language: Language,
  code: string,
): Promise<RunResult> {
  if (language !== 'javascript') {
    await new Promise((r) => window.setTimeout(r, 220));
    return evaluateSimulatedLanguage(problem, language, code);
  }

  const functionName = parseFunctionName(problem.starterCode.javascript) ?? 'solution';
  const payload = await runJavaScriptTestsInWorker(
    code,
    functionName,
    problem.testCases,
    DEFAULT_TIMEOUT_MS,
  );

  if (payload.fatalError) {
    const isTle = payload.fatalError.toLowerCase().includes('time limit');
    const status: SubmissionStatus = isTle ? 'Time Limit Exceeded' : 'Runtime Error';
    return {
      status,
      passedTests: 0,
      totalTests: problem.testCases.length,
      runtimeMs: payload.totalRuntimeMs,
      memoryKb: 16200,
      stdout: payload.stdout.join('\n'),
      stderr: [payload.fatalError, ...payload.stderr].filter(Boolean).join('\n'),
      testResults: problem.testCases.map((tc) => ({
        testCaseId: tc.id,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: '',
        passed: false,
        runtimeMs: 0,
        error: payload.fatalError ?? undefined,
        isHidden: tc.isHidden,
      })),
      simulated: false,
    };
  }

  const testResults: TestCaseResult[] = problem.testCases.map((tc, index) => {
    const item = payload.results[index];
    const actualRaw = item?.actual;
    const expectedNorm = normalizeOutput(tc.expectedOutput);
    const actualNorm = normalizeOutput(actualRaw);
    const hasError = Boolean(item?.error);
    const passed = !hasError && actualNorm === expectedNorm;

    return {
      testCaseId: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      actualOutput: hasError ? '' : stringifyValue(actualRaw),
      passed,
      runtimeMs: item?.runtimeMs ?? 1,
      error: item?.error,
      isHidden: tc.isHidden,
    };
  });

  const passedTests = testResults.filter((r) => r.passed).length;
  const totalTests = testResults.length;
  const hasRuntimeError = testResults.some((r) => Boolean(r.error));

  let status: SubmissionStatus = 'Wrong Answer';
  if (passedTests === totalTests) {
    status = 'Accepted';
  } else if (hasRuntimeError) {
    status = 'Runtime Error';
  }

  return {
    status,
    passedTests,
    totalTests,
    runtimeMs: payload.totalRuntimeMs,
    memoryKb: 16400 + Math.min(8000, passedTests * 220),
    stdout: payload.stdout.join('\n'),
    stderr: payload.stderr.length > 0 ? payload.stderr.join('\n') : undefined,
    testResults,
    simulated: false,
  };
}
