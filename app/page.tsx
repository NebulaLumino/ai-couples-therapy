"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a licensed couples therapist and relationship counselor. Generate a structured couples therapy session plan, communication exercise, or relationship worksheet. Include:

1. **Session Overview** — Theme, objectives, and estimated duration
2. **Warm-Up Exercise** — Opening activity to build safety and connection
3. **Main Activity** — The core therapeutic exercise with step-by-step instructions
4. **Discussion Prompts** — Guided questions for each partner to explore
5. **Skill Teaching** — Brief psychoeducation on the communication or relationship skill being practiced
6. **Take-Home Assignment** — Structured practice exercise for the week
7. **Tips for the Facilitator** — Guidance if a therapist is leading the session

Use compassionate, non-blaming language. Address common obstacles. Format as clean markdown with clear sections.`;

async function generatePlan(exerciseType: string, coupleDynamic: string, focus: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "deepseek-ai/DeepSeek-V3-0324", messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `Exercise Type: ${exerciseType}\nCouple Dynamic: ${coupleDynamic}\nTherapeutic Focus: ${focus}` }], temperature: 0.7, max_tokens: 2500 }),
  });
  if (!response.ok) throw new Error("Generation failed");
  return (await response.json()).choices?.[0]?.message?.content || "No output generated.";
}

const exerciseTypes = ["Structured Communication Exercise", "Conflict Resolution Session", "Emotion Focus & Attachment Exercise", "Shared Meaning & Values Exploration", "Healing After Betrayal", "Reminders of Love & Appreciation", "Fighting Fair Skills", "Weekly Couples Check-In", "Premarital Relationship Visioning"];
const dynamics = ["Early Dating", "Committed Relationship", "Engaged/Married", "Blended Family", "Long-Distance Relationship", "Same-Sex Couple", "Recovering from Infidelity", "Co-Parents"];

export default function CouplesTherapy() {
  const [exerciseType, setExerciseType] = useState("Structured Communication Exercise");
  const [dynamic, setDynamic] = useState("Committed Relationship");
  const [focus, setFocus] = useState("Active Listening and Validation");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generatePlan(exerciseType, dynamic, focus)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const render = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-emerald-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-emerald-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-emerald-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ")) return <blockquote key={i} className="border-l-4 border-emerald-500 pl-4 italic text-gray-300 my-2">{line.slice(2)}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.match(/^\d+\./)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-emerald-400 mb-2">💑 Couples Therapy Session Planner</h1>
          <p className="text-gray-400">Communication exercises, therapy sessions & relationship worksheets</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-emerald-300">🎯 Configure Session</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Exercise Type</label>
              <select value={exerciseType} onChange={(e) => setExerciseType(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500">
                {exerciseTypes.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Relationship Stage</label>
              <select value={dynamic} onChange={(e) => setDynamic(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500">
                {dynamics.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Therapeutic Focus</label>
              <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="e.g., Active Listening, Conflict De-escalation" className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Planning Session..." : "✦ Generate Session Plan"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-emerald-300 mb-4">📋 Session Plan</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{render(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your session plan will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
