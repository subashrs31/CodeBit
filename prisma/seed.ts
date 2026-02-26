const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding database...");

    // Create Categories
    const categories = await Promise.all([
        prisma.category.upsert({
            where: { slug: "arrays" },
            update: {},
            create: { name: "Arrays", slug: "arrays" },
        }),
        prisma.category.upsert({
            where: { slug: "strings" },
            update: {},
            create: { name: "Strings", slug: "strings" },
        }),
        prisma.category.upsert({
            where: { slug: "linked-lists" },
            update: {},
            create: { name: "Linked Lists", slug: "linked-lists" },
        }),
        prisma.category.upsert({
            where: { slug: "trees" },
            update: {},
            create: { name: "Trees", slug: "trees" },
        }),
        prisma.category.upsert({
            where: { slug: "dynamic-programming" },
            update: {},
            create: { name: "Dynamic Programming", slug: "dynamic-programming" },
        }),
        prisma.category.upsert({
            where: { slug: "sorting" },
            update: {},
            create: { name: "Sorting", slug: "sorting" },
        }),
        prisma.category.upsert({
            where: { slug: "graphs" },
            update: {},
            create: { name: "Graphs", slug: "graphs" },
        }),
        prisma.category.upsert({
            where: { slug: "stacks-queues" },
            update: {},
            create: { name: "Stacks & Queues", slug: "stacks-queues" },
        }),
    ]);

    // Create Tags
    const tags = await Promise.all([
        prisma.tag.upsert({ where: { slug: "two-pointers" }, update: {}, create: { name: "Two Pointers", slug: "two-pointers" } }),
        prisma.tag.upsert({ where: { slug: "hash-map" }, update: {}, create: { name: "Hash Map", slug: "hash-map" } }),
        prisma.tag.upsert({ where: { slug: "binary-search" }, update: {}, create: { name: "Binary Search", slug: "binary-search" } }),
        prisma.tag.upsert({ where: { slug: "recursion" }, update: {}, create: { name: "Recursion", slug: "recursion" } }),
        prisma.tag.upsert({ where: { slug: "sliding-window" }, update: {}, create: { name: "Sliding Window", slug: "sliding-window" } }),
        prisma.tag.upsert({ where: { slug: "dfs" }, update: {}, create: { name: "DFS", slug: "dfs" } }),
        prisma.tag.upsert({ where: { slug: "bfs" }, update: {}, create: { name: "BFS", slug: "bfs" } }),
        prisma.tag.upsert({ where: { slug: "greedy" }, update: {}, create: { name: "Greedy", slug: "greedy" } }),
        prisma.tag.upsert({ where: { slug: "stack" }, update: {}, create: { name: "Stack", slug: "stack" } }),
        prisma.tag.upsert({ where: { slug: "math" }, update: {}, create: { name: "Math", slug: "math" } }),
    ]);

    // Create Problems
    const problems = [
        {
            title: "Two Sum",
            slug: "two-sum",
            difficulty: "EASY",
            description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
            constraints: `2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.`,
            hints: `Hint 1: A brute force approach would be O(n²). Can you do better?\nHint 2: Think about using a hash map to store numbers you've already seen.`,
            categoryId: categories[0].id,
            companyTags: ["Google", "Amazon", "Meta"],
            isPublished: true,
            testCases: [
                { input: "nums = [2,7,11,15], target = 9", expectedOutput: "[0,1]", isHidden: false },
                { input: "nums = [3,2,4], target = 6", expectedOutput: "[1,2]", isHidden: false },
                { input: "nums = [3,3], target = 6", expectedOutput: "[0,1]", isHidden: true },
            ],
            boilerplate: {
                javascript: "function twoSum(nums, target) {\n    // Write your solution here\n}",
                python: "def two_sum(nums, target):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["hash-map", "two-pointers"],
        },
        {
            title: "Valid Parentheses",
            slug: "valid-parentheses",
            difficulty: "EASY",
            description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
            constraints: `1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'.`,
            hints: `Hint 1: Use a stack data structure.\nHint 2: Push opening brackets onto the stack, pop when you find a closing one.`,
            categoryId: categories[7].id,
            companyTags: ["Amazon", "Bloomberg"],
            isPublished: true,
            testCases: [
                { input: 's = "()"', expectedOutput: "true", isHidden: false },
                { input: 's = "()[]{}"', expectedOutput: "true", isHidden: false },
                { input: 's = "(]"', expectedOutput: "false", isHidden: false },
            ],
            boilerplate: {
                javascript: "function isValid(s) {\n    // Write your solution here\n}",
                python: "def is_valid(s):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["stack"],
        },
        {
            title: "Reverse Linked List",
            slug: "reverse-linked-list",
            difficulty: "EASY",
            description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
            constraints: `The number of nodes in the list is the range [0, 5000].\n-5000 <= Node.val <= 5000`,
            hints: `Hint 1: Try iterative approach with three pointers.\nHint 2: Or use recursion — the reversed rest of the list.`,
            categoryId: categories[2].id,
            companyTags: ["Apple", "Microsoft"],
            isPublished: true,
            testCases: [
                { input: "head = [1,2,3,4,5]", expectedOutput: "[5,4,3,2,1]", isHidden: false },
                { input: "head = [1,2]", expectedOutput: "[2,1]", isHidden: false },
            ],
            boilerplate: {
                javascript: "function reverseList(head) {\n    // Write your solution here\n}",
                python: "def reverse_list(head):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["recursion", "two-pointers"],
        },
        {
            title: "Maximum Subarray",
            slug: "maximum-subarray",
            difficulty: "MEDIUM",
            description: `Given an integer array nums, find the subarray with the largest sum, and return its sum.

A subarray is a contiguous non-empty sequence of elements within an array.`,
            constraints: `1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4`,
            hints: `Hint 1: Think about Kadane's Algorithm.\nHint 2: At each position, decide whether to extend the current subarray or start a new one.`,
            categoryId: categories[0].id,
            companyTags: ["Amazon", "LinkedIn", "Apple"],
            isPublished: true,
            testCases: [
                { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", expectedOutput: "6", isHidden: false },
                { input: "nums = [1]", expectedOutput: "1", isHidden: false },
                { input: "nums = [5,4,-1,7,8]", expectedOutput: "23", isHidden: true },
            ],
            boilerplate: {
                javascript: "function maxSubArray(nums) {\n    // Write your solution here\n}",
                python: "def max_sub_array(nums):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["greedy"],
        },
        {
            title: "Binary Search",
            slug: "binary-search",
            difficulty: "EASY",
            description: `Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.

You must write an algorithm with O(log n) runtime complexity.`,
            constraints: `1 <= nums.length <= 10^4\n-10^4 < nums[i], target < 10^4\nAll the integers in nums are unique.\nnums is sorted in ascending order.`,
            hints: `Hint 1: Use two pointers — left and right.\nHint 2: Compare the middle element with target and halve the search space.`,
            categoryId: categories[0].id,
            companyTags: ["Google"],
            isPublished: true,
            testCases: [
                { input: "nums = [-1,0,3,5,9,12], target = 9", expectedOutput: "4", isHidden: false },
                { input: "nums = [-1,0,3,5,9,12], target = 2", expectedOutput: "-1", isHidden: false },
            ],
            boilerplate: {
                javascript: "function search(nums, target) {\n    // Write your solution here\n}",
                python: "def search(nums, target):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["binary-search"],
        },
        {
            title: "Longest Substring Without Repeating Characters",
            slug: "longest-substring-without-repeating-characters",
            difficulty: "MEDIUM",
            description: `Given a string s, find the length of the longest substring without repeating characters.`,
            constraints: `0 <= s.length <= 5 * 10^4\ns consists of English letters, digits, symbols and spaces.`,
            hints: `Hint 1: Use the sliding window technique.\nHint 2: Maintain a set of characters in the current window.`,
            categoryId: categories[1].id,
            companyTags: ["Amazon", "Google", "Meta"],
            isPublished: true,
            testCases: [
                { input: 's = "abcabcbb"', expectedOutput: "3", isHidden: false },
                { input: 's = "bbbbb"', expectedOutput: "1", isHidden: false },
                { input: 's = "pwwkew"', expectedOutput: "3", isHidden: true },
            ],
            boilerplate: {
                javascript: "function lengthOfLongestSubstring(s) {\n    // Write your solution here\n}",
                python: "def length_of_longest_substring(s):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["sliding-window", "hash-map"],
        },
        {
            title: "Merge Two Sorted Lists",
            slug: "merge-two-sorted-lists",
            difficulty: "EASY",
            description: `You are given the heads of two sorted linked lists list1 and list2.

Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.

Return the head of the merged linked list.`,
            constraints: `The number of nodes in both lists is in the range [0, 50].\n-100 <= Node.val <= 100\nBoth list1 and list2 are sorted in non-decreasing order.`,
            categoryId: categories[2].id,
            companyTags: ["Amazon", "Apple"],
            isPublished: true,
            testCases: [
                { input: "list1 = [1,2,4], list2 = [1,3,4]", expectedOutput: "[1,1,2,3,4,4]", isHidden: false },
                { input: "list1 = [], list2 = []", expectedOutput: "[]", isHidden: false },
            ],
            boilerplate: {
                javascript: "function mergeTwoLists(list1, list2) {\n    // Write your solution here\n}",
                python: "def merge_two_lists(list1, list2):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["recursion"],
        },
        {
            title: "Climbing Stairs",
            slug: "climbing-stairs",
            difficulty: "EASY",
            description: `You are climbing a staircase. It takes n steps to reach the top.

Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
            constraints: `1 <= n <= 45`,
            hints: `Hint 1: This is a classic DP problem.\nHint 2: The number of ways to reach step n = ways(n-1) + ways(n-2).`,
            categoryId: categories[4].id,
            companyTags: ["Amazon", "Apple"],
            isPublished: true,
            testCases: [
                { input: "n = 2", expectedOutput: "2", isHidden: false },
                { input: "n = 3", expectedOutput: "3", isHidden: false },
                { input: "n = 5", expectedOutput: "8", isHidden: true },
            ],
            boilerplate: {
                javascript: "function climbStairs(n) {\n    // Write your solution here\n}",
                python: "def climb_stairs(n):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["math"],
        },
        {
            title: "Number of Islands",
            slug: "number-of-islands",
            difficulty: "MEDIUM",
            description: `Given an m x n 2D binary grid which represents a map of '1's (land) and '0's (water), return the number of islands.

An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.`,
            constraints: `m == grid.length\nn == grid[i].length\n1 <= m, n <= 300\ngrid[i][j] is '0' or '1'.`,
            hints: `Hint 1: Use DFS or BFS to explore connected components.\nHint 2: Mark visited cells to avoid counting them again.`,
            categoryId: categories[6].id,
            companyTags: ["Amazon", "Meta", "Microsoft"],
            isPublished: true,
            testCases: [
                { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', expectedOutput: "1", isHidden: false },
                { input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', expectedOutput: "3", isHidden: false },
            ],
            boilerplate: {
                javascript: "function numIslands(grid) {\n    // Write your solution here\n}",
                python: "def num_islands(grid):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["dfs", "bfs"],
        },
        {
            title: "Longest Common Subsequence",
            slug: "longest-common-subsequence",
            difficulty: "HARD",
            description: `Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.

A subsequence of a string is a new string generated from the original string with some characters (can be none) deleted without changing the relative order of the remaining characters.

For example, "ace" is a subsequence of "abcde".

A common subsequence of two strings is a subsequence that is common to both strings.`,
            constraints: `1 <= text1.length, text2.length <= 1000\ntext1 and text2 consist of only lowercase English characters.`,
            hints: `Hint 1: Use 2D dynamic programming.\nHint 2: If characters match, dp[i][j] = dp[i-1][j-1] + 1.`,
            categoryId: categories[4].id,
            companyTags: ["Google", "Amazon"],
            isPublished: true,
            testCases: [
                { input: 'text1 = "abcde", text2 = "ace"', expectedOutput: "3", isHidden: false },
                { input: 'text1 = "abc", text2 = "abc"', expectedOutput: "3", isHidden: false },
                { input: 'text1 = "abc", text2 = "def"', expectedOutput: "0", isHidden: true },
            ],
            boilerplate: {
                javascript: "function longestCommonSubsequence(text1, text2) {\n    // Write your solution here\n}",
                python: "def longest_common_subsequence(text1, text2):\n    # Write your solution here\n    pass",
            },
            tagSlugs: ["recursion"],
        },
    ];

    for (const p of problems) {
        const { tagSlugs, ...data } = p;
        const tagRecords = tags.filter((t) => tagSlugs.includes(t.slug));

        await prisma.problem.upsert({
            where: { slug: data.slug },
            update: {},
            create: {
                ...data,
                tags: {
                    create: tagRecords.map((t) => ({
                        tag: { connect: { id: t.id } },
                    })),
                },
            },
        });
    }

    console.log(`✅ Seeded: ${categories.length} categories, ${tags.length} tags, ${problems.length} problems`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
