export const courses = [
  { slug: "python-foundations", title: "Python Foundations", level: "Beginner", lessons: 24, tone: "purple", description: "Build a strong mental model of Python, from values and variables to functions and files.", modules: ["Meet Python", "Values and variables", "Numbers and operators", "Strings and formatting", "Booleans and comparisons", "Decisions", "Loops", "Lists", "Functions", "Errors and debugging"] },
  { slug: "data-structures", title: "Data Structures", level: "Intermediate", lessons: 31, tone: "blue", description: "Learn how data is organized and how to choose the right structure for a problem.", modules: ["Arrays", "Linked lists", "Stacks", "Queues", "Hash tables", "Trees", "Heaps", "Tries", "Graphs", "Searching and sorting"] },
  { slug: "problem-solving", title: "Problem Solving", level: "Beginner", lessons: 18, tone: "peach", description: "Turn unfamiliar problems into small, testable steps and improve your solutions.", modules: ["Break down problems", "Pseudocode", "Complexity", "Searching", "Sorting", "Two pointers", "Sliding window", "Recursion", "Dynamic programming"] }
];

export const variableLesson = {
  title: "Variables and values",
  summary: "A variable is a name that refers to a value. See assignment and reassignment happen step by step.",
  code: "a = 10\na = 20\nprint(a)",
  steps: [
    { label: "Assign a value", code: "a = 10", explanation: "Python creates the name a and connects it to the integer value 10.", value: "10" },
    { label: "Reassign the value", code: "a = 20", explanation: "Python evaluates 20, then makes a refer to that value. The name now reads as 20.", value: "20" },
    { label: "Read the value", code: "print(a)", explanation: "print looks up a, finds 20, and writes it to the output.", value: "20" }
  ]
};
