export const corners = [
  {
    label: "The Liberal Cosmopolitan",
    economic:  1, social:  1, global:  1,
    color: "#60a5fa",
    description: "You believe in free markets, individual freedom, and an open, interconnected world. You see trade, migration, and international cooperation as forces for human progress, and distrust both state control of the economy and cultural gatekeeping.",
    figures: ["John Stuart Mill", "Friedrich Hayek", "Emmanuel Macron", "Tony Blair"],
  },
  {
    label: "The Libertarian Nationalist",
    economic:  1, social:  1, global: -1,
    color: "#34d399",
    description: "You want maximum personal and economic freedom, but within a nation-state framework. You're skeptical of globalism, foreign entanglements, and supranational institutions — but equally skeptical of the state telling people how to live.",
    figures: ["Ron Paul", "Pat Buchanan", "H.L. Mencken", "Murray Rothbard"],
  },
  {
    label: "The Corporate Imperialist",
    economic:  1, social: -1, global:  1,
    color: "#f59e0b",
    description: "You support free markets and global capitalism, but also believe in strong social order and cultural discipline at home. You're comfortable with powerful institutions — corporate or governmental — as long as they project strength and maintain stability.",
    figures: ["George W. Bush", "Dick Cheney", "Henry Kissinger", "Tony Blair (foreign policy)"],
  },
  {
    label: "The National Traditionalist",
    economic:  1, social: -1, global: -1,
    color: "#f97316",
    description: "You combine economic liberalism with deep cultural conservatism and strong national identity. You want a market economy, but on your own nation's terms — closed borders, traditional values, and minimal foreign interference.",
    figures: ["Viktor Orbán", "Donald Trump", "Margaret Thatcher (later years)", "Charles de Gaulle"],
  },
  {
    label: "The Progressive Internationalist",
    economic: -1, social:  1, global:  1,
    color: "#a78bfa",
    description: "You want redistribution, social justice, and an open world. You see inequality as a structural problem and believe global cooperation — on climate, migration, and trade — is the only path forward. The dominant ideology of the Western mainstream left.",
    figures: ["Justin Trudeau", "Olof Palme", "Franklin D. Roosevelt", "Bernie Sanders (partially)"],
  },
  {
    label: "The Left Populist",
    economic: -1, social:  1, global: -1,
    color: "#fb7185",
    description: "You want radical economic redistribution and full social freedom, but you're deeply skeptical of globalism — which you see as a tool of capital. You prioritize workers and communities over open borders and free trade deals.",
    figures: ["Jean-Luc Mélenchon", "Jeremy Corbyn", "Hugo Chávez", "Early Bernie Sanders"],
  },
  {
    label: "The Technocratic Socialist",
    economic: -1, social: -1, global:  1,
    color: "#22d3ee",
    description: "You believe in collective ownership and strong state planning, coordinated at a global or supranational level. You're willing to trade personal and cultural freedoms for rational, expert-led governance that solves large-scale problems like inequality and climate change.",
    figures: ["Jacques Delors", "Deng Xiaoping (economic planning era)", "H.G. Wells", "Early EU technocrats"],
  },
  {
    label: "The National Socialist",
    economic: -1, social: -1, global: -1,
    color: "#6b7280",
    description: "The darkest corner of the cube. State control of the economy, rigid social and cultural authority, and aggressive national isolationism or expansionism. History shows where this combination leads. If you landed here, it's worth reflecting on which answers drove you in this direction.",
    figures: ["Adolf Hitler", "Benito Mussolini", "Nicolae Ceaușescu", "Francisco Franco"],
  },
];

// How far from the center (0–100%) the user sits
// Returns a 0–1 value where 1 = perfectly at a corner extreme
export function getIntensity(scores) {
  const magnitude = Math.sqrt(
    scores.economic ** 2 + scores.social ** 2 + scores.global ** 2
  );
  // max possible magnitude is sqrt(100^2 * 3) ≈ 173.2
  return magnitude / Math.sqrt(3 * 100 ** 2);
}

// Returns an intensity tier object
export function getIntensityTier(scores) {
  const i = getIntensity(scores);

  if (i < 0.15) return {
    label: "The Centrist",
    sublabel: "Near the center",
    description: "Your views are close to the center on all three axes. You hold a mix of positions that don't fall neatly into any ideology — or you may be genuinely undecided on many issues. You'd likely find common ground with people across the political spectrum.",
    intensity: i,
  };
  if (i < 0.35) return {
    label: "Moderate",
    sublabel: "Mild lean",
    description: "You have a directional lean, but you're far from extreme on any axis. Your views are nuanced and context-dependent. You probably disagree with hardliners on your own side as often as you disagree with the other side.",
    intensity: i,
  };
  if (i < 0.60) return {
    label: "Committed",
    sublabel: "Clear lean",
    description: "You have well-defined political views with a clear direction. You're not at the extreme, but your positions are consistent and meaningful. Most politically engaged citizens fall in this range.",
    intensity: i,
  };
  if (i < 0.80) return {
    label: "Strong",
    sublabel: "Strong lean",
    description: "Your views are strongly held and consistent across all three axes. You sit well outside the political center. You likely find moderate positions frustrating or insufficiently principled.",
    intensity: i,
  };
  return {
    label: "Radical",
    sublabel: "Near the extreme",
    description: "You hold near-maximum positions on most or all axes. You're at or near the ideological corner — the kind of position typically held by committed ideologues, revolutionaries, or true believers. Whether that's admirable or alarming depends entirely on which corner you're in.",
    intensity: i,
  };
}

export function computeScores(answers) {
  const axes = { economic: 0, social: 0, global: 0 };
  const counts = { economic: 0, social: 0, global: 0 };

  for (const [idStr, value] of Object.entries(answers)) {
    const id = parseInt(idStr);
    const axis = id <= 15 ? "economic" : id <= 30 ? "social" : "global";
    axes[axis] += value;
    counts[axis]++;
  }

  const normalize = (sum, count) => count === 0 ? 0 : (sum / (count * 3)) * 100;

  return {
    economic: normalize(axes.economic, counts.economic),
    social:   normalize(axes.social,   counts.social),
    global:   normalize(axes.global,   counts.global),
  };
}

export function getNearestCorner(scores) {
  const ex = scores.economic > 0 ? 1 : -1;
  const sx = scores.social   > 0 ? 1 : -1;
  const gx = scores.global   > 0 ? 1 : -1;
  return corners.find(c => c.economic === ex && c.social === sx && c.global === gx);
}

export function getAxisLabel(axis, value) {
  if (axis === "economic") return value >= 0 ? "Economic Autonomy" : "Economic Collectivism";
  if (axis === "social")   return value >= 0 ? "Social Liberty" : "Social Authority";
  if (axis === "global")   return value >= 0 ? "Globalist" : "Sovereigntist";
}