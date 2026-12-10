// settings.js
// Stores editable class defaults and optional per-Legend overrides.
// Individual overrides take priority over the Legend's class settings.

const SETTINGS_STORAGE_KEY = "apex-legends-picker-settings-v1";

const DEFAULT_CLASS_SETTINGS = JSON.parse(JSON.stringify(CLASS_DEFAULTS));
let classSettings = JSON.parse(JSON.stringify(DEFAULT_CLASS_SETTINGS));
let legendSettings = {};

function isValidScoreSet(scores) {
  if (!scores || typeof scores !== "object") return false;
  const values = ["aggressive", "defensive", "support"].map((key) => scores[key]);
  return values.every((value) => Number.isInteger(value) && value >= 0 && value <= 100)
    && values.reduce((total, value) => total + value, 0) === 100;
}

function loadAppSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!saved) return;

    const parsed = JSON.parse(saved);
    if (parsed.classSettings && typeof parsed.classSettings === "object") {
      for (const className of Object.keys(DEFAULT_CLASS_SETTINGS)) {
        if (isValidScoreSet(parsed.classSettings[className])) {
          classSettings[className] = { ...parsed.classSettings[className] };
        }
      }
    }

    if (parsed.legendSettings && typeof parsed.legendSettings === "object") {
      for (const legend of LEGENDS) {
        const scores = parsed.legendSettings[legend.name];
        if (isValidScoreSet(scores)) {
          legendSettings[legend.name] = { ...scores };
        }
      }
    }
  } catch (error) {
    console.warn("Could not load saved settings. Using the defaults.", error);
  }
}

function saveAppSettings() {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({
      classSettings,
      legendSettings
    }));
    return true;
  } catch (error) {
    console.error("Could not save settings.", error);
    return false;
  }
}

function getLegendScores(legend) {
  return legendSettings[legend.name]
    || classSettings[legend.class]
    || DEFAULT_CLASS_SETTINGS[legend.class];
}

function updateClassScores(className, scores) {
  if (!Object.hasOwn(classSettings, className) || !isValidScoreSet(scores)) return false;
  const previous = classSettings[className];
  classSettings[className] = { ...scores };
  if (saveAppSettings()) return true;
  classSettings[className] = previous;
  return false;
}

function updateLegendScores(legendName, scores) {
  if (!LEGENDS.some((legend) => legend.name === legendName) || !isValidScoreSet(scores)) {
    return false;
  }
  const previous = legendSettings[legendName];
  legendSettings[legendName] = { ...scores };
  if (saveAppSettings()) return true;
  if (previous) legendSettings[legendName] = previous;
  else delete legendSettings[legendName];
  return false;
}

function resetLegendScores(legendName) {
  const previous = legendSettings[legendName];
  delete legendSettings[legendName];
  if (saveAppSettings()) return true;
  if (previous) legendSettings[legendName] = previous;
  return false;
}

function resetAllSettings() {
  const previousClasses = classSettings;
  const previousLegends = legendSettings;
  classSettings = JSON.parse(JSON.stringify(DEFAULT_CLASS_SETTINGS));
  legendSettings = {};
  try {
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    return true;
  } catch (error) {
    classSettings = previousClasses;
    legendSettings = previousLegends;
    console.error("Could not reset saved settings.", error);
    return false;
  }
}

loadAppSettings();
