// balance.js
// ---------------------------------------------------------------------
// The team-balancing logic. Nothing in this file touches the page.
// It relies on CLASS_DEFAULTS and LEGENDS from legends.js.
// ---------------------------------------------------------------------

const TEAM_SIZE = 3;
const TIE_TOLERANCE = 1e-9;

// A Legend's scores come from its class.
function getScores(legend) {
  return CLASS_DEFAULTS[legend.class];
}

// How far a team is from perfectly balanced. 0 means perfect.
// This is the squared distance from the team's average point to the
// center of the triangle (where aggressive, defensive and support are
// equal). Totals are used instead of averages to keep the math exact;
// the ranking of teams comes out the same.
function teamImbalance(team) {
  let aggressive = 0;
  let defensive = 0;
  let support = 0;

  for (const legend of team) {
    const scores = getScores(legend);
    aggressive += scores.aggressive;
    defensive += scores.defensive;
    support += scores.support;
  }

  const sum = aggressive + defensive + support;
  return (
    Math.pow(3 * aggressive - sum, 2) +
    Math.pow(3 * defensive - sum, 2) +
    Math.pow(3 * support - sum, 2)
  );
}

// Every way to choose `size` items from `items`.
function combinations(items, size) {
  if (size === 0) return [[]];
  const result = [];
  for (let i = 0; i <= items.length - size; i++) {
    for (const rest of combinations(items.slice(i + 1), size - 1)) {
      result.push([items[i], ...rest]);
    }
  }
  return result;
}

// Takes the names of the Legends the player picked (0 to 3) and fills
// the empty slots so the team is as balanced as possible. If several
// fills are equally balanced, one of them is chosen at random.
//
// Returns { picked: [...legends], suggested: [...legends] }
function buildTeam(pickedNames) {
  const picked = LEGENDS.filter((legend) => pickedNames.includes(legend.name));
  const available = LEGENDS.filter((legend) => !pickedNames.includes(legend.name));
  const slots = TEAM_SIZE - picked.length;

  if (slots <= 0) {
    return { picked: picked.slice(0, TEAM_SIZE), suggested: [] };
  }

  let bestScore = Infinity;
  let bestFills = [];

  for (const fill of combinations(available, slots)) {
    const score = teamImbalance([...picked, ...fill]);
    if (score < bestScore - TIE_TOLERANCE) {
      bestScore = score;
      bestFills = [fill];
    } else if (Math.abs(score - bestScore) <= TIE_TOLERANCE) {
      bestFills.push(fill);
    }
  }

  const suggested = bestFills[Math.floor(Math.random() * bestFills.length)];
  return { picked, suggested };
}
