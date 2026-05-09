import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "linear-gradient(#ffffff11 1px, transparent 1px), linear-gradient(90deg, #ffffff11 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }}
      />

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600 rounded-full blur-[160px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-rose-600 rounded-full blur-[140px] opacity-15 pointer-events-none" />

      <div className="relative z-10 max-w-2xl text-center space-y-8">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 border border-white/10 rounded-full px-4 py-1.5 text-xs tracking-widest uppercase text-white/40 bg-white/5">
          Political Orientation Test
        </div>

        {/* Title */}
        <div>
          <h1 className="text-7xl font-black tracking-tighter leading-none mb-3"
            style={{ fontFamily: "'Georgia', serif", letterSpacing: "-0.04em" }}>
            Political
          </h1>
          <h1 className="text-7xl font-black tracking-tighter leading-none text-transparent bg-clip-text"
            style={{
              fontFamily: "'Georgia', serif",
              letterSpacing: "-0.04em",
              backgroundImage: "linear-gradient(135deg, #818cf8, #f43f5e, #fb923c)"
            }}>
            Cube
          </h1>
        </div>

        {/* Description */}
        <p className="text-white/50 text-lg leading-relaxed max-w-lg mx-auto"
          style={{ fontFamily: "'Georgia', serif" }}>
          The traditional political compass is flat. Politics isn't.
          45 questions. Three axes. One point in space that is yours.
        </p>

        {/* Axes */}
        <div className="grid grid-cols-3 gap-3 text-sm">
          {[
            { label: "Economic", desc: "Autonomy ↔ Collectivism", color: "#818cf8" },
            { label: "Social",   desc: "Liberty ↔ Authority",     color: "#f43f5e" },
            { label: "Global",   desc: "Globalism ↔ Sovereignty",  color: "#fb923c" },
          ].map(a => (
            <div key={a.label} className="border border-white/10 rounded-xl p-4 bg-white/5 backdrop-blur-sm">
              <div className="text-xs tracking-widest uppercase mb-1" style={{ color: a.color }}>{a.label}</div>
              <div className="text-white/40 text-xs">{a.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate("/quiz")}
          className="group relative inline-flex items-center gap-3 bg-white text-black font-bold px-10 py-4 rounded-full text-sm tracking-wide uppercase transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.2)]"
          style={{ fontFamily: "monospace" }}
        >
          Begin the Test
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        </button>

        <p className="text-white/20 text-xs tracking-widest uppercase">45 questions · ~8 minutes</p>
      </div>
    </div>
  );
}