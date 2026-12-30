export const groups = {
  writing: "Writing and notes",
  graph: "Graph and engineering",
  practice: "Handwriting practice",
  planning: "Planners and calendars",
  records: "Trackers and lists",
  art: "Drawing and design",
  music: "Blank music paper",
  math: "Math worksheets",
  games: "Paper games",
  study: "Teaching and study",
  home: "Household management",
  office: "Business and office",
  finance: "Personal finance",
  focus: "Goals and productivity",
};
type Group = keyof typeof groups;
export type Form = {
  top?: string[];
  fields?: string[];
  panels?: string[];
  lists?: string[];
  columns?: string[];
  bottom?: string[];
  totals?: string[];
  week?: boolean;
  checks?: boolean;
};
function family(
  group: Group,
  name: string,
  tip: string,
  gap = 0,
  layout?: Form | true,
) {
  return {
    group,
    name,
    tip,
    gap,
    layout,
    id: name.toLowerCase().replaceAll(" ", "-"),
  };
}
export const templates = [
  family(
    "graph",
    "Graph Paper",
    "Plot a science experiment on 5 mm squares. Count five intervals between heavy guides to compare values.",
    5,
  ),
  family(
    "writing",
    "Lined Paper",
    "Write a letter on evenly spaced rules. Try 9 mm for larger handwriting or 6 mm for compact notes.",
    7,
  ),
  family(
    "graph",
    "Dot Grid Paper",
    "Sketch a bullet journal spread. Count the dots to divide two columns before drawing the headings.",
    5,
  ),
  family(
    "writing",
    "Blank Paper",
    "Make unruled stationery with a personal heading. Leave the center open for a diagram or a handwritten invitation.",
  ),
  family(
    "writing",
    "Cornell Notes",
    "Record lecture notes on the right. Add recall questions on the left and summarize the lesson below.",
    8,
  ),
  family(
    "writing",
    "Notebook Paper",
    "Keep dates and revision marks beside your notes. Increase the binding allowance for a punched folder.",
    7,
  ),
  family(
    "graph",
    "Isometric Paper",
    "Draw a cube along the vertical and slanted guides. Use equal intervals on all three edges for a scale sketch.",
    8,
  ),
  family(
    "graph",
    "Hexagonal Paper",
    "Map a tabletop journey across neighboring cells. Set the side length to leave room for terrain symbols.",
    6,
  ),
  family(
    "graph",
    "Polar Graph Paper",
    "Plot a bearing from the center. Each spoke advances 15 degrees and each ring adds one radial step.",
    5,
  ),
  family(
    "graph",
    "Coordinate Plane",
    "Mark ordered pairs from the center. Label a point three steps right and two up to practice positive coordinates.",
    8,
  ),
  family(
    "practice",
    "Handwriting Practice Paper",
    "Rest letters on the solid baseline. Use the dashed middle guide for short letters and the lower space for tails.",
    16,
  ),
  family(
    "practice",
    "English Alphabet Practice",
    "Copy each capital and lowercase pair across its row. Work through one letter group at a time.",
    16,
  ),
  family(
    "practice",
    "Urdu Handwriting Practice",
    "Start at the right edge and copy each Urdu letter toward the left. Use the open row to repeat it independently.",
    16,
  ),
  family(
    "planning",
    "Daily Planner",
    "Block out appointments by hour. Keep a slot free for unexpected work. Add a date, or leave it blank.",
  ),
  family(
    "planning",
    "Weekly Planner",
    "Assign one priority to each day. Start on Sunday or Monday. Add dates for any week, or leave it blank.",
  ),
  family(
    "planning",
    "Monthly Planner",
    "Break a project into weekly milestones. Use the final section to review what should carry over.",
  ),
  family(
    "planning",
    "Monthly Calendar",
    "Choose a month and mark deadlines in their date boxes. Try landscape for longer appointment names.",
  ),
  family(
    "planning",
    "Yearly Calendar",
    "Compare weekdays across twelve months. Circle school breaks and shade project deadlines to spot overlaps.",
  ),
  family(
    "records",
    "Habit Tracker",
    "Write one habit per row. Tick each numbered day you practice and compare streaks at month end.",
    9,
  ),
  family(
    "records",
    "To Do List",
    "Write one small task beside each checkbox. Leave a spare row for the next action after a call.",
    9,
  ),
  family(
    "records",
    "Budget Planner",
    "Set a target by category and enter actual spending alongside it. Record the difference in the last column.",
    10,
  ),
  family(
    "records",
    "Expense Tracker",
    "Log receipt dates and purchases as you go. Use the category column to group costs at the end of the week.",
    9,
  ),
  family(
    "records",
    "Reading Tracker",
    "Record the title and author of each book. Add a finishing date and a rating for your reading group.",
    10,
  ),
  family(
    "art",
    "Drawing Reference Grid",
    "Numbered guides help transfer a sketch square by square. Double the spacing on a second sheet to enlarge it.",
    20,
  ),
  family(
    "art",
    "Storyboard Template",
    "Sketch one shot in each frame. Write dialogue or camera movement in the space below each picture.",
  ),
  family(
    "graph",
    "Triangle Grid Paper",
    "Build repeating tessellations on horizontal rows of equilateral triangles. Follow a diagonal to check symmetry.",
    10,
    true,
  ),
  family(
    "graph",
    "Cross Grid Paper",
    "Mark anchor points for a floor plan with small crosses. Connect only the intersections your drawing needs.",
    7,
    true,
  ),
  family(
    "graph",
    "Semi Log Graph Paper",
    "Plot growth over time with linear horizontal steps and three vertical decades. Label your starting power of ten.",
    0,
    true,
  ),
  family(
    "graph",
    "Log Log Graph Paper",
    "Compare power laws across three decades per axis. Use the heavier boundaries for successive powers of ten.",
    0,
    true,
  ),
  family(
    "graph",
    "Radar Chart",
    "Compare six skills on a five point scale. Name each spoke, mark one rating per axis and join the points.",
    0,
    true,
  ),
  family(
    "graph",
    "Brick Pattern Paper",
    "Draft a running bond wall or a mosaic border. Each course shifts by half a brick and spacing sets its height.",
    8,
    true,
  ),
  family(
    "music",
    "Music Staff Paper",
    "Write a melody or practice reading notes on five-line staves. Choose a wider line gap for beginners.",
    2.5,
    true,
  ),
  family(
    "music",
    "Grand Staff Paper",
    "Plan two-handed piano exercises on paired staves. Write the right hand above the left and align the beats.",
    2.4,
    true,
  ),
  family(
    "music",
    "Guitar Tablature",
    "Record fret positions on six strings in standard tuning. Start with the high E string on the top line.",
    3,
    true,
  ),
  family(
    "music",
    "Guitar Chord Diagrams",
    "Map finger positions on six strings and five frets. Name each chord and mark open strings above the nut.",
    0,
    true,
  ),
  family(
    "music",
    "Rhythm Practice Sheet",
    "Break a four-beat measure into subdivisions. Mark attacks on the count grid and write the rhythm underneath.",
    0,
    true,
  ),
  family(
    "art",
    "One Point Perspective",
    "Sketch a room or street using the central vanishing point. Keep vertical edges upright and follow the receding guides.",
    0,
    true,
  ),
  family(
    "art",
    "Comic Strip Template",
    "Plan a short comic with a wide opening scene and paired reaction panels. Leave room inside each frame for speech.",
    0,
    true,
  ),
  family(
    "art",
    "Color Swatch Chart",
    "Test paint or pencil colors in labeled boxes. Record each pigment code below its sample for future mixing.",
    0,
    true,
  ),
  family(
    "art",
    "Portrait Proportion Guide",
    "Place eyes, nose and mouth against an oval and a center line. Compare several front views on one page.",
    0,
    true,
  ),
  family(
    "art",
    "Circle Practice Sheet",
    "Practice smooth circular strokes over dotted outlines. Use the center marks to compare radius and symmetry.",
    0,
    true,
  ),
  family(
    "math",
    "Number Line Worksheet",
    "Count forward and backward from zero. Mark jumps across the origin to practice adding negative numbers.",
    0,
    true,
  ),
  family(
    "math",
    "Ten Frame Worksheet",
    "Draw counters in two rows of five. Use the empty cells to find the missing part of ten.",
    0,
    true,
  ),
  family(
    "math",
    "Clock Face Worksheet",
    "Draw hour and minute hands for a time you choose. Write the digital time below each numbered dial.",
    0,
    true,
  ),
  family(
    "math",
    "Fraction Wall",
    "Shade equivalent lengths in strips divided into equal parts. Compare halves, thirds and smaller fractions.",
    0,
    true,
  ),
  family(
    "math",
    "Fraction Circles",
    "Shade slices to show a fraction. Write a numerator and denominator below each circle and compare the results.",
    0,
    true,
  ),
  family(
    "math",
    "Multiplication Grid",
    "Complete products at the row and column intersections. Use the diagonal to check square numbers.",
    0,
    true,
  ),
  family(
    "math",
    "Place Value Chart",
    "Break a number into thousands, hundreds, tens and ones. Enter one digit in each column before regrouping.",
    0,
    true,
  ),
  family(
    "math",
    "Hundred Chart",
    "Trace number patterns from one to one hundred. Color every fifth number or follow a column to count by tens.",
    0,
    true,
  ),
  family(
    "math",
    "Addition Practice",
    "Solve two-number sums and write each answer on its line. Change the starting value to make a different practice set.",
    0,
    true,
  ),
  family(
    "math",
    "Bar Graph Worksheet",
    "Collect votes for six choices. Name the categories below the axis and shade one row per vote.",
    0,
    true,
  ),
  family(
    "math",
    "Angle Measurement Practice",
    "Measure each pair of rays with a protractor. Record the smaller angle below the figure and classify it.",
    0,
    true,
  ),
  family(
    "games",
    "Sudoku Grid",
    "Copy a starting puzzle into the nine boxes or design one yourself. Use the heavy lines to check each region.",
    0,
    true,
  ),
  family(
    "games",
    "Dots and Boxes",
    "Take turns joining adjacent dots. Initial each completed square and count claimed boxes at the end.",
    10,
    true,
  ),
  family(
    "games",
    "Tic Tac Toe",
    "Play several rounds of three in a row. Alternate the first player and keep a running tally beside the grids.",
    0,
    true,
  ),
  family(
    "games",
    "Bingo Card",
    "Fill the five columns with prompts or numbers before play. Mark the free center and call out a complete line.",
    0,
    true,
  ),
  family(
    "games",
    "Naval Battle Grid",
    "Use one lettered grid for your ships and the other to track guesses. Call out a column and row each turn.",
    0,
    true,
  ),
  family(
    "games",
    "Word Search Maker",
    "Hide words in the blank letter grid. List the targets beneath it and fill unused cells with random letters.",
    0,
    true,
  ),
  family(
    "games",
    "Tournament Bracket",
    "Seed eight competitors into the first round. Carry each winner forward to the semifinal and final.",
    0,
    true,
  ),
  family(
    "games",
    "Game Scorecard",
    "Keep a round by round score for up to four players. Add the columns in the totals row to decide the winner.",
    0,
    true,
  ),
  family(
    "writing",
    "Meeting Agenda",
    "Set a time limit for each topic before a team meeting. Capture decisions and the next owner as you go.",
    9,
    {
      top: ["Meeting purpose", "Date and attendees"],
      fields: ["Time", "Topic", "Lead", "Decision"],
      bottom: ["Next actions", "Next meeting"],
    },
  ),
  family(
    "writing",
    "Research Notes",
    "Track a source and separate quotations from your interpretation. Keep page references beside the evidence.",
    9,
    {
      top: ["Question", "Source and author"],
      fields: ["Page", "Evidence", "Interpretation"],
      bottom: ["Citation", "Open questions"],
    },
  ),
  family(
    "writing",
    "Interview Notes",
    "Prepare questions for a conversation and record answers alongside them. Flag points that need a follow up.",
    9,
    {
      top: ["Guest", "Topic and date"],
      fields: ["Question", "Response", "Follow up"],
      bottom: ["Key insight"],
    },
  ),
  family(
    "writing",
    "Book Review",
    "Evaluate a book after finishing it. Support your opinion with a scene and recommend a reader who might enjoy it.",
    9,
    {
      panels: [
        "Book and author",
        "Main idea",
        "Memorable scene",
        "What worked",
        "What fell short",
        "Recommendation",
      ],
    },
  ),
  family(
    "writing",
    "Story Outline",
    "Plan a narrative from its opening to the resolution. Give the protagonist a reason to act before drafting scenes.",
    9,
    {
      top: ["Protagonist", "Goal", "Obstacle"],
      panels: [
        "Opening",
        "Turning point",
        "Rising stakes",
        "Climax",
        "Resolution",
        "Closing image",
      ],
    },
  ),
  family(
    "study",
    "Lesson Plan",
    "Connect a learning objective to classroom activities. Note how you will check understanding before the lesson ends.",
    9,
    {
      top: ["Subject and class", "Learning objective"],
      fields: ["Minutes", "Activity", "Materials", "Check"],
      bottom: ["Exit question", "Teacher reflection"],
    },
  ),
  family(
    "study",
    "Homework Tracker",
    "Record assignments as they are set. Compare due dates with submission dates to catch missed work.",
    9,
    {
      top: ["Student", "Term"],
      fields: ["Subject", "Assignment", "Due", "Submitted"],
      bottom: ["Ask the teacher", "Carry forward"],
    },
  ),
  family(
    "study",
    "Study Timetable",
    "Map school periods or revision sessions against five weekdays. Add breaks to the time column before filling subjects.",
    9,
    {
      top: ["Week beginning", "Study focus"],
      fields: ["Time", "Mon", "Tue", "Wed", "Thu", "Fri"],
      bottom: ["Weekend study"],
    },
  ),
  family(
    "study",
    "Vocabulary Worksheet",
    "Learn unfamiliar words in context. Add a definition in your own words and use the term in a sentence.",
    9,
    {
      top: ["Language", "Reading source"],
      fields: ["New word", "Meaning", "Example sentence"],
    },
  ),
  family(
    "study",
    "Science Lab Report",
    "State a prediction before collecting observations. Compare the result with your prediction and identify one limitation.",
    9,
    {
      top: ["Question", "Prediction"],
      fields: ["Trial", "Variable", "Measurement", "Observation"],
      bottom: ["Conclusion", "Sources of error"],
    },
  ),
  family(
    "planning",
    "Weekly Meal Planner",
    "Choose meals for seven days and collect missing ingredients below the menu. Plan leftovers for busy evenings.",
    0,
    {
      fields: ["Day", "Breakfast", "Lunch", "Dinner"],
      week: true,
      bottom: ["Shopping list", "Prep ahead"],
    },
  ),
  family(
    "planning",
    "Time Blocking Planner",
    "Reserve blocks for focused work and breaks. Compare the planned duration of each block with what actually happened.",
    9,
    {
      top: ["Date", "Priority"],
      fields: ["Start", "End", "Focus", "Actual result"],
      bottom: ["Reschedule"],
    },
  ),
  family(
    "planning",
    "Project Planner",
    "Turn a deliverable into milestones. Identify dependencies and owners before setting dates for the work.",
    9,
    {
      top: ["Outcome", "Completion criteria"],
      fields: ["Milestone", "Depends on", "Owner", "Deadline"],
      bottom: ["Risks", "Next checkpoint"],
    },
  ),
  family(
    "planning",
    "Travel Itinerary",
    "Put departures, arrivals and reservations in chronological order. Leave transfer details beside each destination.",
    9,
    {
      top: ["Trip", "Dates"],
      fields: ["Day", "Time", "Destination", "Travel details"],
      bottom: ["Accommodation", "Local transport"],
    },
  ),
  family(
    "planning",
    "Exam Revision Planner",
    "Prioritize exam topics by confidence. Schedule a practice session and a later recall test for difficult material.",
    9,
    {
      top: ["Exam", "Exam date"],
      fields: ["Topic", "Confidence", "Practice", "Retest"],
      bottom: ["Weak areas", "Final review"],
    },
  ),
  family(
    "home",
    "Grocery List",
    "Group purchases by store section to avoid doubling back. Tick off each item as it goes into the basket.",
    9,
    { lists: ["Produce", "Bakery", "Dairy", "Pantry", "Frozen", "Household"] },
  ),
  family(
    "home",
    "Cleaning Schedule",
    "Assign cleaning tasks to rooms and weekdays. Tick the day each job is completed and note less frequent chores.",
    9,
    {
      fields: [
        "Room and task",
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat",
        "Sun",
      ],
      checks: true,
      bottom: ["Monthly tasks"],
    },
  ),
  family(
    "home",
    "Pantry Inventory",
    "Count food by storage area and record dates from packaging. Make a separate list of ingredients to use first.",
    9,
    {
      top: ["Shelf or cupboard", "Last checked"],
      fields: ["Ingredient", "Amount", "Date", "Restock"],
      bottom: ["Use first"],
    },
  ),
  family(
    "home",
    "Recipe Card",
    "Keep ingredients and quantities together while drafting a recipe. Write preparation steps in order and note serving size.",
    9,
    {
      top: ["Dish", "Servings", "Prep time"],
      fields: ["Ingredient", "Amount", "Method"],
      bottom: ["Cooking notes"],
    },
  ),
  family(
    "home",
    "Packing Checklist",
    "Sort luggage by purpose for a trip. Check each group before departure and again before returning home.",
    9,
    {
      top: ["Destination", "Departure"],
      lists: [
        "Documents",
        "Clothing",
        "Toiletries",
        "Electronics",
        "Day bag",
        "Last minute",
      ],
    },
  ),
  family(
    "home",
    "Moving Checklist",
    "Plan a move in stages. Separate utility changes and paperwork from packing, handover and the first night.",
    9,
    {
      lists: [
        "Before packing",
        "Address changes",
        "Utilities",
        "Moving day",
        "Final walkthrough",
        "First night",
      ],
    },
  ),
  family(
    "home",
    "Home Maintenance Log",
    "Record repairs by area and keep the next service date visible. Use the final section for upcoming work.",
    9,
    {
      top: ["Property or area"],
      fields: ["Date", "Repair", "Provider", "Next service"],
      bottom: ["Upcoming work", "Supplies"],
    },
  ),
  family(
    "home",
    "Pet Care Schedule",
    "Coordinate daily care between people. Record meals, walks and play for each weekday and flag changes in routine.",
    0,
    {
      top: ["Pet", "Week beginning"],
      fields: ["Day", "Meals", "Walk or play", "Caregiver"],
      week: true,
      bottom: ["Supplies", "Observations"],
    },
  ),
  family(
    "office",
    "Invoice Worksheet",
    "Draft a service invoice before entering it in your accounting system. Multiply quantity by rate and reconcile the total.",
    9,
    {
      top: ["Client", "Reference", "Date"],
      fields: ["Service", "Quantity", "Rate", "Amount"],
      totals: ["Subtotal", "Adjustments", "Total"],
    },
  ),
  family(
    "office",
    "Stock Count Sheet",
    "Compare counted inventory with expected stock. Record differences by product code for a second count.",
    9,
    {
      top: ["Location", "Counted by", "Date"],
      fields: ["Item code", "Expected", "Counted", "Difference"],
      bottom: ["Recount required"],
    },
  ),
  family(
    "office",
    "Weekly Timesheet",
    "Record start and finish times for each workday. Deduct breaks before entering hours and summing the week.",
    0,
    {
      top: ["Name", "Week beginning"],
      fields: ["Day", "Start", "Finish", "Break", "Hours"],
      week: true,
      totals: ["Total hours"],
    },
  ),
  family(
    "office",
    "Action Item Tracker",
    "Turn decisions into assigned tasks. Track ownership and due dates until each action can be closed.",
    9,
    {
      top: ["Team", "Review date"],
      fields: ["Action", "Owner", "Due", "Status"],
      bottom: ["Blocked items", "Escalations"],
    },
  ),
  family(
    "office",
    "Mileage Log",
    "Enter odometer readings at both ends of a trip. Subtract the starting value and total the distances below.",
    9,
    {
      top: ["Vehicle", "Period", "Distance unit"],
      fields: ["Date", "Purpose", "Start", "End", "Distance"],
      totals: ["Total distance"],
    },
  ),
  family(
    "office",
    "Event Run Sheet",
    "Coordinate an event minute by minute. List the cue, person responsible and equipment for each transition.",
    9,
    {
      top: ["Event", "Venue", "Date"],
      fields: ["Time", "Cue", "Lead", "Equipment"],
      bottom: ["Setup", "Close down"],
    },
  ),
  family(
    "office",
    "Order Tracker",
    "Follow orders from receipt to delivery. Mark the promised dispatch date and keep exceptions in a separate area.",
    9,
    {
      top: ["Business", "Period"],
      fields: ["Order", "Item", "Dispatch", "Delivered"],
      bottom: ["Returns", "Outstanding orders"],
    },
  ),
  family(
    "finance",
    "Savings Goal Tracker",
    "Set a savings target and update the remaining gap after each deposit. Compare progress with your target date.",
    9,
    {
      top: ["Goal", "Target", "Target date"],
      fields: ["Date", "Deposit", "Saved so far", "Remaining"],
      totals: ["Still needed"],
    },
  ),
  family(
    "finance",
    "Debt Payment Log",
    "Record each payment against a single balance. Keep fees and the updated balance visible beside the payment date.",
    9,
    {
      top: ["Account label", "Opening balance"],
      fields: ["Date", "Payment", "Fees", "Balance"],
      totals: ["Paid this period", "Closing balance"],
    },
  ),
  family(
    "finance",
    "Subscription Tracker",
    "List recurring services and their renewal cycles. Mark each renewal for review before its next billing date.",
    9,
    {
      fields: ["Service", "Price", "Cycle", "Renewal", "Keep?"],
      bottom: ["Cancel or change", "Monthly equivalent"],
    },
  ),
  family(
    "finance",
    "Cash Flow Ledger",
    "Log receipts and payments in separate columns. Carry the running balance forward after each entry.",
    9,
    {
      top: ["Period", "Opening cash"],
      fields: ["Date", "Details", "In", "Out", "Balance"],
      totals: ["Total in", "Total out", "Closing cash"],
    },
  ),
  family(
    "finance",
    "Bill Payment Checklist",
    "Keep due dates and amounts beside a payment checkbox. Sum unpaid bills before the end of the month.",
    9,
    {
      top: ["Month", "Year"],
      fields: ["Bill", "Due", "Amount", "Paid"],
      checks: true,
      totals: ["Outstanding"],
    },
  ),
  family(
    "focus",
    "Priority Matrix",
    "Sort tasks by urgency and importance. Decide what to do now, schedule, delegate or drop.",
    9,
    { panels: ["Do now", "Schedule", "Delegate", "Drop"] },
  ),
  family(
    "focus",
    "Kanban Board",
    "Move work across three columns from backlog to completion. Use removable notes or rewrite tasks as their status changes.",
    9,
    { columns: ["To do", "In progress", "Done"] },
  ),
  family(
    "focus",
    "Goal Setting Worksheet",
    "Define a measurable outcome and a deadline. Break the goal into immediate next steps and a review plan.",
    9,
    {
      top: ["Goal", "Deadline"],
      panels: ["Why it matters", "Measure of success", "Obstacles", "Support"],
      bottom: ["First step", "Review date"],
    },
  ),
  family(
    "focus",
    "Weekly Reflection",
    "Review a completed week before planning the next one. Identify a win, a challenge and a habit worth changing.",
    9,
    {
      top: ["Week ending"],
      panels: ["Wins", "Challenges", "Lessons", "Unexpected moments"],
      bottom: ["Start", "Stop", "Continue"],
    },
  ),
  family(
    "focus",
    "Gratitude Journal",
    "Notice specific moments of gratitude in the morning and evening. Finish with an act of kindness to try tomorrow.",
    9,
    {
      panels: [
        "This morning",
        "Someone I appreciate",
        "A small pleasure",
        "Something I learned",
        "This evening",
        "Kindness for tomorrow",
      ],
    },
  ),
  family(
    "graph",
    "Print Calibration",
    "Measure the horizontal and vertical 50 mm marks with a ruler. If either is off, disable scaling and print again.",
  ),
];
export const sizes: Record<string, number[]> = {
  A3: [297, 420],
  A4: [210, 297],
  A5: [148, 210],
  A6: [105, 148],
  Letter: [215.9, 279.4],
  Legal: [215.9, 355.6],
  Executive: [184.15, 266.7],
  B5: [176, 250],
};
export const units = {
  mm: 1,
  cm: 10,
  in: 25.4,
  pt: 25.4 / 72,
  "px (150 dpi)": 25.4 / 150,
  "px (300 dpi)": 25.4 / 300,
};
export const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const alphabet = (id: string) =>
  id === "urdu-handwriting-practice"
    ? "ابتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھءیے"
    : id === "english-alphabet-practice"
      ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
      : "";
export const find = (id: string) => templates.find((t) => t.id === id)!;
export function defaults(id: string) {
  const now = new Date();
  return {
    version: 2,
    date: "",
    id,
    size: "A4",
    width: 210,
    height: 297,
    landscape: false,
    left: 12,
    right: 12,
    top: 12,
    bottom: 12,
    binding: 0,
    gap: find(id).gap || 8,
    weight: id === "dot-grid-paper" ? 0.32 : 0.25,
    style: "solid",
    ink: "#426894",
    paper: "#ffffff",
    opacity: 85,
    economy: false,
    title: "",
    header: "",
    footer: "",
    numbers: false,
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    monday: true,
    start: 8,
    columns: 2,
    letter: 1,
  };
}
export type Config = ReturnType<typeof defaults>;
export const dimensions = (c: Config) => {
  const [a, b] = sizes[c.size] ?? [c.width, c.height];
  const [w, h] = c.landscape ? [b, a] : [a, b],
    x = c.left + c.binding,
    y = c.top + (c.title ? 9 : 0) + (c.header ? 7 : 0);
  return {
    w,
    h,
    x,
    y,
    W: w - x - c.right,
    H: h - y - c.bottom - (c.footer || c.numbers ? 8 : 0),
  };
};
export function habitLayout(c: Config, W: number, H: number) {
  const days = calendar(c.year, c.month, true).days;
  const blocks = Math.min(3, Math.ceil((days * 4) / (W * 0.76)));
  return { days, blocks, height: (H - 12 - (blocks - 1) * 5) / blocks };
}
export function isHexColor(value: string) {
  return /^#[a-f0-9]{6}$/i.test(value);
}

export function localDay(now = new Date()) {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
    .toISOString().slice(0, 10);
}

export function validDay(day: string) {
  if (!/^(19|20|21)\d{2}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

export function shiftDay(day: string, offset: number) {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function weekStart(day: string, monday: boolean) {
  return shiftDay(day, -((new Date(day).getUTCDay() + 7 - Number(monday)) % 7));
}

export function plannerHeading(c: Config) {
  const weekly = c.id === "weekly-planner";
  const date = new Date(weekly ? weekStart(c.date, c.monday) : c.date);
  const text = date.toLocaleDateString("en-GB", {
    timeZone: "UTC", weekday: weekly ? undefined : "long",
    day: "numeric", month: weekly ? "short" : "long", year: "numeric",
  });
  return weekly ? "Week of " + text : text.replace(",", "");
}

export function validate(c: Config) {
  if (!c || !find(c.id) || c.version !== 2)
    return "Unsupported sheet version or template.";
  const d = defaults(c.id);
  if (
    Object.keys(c).length !== Object.keys(d).length ||
    Object.entries(d).some(
      ([k, v]) =>
        typeof c[k as keyof Config] !== typeof v ||
        (typeof v === "number" && !Number.isFinite(c[k as keyof Config])),
    )
  )
    return "Incomplete settings.";
  if (c.date && (!["weekly-planner", "daily-planner"].includes(c.id) || !validDay(c.date)))
    return "Choose a valid planner date from 1900 to 2199.";
  if (
    (!Object.hasOwn(sizes, c.size) && c.size !== "Custom") ||
    ![c.ink, c.paper].every(isHexColor) ||
    !["solid", "dashed", "dotted"].includes(c.style)
  )
    return "Check paper, colors and line style.";
  const { w, h, W, H } = dimensions(c);
  if (
    Math.min(w, h) < 80 ||
    Math.max(w, h) > 450 ||
    Math.min(c.left, c.top, c.bottom, c.right, c.binding) < 0 ||
    W < 75 ||
    H < 65
  )
    return "Use 80–450 mm paper and leave at least 75 × 65 mm inside margins.";
  if (
    c.gap < 2 ||
    c.gap > 50 ||
    c.weight < 0.1 ||
    c.weight > 1 ||
    c.opacity < 10 ||
    c.opacity > 100
  )
    return "Use 2–50 mm spacing, 0.1–1 mm strokes and 10–100% opacity.";
  if (
    [
      [c.month, 1, 12],
      [c.year, 1900, 2199],
      [c.columns, 1, 4],
      [c.start, 0, 18],
      [c.letter, 1, 40],
    ].some(([v, min, max]) => !Number.isInteger(v) || v < min || v > max)
  )
    return "Check date, starting time, letter or column count.";
  if ([c.title, c.header, c.footer].some((s) => s.length > 60))
    return "Keep each text field within 60 characters.";
  if (
    (find(c.id).group === "practice" && c.gap < 10) ||
    (find(c.id).group === "records" && c.gap < 6) ||
    (c.id === "drawing-reference-grid" && c.gap < 6)
  )
    return "Use at least 10 mm for handwriting or 6 mm for labels.";
  if (
    (c.id === "hexagonal-paper" &&
      (2 * c.gap > W || Math.sqrt(3) * c.gap > H)) ||
    (["polar-graph-paper", "coordinate-plane"].includes(c.id) &&
      2 * c.gap > Math.min(W, H)) ||
    (find(c.id).group === "records" && c.id !== "to-do-list" && c.gap * 2 > H)
  )
    return "Reduce spacing or increase the printable area.";
  const t = find(c.id);
  if (typeof t.layout === "object" && t.gap && (c.gap < 6 || c.gap > 15))
    return "Choose 6–15 mm for writing space.";
  if (c.id === "grand-staff-paper" && c.gap * 12 > H)
    return "Reduce line spacing or choose a taller sheet for paired staves.";
  if (t.group === "music" && t.gap && (c.gap > 6 || c.gap < 2))
    return "Use 2–6 mm between music lines.";
  if (
    [
      "triangle-grid-paper",
      "cross-grid-paper",
      "brick-pattern-paper",
      "dots-and-boxes",
    ].includes(c.id) &&
    (c.gap < 4 || c.gap > Math.min(25, W / 3, H / 4))
  )
    return "Choose 4–25 mm and allow room for at least four rows.";
  if (c.id === "cross-grid-paper" && (W * H) / c.gap ** 2 > 6000)
    return "Increase the spacing to reduce intersections.";
  if (c.id === "coordinate-plane" && c.gap < 6)
    return "Use at least 6 mm for coordinate labels.";
  if (c.id === "habit-tracker" && habitLayout(c, W, H).height < 7 + c.gap)
    return "Allow space for a month label and at least one habit.";
  if (c.id === "storyboard-template" && W / c.columns < 19)
    return "Choose fewer columns for wider frames.";
  if (
    c.id === "storyboard-template" &&
    (((W + 4) / c.columns - 4) * 9) / 16 + 14 > H
  )
    return "Add columns or use a taller page.";
  if (c.id === "yearly-calendar" && (Math.min(W, H) < 120 || W * H < 26000))
    return "Use a larger printable area for twelve months.";
  if (
    ["dot-grid-paper", "hexagonal-paper"].includes(c.id) &&
    (W * H) / c.gap ** 2 > 6500
  )
    return "Increase spacing to reduce the number of marks.";
  return "";
}
export function restore(value: unknown) {
  const c = value as Config;
  const legacy = c?.version === 0 || c?.version === 1;
  if (legacy && Object.hasOwn(c, "date")) throw Error("Invalid legacy settings.");
  const result = legacy
    ? { ...(c.version === 0 ? defaults(c.id) : {}), ...c, date: "", version: 2 }
    : c;
  const error = validate(result);
  if (error) throw Error(error);
  return result;
}
export const calendar = (year: number, month: number, monday: boolean) => ({
  offset: (new Date(year, month - 1, 1).getDay() + (monday ? 6 : 0)) % 7,
  days: new Date(year, month, 0).getDate(),
});
