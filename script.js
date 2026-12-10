// script.js
// ---------------------------------------------------------------------
// Connects the page to the data (legends.js) and the logic (balance.js).
// ---------------------------------------------------------------------

const MAX_PICKS = TEAM_SIZE;
let picks = []; // names of the Legends the player has picked

const legendListEl = document.getElementById("legend-list");
const pickCountEl = document.getElementById("pick-count");
const buildBtn = document.getElementById("build-btn");
const teamEl = document.getElementById("team");

function showPlaceholder() {
  teamEl.innerHTML = "";
  const message = document.createElement("p");
  message.className = "placeholder";
  message.textContent = 'Press "Build team" to see your squad.';
  teamEl.appendChild(message);
}

// Draws the Legend buttons, grouped by class.
function renderLegendList() {
  legendListEl.innerHTML = "";
  const isFull = picks.length >= MAX_PICKS;

  for (const className of Object.keys(CLASS_DEFAULTS)) {
    const group = document.createElement("section");
    group.className = "class-group";

    const heading = document.createElement("h3");
    heading.textContent = className;
    group.appendChild(heading);

    const row = document.createElement("div");
    row.className = "legend-row";

    for (const legend of LEGENDS.filter((l) => l.class === className)) {
      const isPicked = picks.includes(legend.name);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "legend-btn" + (isPicked ? " picked" : "");
      button.textContent = legend.name;
      button.setAttribute("aria-pressed", String(isPicked));
      button.disabled = isFull && !isPicked;
      button.addEventListener("click", () => togglePick(legend.name));
      row.appendChild(button);
    }

    group.appendChild(row);
    legendListEl.appendChild(group);
  }

  pickCountEl.textContent = picks.length + " of " + MAX_PICKS + " picked";
}

// Click a Legend to pick it; click again to un-pick it.
function togglePick(name) {
  if (picks.includes(name)) {
    picks = picks.filter((picked) => picked !== name);
  } else if (picks.length < MAX_PICKS) {
    picks.push(name);
  }
  renderLegendList();
  showPlaceholder(); // the old team no longer matches the picks
}

// Shows the three team members as cards.
function showTeam(result) {
  teamEl.innerHTML = "";

  const members = [
    ...result.picked.map((legend) => ({ legend, tag: "Your pick", suggested: false })),
    ...result.suggested.map((legend) => ({ legend, tag: "Suggested", suggested: true })),
  ];

  for (const member of members) {
    const card = document.createElement("div");
    card.className = "member-card" + (member.suggested ? " suggested" : "");

    const name = document.createElement("div");
    name.className = "member-name";
    name.textContent = member.legend.name;

    const legendClass = document.createElement("div");
    legendClass.className = "member-class";
    legendClass.textContent = member.legend.class;

    const tag = document.createElement("div");
    tag.className = "member-tag";
    tag.textContent = member.tag;

    card.appendChild(name);
    card.appendChild(legendClass);
    card.appendChild(tag);
    teamEl.appendChild(card);
  }
}

buildBtn.addEventListener("click", () => {
  showTeam(buildTeam(picks));
});

renderLegendList();
