import type { Problem } from '../types';

export const CONTEST_PROBLEMS: Problem[] = [
  {
    id: 'mex-operations',
    slug: 'mex-operations',
    title: 'Problem A. MEX Operations',
    difficulty: 'Medium',
    category: 'Arrays & Greedy',
    tags: ['Arrays', 'Greedy', 'MEX', 'Sorting'],
    acceptanceRate: 48.5,
    points: 250,
    description:
      'You are given an array `a` of `n` integers. In one operation, you can choose an index `i` (1 <= i <= n) and either increment `a_i` by 1 or decrement `a_i` by 1.\n\nFor each `k` in `[0, n]`, find the minimum number of operations you must perform on `a` to make `MEX(a_1, a_2, ..., a_n) = k`.\n\nThe MEX (minimum excluded) of an array is the smallest non-negative integer that does not belong to the array.\n- MEX(0, 3, 2, 1) = 4\n- MEX(1, 0, 4) = 2\n- MEX(1, 2, 3) = 0',
    constraints: [
      '1 <= t <= 10^4',
      '1 <= n <= 3 * 10^5',
      '-10^9 <= a_i <= 10^9 (equal elements are allowed)',
      'Sum of n over all test cases <= 3 * 10^5',
    ],
    examples: [
      {
        input: '2\n4\n1 2 3 4\n2\n0 1',
        output: '0 1 2 3 4\n1 1 0',
        explanation: 'For [1,2,3,4], MEX is already 0 (0 ops). For [0,1], shifting 0 removes 0 (1 op), shifting 1 makes MEX 1 (1 op), and MEX 2 needs 0 ops.',
      },
    ],
    testCases: [
      { id: 'mexop-1', input: '[1,2,3,4]', expectedOutput: '[0,1,2,3,4]' },
      { id: 'mexop-2', input: '[0,1]', expectedOutput: '[1,1,0]' },
    ],
    hints: [
      'To achieve MEX = k, every integer in [0, k - 1] must appear at least once, and k must appear 0 times.',
      'Track duplicate/extra elements with a stack or greedy assignment while sweeping k from 0 to n.',
    ],
    starterCode: {
      javascript: `function mexOperations(a) {\n  // Return array of length n + 1 where result[k] is min ops for MEX = k\n  return [];\n}`,
      python: `def mex_operations(a):\n    # Return list of length n + 1\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int t;\n    if (!(cin >> t)) return 0;\n    while (t--) {\n        int n;\n        cin >> n;\n        vector<long long> a(n);\n        for (int i = 0; i < n; i++) cin >> a[i];\n        // Write your solution here\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Maintain counts of each value in [0, n]; to build MEX = k greedily convert extra/duplicate elements (using a stack for nearest smaller available values) and add count[k] to remove k.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'meximus-prime',
    slug: 'meximus-prime',
    title: 'Problem B. Meximus Prime',
    difficulty: 'Medium',
    category: 'Number Theory',
    tags: ['Constructive', 'Primes', 'MEX'],
    acceptanceRate: 44.2,
    points: 250,
    description:
      'Given an integer `n` such that `n + 1` is prime, construct a permutation `p` of `[1, 2, ..., n]` such that for every `i` (1 <= i <= n), either `p_i` is prime OR `MEX(p_1, p_2, ..., p_i)` is prime (or both).\n\nNote the unusual definition of MEX here: the smallest **positive** integer that does not belong to the prefix.',
    constraints: [
      '1 <= t <= 10^4',
      '1 <= n <= 2 * 10^5',
      'It is guaranteed that n + 1 is prime.',
      'Sum of n over all test cases <= 10^6',
    ],
    examples: [
      {
        input: '3\n1\n4\n6',
        output: '1\n1 3 4 2\n5 2 1 4 6 3',
      },
    ],
    testCases: [
      { id: 'mp-1', input: '1', expectedOutput: '[1]' },
      { id: 'mp-2', input: '4', expectedOutput: '[1,3,4,2]' },
    ],
    hints: [
      'Notice that when you place all primes freely, MEX can safely sit at any value.',
      'Whenever you need to place composite numbers, ensure the current MEX is already a prime number (so placing composites does not change it!).',
    ],
    starterCode: {
      javascript: `function meximusPrime(n) {\n  // Return a valid permutation of [1..n]\n  return [];\n}`,
      python: `def meximus_prime(n):\n    # Return a valid permutation of [1..n]\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int t;\n    if (!(cin >> t)) return 0;\n    while (t--) {\n        int n;\n        cin >> n;\n        // Write your solution here\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Use a sieve to identify primes up to n. Place numbers so that composite numbers are only added while the prefix MEX is prime (or place primes to jump MEX from one prime to the next).',
    timeComplexity: 'O(n log log n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'yet-another-nim-game',
    slug: 'yet-another-nim-game',
    title: 'Problem C. Yet Another Nim Game Problem',
    difficulty: 'Hard',
    category: 'Game Theory',
    tags: ['Math', 'Probability', 'Combinatorics', 'Nim'],
    acceptanceRate: 24.8,
    points: 450,
    description:
      'Nim game is played on `n` piles of stones where pile `i` has `a_i` stones. Players alternate removing any positive number of stones from a single pile; the player unable to move loses.\n\nThe cat plays **first** and picks uniformly at random among all valid moves. Aihay plays optimally to minimize the cat’s winning probability.\n\nFind the probability that the cat wins, modulo `10^9 + 7` (output `p * q^{-1} mod 10^9 + 7`).',
    constraints: [
      '1 <= n <= 10^5',
      'a_i >= 0',
      'Sum of all elements in a <= 10^7',
    ],
    examples: [
      { input: '4\n1 2 3 4', output: '46666667' },
      { input: '2\n4 5', output: '467724871' },
    ],
    testCases: [
      { id: 'yan-1', input: '[1,2,3,4]', expectedOutput: '46666667' },
      { id: 'yan-2', input: '[4,5]', expectedOutput: '467724871' },
    ],
    hints: [
      'After the cat moves, Aihay plays optimally: if the XOR sum is non-zero, Aihay can always restore XOR = 0 and force the cat back into a losing Nim state.',
      'Calculate the exact probability over the cat’s random transitions that lead to XOR = 0 (winning for the cat).',
    ],
    starterCode: {
      javascript: `function catWinProbability(a) {\n  // Return probability modulo 1000000007\n  return 0;\n}`,
      python: `MOD = 10**9 + 7\n\ndef cat_win_probability(a):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nconst long long MOD = 1e9 + 7;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n;\n    if (!(cin >> n)) return 0;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    // Write your solution here\n    return 0;\n}`,
    },
    solutionOutline: 'The cat can win only when it accidentally leaves XOR = 0 after its move. Use inclusion-exclusion / DP over the total sum S with modular inverses mod 10^9 + 7.',
    timeComplexity: 'O(sum(a))',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'monotone-decomposition',
    slug: 'monotone-decomposition',
    title: 'Problem D. Monotone Decomposition',
    difficulty: 'Hard',
    category: 'Data Structures',
    tags: ['Greedy', 'Math', 'Range Updates', 'Data Structures'],
    acceptanceRate: 28.4,
    points: 450,
    description:
      'Given an integer sequence `a_1, ..., a_n`, split it into two integer sequences `b` (non-decreasing) and `c` (non-increasing) such that `b_i + c_i = a_i` for every `i`.\n\nThe cost is `max(max(b_i), max(c_i))`. Find the minimum possible cost for the initial sequence and after each of `q` range-add updates `(l, r, x)`.',
    constraints: [
      '1 <= t <= 10^4',
      '1 <= n <= 10^6, 1 <= q <= 10^6',
      '-10^9 <= a_i, x <= 10^9',
      'Sum of n <= 10^6 and sum of q <= 10^6',
    ],
    examples: [
      {
        input: '2\n5\n3 1 4 1 5\n3\n2 4 2\n1 3 -3\n5 5 -10\n1\n-5\n3\n1 1 2\n1 1 -4\n1 1 8',
        output: '5\n4\n3\n2\n-2\n-1\n-3\n1',
      },
    ],
    testCases: [
      { id: 'md-1', input: '[3,1,4,1,5]', expectedOutput: '5' },
      { id: 'md-2', input: '[-5]', expectedOutput: '-2' },
    ],
    hints: [
      'Express the difference array d_i = a_{i+1} - a_i. Every positive diff must be absorbed by b, and every negative diff by c.',
      'The optimal cost depends solely on a_1, a_n, and the sum of positive differences — all maintainable in O(1) per range-add update!',
    ],
    starterCode: {
      javascript: `function minMonotoneCost(a) {\n  // Compute min possible cost for sequence a\n  return 0;\n}`,
      python: `def min_monotone_cost(a):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int t;\n    if (!(cin >> t)) return 0;\n    while (t--) {\n        int n;\n        cin >> n;\n        vector<long long> a(n);\n        for (int i = 0; i < n; i++) cin >> a[i];\n        int q;\n        cin >> q;\n        // Maintain diff array + sum of positive diffs in O(1) per update\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Let P = sum(max(0, a[i] - a[i-1])). Minimum possible max(b_n, c_1) equals ceil((a_1 + P) / 2). Maintain difference array and P in O(1) per range update.',
    timeComplexity: 'O(n + q)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'color-block-tolls',
    slug: 'color-block-tolls',
    title: 'Problem E. Color-Block Tolls',
    difficulty: 'Hard',
    category: 'Trees',
    tags: ['Trees', 'Heavy-Light Decomposition', 'Segment Tree'],
    acceptanceRate: 21.5,
    points: 500,
    description:
      'You are given an undirected tree with `n` vertices where each edge has a color `c_i` and weight `w_i`.\n\nFor a path from `u` to `v`, group consecutive edges of the same color into maximal blocks. The toll of each block is the maximum edge weight inside that block. The path cost is the sum of all block tolls.\n\nProcess `q` operations:\n- `1 e c w`: update edge `e` to color `c` and weight `w`.\n- `2 u v`: output the cost of the path from `u` to `v`.',
    constraints: [
      '2 <= n <= 2 * 10^5',
      '1 <= q <= 2 * 10^5',
      '1 <= c_i, c <= n',
      '1 <= w_i, w <= 10^9',
    ],
    examples: [
      {
        input: '7 5\n1 2 1 5\n1 3 2 10\n2 4 1 4\n2 5 2 15\n3 6 3 1\n3 7 3 2\n2 6 7\n2 4 6\n1 2 1 10\n1 5 3 3\n2 4 6',
        output: '2\n16\n13',
      },
      {
        input: '4 5\n1 2 1 4\n2 3 1 7\n3 4 2 5\n2 1 4\n1 3 1 9\n2 1 4\n1 2 2 3\n2 1 4',
        output: '12\n9\n16',
      },
    ],
    testCases: [
      { id: 'cbt-1', input: '4', expectedOutput: '12' },
    ],
    hints: [
      'Each segment tree node over an HLD chain can store: left color, left block max, right color, right block max, and internal full-block sum.',
      'Merging two adjacent segments adjusts the sum whenever left.rightColor === right.leftColor.',
    ],
    starterCode: {
      javascript: `// Tree HLD + Segment Tree problem — best solved in C++ 20\nfunction colorBlockTolls(n, edges, ops) {\n  return [];\n}`,
      python: `def color_block_tolls(n, edges, ops):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, q;\n    if (!(cin >> n >> q)) return 0;\n    // Implement Heavy-Light Decomposition + Segment Tree merging color blocks\n    return 0;\n}`,
    },
    solutionOutline: 'Decompose the tree using Heavy-Light Decomposition and maintain a segment tree over edge colors/weights with associative merging of boundary blocks.',
    timeComplexity: 'O((n + q) log^2 n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'mirror-bookmarks',
    slug: 'mirror-bookmarks',
    title: 'Problem F. Mirror Bookmarks',
    difficulty: 'Hard',
    category: 'Dynamic Programming',
    tags: ['DP', 'Optimization', 'Symmetry'],
    acceptanceRate: 31.0,
    points: 400,
    description:
      'A book has positions `1` through `m`, with two bookmarks initially at `x` and `y`.\n\nRequests `p_1, ..., p_n` arrive in order. For each request, choose one bookmark, move it to `p_i`, and pay `|pos - p_i|`. After the move, the **unused** bookmark is reflected across the center: position `z` becomes `m + 1 - z`.\n\nFind the minimum total distance travelled.',
    constraints: [
      '1 <= m <= 10^9',
      '1 <= n <= 2500',
      '1 <= x, y, p_i <= m',
    ],
    examples: [
      { input: '10 3 2 8\n4 9 3', output: '8' },
    ],
    testCases: [
      { id: 'mb-1', input: '10, 2, 8, [4,9,3]', expectedOutput: '8' },
    ],
    hints: [
      'After processing request i, one bookmark is always at p_i! So the DP state only needs the index i and the position of the other bookmark.',
      'Since there are only n + 2 possible initial/request positions (up to reflection), the state space is O(n).',
    ],
    starterCode: {
      javascript: `function mirrorBookmarks(m, x, y, requests) {\n  // Return minimum total cost\n  return 0;\n}`,
      python: `def mirror_bookmarks(m, x, y, requests):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    long long m, x, y;\n    int n;\n    if (!(cin >> m >> n >> x >> y)) return 0;\n    vector<long long> p(n);\n    for (int i = 0; i < n; i++) cin >> p[i];\n    // Write your DP solution here\n    return 0;\n}`,
    },
    solutionOutline: 'Maintain dp[other] after each request i (with parity tracking reflections of unused positions), achieving O(n^2) time.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'coach-academy',
    slug: 'coach-academy',
    title: 'Problem G. Coach Academy',
    difficulty: 'Easy',
    category: 'Foundations',
    tags: ['Math', 'Basics', 'Implementation'],
    acceptanceRate: 97.4,
    points: 50,
    description:
      'Coach Academy organizes programming training sessions for students who want to improve their problem-solving skills.\n\nToday, there are three training groups in the academy containing `a`, `b`, and `c` students. Find the total number of students attending today.',
    constraints: ['0 <= a, b, c <= 10^5'],
    examples: [
      { input: '1 4 2', output: '7' },
    ],
    testCases: [
      { id: 'ca-1', input: '1, 4, 2', expectedOutput: '7' },
      { id: 'ca-2', input: '0, 0, 0', expectedOutput: '0' },
      { id: 'ca-3', input: '100, 200, 300', expectedOutput: '600', isHidden: true },
    ],
    hints: ['Simply return the sum a + b + c.'],
    starterCode: {
      javascript: `function coachAcademy(a, b, c) {\n  // Return total students\n  return 0;\n}`,
      python: `def coach_academy(a, b, c):\n    return a + b + c`,
      cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    long long a, b, c;\n    if (cin >> a >> b >> c) {\n        cout << (a + b + c) << "\\n";\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Read a, b, c and output a + b + c.',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'arkan-future-school',
    slug: 'arkan-future-school',
    title: 'Problem H. Arkan Future School',
    difficulty: 'Easy',
    category: 'Foundations',
    tags: ['Math', 'Basics', 'Implementation'],
    acceptanceRate: 96.8,
    points: 50,
    description:
      'Arkan Future School has `n` classrooms. Every classroom contains `d` desks, and every desk can seat exactly `s` students.\n\nFind the total number of students that can be seated.',
    constraints: ['1 <= n, d, s <= 10^3'],
    examples: [
      { input: '1 1 1', output: '1' },
      { input: '2 3 4', output: '24' },
    ],
    testCases: [
      { id: 'afs-1', input: '1, 1, 1', expectedOutput: '1' },
      { id: 'afs-2', input: '2, 3, 4', expectedOutput: '24' },
      { id: 'afs-3', input: '10, 20, 2', expectedOutput: '400', isHidden: true },
    ],
    hints: ['Multiply the three dimensions: n * d * s.'],
    starterCode: {
      javascript: `function seatingCapacity(n, d, s) {\n  // Return total capacity\n  return 0;\n}`,
      python: `def seating_capacity(n, d, s):\n    return n * d * s`,
      cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    long long n, d, s;\n    if (cin >> n >> d >> s) {\n        cout << (n * d * s) << "\\n";\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Compute n * d * s using 64-bit integer arithmetic.',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'colorful-shopping-coupon',
    slug: 'colorful-shopping-coupon',
    title: 'Problem I. Colorful Shopping Coupon',
    difficulty: 'Hard',
    category: 'Sliding Window',
    tags: ['Two Pointers', 'Sliding Window', 'Segment Tree'],
    acceptanceRate: 30.2,
    points: 400,
    description:
      'There are `n` items in a row. Item `i` has color `c_i` and price `p_i`.\n\nChoose one non-empty contiguous segment of items. For every **distinct color** appearing in the chosen segment, its **most expensive** item is free. All other chosen items must be paid for.\n\nFind the maximum possible length of a segment whose paid cost is at most `B`.',
    constraints: [
      '1 <= n <= 200000',
      '0 <= B <= 10^18',
      '1 <= c_i <= n, 1 <= p_i <= 10^9',
    ],
    examples: [
      { input: '5 6\n1 5\n1 3\n2 4\n2 2\n3 7', output: '5' },
      { input: '5 3\n1 4\n1 3\n2 5\n1 2\n2 1', output: '4' },
    ],
    testCases: [
      { id: 'csc-1', input: '6, [[1,5],[1,3],[2,4],[2,2],[3,7]]', expectedOutput: '5' },
      { id: 'csc-2', input: '3, [[1,4],[1,3],[2,5],[1,2],[2,1]]', expectedOutput: '4' },
    ],
    hints: [
      'Notice the paid cost of a segment [L, R] is monotonic as you expand R or shrink L!',
      'Use a sliding window maintaining a multiset/deque per color to track each color’s maximum price inside the window.',
    ],
    starterCode: {
      javascript: `function maxCouponLength(B, items) {\n  // items = [[color, price], ...]\n  return 0;\n}`,
      python: `def max_coupon_length(B, items):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\n#include <set>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n;\n    long long B;\n    if (!(cin >> n >> B)) return 0;\n    // Use two pointers + per-color multiset to track sum - sum(max per color)\n    return 0;\n}`,
    },
    solutionOutline: 'Slide window [l, r] keeping totalSum and discountSum (sum of max price per distinct color present via per-color multiset). Shrink l while totalSum - discountSum > B.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'folded-receipt',
    slug: 'folded-receipt',
    title: 'Problem J. Folded Receipt',
    difficulty: 'Easy',
    category: 'Strings',
    tags: ['Strings', 'Brute Force', 'Simulation'],
    acceptanceRate: 72.1,
    points: 150,
    description:
      'A receipt contains `n` digits in one row. You may fold it between any two neighboring digits. Digits at equal distance from the fold are paired while both positions exist.\n\nA pair is **good** if its two digits sum to `9`. Find the maximum possible number of good pairs over all fold positions.',
    constraints: ['2 <= n <= 5000', 's is a string of n decimal digits'],
    examples: [
      { input: '6\n123678', output: '3' },
      { input: '7\n8245610', output: '2' },
    ],
    testCases: [
      { id: 'fr-1', input: '"123678"', expectedOutput: '3' },
      { id: 'fr-2', input: '"8245610"', expectedOutput: '2' },
      { id: 'fr-3', input: '"09"', expectedOutput: '1', isHidden: true },
    ],
    hints: [
      'There are only n - 1 possible fold positions between index k - 1 and k.',
      'For each fold k, expand outward while l >= 0 and r < n, counting pairs where s[l] + s[r] === 9.',
    ],
    starterCode: {
      javascript: `function maxGoodPairs(s) {\n  // Try every fold position between k-1 and k\n  let best = 0;\n  return best;\n}`,
      python: `def max_good_pairs(s: str) -> int:\n    best = 0\n    return best`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n;\n    string s;\n    if (!(cin >> n >> s)) return 0;\n    int best = 0;\n    for (int k = 1; k < n; k++) {\n        int cnt = 0;\n        for (int l = k - 1, r = k; l >= 0 && r < n; l--, r++) {\n            if ((s[l] - '0') + (s[r] - '0') == 9) cnt++;\n        }\n        best = max(best, cnt);\n    }\n    cout << best << "\\n";\n    return 0;\n}`,
    },
    solutionOutline: 'Try all n - 1 fold splits, expand symmetrically checking (s[l] - 0) + (s[r] - 0) == 9, and return the maximum.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'watermelon-2',
    slug: 'watermelon-2',
    title: 'Problem K. Watermelon 2',
    difficulty: 'Easy',
    category: 'Foundations',
    tags: ['Math', 'Parity', 'Implementation'],
    acceptanceRate: 84.5,
    points: 100,
    description:
      'Aihay has `n` cats and bought `k` portions of cat food. He wants to distribute ALL `k` portions among the `n` cats such that every cat gets a **positive even** number of portions (no cat gets 0 or an odd amount).\n\nPrint `YES` if it is possible, and `NO` otherwise.',
    constraints: ['1 <= t <= 10^5', '1 <= n, k <= 10^5'],
    examples: [
      {
        input: '5\n1 10\n1 9\n3 4\n3 100\n4 10',
        output: 'YES\nNO\nNO\nYES\nYES',
      },
    ],
    testCases: [
      { id: 'wm2-1', input: '1, 10', expectedOutput: '"YES"' },
      { id: 'wm2-2', input: '1, 9', expectedOutput: '"NO"' },
      { id: 'wm2-3', input: '3, 4', expectedOutput: '"NO"' },
      { id: 'wm2-4', input: '3, 100', expectedOutput: '"YES"' },
      { id: 'wm2-5', input: '4, 10', expectedOutput: '"YES"' },
    ],
    hints: [
      'Each cat needs at least 2 portions, so k must be >= 2 * n.',
      'The sum of even numbers is always even, so k must also be divisible by 2.',
    ],
    starterCode: {
      javascript: `function canSplit(n, k) {\n  // Return "YES" or "NO"\n  return "NO";\n}`,
      python: `def can_split(n, k):\n    return "YES" if (k % 2 == 0 and k >= 2 * n) else "NO"`,
      cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int t;\n    if (!(cin >> t)) return 0;\n    while (t--) {\n        long long n, k;\n        cin >> n >> k;\n        cout << ((k % 2 == 0 && k >= 2 * n) ? "YES" : "NO") << "\\n";\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Possible if and only if k is even and k >= 2 * n.',
    timeComplexity: 'O(1) per test case',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'exact-lis-and-inversions',
    slug: 'exact-lis-and-inversions',
    title: 'Problem L. Exact LIS and Inversions',
    difficulty: 'Hard',
    category: 'Constructive',
    tags: ['Constructive', 'Permutations', 'LIS', 'Inversions'],
    acceptanceRate: 26.3,
    points: 450,
    description:
      'Given three integers `N`, `L`, and `K`, construct a permutation `P` of length `N` whose **Longest Increasing Subsequence (LIS)** length is exactly `L` and whose total number of **inversions** is exactly `K`.\n\nIf impossible, output `-1`.',
    constraints: [
      '1 <= T <= 10^4',
      '1 <= L <= N <= 2 * 10^5',
      '0 <= K <= N(N-1)/2',
      'Sum of N over all test cases <= 2 * 10^5',
    ],
    examples: [
      {
        input: '4\n4 2 5\n5 3 2\n6 2 8\n3 2 3',
        output: '4 3 1 2\n2 1 4 3 5\n3 6 2 1 5 4\n-1',
      },
    ],
    testCases: [
      { id: 'eli-1', input: '3, 2, 3', expectedOutput: '-1' },
    ],
    hints: [
      'Minimum possible inversions for LIS length L is attained by splitting N into L balanced decreasing blocks.',
      'Maximum possible inversions for LIS length L is N*(N-1)/2 - L*(L-1)/2 (Wait — actually check exact feasibility bounds carefully!).',
    ],
    starterCode: {
      javascript: `function exactLisAndInversions(n, l, k) {\n  // Return permutation array or -1\n  return -1;\n}`,
      python: `def exact_lis_and_inversions(n, l, k):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int t;\n    if (!(cin >> t)) return 0;\n    while (t--) {\n        int n, l;\n        long long k;\n        cin >> n >> l >> k;\n        // Write your constructive solution here\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Check exact inversion lower/upper bounds for a given (N, L), then construct decreasing blocks adjusting adjacent elements to reach exactly K inversions.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
  },
  {
    id: 'first-smaller',
    slug: 'first-smaller',
    title: 'Problem M. First smaller',
    difficulty: 'Medium',
    category: 'Data Structures',
    tags: ['Arrays', 'Queries', 'Binary Search', 'Segment Tree'],
    acceptanceRate: 41.7,
    points: 300,
    description:
      'You are given an array of `n` positive integers and `q` independent queries `[L, R]` (1-based).\n\nFor each query, imagine taking the subarray `a[L..R]`, sorting it into a 1-based array `b[1..m]`, and finding the **first index `i`** such that `b[i] < i`. If no such index exists, output `-1`.',
    constraints: [
      '1 <= n, q <= 10^5',
      '1 <= a_i <= 10^9',
      '1 <= L <= R <= n',
    ],
    examples: [
      {
        input: '10 6\n4 2 2 4 3 1 4 3 4 3\n3 9\n4 10\n7 8\n3 8\n3 9\n1 7',
        output: '4\n4\n-1\n4\n4\n3',
      },
      {
        input: '6 5\n4 1 2 2 9 1\n1 1\n1 4\n2 3\n2 6\n4 5',
        output: '-1\n3\n-1\n2\n-1',
      },
    ],
    testCases: [
      { id: 'fs-1', input: '[4,1,2,2,9,1], 1, 4', expectedOutput: '3' },
      { id: 'fs-2', input: '[4,1,2,2,9,1], 2, 6', expectedOutput: '2' },
      { id: 'fs-3', input: '[4,1,2,2,9,1], 1, 1', expectedOutput: '-1' },
    ],
    hints: [
      'Notice b[i] < i happens for the first time at i iff the count of elements <= i - 1 in a[L..R] is >= i!',
      'So we just want the smallest v in [1..m] with count(<= v - 1) >= v, answerable using a Persistent Segment Tree or Merge Sort Tree.',
    ],
    starterCode: {
      javascript: `function firstSmallerQuery(a, L, R) {\n  // L and R are 1-based inclusive indices\n  return -1;\n}`,
      python: `def first_smaller_query(a, L, R):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, q;\n    if (!(cin >> n >> q)) return 0;\n    vector<int> a(n + 1);\n    for (int i = 1; i <= n; i++) cin >> a[i];\n    // Use Persistent Segment Tree or Mo's Algorithm for fast queries\n    return 0;\n}`,
    },
    solutionOutline: 'Since count(x <= k) is monotonic, use binary search on answer with a Persistent Segment Tree / Wavelet Tree to find the smallest i with count(<= i-1) >= i.',
    timeComplexity: 'O((n + q) log n)',
    spaceComplexity: 'O(n log n)',
  },
  {
    id: 'parcel-threshold',
    slug: 'parcel-threshold',
    title: 'Problem N. Parcel Threshold',
    difficulty: 'Easy',
    category: 'Sorting & Prefix Sums',
    tags: ['Sorting', 'Prefix Sums', 'Greedy'],
    acceptanceRate: 63.4,
    points: 150,
    description:
      'Abdelmaged’s warehouse has `N` parcels, each belonging to route `0` or route `1` (given by binary string `S`) with weight `W_i`.\n\nAn automatic gate uses a real threshold `X`: parcels with `W_i < X` go to route `0`, and parcels with `W_i >= X` go to route `1`.\n\nFind the **maximum** number of parcels routed correctly over all real values of `X`.',
    constraints: [
      '1 <= t <= 10^4',
      '1 <= N <= 200000',
      '1 <= W_i <= 10^9 (equal weights allowed)',
      'Sum of N over all test cases <= 500000',
    ],
    examples: [
      {
        input: '1\n5\n10101\n60 45 30 40 80',
        output: '4',
        explanation: 'Choosing X = 50 sends weights {30, 40, 45} to route 0 (2 correct) and {60, 80} to route 1 (2 correct) → total 4.',
      },
    ],
    testCases: [
      { id: 'pt-1', input: '"10101", [60,45,30,40,80]', expectedOutput: '4' },
    ],
    hints: [
      'Sort parcels by weight, keeping equal weights grouped together because a single threshold X cannot split equal weights.',
      'Sweep X across every distinct weight boundary and track (zeros to the left) + (ones to the right).',
    ],
    starterCode: {
      javascript: `function maxRoutedParcels(s, weights) {\n  // Group by weight and sweep threshold X\n  return 0;\n}`,
      python: `def max_routed_parcels(s: str, weights):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int t;\n    if (!(cin >> t)) return 0;\n    while (t--) {\n        int n;\n        string s;\n        cin >> n >> s;\n        vector<pair<int, char>> p(n);\n        for (int i = 0; i < n; i++) {\n            cin >> p[i].first;\n            p[i].second = s[i];\n        }\n        sort(p.begin(), p.end());\n        // Sweep distinct weight boundaries\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Sort (weight, route) pairs. Start with all parcels routed to 1, then move each equal-weight block to route 0 updating the correct count and tracking the maximum.',
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
  },
  {
    id: 'relay-training',
    slug: 'relay-training',
    title: 'Problem O. Relay Training',
    difficulty: 'Medium',
    category: 'Graphs',
    tags: ['Graphs', 'Binary Search', 'BFS', 'Manhattan Distance'],
    acceptanceRate: 38.9,
    points: 300,
    description:
      'There are `N` relay stations; station `i` is at `(x_i, y_i)` with launch power `P_i`.\n\nAt training level `S >= 0`, the drone can fly directly from station `i` to `j` iff:\n`P_i * S >= |x_i - x_j| + |y_i - y_j|`.\n\nFind the **minimum** integer `S` such that there exists at least one starting station from which **every** other station is reachable.',
    constraints: [
      '1 <= T <= 10^4',
      '2 <= N <= 200',
      '-10^9 <= x_i, y_i <= 10^9',
      '1 <= P_i <= 10^9',
      'Sum of N^2 over all test cases <= 200,000',
    ],
    examples: [
      {
        input: '3\n4\n-10 0 1\n0 0 5\n10 0 1\n11 0 1\n2\n0 0 5\n5 0 1\n2\n0 0 1\n3 4 1',
        output: '2\n1\n7',
      },
    ],
    testCases: [
      { id: 'rt-1', input: '[[0,0,5],[5,0,1]]', expectedOutput: '1' },
      { id: 'rt-2', input: '[[0,0,1],[3,4,1]]', expectedOutput: '7' },
    ],
    hints: [
      'Feasibility is monotonic in S: if training level S works, any S + 1 also works → Binary Search on S!',
      'To check if some root can reach all nodes for a fixed S, run Tarjan SCC (or check with BFS from candidate source nodes).',
    ],
    starterCode: {
      javascript: `function minTrainingSessions(stations) {\n  // stations = [[x, y, power], ...]\n  return 0;\n}`,
      python: `def min_training_sessions(stations):\n    pass`,
      cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int t;\n    if (!(cin >> t)) return 0;\n    while (t--) {\n        int n;\n        cin >> n;\n        // Binary search S + check reachability via BFS/Kosaraju\n    }\n    return 0;\n}`,
    },
    solutionOutline: 'Binary search S in [0, 4e9]. Build directed edges where P_i * S >= dist(i, j) and check if there exists a vertex that reaches all N vertices (single source SCC or BFS).',
    timeComplexity: 'O(N^2 log(maxDist))',
    spaceComplexity: 'O(N^2)',
  },
];
