import type { GradeLevel } from "@/lib/parent-profile";
import type { MathPlotDomain } from "@/types/whiteboard";

export interface MathSyllabusTopic {
  id: string;
  course: string;
  title: string;
  gradeLevel?: GradeLevel;
  status: "active" | "todo";
  allowedFormulas: string[];
  forbiddenMethods: string[];
  requiredStepOrder: string[];
  defaultDomain?: MathPlotDomain;
  examplePrompts: string[];
}

export interface MiddleSchoolDemoPreset {
  id: string;
  badge: string;
  label: string;
  topicId: string;
  prompt: string;
}

export const DEFAULT_MATH_TOPIC_ID = "prep3-quadratics-parabola";

export const MATH_SYLLABUS_TOPICS: readonly MathSyllabusTopic[] = [
  {
    id: "prep1-linear-equations",
    course: "Prep 1 (Grade 7)",
    title: "Linear Equations & Coordinate Line",
    gradeLevel: "prep_1",
    status: "active",
    allowedFormulas: [
      "Linear equation in slope-intercept form: y = m*x + c",
      "Evaluating coordinate pairs (x, y) using a table of values (e.g., x = 0, 1, 2)",
      "Finding the y-intercept by setting x = 0 -> (0, c)",
      "Finding the x-intercept by setting y = 0 and solving m*x + c = 0 -> (-c/m, 0)",
      "Balancing linear equations by adding, subtracting, multiplying, or dividing both sides equally",
    ],
    forbiddenMethods: [
      "Calculus derivatives or integrals",
      "Matrices, determinants, or vector spaces",
      "Quadratic formula or discriminant",
    ],
    requiredStepOrder: [
      "Identify slope m and y-intercept c from y = m*x + c",
      "Compute at least 2 clean coordinate pairs including the y-intercept and x-intercept",
      "Plot the straight line on the Cartesian plane and mark its intercepts clearly",
    ],
    defaultDomain: { xMin: -4, xMax: 6, yMin: -6, yMax: 6 },
    examplePrompts: [
      "Plot and explain y = 2x - 3 with its slope and x/y intercepts",
      "Graph y = -x + 4 and find where it crosses both axes",
    ],
  },
  {
    id: "prep2-linear-systems",
    course: "Prep 2 (Grade 8)",
    title: "Slope, Intercepts & Simultaneous Linear Systems",
    gradeLevel: "prep_2",
    status: "active",
    allowedFormulas: [
      "Slope between two points: m = (y2 - y1) / (x2 - x1)",
      "Slope-intercept line form: y = m*x + c",
      "Solving two simultaneous linear equations algebraically by substitution (setting m1*x + c1 = m2*x + c2) or elimination",
      "Verifying the solution (x, y) by plugging it back into both equations and plotting the exact intersection point",
    ],
    forbiddenMethods: [
      "Augmented matrices, row reduction (Gaussian elimination), or inverse matrices",
      "Cramer's rule or determinants",
      "Calculus derivatives or optimization",
    ],
    requiredStepOrder: [
      "Identify slope and y-intercept for each line",
      "Set the two equations equal (substitution or elimination) to solve for x, then substitute to find y",
      "Plot both straight lines and mark their exact intersection point (x, y)",
    ],
    defaultDomain: { xMin: -3, xMax: 6, yMin: -2, yMax: 7 },
    examplePrompts: [
      "Solve and plot the simultaneous system y = 2x + 1 and y = -x + 4",
      "Find and plot the intersection of y = 2x - 1 and y = -x + 5",
    ],
  },
  {
    id: "prep3-quadratics-parabola",
    course: "Prep 3 (Grade 9)",
    title: "Quadratic Functions & Parabola Vertex/Roots",
    gradeLevel: "prep_3",
    status: "active",
    allowedFormulas: [
      "Standard quadratic form: y = a*x^2 + b*x + c (a != 0)",
      "Axis of symmetry and vertex x-coordinate formula: x_v = -b / (2*a)",
      "Vertex y-coordinate by direct substitution: y_v = a*(x_v)^2 + b*(x_v) + c",
      "Factoring quadratics and difference of squares: x^2 - k^2 = (x - k)(x + k) = 0 to find x-intercepts (roots)",
      "Quadratic formula: x = (-b +- sqrt(b^2 - 4*a*c)) / (2*a) for real roots",
      "Opening direction: upward (minimum vertex) if a > 0, downward (maximum vertex) if a < 0",
    ],
    forbiddenMethods: [
      "Calculus derivatives (dy/dx = 0, power rule differentiation f'(x) = 2ax + b, or second derivative test)",
      "L'Hopital's rule, integrals, or Taylor series",
      "Complex or imaginary roots outside real Prep 3 coordinates",
    ],
    requiredStepOrder: [
      "Identify coefficients a, b, c and determine whether the parabola opens upward or downward",
      "Find the axis of symmetry and vertex using x = -b / (2*a) and direct substitution (NO derivatives)",
      "Find the x-intercepts (roots) by factoring or the quadratic formula and plot the parabola with vertex and roots marked",
    ],
    defaultDomain: { xMin: -5, xMax: 5, yMin: -6, yMax: 6 },
    examplePrompts: [
      "Find the vertex and roots of y = x^2 - 4 using x = -b/(2a) and factoring",
      "Graph y = x^2 - 2x - 3 and find its vertex and x-intercepts",
    ],
  },
] as const;

export const MIDDLE_SCHOOL_DEMO_PRESETS: readonly MiddleSchoolDemoPreset[] = [
  {
    id: "preset-prep1",
    badge: "Prep 1",
    label: "y = 2x - 3",
    topicId: "prep1-linear-equations",
    prompt: "Plot and explain y = 2x - 3 with its slope and x/y intercepts",
  },
  {
    id: "preset-prep2",
    badge: "Prep 2",
    label: "y = 2x + 1 & y = -x + 4",
    topicId: "prep2-linear-systems",
    prompt: "Solve and plot the simultaneous system y = 2x + 1 and y = -x + 4",
  },
  {
    id: "preset-prep3",
    badge: "Prep 3",
    label: "y = x^2 - 4",
    topicId: "prep3-quadratics-parabola",
    prompt:
      "Find the vertex and roots of y = x^2 - 4 using x = -b/(2a) and factoring",
  },
] as const;

// Legacy university topic lookup retained for backward-compatible API callers & tests
const LEGACY_SYLLABUS_TOPICS: readonly MathSyllabusTopic[] = [
  {
    id: "math2-area-between-curves",
    course: "Math 2",
    title: "Area Between Curves (dx / dy)",
    status: "active",
    allowedFormulas: [
      "Vertical slice area: A = integral_a^b [f_top(x) - f_bottom(x)] dx",
      "Horizontal slice area: A = integral_c^d [g_right(y) - g_left(y)] dy",
      "Splitting integrals at crossing points where bounding curves swap: integral_a^c + integral_c^b",
    ],
    forbiddenMethods: [
      "Double or iterated multivariable integrals (double integral over R dA)",
      "Green's theorem or line integrals",
      "Polar area formulas (1/2 integral r^2 dtheta)",
    ],
    requiredStepOrder: [
      "Sketch curves & identify bounding equations",
      "Solve intersections to find integration limits",
      "Select dx (top - bottom) or dy (right - left) slice and split at any crossing",
      "Set up definite integral(s) and evaluate exact area",
    ],
    defaultDomain: { xMin: -2, xMax: 4, yMin: -1, yMax: 5 },
    examplePrompts: [
      "Find the area enclosed by y = x^2 and y = 2x",
      "Find the area between y = x^3 and y = x on [-1, 1]",
    ],
  },
  {
    id: "math1-limits",
    course: "Math 1",
    title: "Limits & Continuity",
    status: "active",
    allowedFormulas: [
      "Direct substitution: if f(x) is continuous at a, lim_{x->a} f(x) = f(a)",
      "Algebraic factoring and canceling common factors for 0/0 indeterminate forms",
      "One-sided limits (x -> a^- and x -> a^+)",
    ],
    forbiddenMethods: [
      "L'Hopital's rule (differentiating numerator and denominator)",
      "Derivatives, power rule differentiation, or Taylor/Maclaurin series expansions",
    ],
    requiredStepOrder: [
      "Test direct substitution to identify an indeterminate form (0/0) or undefined point",
      "Algebraically simplify (factor/cancel or conjugate) or evaluate left-hand and right-hand limits",
      "State the exact limit value (or DNE) and whether a removable hole or vertical asymptote exists",
    ],
    defaultDomain: { xMin: -3, xMax: 5, yMin: -4, yMax: 6 },
    examplePrompts: [
      "Find lim as x -> 1 of (x^2 - 1) / (x - 1)",
      "Analyze lim as x -> 2 of 1 / (x - 2)",
    ],
  },
];

export function getTopicIdForGradeLevel(gradeLevel?: GradeLevel): string {
  switch (gradeLevel) {
    case "prep_1":
      return "prep1-linear-equations";
    case "prep_2":
      return "prep2-linear-systems";
    case "prep_3":
    default:
      return "prep3-quadratics-parabola";
  }
}

export function getDefaultMathTopicForRoom(
  roomSlug?: string | null,
  gradeLevel?: GradeLevel
): string {
  switch (roomSlug) {
    case "math-calculus":
      return "prep1-linear-equations";
    case "math-2-integrals":
      return "prep2-linear-systems";
    case "math-linear-algebra":
      return "prep3-quadratics-parabola";
    default:
      return gradeLevel
        ? getTopicIdForGradeLevel(gradeLevel)
        : DEFAULT_MATH_TOPIC_ID;
  }
}

export function getMathSyllabusTopic(
  topicId?: string | null
): MathSyllabusTopic {
  if (topicId) {
    const found =
      MATH_SYLLABUS_TOPICS.find((t) => t.id === topicId) ??
      LEGACY_SYLLABUS_TOPICS.find((t) => t.id === topicId);
    if (found) {
      return found;
    }
  }
  return (
    MATH_SYLLABUS_TOPICS.find((t) => t.id === DEFAULT_MATH_TOPIC_ID) ??
    MATH_SYLLABUS_TOPICS[0]
  );
}

export function formatSyllabusForPrompt(topic: MathSyllabusTopic): string {
  return JSON.stringify(
    {
      topicId: topic.id,
      course: topic.course,
      title: topic.title,
      status: topic.status,
      allowedFormulas: topic.allowedFormulas,
      forbiddenMethods: topic.forbiddenMethods,
      requiredStepOrder: topic.requiredStepOrder,
    },
    null,
    2
  );
}
