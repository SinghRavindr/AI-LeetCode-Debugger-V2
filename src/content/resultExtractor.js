
// Supported execution verdicts
const VERDICTS = [
  "Accepted",
  "Wrong Answer",
  "Time Limit Exceeded",
  "Memory Limit Exceeded",
  "Runtime Error",
  "Compile Error",
  "Compilation Error",
  "Output Limit Exceeded"
];

// Identify execution verdict
function getVerdict(text) {
  const lines = text.split("\n").map(line => line.trim());

  return VERDICTS.find(
    verdict => lines.includes(verdict)
  ) || null;
}

// Extract information between result headings
function extractSection(text, heading) {
  const lines = text.split("\n");

  const normalize = value =>
    value.trim().replace(/:$/, "").toLowerCase();

  const start = lines.findIndex(
    line => normalize(line) === normalize(heading)
  );

  if (start === -1) {
    return null;
  }

  const headings = [
    "Input",
    "Output",
    "Expected",
    "Expected Output",
    "Stdout",
    "Error",
    "Runtime",
    "Memory",
    "Last Executed Input",
    "Contribute a testcase"
  ];

  const result = [];

  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim();

    if (
      headings.some(
        heading => normalize(heading) === normalize(line)
      )
    ) {
      break;
    }

    result.push(lines[i]);
  }

  return result.join("\n").trim() || null;
}

// Locate the complete execution result container
function getResultElement() {
  const selectors = [
    '[data-e2e-locator="submission-result"]',
    '[data-e2e-locator="console-result"]',
    '[data-testid="test-result"]',
    '[data-layout-path="/ts1/tc1"]'
  ];

  let bestElement = null;
  let bestScore = -1;

  for (const selector of selectors) {
    const elements = document.querySelectorAll(selector);

    for (const element of elements) {
      if (!element.getClientRects().length) {
        continue;
      }

      let current = element;

      // Search parent containers for complete result data
      for (let i = 0; current && i < 10; i++) {

        // Avoid extracting the entire webpage
        if (
          current === document.body ||
          current === document.documentElement
        ) {
          break;
        }

        const text = current.innerText || "";
        const verdict = getVerdict(text);

        if (verdict) {
          let score = 1;

          if (extractSection(text, "Input") ||
              extractSection(text, "Last Executed Input")) {
            score += 3;
          }

          if (extractSection(text, "Output")) {
            score += 3;
          }

          if (extractSection(text, "Expected") ||
              extractSection(text, "Expected Output")) {
            score += 3;
          }

          if (extractSection(text, "Stdout")) {
            score += 1;
          }

          // Prefer the smallest container with complete data
          if (
            score > bestScore ||
            (score === bestScore &&
              text.length < bestElement.innerText.length)
          ) {
            bestScore = score;
            bestElement = current;
          }
        }

        current = current.parentElement;
      }
    }
  }

  return bestElement;
}

// Combine available execution information
export function getExecutionResult() {
  const element = getResultElement();

  if (!element) {
    return null;
  }

  const text = element.innerText.trim();
  const verdict = getVerdict(text);

  if (!verdict) {
    return null;
  }

  return {
    verdict,

    input:
      extractSection(text, "Input") ||
      extractSection(text, "Last Executed Input"),

    actualOutput:
      extractSection(text, "Output"),

    expectedOutput:
      extractSection(text, "Expected") ||
      extractSection(text, "Expected Output"),

    stdout:
      extractSection(text, "Stdout"),

    error:
      extractSection(text, "Error") ||
      (["Runtime Error", "Compile Error", "Compilation Error"]
        .includes(verdict) ? text : null),

    rawText: text
  };
}
