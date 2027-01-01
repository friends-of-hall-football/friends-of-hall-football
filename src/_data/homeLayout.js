const fs = require("fs");
const path = require("path");

// Turns the order saved in homepage.json (CMS: Homepage Layout) into what
// index.njk renders, and picks each background so that neighbouring sections
// stay visually separate in ANY order.
const KNOWN = ["sponsors", "newsletter", "nextUp", "schedule", "social", "volunteer", "news"];

module.exports = function () {
  let saved = [];
  try {
    const file = path.join(__dirname, "homepage.json");
    saved = JSON.parse(fs.readFileSync(file, "utf8")).sections || [];
  } catch (e) {
    saved = []; // missing or damaged file: fall back to the built-in order
  }

  // Ignore unknown or repeated entries, and put back any that went missing,
  // so a bad edit can never make a section silently vanish.
  const seen = new Set();
  const list = saved.filter((s) => s && KNOWN.includes(s.key) && !seen.has(s.key) && seen.add(s.key));
  KNOWN.forEach((key) => { if (!seen.has(key)) list.push({ key, visible: true }); });

  const shown = list.filter((s) => s.visible !== false).map((s) => s.key);
  const pair = ["nextUp", "schedule"];
  let light = "white"; // the top banner is navy, so the first section is tinted

  return shown.map((key, i) => {
    const prev = shown[i - 1];
    // Next Up and the full schedule read as one block when side by side.
    const joined = pair.includes(key) && pair.includes(prev);
    let tone;
    if (key === "volunteer") {
      tone = "navy";
      light = "wash"; // whatever follows navy is white
    } else {
      if (!joined) light = light === "wash" ? "white" : "wash";
      tone = light;
    }

    const classes = [key === "sponsors" ? "sponsor-band" : "section", "home-" + tone];
    if (tone === "navy") classes.push("section--navy");
    if (joined) classes.push("home-joined");

    // Menu links point at #schedule and #news. #schedule belongs to whichever
    // of the two schedule sections comes first.
    let id = key;
    if (pair.includes(key)) id = shown.find((k) => pair.includes(k)) === key ? "schedule" : "";

    return { key, id, classes: classes.join(" ") };
  });
};
