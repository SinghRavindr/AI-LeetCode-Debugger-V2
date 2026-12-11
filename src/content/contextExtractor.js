
// Check whether the current page is a problem page
export function isProblemPage() {
  return /^\/problems\/[^/]+/.test(window.location.pathname);
}

// Extract problem slug
export function getProblemSlug() {
  if (!isProblemPage()) {
    return null;
  }

  return window.location.pathname.split("/")[2];
}

// Extract problem title
export function getProblemTitle() {
  const slug = getProblemSlug();

  if (!slug) {
    return null;
  }

  return slug
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Retrieve current webpage URL
export function getProblemURL() {
  return window.location.href;
}

// Find the problem description container
function getDescriptionElement() {
  const selectors = [
    '[data-track-load="description_content"]',
    '[data-testid="question-content"]',
    '.question-content'
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);

    if (element && element.innerText.trim()) {
      return element;
    }
  }

  return null;
}

// Extract the complete problem statement
export function getProblemDescription() {
  const element = getDescriptionElement();

  return element ? element.innerText.trim() : null;
}

// Extract problem difficulty
export function getProblemDifficulty() {
  const difficulties = [
    { selector: '.text-difficulty-easy', value: 'Easy' },
    { selector: '.text-difficulty-medium', value: 'Medium' },
    { selector: '.text-difficulty-hard', value: 'Hard' }
  ];

  for (const item of difficulties) {
    if (document.querySelector(item.selector)) {
      return item.value;
    }
  }

  return null;
}

// Extract problem constraints
export function getProblemConstraints() {
  const element = getDescriptionElement();

  if (!element) {
    return [];
  }

  const headings = element.querySelectorAll(
    "strong, b, p, h2, h3, h4"
  );

  for (const heading of headings) {
    if (heading.innerText.trim().toLowerCase() === "constraints:") {

      const container = heading.closest("p") || heading;
      const list = container.nextElementSibling;

      if (list && list.tagName === "UL") {
        return Array.from(list.querySelectorAll("li"))
          .map(item => item.innerText.trim());
      }
    }
  }

  return [];
}

// Extract example test cases
export function getProblemExamples() {
  const element = getDescriptionElement();

  if (!element) {
    return [];
  }

  const text = element.innerText;

  // Extract examples based on their headings
  const examples = text.match(
    /Example\s*\d+\s*:[\s\S]*?(?=Example\s*\d+\s*:|Constraints\s*:|$)/gi
  );

  if (examples && examples.length > 0) {
    return examples.map(example => example.trim());
  }

  // Fallback: extract examples from pre elements
  return Array.from(element.querySelectorAll("pre"))
    .map(example => example.innerText.trim())
    .filter(example => /Input\s*:/i.test(example));
}

// Combine all extracted information
export function getProblemContext() {
  if (!isProblemPage()) {
    return null;
  }

  return {
    title: getProblemTitle(),
    slug: getProblemSlug(),
    url: getProblemURL(),
    difficulty: getProblemDifficulty(),
    description: getProblemDescription(),
    constraints: getProblemConstraints(),
    examples: getProblemExamples()
  };
}
