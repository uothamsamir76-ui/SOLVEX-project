export type ThemeMode = 'dark' | 'light';

export type AuthMode = 'firebase' | 'demo';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Language = 'javascript' | 'python' | 'cpp';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
  bio?: string;
  country?: string;
  role?: 'learner' | 'pro' | 'admin';
  emailVerified: boolean;
  joinedAt: string;
  streak: number;
  maxStreak: number;
  rating: number;
  xp: number;
  rank?: number;
  preferredLanguage: Language;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
  isHidden?: boolean;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface Problem {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: string;
  tags: string[];
  acceptanceRate: number;
  points: number;
  description: string;
  constraints: string[];
  examples: ProblemExample[];
  testCases: TestCase[];
  hints: string[];
  starterCode: Record<Language, string>;
  solutionOutline?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  companies?: string[];
  submissionsCount?: number;
  acceptedCount?: number;
}

export type SubmissionStatus =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Runtime Error'
  | 'Time Limit Exceeded'
  | 'Compile Error';

export interface CodeSubmission {
  id: string;
  problemId: string;
  problemTitle: string;
  language: Language;
  code: string;
  status: SubmissionStatus;
  runtimeMs: number;
  memoryKb: number;
  passedTests: number;
  totalTests: number;
  timestamp: string;
  output?: string;
}

export interface TestCaseResult {
  testCaseId: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  runtimeMs: number;
  error?: string;
  isHidden?: boolean;
}

export interface RunResult {
  status: SubmissionStatus;
  passedTests: number;
  totalTests: number;
  runtimeMs: number;
  memoryKb: number;
  stdout: string;
  stderr?: string;
  testResults: TestCaseResult[];
  simulated: boolean;
}

export interface ConceptCodeSample {
  language: Language;
  code: string;
  caption?: string;
}

export interface ConceptWorkedExample {
  title: string;
  input: string;
  output: string;
  steps: string[];
}

export interface ConceptReference {
  title: string;
  source: 'GeeksforGeeks' | 'CP-Algorithms' | 'LeetCode' | 'VisuAlgo' | 'NeetCode' | 'MDN';
  url: string;
}

export interface ConceptLesson {
  id: string;
  slug: string;
  title: string;
  category: string;
  difficulty: Difficulty;
  durationMinutes: number;
  summary: string;
  content: string[];
  keyTakeaways: string[];
  timeComplexity?: string;
  spaceComplexity?: string;
  codeSamples: ConceptCodeSample[];
  relatedProblemSlugs: string[];
  xpReward: number;
  workedExample?: ConceptWorkedExample;
  references?: ConceptReference[];
}

export interface LearningPathModule {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  conceptIds: string[];
  problemSlugs: string[];
  order: number;
}

export interface LearningPath {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: Difficulty;
  estimatedHours: number;
  category: string;
  color: string;
  icon: string;
  modules: LearningPathModule[];
  xpReward: number;
  enrolledCount?: number;
}

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'crimson';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'problems' | 'streak' | 'concepts' | 'paths' | 'community';
  tier: AchievementTier;
  icon: string;
  xpReward: number;
  requirementLabel: string;
  targetValue: number;
  unlockedAt?: string;
  progress?: number;
}

export interface LeaderboardEntry {
  rank: number;
  uid: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
  country: string;
  rating: number;
  xp: number;
  solvedCount: number;
  streak: number;
  badge?: string;
  isCurrentUser?: boolean;
}

export interface DailyActivity {
  date: string;
  count: number;
  xp: number;
}

export interface UserProgress {
  solvedProblemSlugs: string[];
  attemptedProblemSlugs: string[];
  bookmarkedProblemSlugs: string[];
  completedConceptIds: string[];
  enrolledPathIds: string[];
  completedModuleIds: string[];
  unlockedAchievementIds: string[];
  submissions: CodeSubmission[];
  savedCodeByProblem: Record<string, Partial<Record<Language, string>>>;
  activityLog: DailyActivity[];
  xp: number;
  streak: number;
  maxStreak: number;
  lastActiveDate: string;
}

export interface AppSettings {
  theme: ThemeMode;
  editorFontSize: number;
  editorTabSize: 2 | 4;
  wordWrap: boolean;
  defaultLanguage: Language;
  showHintsByDefault: boolean;
  emailNotifications: boolean;
  dailyGoalProblems: number;
  soundEffects: boolean;
}

export interface SavedSnippet {
  id: string;
  title: string;
  language: Language;
  code: string;
  input: string;
  createdAt: string;
  updatedAt: string;
}
