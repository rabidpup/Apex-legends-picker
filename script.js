// script.js
// Connects the page, Legend data, saved settings, and team-balancing logic.

const MAX_PICKS = TEAM_SIZE;
let picks = [];

const legendListEl = document.getElementById("legend-list");
const pickCountEl = document.getElementById("pick-count");
const buildBtn = document.getElementById("build-btn");
const teamEl = document.getElementById("team");

const pickerTab = document.getElementById("picker-tab");
const settingsTab = document.getElementById("settings-tab");
const pickerPanel = document.getElementById("picker-panel");
const settingsPanel = document.getElementById("settings-panel");

function showTab(tab) {
  const showSettings = tab === "settings";
  pickerPanel.hidden = showSettings;
  settingsPanel.hidden = !showSettings;
  pickerTab.classList.toggle("active", !showSettings);
  settingsTab.classList.toggle("active", showSettings);
  pickerTab.setAttribute("aria-selected", String(!showSettings));
  settingsTab.setAttribute("aria-selected", String(showSettings));
  if (showSettings) renderSettings();
}

pickerTab.addEventListener("click", () => showTab("picker"));
settingsTab.addEventListener("click", () => showTab("settings"));

function showPlaceholder() {
  teamEl.innerHTML = "";
  const message = document.createElement("p");
  message.className = "placeholder";
  message.textContent = 'Press "Build team" to see your squad.';
  teamEl.appendChild(message);
}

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
    for (const legend of LEGENDS.filter((item) => item.class === className)) {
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

function togglePick(name) {
  if (picks.includes(name)) picks = picks.filter((picked) => picked !== name);
  else if (picks.length < MAX_PICKS) picks.push(name);
  renderLegendList();
  showPlaceholder();
}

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
    card.append(name, legendClass, tag);
    teamEl.appendChild(card);
  }
}

buildBtn.addEventListener("click", () => showTeam(buildTeam(picks)));

// Settings form helpers
const classSelect = document.getElementById("class-select");
const legendSelect = document.getElementById("legend-select");
const classFields = document.getElementById("class-score-fields");
const legendFields = document.getElementById("legend-score-fields");
const scoreKeys = ["aggressive", "defensive", "support"];

function fillSelect(select, values, getValue, getLabel) {
  select.innerHTML = "";
  for (const value of values) {
    const option = document.createElement("option");
    option.value = getValue(value);
    option.textContent = getLabel(value);
    select.appendChild(option);
  }
}

function makeScoreFields(container, values, prefix) {
  container.innerHTML = "";
  for (const key of scoreKeys) {
    const wrapper = document.createElement("div");
    wrapper.className = "score-field";
    const label = document.createElement("label");
    label.htmlFor = prefix + "-" + key;
    label.textContent = key.charAt(0).toUpperCase() + key.slice(1);
    const input = document.createElement("input");
    input.id = prefix + "-" + key;
    input.type = "number";
    input.min = "0";
    input.max = "100";
    input.step = "1";
    input.inputMode = "numeric";
    input.value = values[key];
    input.required = true;
    input.addEventListener("input", () => updateScoreTotal(container, prefix));
    wrapper.append(label, input);
    container.appendChild(wrapper);
  }

  const total = document.createElement("p");
  total.className = "score-total";
  total.id = prefix + "-score-total";
  total.setAttribute("aria-live", "polite");
  container.appendChild(total);
  updateScoreTotal(container, prefix);
}

function updateScoreTotal(container, prefix) {
  const values = scoreKeys.map((key) => {
    const input = document.getElementById(prefix + "-" + key);
    return input && input.value.trim() !== "" ? Number(input.value) : NaN;
  });
  const total = values.every(Number.isFinite)
    ? values.reduce((sum, value) => sum + value, 0)
    : null;
  const totalEl = document.getElementById(prefix + "-score-total");
  if (!totalEl) return;
  totalEl.textContent = total === null
    ? "Total: enter all three scores"
    : "Total: " + total + " / 100" + (total === 100 ? " — valid" : " — must equal 100");
  totalEl.classList.toggle("valid", total === 100);
  totalEl.classList.toggle("invalid", total !== 100);
}

function readScoreFields(prefix) {
  const scores = {};
  for (const key of scoreKeys) {
    const input = document.getElementById(prefix + "-" + key);
    if (!input || input.value.trim() === "") return null;
    const value = Number(input.value);
    if (!Number.isInteger(value) || value < 0 || value > 100) return null;
    scores[key] = value;
  }
  return scoreKeys.reduce((sum, key) => sum + scores[key], 0) === 100 ? scores : null;
}

function renderSettings() {
  const selectedClass = classSelect.value || Object.keys(CLASS_DEFAULTS)[0];
  const selectedLegend = legendSelect.value || LEGENDS[0].name;

  fillSelect(classSelect, Object.keys(CLASS_DEFAULTS), (value) => value, (value) => value);
  classSelect.value = selectedClass;
  fillSelect(legendSelect, LEGENDS, (legend) => legend.name, (legend) => legend.name);
  legendSelect.value = selectedLegend;

  makeScoreFields(classFields, classSettings[classSelect.value], "class");
  const legend = LEGENDS.find((item) => item.name === legendSelect.value);
  const hasOverride = Boolean(legendSettings[legend.name]);
  makeScoreFields(legendFields, getLegendScores(legend), "legend");
  document.getElementById("legend-inherited").textContent = hasOverride
    ? "Custom override active. " + legend.name + " uses these scores instead of the " + legend.class + " defaults."
    : "Using " + legend.class + " class defaults. Save scores here to create a personal override.";
  document.getElementById("reset-legend-btn").disabled = !hasOverride;
}

classSelect.addEventListener("change", renderSettings);
legendSelect.addEventListener("change", renderSettings);

document.getElementById("save-class-btn").addEventListener("click", () => {
  const status = document.getElementById("class-status");
  const scores = readScoreFields("class");
  if (!scores) {
    status.textContent = "Check the total: all three scores must be whole numbers from 0 to 100 and add up to exactly 100.";
    return;
  }
  const saved = updateClassScores(classSelect.value, scores);
  status.textContent = saved
    ? "Saved " + classSelect.value + " defaults. Legends without custom overrides will use these scores."
    : "Could not save. Check that browser storage is available.";
  renderSettings();
});

document.getElementById("save-legend-btn").addEventListener("click", () => {
  const status = document.getElementById("legend-status");
  const scores = readScoreFields("legend");
  if (!scores) {
    status.textContent = "Check the total: all three scores must be whole numbers from 0 to 100 and add up to exactly 100.";
    return;
  }
  const saved = updateLegendScores(legendSelect.value, scores);
  status.textContent = saved
    ? "Saved custom scores for " + legendSelect.value + "."
    : "Could not save. Check that browser storage is available.";
  renderSettings();
});

document.getElementById("reset-legend-btn").addEventListener("click", () => {
  const saved = resetLegendScores(legendSelect.value);
  document.getElementById("legend-status").textContent = saved
    ? "Removed the custom override. This Legend now uses its class defaults."
    : "Could not save the reset. Check browser storage.";
  renderSettings();
});

document.getElementById("reset-all-btn").addEventListener("click", () => {
  if (!window.confirm("Reset every class and Legend score to the original defaults?")) return;
  const saved = resetAllSettings();
  document.getElementById("class-status").textContent = saved
    ? "All settings restored to their original defaults."
    : "Could not clear saved settings.";
  document.getElementById("legend-status").textContent = saved
    ? "All settings restored to their original defaults."
    : "Could not clear saved settings.";
  renderSettings();
});

renderLegendList();
