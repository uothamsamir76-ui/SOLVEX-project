import type { ConceptLesson } from '../types';

export const CONCEPTS: ConceptLesson[] = [
  {
    id: 'big-o-notation',
    slug: 'big-o-notation',
    title: 'Big-O & Complexity Analysis',
    category: 'Foundations',
    difficulty: 'Easy',
    durationMinutes: 10,
    summary:
      'Learn how to measure algorithm scalability in time and memory so you know whether your solution passes strict constraints before writing a single line of code.',
    content: [
      'Competitive programming judges typically execute around 10^8 simple operations per second. Big-O notation lets you estimate how your runtime grows as input size n increases, ignoring constant factors and lower-order terms.',
      'Common complexity classes in order from fastest to slowest: O(1) constant, O(log n) logarithmic, O(n) linear, O(n log n) linearithmic, O(n²) quadratic, and O(2^n) exponential.',
      'Always check problem constraints first. If n <= 20, exponential backtracking or bitmask DP is viable. If n <= 10^5, aim for O(n) or O(n log n). If n <= 10^9, you usually need O(log n) or O(1) math.',
      'Space complexity measures the extra memory your algorithm allocates (arrays, hash maps, recursion call stack) relative to input size n.',
    ],
    keyTakeaways: [
      'Drop constants and lower-order terms: O(3n + 50) simplifies to O(n).',
      'Use constraints to reverse-engineer the expected time complexity.',
      'Recursion adds O(depth) space on the call stack.',
      'Trade extra space (hash maps) for faster time (O(n²) -> O(n)).',
    ],
    timeComplexity: 'O(1) to O(2^n)',
    spaceComplexity: 'O(1) to O(n)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Comparing O(1), O(log n), and O(n)',
        code: `// O(1) - constant time
function getFirst(arr) {
  return arr[0];
}

// O(log n) - halving search space each step
function countHalvings(n) {
  let steps = 0;
  while (n > 1) {
    n = Math.floor(n / 2);
    steps++;
  }
  return steps;
}

// O(n) - single linear pass
function sumArray(arr) {
  let total = 0;
  for (const num of arr) total += num;
  return total;
}`,
      },
      {
        language: 'python',
        caption: 'Comparing O(1), O(log n), and O(n)',
        code: `def get_first(arr):
    return arr[0]  # O(1)

def count_halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps  # O(log n)

def sum_array(arr):
    total = 0
    for num in arr:
        total += num
    return total  # O(n)`,
      },
      {
        language: 'cpp',
        caption: 'Comparing O(1), O(log n), and O(n)',
        code: `#include <vector>

int getFirst(const std::vector<int>& arr) {
    return arr[0]; // O(1)
}

int countHalvings(int n) {
    int steps = 0;
    while (n > 1) {
        n /= 2;
        steps++;
    }
    return steps; // O(log n)
}

long long sumArray(const std::vector<int>& arr) {
    long long total = 0;
    for (int num : arr) total += num;
    return total; // O(n)
}`,
      },
    ],
    relatedProblemSlugs: ['binary-search', 'two-sum'],
    xpReward: 50,
  },
  {
    id: 'arrays-and-strings',
    slug: 'arrays-and-strings',
    title: 'Arrays, Strings & Prefix Sums',
    category: 'Arrays & Strings',
    difficulty: 'Easy',
    durationMinutes: 12,
    summary:
      'Master contiguous memory indexing, in-place scans, and prefix sums to answer range queries in constant time.',
    content: [
      'Arrays store elements contiguously, giving O(1) random access by index. Strings behave like immutable arrays of characters in JavaScript and Python, so prefer building strings via arrays/lists rather than repeated concatenation.',
      'Prefix sums precompute running totals: prefix[i] = prefix[i - 1] + nums[i - 1]. Once built in O(n), any subarray sum [l..r] is simply prefix[r + 1] - prefix[l] in O(1).',
      'Single-pass state tracking (like keeping the running minimum price or running maximum sum) often eliminates nested loops altogether.',
    ],
    keyTakeaways: [
      'O(1) index access makes arrays ideal for scans and precomputation.',
      'Prefix sums turn O(n) range sum queries into O(1) lookups.',
      'Avoid O(n²) string concatenation inside loops.',
    ],
    timeComplexity: 'O(n) build, O(1) query',
    spaceComplexity: 'O(n)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Prefix sum range query helper',
        code: `function buildPrefix(nums) {
  const prefix = new Array(nums.length + 1).fill(0);
  for (let i = 0; i < nums.length; i++) {
    prefix[i + 1] = prefix[i] + nums[i];
  }
  return prefix;
}

function rangeSum(prefix, left, right) {
  return prefix[right + 1] - prefix[left];
}`,
      },
      {
        language: 'python',
        caption: 'Prefix sum range query helper',
        code: `def build_prefix(nums):
    prefix = [0] * (len(nums) + 1)
    for i, num in enumerate(nums):
        prefix[i + 1] = prefix[i] + num
    return prefix

def range_sum(prefix, left, right):
    return prefix[right + 1] - prefix[left]`,
      },
      {
        language: 'cpp',
        caption: 'Prefix sum range query helper',
        code: `std::vector<long long> buildPrefix(const std::vector<int>& nums) {
    std::vector<long long> prefix(nums.size() + 1, 0);
    for (size_t i = 0; i < nums.size(); ++i) {
        prefix[i + 1] = prefix[i] + nums[i];
    }
    return prefix;
}

long long rangeSum(const std::vector<long long>& prefix, int l, int r) {
    return prefix[r + 1] - prefix[l];
}`,
      },
    ],
    relatedProblemSlugs: ['best-time-to-buy-and-sell-stock', 'maximum-subarray'],
    xpReward: 50,
  },
  {
    id: 'hash-maps-and-sets',
    slug: 'hash-maps-and-sets',
    title: 'Hash Maps & Sets',
    category: 'Hash Maps',
    difficulty: 'Easy',
    durationMinutes: 12,
    summary:
      'Use hash-based lookup tables to reduce O(n²) brute-force searches down to O(n) average time for frequency counting, grouping, and complement lookups.',
    content: [
      'Hash maps store key-value pairs with O(1) average insert, lookup, and delete. Hash sets store unique keys for fast membership checks.',
      'The classic Two Sum pattern stores previously visited values as you scan. For each element x, ask: have I already seen target - x? That turns a nested loop into one linear pass.',
      'For grouping problems like Group Anagrams, derive a canonical key (e.g. sorted characters or a 26-letter frequency signature) and append each item to the bucket for that key.',
    ],
    keyTakeaways: [
      'Average O(1) lookup trades memory for dramatic speedups.',
      'Ideal for frequency counts, deduplication, and complement queries.',
      'Watch out for mutable keys or worst-case collisions in adversarial tests.',
    ],
    timeComplexity: 'O(1) avg lookup',
    spaceComplexity: 'O(n)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Frequency map pattern',
        code: `function countFrequencies(items) {
  const freq = new Map();
  for (const item of items) {
    freq.set(item, (freq.get(item) || 0) + 1);
  }
  return freq;
}`,
      },
      {
        language: 'python',
        caption: 'Frequency map pattern',
        code: `from collections import Counter

def count_frequencies(items):
    return Counter(items)`,
      },
      {
        language: 'cpp',
        caption: 'Frequency map pattern',
        code: `#include <unordered_map>
#include <vector>

std::unordered_map<int, int> countFrequencies(const std::vector<int>& items) {
    std::unordered_map<int, int> freq;
    for (int x : items) freq[x]++;
    return freq;
}`,
      },
    ],
    relatedProblemSlugs: ['two-sum', 'group-anagrams'],
    xpReward: 60,
  },
  {
    id: 'two-pointers-technique',
    slug: 'two-pointers-technique',
    title: 'Two Pointers Technique',
    category: 'Two Pointers',
    difficulty: 'Easy',
    durationMinutes: 14,
    summary:
      'Coordinate two indices moving toward each other or at different speeds to solve sorted pair searches, palindromes, and partitioning in O(n) time and O(1) space.',
    content: [
      'Opposite-ends pointers start at left = 0 and right = n - 1. On each step you eliminate at least one candidate based on a comparison, guaranteeing O(n) total moves.',
      'On a sorted array searching for a target sum: if sum < target, increment left to increase the sum; if sum > target, decrement right to decrease it.',
      'Two pointers also shine in palindrome checking, trapping rain water, and skipping duplicates cleanly in 3Sum.',
    ],
    keyTakeaways: [
      'Works best on sorted arrays or symmetric problems.',
      'Typically achieves O(n) time with O(1) extra space.',
      'Skip duplicates carefully when emitting unique tuples.',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Pair sum on a sorted array',
        code: `function twoSumSorted(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const sum = nums[left] + nums[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return [];
}`,
      },
      {
        language: 'python',
        caption: 'Pair sum on a sorted array',
        code: `def two_sum_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        s = nums[left] + nums[right]
        if s == target:
            return [left, right]
        if s < target:
            left += 1
        else:
            right -= 1
    return []`,
      },
      {
        language: 'cpp',
        caption: 'Pair sum on a sorted array',
        code: `std::vector<int> twoSumSorted(const std::vector<int>& nums, int target) {
    int left = 0, right = static_cast<int>(nums.size()) - 1;
    while (left < right) {
        int sum = nums[left] + nums[right];
        if (sum == target) return {left, right};
        if (sum < target) left++;
        else right--;
    }
    return {};
}`,
      },
    ],
    relatedProblemSlugs: ['valid-palindrome', 'three-sum', 'trapping-rain-water'],
    xpReward: 60,
  },
  {
    id: 'sliding-window',
    slug: 'sliding-window',
    title: 'Sliding Window Pattern',
    category: 'Sliding Window',
    difficulty: 'Medium',
    durationMinutes: 15,
    summary:
      'Maintain a dynamic contiguous window over a sequence to compute longest/shortest substrings or subarray aggregates in linear time.',
    content: [
      'A sliding window tracks a subarray or substring [left..right]. Instead of recomputing from scratch for every starting index, you expand right to include new elements and shrink left whenever a constraint is violated.',
      'Fixed-size windows keep right - left + 1 === k. Variable-size windows expand greedily and contract in a while loop until valid again.',
      'Each pointer moves forward at most n times, so the amortized runtime is O(n) even with a nested while loop inside the for loop.',
    ],
    keyTakeaways: [
      'Both left and right move monotonically forward -> O(n) total.',
      'Pair with a hash map or set to track window frequencies.',
      'Update the best answer after restoring the window invariant.',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Variable sliding window template',
        code: `function longestUniqueSubstring(s) {
  const seen = new Set();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) {
      seen.delete(s[left]);
      left++;
    }
    seen.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      },
      {
        language: 'python',
        caption: 'Variable sliding window template',
        code: `def longest_unique_substring(s: str) -> int:
    seen = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        best = max(best, right - left + 1)
    return best`,
      },
      {
        language: 'cpp',
        caption: 'Variable sliding window template',
        code: `int longestUniqueSubstring(const std::string& s) {
    std::unordered_set<char> seen;
    int left = 0, best = 0;
    for (int right = 0; right < static_cast<int>(s.size()); ++right) {
        while (seen.count(s[right])) {
            seen.erase(s[left++]);
        }
        seen.insert(s[right]);
        best = std::max(best, right - left + 1);
    }
    return best;
}`,
      },
    ],
    relatedProblemSlugs: ['longest-substring-without-repeating-characters'],
    xpReward: 75,
  },
  {
    id: 'binary-search',
    slug: 'binary-search',
    title: 'Binary Search & Search on Answer',
    category: 'Binary Search',
    difficulty: 'Easy',
    durationMinutes: 14,
    summary:
      'Cut any monotonic search space in half every iteration to locate targets or optimal thresholds in O(log n) time.',
    content: [
      'Binary search applies whenever a predicate changes from false to true (or true to false) monotonically across a range. It is not limited to sorted arrays—you can also binary search on an answer range!',
      'Always compute mid as left + Math.floor((right - left) / 2) to avoid integer overflow in languages like C++ or Java.',
      'Be disciplined with loop invariants: choose either closed interval [left, right] with while (left <= right) or half-open [left, right) with while (left < right), and stick to it.',
    ],
    keyTakeaways: [
      'Halving the range gives O(log n) speed even for n = 10^18.',
      'Avoid overflow with left + (right - left) / 2.',
      'Binary search on the answer solves many optimization problems.',
    ],
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Iterative binary search',
        code: `function binarySearch(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
      },
      {
        language: 'python',
        caption: 'Iterative binary search',
        code: `def binary_search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
      },
      {
        language: 'cpp',
        caption: 'Iterative binary search',
        code: `int binarySearch(const std::vector<int>& nums, int target) {
    int left = 0, right = static_cast<int>(nums.size()) - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
      },
    ],
    relatedProblemSlugs: ['binary-search', 'longest-increasing-subsequence'],
    xpReward: 60,
  },
  {
    id: 'stacks-and-queues',
    slug: 'stacks-and-queues',
    title: 'Stacks, Queues & Monotonic Stacks',
    category: 'Stacks & Queues',
    difficulty: 'Easy',
    durationMinutes: 13,
    summary:
      'Use LIFO stacks for nested matching and expression parsing, and FIFO queues for level-order traversals and BFS.',
    content: [
      'A stack follows Last-In, First-Out (LIFO). It is the natural tool for balanced brackets, undo histories, DFS traversal, and evaluating postfix expressions.',
      'A queue follows First-In, First-Out (FIFO). It powers Breadth-First Search (BFS) shortest-path algorithms in unweighted graphs and grids.',
      'A monotonic stack keeps elements strictly increasing or decreasing, letting you find the "next greater element" or trapped water boundaries in O(n) total time.',
    ],
    keyTakeaways: [
      'Stacks excel at nested structures and backtracking state.',
      'Queues guarantee shortest path order in unweighted BFS.',
      'Monotonic stacks solve next-greater/smaller queries in O(n).',
    ],
    timeComplexity: 'O(1) push/pop',
    spaceComplexity: 'O(n)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Balanced parentheses check',
        code: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
      },
      {
        language: 'python',
        caption: 'Balanced parentheses check',
        code: `def is_valid(s: str) -> bool:
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0`,
      },
      {
        language: 'cpp',
        caption: 'Balanced parentheses check',
        code: `bool isValid(const std::string& s) {
    std::stack<char> st;
    for (char ch : s) {
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((ch == ')' && top != '(') ||
                (ch == ']' && top != '[') ||
                (ch == '}' && top != '{')) return false;
        }
    }
    return st.empty();
}`,
      },
    ],
    relatedProblemSlugs: ['valid-parentheses', 'trapping-rain-water'],
    xpReward: 60,
  },
  {
    id: 'linked-lists-basics',
    slug: 'linked-lists-basics',
    title: 'Linked Lists & Pointer Patterns',
    category: 'Linked Lists',
    difficulty: 'Easy',
    durationMinutes: 12,
    summary:
      'Manipulate node pointers cleanly using dummy heads and slow/fast runners without losing references or hitting null dereferences.',
    content: [
      'Unlike arrays, linked lists allow O(1) insertion and deletion once you have a reference to the node, at the cost of O(n) random access.',
      'A dummy (sentinel) head node removes special cases when inserting or deleting at the head of the list.',
      'Floyd’s fast-and-slow pointer pattern finds the middle node, detects cycles, and locates cycle entry points in O(n) time and O(1) extra space.',
    ],
    keyTakeaways: [
      'Use a dummy head to simplify edge-case head mutations.',
      'Store next = curr.next before rewiring pointers during reversal.',
      'Fast (2x) and slow (1x) pointers detect cycles in O(1) space.',
    ],
    timeComplexity: 'O(n) traversal',
    spaceComplexity: 'O(1)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Iterative linked list reversal',
        code: `function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr !== null) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
      },
      {
        language: 'python',
        caption: 'Iterative linked list reversal',
        code: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
      },
      {
        language: 'cpp',
        caption: 'Iterative linked list reversal',
        code: `ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr != nullptr) {
        ListNode* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`,
      },
    ],
    relatedProblemSlugs: ['valid-palindrome'],
    xpReward: 55,
  },
  {
    id: 'recursion-and-backtracking',
    slug: 'recursion-and-backtracking',
    title: 'Recursion & Backtracking',
    category: 'Recursion',
    difficulty: 'Medium',
    durationMinutes: 16,
    summary:
      'Break problems into smaller self-similar subproblems and systematically explore decision trees by choosing, recursing, and undoing.',
    content: [
      'Every recursive function needs a crisp base case to stop recursion and a transition that shrinks the problem toward that base case.',
      'Backtracking builds candidate solutions step-by-step. At each step you try every valid choice, recurse deeper, and undo (pop) the choice when returning so siblings see a clean state.',
      'Pruning invalid branches early can shrink astronomical search trees down to milliseconds in practice.',
    ],
    keyTakeaways: [
      'Always define the base case before writing recursive calls.',
      'Backtracking follows the Choose -> Explore -> Unchoose rhythm.',
      'Watch out for overlapping subproblems—that signals Dynamic Programming.',
    ],
    timeComplexity: 'O(b^d)',
    spaceComplexity: 'O(d) stack',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Generate all subsets via backtracking',
        code: `function subsets(nums) {
  const result = [];
  const path = [];

  function backtrack(start) {
    result.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      backtrack(i + 1);
      path.pop();
    }
  }

  backtrack(0);
  return result;
}`,
      },
      {
        language: 'python',
        caption: 'Generate all subsets via backtracking',
        code: `def subsets(nums):
    result, path = [], []
    def backtrack(start):
        result.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            backtrack(i + 1)
            path.pop()
    backtrack(0)
    return result`,
      },
      {
        language: 'cpp',
        caption: 'Generate all subsets via backtracking',
        code: `void backtrack(const std::vector<int>& nums, int start,
               std::vector<int>& path,
               std::vector<std::vector<int>>& result) {
    result.push_back(path);
    for (int i = start; i < static_cast<int>(nums.size()); ++i) {
        path.push_back(nums[i]);
        backtrack(nums, i + 1, path, result);
        path.pop_back();
    }
}`,
      },
    ],
    relatedProblemSlugs: ['climbing-stairs', 'number-of-islands'],
    xpReward: 80,
  },
  {
    id: 'dynamic-programming-intro',
    slug: 'dynamic-programming-intro',
    title: 'Dynamic Programming Fundamentals',
    category: 'Dynamic Programming',
    difficulty: 'Medium',
    durationMinutes: 18,
    summary:
      'Eliminate redundant computation by caching overlapping subproblem results using top-down memoization or bottom-up tabulation.',
    content: [
      'Dynamic Programming (DP) applies when a problem exhibits optimal substructure (optimal answer built from optimal sub-answers) and overlapping subproblems.',
      'Follow the 4-step DP framework: (1) define the state dp[i], (2) write the recurrence transition, (3) establish base cases, and (4) determine iteration order.',
      'When dp[i] only depends on the previous one or two states, you can compress the array down to O(1) space.',
    ],
    keyTakeaways: [
      'State definition is 80% of solving any DP problem.',
      'Top-down memoization is intuitive; bottom-up avoids stack limits.',
      'Look for space optimization once the recurrence works.',
    ],
    timeComplexity: 'O(states * transition)',
    spaceComplexity: 'O(states) or O(1)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Space-optimized Climbing Stairs DP',
        code: `function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}`,
      },
      {
        language: 'python',
        caption: 'Space-optimized Climbing Stairs DP',
        code: `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1`,
      },
      {
        language: 'cpp',
        caption: 'Space-optimized Climbing Stairs DP',
        code: `int climbStairs(int n) {
    if (n <= 2) return n;
    int prev2 = 1, prev1 = 2;
    for (int i = 3; i <= n; ++i) {
        int curr = prev1 + prev2;
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}`,
      },
    ],
    relatedProblemSlugs: ['climbing-stairs', 'coin-change', 'maximum-subarray', 'longest-increasing-subsequence'],
    xpReward: 90,
  },
  {
    id: 'graphs-bfs-dfs',
    slug: 'graphs-bfs-dfs',
    title: 'Graphs: BFS & DFS Traversal',
    category: 'Graphs',
    difficulty: 'Medium',
    durationMinutes: 17,
    summary:
      'Traverse grids and adjacency lists systematically using Depth-First Search for connected components and Breadth-First Search for shortest paths.',
    content: [
      'A graph consists of vertices (nodes) and edges. In competitive programming, graphs are usually represented as adjacency lists or 2D grids where each cell connects to its 4 orthogonal neighbors.',
      'Always maintain a visited set or mark cells in-place so you never get stuck in a cycle.',
      'Use DFS for exploring entire connected components, topological sort, and cycle detection. Use BFS when every edge has equal weight and you need the shortest path.',
    ],
    keyTakeaways: [
      'Mark nodes visited immediately when pushing to the BFS queue.',
      '2D grid problems are graphs with up/down/left/right transitions.',
      'BFS guarantees minimum step count in unweighted graphs.',
    ],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'BFS template on an adjacency list',
        code: `function bfs(graph, start) {
  const visited = new Set([start]);
  const queue = [start];
  const order = [];

  while (queue.length > 0) {
    const node = queue.shift();
    order.push(node);
    for (const neighbor of graph[node] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return order;
}`,
      },
      {
        language: 'python',
        caption: 'BFS template on an adjacency list',
        code: `from collections import deque

def bfs(graph, start):
    visited = {start}
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nei in graph.get(node, []):
            if nei not in visited:
                visited.add(nei)
                queue.append(nei)
    return order`,
      },
      {
        language: 'cpp',
        caption: 'BFS template on an adjacency list',
        code: `std::vector<int> bfs(const std::vector<std::vector<int>>& graph, int start) {
    std::vector<bool> visited(graph.size(), false);
    std::queue<int> q;
    std::vector<int> order;
    visited[start] = true;
    q.push(start);
    while (!q.empty()) {
        int node = q.front(); q.pop();
        order.push_back(node);
        for (int nei : graph[node]) {
            if (!visited[nei]) {
                visited[nei] = true;
                q.push(nei);
            }
        }
    }
    return order;
}`,
      },
    ],
    relatedProblemSlugs: ['number-of-islands'],
    xpReward: 90,
  },
  {
    id: 'greedy-algorithms',
    slug: 'greedy-algorithms',
    title: 'Greedy Algorithms & Exchange Arguments',
    category: 'Greedy',
    difficulty: 'Medium',
    durationMinutes: 14,
    summary:
      'Learn when making the locally optimal choice at each step yields a globally optimal answer—and how to spot counterexamples quickly.',
    content: [
      'Greedy algorithms commit to the best immediate choice without reconsidering past decisions. Common patterns include sorting by end time (interval scheduling), keeping running minimums, and always extending positive gains.',
      'Unlike DP, greedy requires proof (usually an exchange argument) that swapping a non-greedy choice for the greedy one never hurts the answer.',
      'Test your greedy hypothesis on small tricky edge cases. For Coin Change with arbitrary coins like [1, 3, 4] and target 6, greedy picks 4+1+1 (3 coins) instead of the optimal 3+3 (2 coins)—so DP is required!',
    ],
    keyTakeaways: [
      'Greedy is fast (often O(n) or O(n log n)) when provably valid.',
      'Always try to break your greedy rule with a small counterexample.',
      'Sorting the input is a frequent first step for greedy solutions.',
    ],
    timeComplexity: 'O(n) or O(n log n)',
    spaceComplexity: 'O(1)',
    codeSamples: [
      {
        language: 'javascript',
        caption: 'Kadane’s greedy maximum subarray scan',
        code: `function maxSubArray(nums) {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
      },
      {
        language: 'python',
        caption: 'Kadane’s greedy maximum subarray scan',
        code: `def max_sub_array(nums):
    current = best = nums[0]
    for num in nums[1:]:
        current = max(num, current + num)
        best = max(best, current)
    return best`,
      },
      {
        language: 'cpp',
        caption: 'Kadane’s greedy maximum subarray scan',
        code: `int maxSubArray(const std::vector<int>& nums) {
    int current = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); ++i) {
        current = std::max(nums[i], current + nums[i]);
        best = std::max(best, current);
    }
    return best;
}`,
      },
    ],
    relatedProblemSlugs: ['best-time-to-buy-and-sell-stock', 'maximum-subarray'],
    xpReward: 75,
  },
];
