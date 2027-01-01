import type { ConceptReference, ConceptWorkedExample } from '../types';

export interface ConceptExtra {
  workedExample: ConceptWorkedExample;
  references: ConceptReference[];
}

export const CONCEPT_EXTRAS: Record<string, ConceptExtra> = {
  'big-o-notation': {
    workedExample: {
      title: 'Compare Linear Scan vs Binary Search at n = 1,000,000',
      input: 'Sorted array of size n = 1,000,000, target = 999,999',
      output: 'O(n) takes ~1,000,000 steps vs O(log n) takes only ~20 steps',
      steps: [
        'Linear search checks index 0, 1, 2, ... up to 999,999 → worst case n = 10⁶ operations.',
        'Binary search cuts the remaining array in half on every step: 10⁶ → 5×10⁵ → 2.5×10⁵ → ... → 1.',
        'Since log₂(1,000,000) ≈ 19.93, binary search finishes in at most 20 comparisons!',
        'Rule of thumb: under a 1-second judge limit (~10⁸ ops), O(n²) only passes for n ≤ 3,000, while O(n log n) passes for n ≤ 2×10⁵.',
      ],
    },
    references: [
      {
        title: 'Analysis of Algorithms | Big-O Analysis',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/analysis-algorithms-big-o-analysis/',
      },
      {
        title: 'Time Complexity Cheat Sheet',
        source: 'NeetCode',
        url: 'https://neetcode.io/roadmap',
      },
      {
        title: 'Explore: Complexity & Algorithmic Thinking',
        source: 'LeetCode',
        url: 'https://leetcode.com/explore/',
      },
    ],
  },
  'arrays-and-strings': {
    workedExample: {
      title: 'Range Sum Query Using Prefix Sums',
      input: 'nums = [2, 4, 1, 7, 3, 5], query sum(L=1, R=4)',
      output: '15 (4 + 1 + 7 + 3)',
      steps: [
        'Build prefix array P of length n + 1 where P[0] = 0 and P[i+1] = P[i] + nums[i].',
        'P = [0, 2, 6, 7, 14, 17, 22].',
        'Answer any range sum [L, R] in O(1): P[R + 1] - P[L] = P[5] - P[1] = 17 - 2 = 15.',
        'No loop needed per query — 100,000 queries finish instantly in O(n + q)!',
      ],
    },
    references: [
      {
        title: 'Prefix Sum Array – Implementation & Applications',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/prefix-sum-array-implementation-applications-competitive-programming/',
      },
      {
        title: 'Arrays & Strings Study Plan',
        source: 'LeetCode',
        url: 'https://leetcode.com/tag/prefix-sum/',
      },
      {
        title: 'JavaScript Array Reference',
        source: 'MDN',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array',
      },
    ],
  },
  'hash-maps-and-sets': {
    workedExample: {
      title: 'Two Sum in O(n) Using a Hash Map',
      input: 'nums = [2, 7, 11, 15], target = 9',
      output: '[0, 1] because nums[0] + nums[1] = 2 + 7 = 9',
      steps: [
        'Create an empty map `seen` that maps value → index.',
        'i = 0, value = 2 → need complement 9 - 2 = 7. Not in map, store seen[2] = 0.',
        'i = 1, value = 7 → need complement 9 - 7 = 2. Found in map at index 0!',
        'Return [0, 1] immediately — total time O(n) instead of nested-loop O(n²).',
      ],
    },
    references: [
      {
        title: 'Hashing Data Structure Tutorial',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/hashing-data-structure/',
      },
      {
        title: 'Hash Table Interactive Visualization',
        source: 'VisuAlgo',
        url: 'https://visualgo.net/en/hashtable',
      },
      {
        title: 'String Hashing & Collision Handling',
        source: 'CP-Algorithms',
        url: 'https://cp-algorithms.com/string/string-hashing.html',
      },
    ],
  },
  'two-pointers-technique': {
    workedExample: {
      title: 'Sorted Two Sum with Converging Pointers',
      input: 'nums = [1, 3, 4, 6, 8, 11], target = 10',
      output: '[1, 4] → 4 + 6 = 10',
      steps: [
        'Start L = 0 (value 1) and R = 5 (value 11). Sum = 12 > 10 → move R left.',
        'L = 0 (1), R = 4 (8). Sum = 9 < 10 → move L right.',
        'L = 1 (3), R = 4 (8). Sum = 11 > 10 → move R left.',
        'L = 1 (3), R = 3 (6). Sum = 9 < 10 → move L right.',
        'L = 2 (4), R = 3 (6). Sum = 10 == target → Found!',
      ],
    },
    references: [
      {
        title: 'Two Pointers Technique Explained',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/two-pointers-technique/',
      },
      {
        title: 'Two Pointers Practice Problems',
        source: 'LeetCode',
        url: 'https://leetcode.com/tag/two-pointers/',
      },
      {
        title: 'Two Pointers Pattern Guide',
        source: 'NeetCode',
        url: 'https://neetcode.io/roadmap',
      },
    ],
  },
  'sliding-window': {
    workedExample: {
      title: 'Maximum Sum Subarray of Fixed Size k = 3',
      input: 'nums = [2, 1, 5, 1, 3, 2], k = 3',
      output: '9 (subarray [5, 1, 3])',
      steps: [
        'Window [2, 1, 5] → sum = 8 (best = 8).',
        'Slide right: remove 2, add 1 → Window [1, 5, 1] → sum = 7 (best = 8).',
        'Slide right: remove 1, add 3 → Window [5, 1, 3] → sum = 9 (best = 9).',
        'Slide right: remove 5, add 2 → Window [1, 3, 2] → sum = 6 (best = 9).',
        'Each element enters and leaves the window once → O(n) total time!',
      ],
    },
    references: [
      {
        title: 'Window Sliding Technique',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/window-sliding-technique/',
      },
      {
        title: 'Sliding Window Problem List',
        source: 'LeetCode',
        url: 'https://leetcode.com/tag/sliding-window/',
      },
      {
        title: 'Sliding Window Roadmap',
        source: 'NeetCode',
        url: 'https://neetcode.io/roadmap',
      },
    ],
  },
  'binary-search': {
    workedExample: {
      title: 'Search Target 23 in a Sorted Array',
      input: 'nums = [2, 5, 8, 12, 16, 23, 38, 56], target = 23',
      output: 'Index 5',
      steps: [
        'low = 0, high = 7 → mid = 3 (nums[3] = 12 < 23) → search right half: low = 4.',
        'low = 4, high = 7 → mid = 5 (nums[5] = 23 == 23) → FOUND at index 5!',
        'Only 2 iterations checked out of 8 elements.',
        'Always write mid = low + Math.floor((high - low) / 2) to prevent overflow in C++/Java.',
      ],
    },
    references: [
      {
        title: 'Binary Search – Tutorial & Implementation',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/binary-search/',
      },
      {
        title: 'Binary Search Algorithm Guide',
        source: 'CP-Algorithms',
        url: 'https://cp-algorithms.com/num_methods/binary_search.html',
      },
      {
        title: 'Sorting & Search Visualization',
        source: 'VisuAlgo',
        url: 'https://visualgo.net/en/sorting',
      },
    ],
  },
  'stacks-and-queues': {
    workedExample: {
      title: 'Validate Balanced Parentheses with a Stack',
      input: 's = "({[]})"',
      output: 'true (valid)',
      steps: [
        'See "(" → push "(" → stack: ["("]',
        'See "{" → push "{" → stack: ["(", "{"]',
        'See "[" → push "[" → stack: ["(", "{", "["]',
        'See "]" → matches top "[" → pop! stack: ["(", "{"]',
        'See "}" → matches top "{" → pop! stack: ["("]',
        'See ")" → matches top "(" → pop! stack: [] → empty means valid!',
      ],
    },
    references: [
      {
        title: 'Stack Data Structure (LIFO)',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/stack-data-structure/',
      },
      {
        title: 'Queue Data Structure (FIFO)',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/queue-data-structure/',
      },
      {
        title: 'Linked List / Stack / Queue Visualizer',
        source: 'VisuAlgo',
        url: 'https://visualgo.net/en/list',
      },
    ],
  },
  'linked-lists-basics': {
    workedExample: {
      title: 'Reverse a Singly Linked List In-Place',
      input: '1 → 2 → 3 → 4 → null',
      output: '4 → 3 → 2 → 1 → null',
      steps: [
        'Initialize prev = null, curr = head (1).',
        'Save next = curr.next (2), redirect curr.next = prev (null), advance prev = 1, curr = 2.',
        'Repeat for node 2, 3, and 4 until curr becomes null.',
        'Return prev (node 4) as the new head — O(n) time and O(1) extra space!',
      ],
    },
    references: [
      {
        title: 'Linked List Data Structure',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/data-structures/linked-list/',
      },
      {
        title: 'Interactive Linked List Visualizer',
        source: 'VisuAlgo',
        url: 'https://visualgo.net/en/list',
      },
      {
        title: 'Linked List Problems',
        source: 'LeetCode',
        url: 'https://leetcode.com/tag/linked-list/',
      },
    ],
  },
  'recursion-and-backtracking': {
    workedExample: {
      title: 'Generate Subsets via Backtracking',
      input: 'nums = [1, 2]',
      output: '[[], [1], [1, 2], [2]]',
      steps: [
        'Start with empty path []. Record it.',
        'Choose 1 → path [1]. Record it.',
        'Choose 2 → path [1, 2]. Record it. Backtrack (pop 2), backtrack (pop 1).',
        'Choose 2 → path [2]. Record it. Backtrack (pop 2). Done!',
      ],
    },
    references: [
      {
        title: 'Backtracking Algorithms Tutorial',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/backtracking-algorithms/',
      },
      {
        title: 'Recursion Visualizer',
        source: 'VisuAlgo',
        url: 'https://visualgo.net/en/recursion',
      },
      {
        title: 'Backtracking Practice Problems',
        source: 'LeetCode',
        url: 'https://leetcode.com/tag/backtracking/',
      },
    ],
  },
  'dynamic-programming-intro': {
    workedExample: {
      title: 'Climbing Stairs (Fibonacci DP)',
      input: 'n = 5 steps (you can climb 1 or 2 steps at a time)',
      output: '8 distinct ways',
      steps: [
        'Base cases: dp[0] = 1, dp[1] = 1.',
        'Recurrence: dp[i] = dp[i - 1] + dp[i - 2].',
        'Fill table: dp[2] = 2, dp[3] = 3, dp[4] = 5, dp[5] = 8.',
        'Naive recursion takes O(2ⁿ), while bottom-up DP takes O(n) time!',
      ],
    },
    references: [
      {
        title: 'Dynamic Programming Tutorial',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/dynamic-programming/',
      },
      {
        title: 'Intro to Dynamic Programming',
        source: 'CP-Algorithms',
        url: 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html',
      },
      {
        title: 'Dynamic Programming Problems',
        source: 'LeetCode',
        url: 'https://leetcode.com/tag/dynamic-programming/',
      },
    ],
  },
  'graphs-bfs-dfs': {
    workedExample: {
      title: 'Shortest Path in Unweighted Graph using BFS',
      input: 'Start at node A, edges: A-B, A-C, B-D, C-E, D-F, E-F',
      output: 'BFS order: A → B → C → D → E → F (distance to F is 3)',
      steps: [
        'Level 0: visit A, push neighbors B, C into the queue.',
        'Level 1: pop B (push D), pop C (push E).',
        'Level 2: pop D (push F), pop E (F already visited).',
        'Level 3: pop F! BFS guarantees the shortest edge-count path in unweighted graphs.',
      ],
    },
    references: [
      {
        title: 'Breadth First Search (BFS) & DFS for Graph',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/breadth-first-search-or-bfs-for-a-graph/',
      },
      {
        title: 'BFS & DFS Algorithm Guide',
        source: 'CP-Algorithms',
        url: 'https://cp-algorithms.com/graph/breadth-first-search.html',
      },
      {
        title: 'Graph Traversal Visualizer',
        source: 'VisuAlgo',
        url: 'https://visualgo.net/en/dfsbfs',
      },
    ],
  },
  'greedy-algorithms': {
    workedExample: {
      title: 'Activity Selection (Maximum Non-Overlapping Intervals)',
      input: 'Intervals: [1,3], [2,5], [4,7], [6,9], [8,10]',
      output: '3 intervals: [1,3], [4,7], [8,10]',
      steps: [
        'Sort all intervals by earliest END time.',
        'Pick [1,3] (ends earliest at 3). Next compatible start ≥ 3.',
        'Skip [2,5] (starts at 2 < 3). Pick [4,7] (starts at 4 ≥ 3).',
        'Skip [6,9] (starts at 6 < 7). Pick [8,10] (starts at 8 ≥ 7). Total = 3!',
      ],
    },
    references: [
      {
        title: 'Greedy Algorithms Tutorial',
        source: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/greedy-algorithms/',
      },
      {
        title: 'Greedy Technique Problems',
        source: 'LeetCode',
        url: 'https://leetcode.com/tag/greedy/',
      },
      {
        title: 'Greedy Roadmap',
        source: 'NeetCode',
        url: 'https://neetcode.io/roadmap',
      },
    ],
  },
};
