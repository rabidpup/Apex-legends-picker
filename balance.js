// balance.js
// Team-balancing logic. Scores are supplied by settings.js.
const TEAM_SIZE = 3;
const TIE_TOLERANCE = 1e-9;

// Use an individual override when present; otherwise use the class default.
function getScores(legend) {
  return getLegendScores(legend);
}

// Lower scores mean the team's combined profile is closer to an even balance.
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

// Generate every unique group of the requested size.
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

// Keep the player's picks and fill remaining slots with the most balanced team.
function buildTeam(pickedNames) {
  const picked = LEGENDS.filter((legend) => pickedNames.includes(legend.name));
  const available = LEGENDS.filter((legend) => !pickedNames.includes(legend.name));
  const slots = TEAM_SIZE - picked.length;

  if (slots <= 0) return { picked: picked.slice(0, TEAM_SIZE), suggested: [] };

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
