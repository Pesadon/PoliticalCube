import { useLocation, useNavigate } from "react-router-dom";
import { Suspense } from "react";
import { computeScores, getNearestCorner, getAxisLabel, getIntensityTier } from "../utils/scoring";
import PoliticalCube from "../components/PoliticalCube";

const AXIS_META = [
  { key: "economic", label: "Economic", color: "#818cf8", left: "Collectivist", right: "Autonomy" },
  { key: "social",   label: "Social",   color: "#f43f5e", left: "Authority",    right: "Liberty"  },
  { key: "global",   label: "Global",   color: "#fb923c", left: "Sovereigntist",right: "Globalist" },
];

const INTENSITY_TIERS = ["The Centrist", "Moderate", "Committed", "Strong", "Radical"];

function ScoreBar({ meta, value }) {
  const pct = Math.abs(value);
  const isPositive = value >= 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-xs" style={{ fontFamily: "monospace" }}>
        <span className="text-white/40">{meta.left}</span>
        <span className="font-bold" style={{ color: meta.color }}>{meta.label}</span>
        <span className="text-white/40">{meta.right}</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full relative overflow-hidden">
        <div
          className="absolute top-0 h-full rounded-full transition-all duration-1000"
          style={{
            width: `${pct}%`,
            left: isPositive ? "50%" : `${50 - pct}%`,
            backgroundColor: meta.color,
            opacity: 0.8,
          }}
        />
        <div className="absolute top-0 left-1/2 w-px h-full bg-white/30" />
      </div>
      <div className="text-center text-xs text-white/40" style={{ fontFamily: "monospace" }}>
        {getAxisLabel(meta.key, value)} · {Math.round(Math.abs(value))}%
      </div>
    </div>
  );
}

function IntensityMeter({ tier }) {
  const idx = INTENSITY_TIERS.indexOf(tier.label);
  const steps = INTENSITY_TIERS.length;

  return (
    <div className="border border-white/10 rounded-2xl bg-white/5 p-6">
      <div className="text-xs tracking-widest uppercase text-white/30 mb-4" style={{ fontFamily: "monospace" }}>
        Ideological Intensity
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-1.5 mb-4">
        {INTENSITY_TIERS.map((t, i) => (
          <div key={t} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="h-2 rounded-full w-full transition-all"
              style={{
                backgroundColor: i <= idx ? "#ffffff" : "#ffffff22",
                opacity: i === idx ? 1 : i < idx ? 0.5 : 0.15,
              }}
            />
          </div>
        ))}
      </div>

      {/* Labels row */}
      <div className="flex justify-between text-xs text-white/20 mb-5" style={{ fontFamily: "monospace" }}>
        <span>Center</span>
        <span>Extreme</span>
      </div>

      {/* Current tier */}
      <div className="text-white font-bold text-lg mb-1" style={{ fontFamily: "'Georgia', serif" }}>
        {tier.label}
        <span className="text-white/30 text-sm font-normal ml-2">
          — {Math.round(tier.intensity * 100)}% from center
        </span>
      </div>
      <p className="text-white/50 text-sm leading-relaxed" style={{ fontFamily: "'Georgia', serif" }}>
        {tier.description}
      </p>
    </div>
  );
}

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const answers = location.state?.answers;

  if (!answers) {
    navigate("/");
    return null;
  }

  const scores = computeScores(answers);
  const corner = getNearestCorner(scores);
  const tier = getIntensityTier(scores);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col px-6 py-10 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: "linear-gradient(#ffffff22 1px, transparent 1px), linear-gradient(90deg, #ffffff22 1px, transparent 1px)",
          backgroundSize: "40px 40px"
        }}
      />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full blur-[200px] opacity-10 pointer-events-none"
        style={{ background: corner?.color || "#818cf8" }}
      />

      <div className="relative z-10 max-w-5xl mx-auto w-full space-y-8">

        {/* Header */}
        <div className="text-center">
          <div className="text-xs tracking-widest uppercase text-white/30 mb-3" style={{ fontFamily: "monospace" }}>
            Your Political Profile
          </div>
          <h2 className="text-5xl font-black tracking-tight mb-1"
            style={{ fontFamily: "'Georgia', serif", color: corner?.color }}>
            {corner?.label}
          </h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="text-xs px-3 py-1 rounded-full border border-white/20 text-white/40"
              style={{ fontFamily: "monospace" }}>
              {tier.label}
            </span>
            <span className="text-white/20 text-xs" style={{ fontFamily: "monospace" }}>
              ({Math.round(scores.economic)}, {Math.round(scores.social)}, {Math.round(scores.global)})
            </span>
          </div>
        </div>

        {/* Cube + score bars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[400px] rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
            <Suspense fallback={
              <div className="h-full flex items-center justify-center text-white/20 text-sm" style={{ fontFamily: "monospace" }}>
                Loading cube...
              </div>
            }>
              <PoliticalCube scores={scores} />
            </Suspense>
          </div>

          <div className="flex flex-col gap-4">
            <div className="border border-white/10 rounded-2xl bg-white/5 p-6 space-y-6">
              <div className="text-xs tracking-widest uppercase text-white/30" style={{ fontFamily: "monospace" }}>
                Axis Scores
              </div>
              {AXIS_META.map(meta => (
                <ScoreBar key={meta.key} meta={meta} value={scores[meta.key]} />
              ))}
            </div>
            <p className="text-center text-white/20 text-xs tracking-widest uppercase" style={{ fontFamily: "monospace" }}>
              Drag to rotate · White dot = you
            </p>
          </div>
        </div>

        {/* Intensity meter */}
        <IntensityMeter tier={tier} />

        {/* Description + figures */}
        <div className="border rounded-2xl p-7"
          style={{ borderColor: corner?.color + "33", backgroundColor: corner?.color + "08" }}>
          <div className="text-xs tracking-widest uppercase mb-4" style={{ color: corner?.color, fontFamily: "monospace" }}>
            What This Means
          </div>
          <p className="text-white/70 text-base leading-relaxed mb-6" style={{ fontFamily: "'Georgia', serif" }}>
            {corner?.description}
          </p>
          <div>
            <div className="text-xs tracking-widest uppercase text-white/30 mb-3" style={{ fontFamily: "monospace" }}>
              Historical & Political Figures Near This Corner
            </div>
            <div className="flex flex-wrap gap-2">
              {corner?.figures.map(f => (
                <span
                  key={f}
                  className="text-sm px-3 py-1.5 rounded-full border"
                  style={{
                    borderColor: corner?.color + "44",
                    backgroundColor: corner?.color + "14",
                    color: corner?.color,
                    fontFamily: "monospace",
                  }}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Retake */}
        <div className="text-center pb-4">
          <button
            onClick={() => navigate("/")}
            className="px-8 py-3 rounded-full border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-all"
            style={{ fontFamily: "monospace" }}
          >
            ← Retake the Test
          </button>
        </div>

      </div>
    </div>
  );
}