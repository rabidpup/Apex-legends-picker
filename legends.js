// legends.js
// ---------------------------------------------------------------------
// This file is the app's data. Edit the numbers here to change how the
// app balances teams.
//
// Roster and classes checked against EA's official Legend guide
// (28 Legends as of November 2026).
//
// Every Legend gets its scores from its class. Each class has three
// scores that add up to 100:
//   aggressive + defensive + support = 100
// A perfectly balanced team has all three averaging out equal.
// ---------------------------------------------------------------------

const CLASS_DEFAULTS = {
  Assault:    { aggressive: 70, defensive: 15, support: 15 },
  Skirmisher: { aggressive: 55, defensive: 15, support: 30 },
  Recon:      { aggressive: 35, defensive: 20, support: 45 },
  Controller: { aggressive: 15, defensive: 65, support: 20 },
  Support:    { aggressive: 10, defensive: 30, support: 60 },
};

const LEGENDS = [
  // Assault
  { name: "Bangalore",  class: "Assault" },
  { name: "Fuse",       class: "Assault" },
  { name: "Ash",        class: "Assault" },
  { name: "Mad Maggie", class: "Assault" },
  { name: "Ballistic",  class: "Assault" },

  // Skirmisher
  { name: "Octane",     class: "Skirmisher" },
  { name: "Pathfinder", class: "Skirmisher" },
  { name: "Wraith",     class: "Skirmisher" },
  { name: "Revenant",   class: "Skirmisher" },
  { name: "Horizon",    class: "Skirmisher" },
  { name: "Alter",      class: "Skirmisher" },
  { name: "Axle",       class: "Skirmisher" },

  // Recon
  { name: "Bloodhound", class: "Recon" },
  { name: "Crypto",     class: "Recon" },
  { name: "Valkyrie",   class: "Recon" },
  { name: "Seer",       class: "Recon" },
  { name: "Vantage",    class: "Recon" },
  { name: "Sparrow",    class: "Recon" },

  // Controller
  { name: "Caustic",    class: "Controller" },
  { name: "Wattson",    class: "Controller" },
  { name: "Rampart",   class: "Controller" },
  { name: "Catalyst",   class: "Controller" },

  // Support
  { name: "Gibraltar",  class: "Support" },
  { name: "Lifeline",   class: "Support" },
  { name: "Mirage",     class: "Support" },
  { name: "Loba",       class: "Support" },
  { name: "Newcastle",  class: "Support" },
  { name: "Conduit",    class: "Support" },
];
