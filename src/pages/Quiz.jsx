import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { questions } from "../data/questions";

const LABELS = [
  "Strongly Disagree",
  "Disagree",
  "Somewhat Disagree",
  "Neutral",
  "Somewhat Agree",
  "Agree",
  "Strongly Agree",
];
const VALUES = [-3, -2, -1, 0, 1, 2, 3];

const AXIS_COLORS = {
  economic: "#818cf8",
  social:   "#f43f5e",
  global:   "#fb923c",
};

const AXIS_LABELS = {
  economic: "Economic",
  social:   "Social",
  global:   "Global",
};

export default function Quiz() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const q = questions[current];
  const progress = (current / questions.length) * 100;
  const isAnswered = selected !== null;

  function handleSelect(val) {
    setSelected(val);
  }

  function handleNext() {
    if (selected === null) return;
    const scored = selected * q.polarity;
    const newAnswers = { ...answers, [q.id]: scored };
    setAnswers(newAnswers);

    if (current + 1 >= questions.length) {
      navigate("/results", { state: { answers: newAnswers } });
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowHint(false);
    }
  }

  function handleBack() {
    if (current === 0) return;
    setCurrent(c => c - 1);
    setSelected(null);
    setShowHint(false);
  }

  // Dev skip
  function devSkip() {
    const ans = {};
    questions.forEach(q => {
      const raw = Math.floor(Math.random() * 7) - 3;
      ans[q.id] = raw * q.polarity;
    });
    navigate("/results", { state: { answers: ans } });
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col px-6 py-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "linear-gradient(#ffffff22 1px, transparent 1px), linear-gradient(90deg, #ffffff22 1px, transparent 1px)",
          backgroundSize: "40px 40px"
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-white/30 text-xs tracking-widest uppercase" style={{ fontFamily: "monospace" }}>
            Political Cube
          </span>
          <span className="text-white/30 text-xs" style={{ fontFamily: "monospace" }}>
            {current + 1} / {questions.length}
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-px bg-white/10 mb-8 relative">
          <div
            className="h-px absolute left-0 top-0 transition-all duration-500"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #818cf8, #f43f5e, #fb923c)",
            }}
          />
        </div>

        {/* Axis tag */}
        <div className="mb-6">
          <span
            className="text-xs tracking-widest uppercase font-bold px-3 py-1 rounded-full border"
            style={{
              color: AXIS_COLORS[q.axis],
              borderColor: AXIS_COLORS[q.axis] + "44",
              backgroundColor: AXIS_COLORS[q.axis] + "11",
            }}
          >
            {AXIS_LABELS[q.axis]} Axis
          </span>
        </div>

        {/* Question */}
        <div className="mb-3">
          <p className="text-2xl leading-snug text-white/90" style={{ fontFamily: "'Georgia', serif" }}>
            {q.text}
          </p>
        </div>

        {/* Hint toggle */}
        {q.hint && (
          <div className="mb-8">
            <button
              onClick={() => setShowHint(h => !h)}
              className="text-xs text-white/30 hover:text-white/50 transition-colors flex items-center gap-1.5"
              style={{ fontFamily: "monospace" }}
            >
              <span>{showHint ? "▾" : "▸"}</span>
              {showHint ? "Hide explanation" : "What does this mean?"}
            </button>
            {showHint && (
              <div className="mt-3 px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white/50 text-sm leading-relaxed"
                style={{ fontFamily: "'Georgia', serif" }}>
                {q.hint}
              </div>
            )}
          </div>
        )}

        {/* Likert scale */}
        <div className="space-y-2.5 mb-10">
          {VALUES.map((val, i) => {
            const isSelected = selected === val;
            return (
              <button
                key={val}
                onClick={() => handleSelect(val)}
                className={`w-full text-left px-5 py-3.5 rounded-xl border transition-all duration-150 flex items-center gap-4
                  ${isSelected
                    ? "border-white/40 bg-white/10 text-white"
                    : "border-white/10 bg-white/5 text-white/50 hover:border-white/20 hover:text-white/80"
                  }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all
                  ${isSelected ? "border-white bg-white" : "border-white/30"}`}
                />
                <span className="text-sm" style={{ fontFamily: "monospace" }}>
                  {LABELS[i]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="flex gap-3">
          {current > 0 && (
            <button
              onClick={handleBack}
              className="px-6 py-3 rounded-full border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-all"
              style={{ fontFamily: "monospace" }}
            >
              ← Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={!isAnswered}
            className={`flex-1 py-3 rounded-full text-sm font-bold uppercase tracking-wider transition-all
              ${isAnswered
                ? "bg-white text-black hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                : "bg-white/10 text-white/20 cursor-not-allowed"
              }`}
            style={{ fontFamily: "monospace" }}
          >
            {current + 1 === questions.length ? "See My Results →" : "Next →"}
          </button>
        </div>

        {/* Dev skip */}
        {import.meta.env.DEV && (
          <div className="text-center mt-6">
            <button
              onClick={devSkip}
              className="text-xs text-white/20 hover:text-white/40 underline"
              style={{ fontFamily: "monospace" }}
            >
              [dev] random answers
            </button>
          </div>
        )}
      </div>
    </div>
  );
}