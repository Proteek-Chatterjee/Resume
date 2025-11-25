"use client";

import React, { useEffect, useState } from "react";
import StepProgress from "../components/StepProgress";
import { useRouter } from "next/navigation";

function safeParse(item: string | null, fallback: any) {
  try {
    if (!item || item === "undefined" || item === "null") return fallback;
    return JSON.parse(item);
  } catch {
    return fallback;
  }
}

export default function ResumePage() {
  const router = useRouter();
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [suggestionsRaw, setSuggestionsRaw] = useState<any>(null);

  useEffect(() => {
    const ats = localStorage.getItem("ats_score");
    const kw = localStorage.getItem("keywords");
    const opt = localStorage.getItem("optimized_resume");

    const parsedAts = ats ? Number(ats) : null;
    setAtsScore(Number.isFinite(parsedAts) ? parsedAts : null);

    setKeywords(safeParse(kw, []));
    setSuggestionsRaw(safeParse(opt, null));
  }, []);

  return (
    <div className="min-h-screen bg-[#f3eef8] p-8 text-black">
      <div className="max-w-6xl mx-auto text-black">
        
        <div className="mb-8">
          <StepProgress />
        </div>

        <div className="grid grid-cols-12 gap-6 text-black">
          
          {/* LEFT ATS SCORE */}
          <div className="col-span-3 text-black">
            <div className="bg-[#cfeeea] rounded-xl p-6 shadow-lg flex items-center justify-center">
              <div className="w-36 h-36 rounded-full bg-gradient-to-b from-[#457b9d] to-[#7adaaf] flex items-center justify-center shadow-inner">
                <span className="text-3xl font-semibold text-white">{atsScore ?? "—"}</span>
              </div>
            </div>
            <p className="mt-4 text-center font-bold text-black">ATS SCORE</p>
          </div>

          {/* RIGHT CONTENT */}
          <div className="col-span-9 text-black">
            <div className="bg-white rounded-2xl shadow-2xl p-6 text-black">
              
              <h2 className="text-xl font-bold mb-4 text-black">Optimization Results</h2>

              <h3 className="font-semibold mb-2 text-black">Extracted Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {keywords.length ? keywords.map((k, i) => (
                  <span key={i} className="px-3 py-1 bg-[#cfeeea] rounded-md font-medium text-sm text-black">
                    {k}
                  </span>
                )) : <p className="text-black">No keywords extracted.</p>}
              </div>

              <div className="mt-6 space-y-4">
                
                <Accordion title="Missing Keywords">
                  {suggestionsRaw?.missing_keywords?.length
                    ? suggestionsRaw.missing_keywords.join(", ")
                    : "No missing keywords"}
                </Accordion>

                <Accordion title="Improvement Areas" open>
                  {suggestionsRaw?.improvement_areas || "No improvement areas"}
                </Accordion>

                <Accordion title="Formatting Tips">
                  {suggestionsRaw?.formatting_tips || "No formatting tips"}
                </Accordion>

                <Accordion title="Skill Gaps">
                  {suggestionsRaw?.skill_gaps?.length
                    ? suggestionsRaw.skill_gaps.join(", ")
                    : "No skill gaps detected"}
                </Accordion>

                <Accordion title="Final Recommendations">
                  {suggestionsRaw?.final_recommendations || "No final recommendations"}
                </Accordion>

              </div>

              <div className="mt-6 flex gap-3">
                <button 
                  onClick={() => router.push("/alternate")} 
                  className="px-4 py-2 bg-[#a8dadc] rounded-md text-black">
                  View Alternate Profiles
                </button>

                <button 
                  onClick={() => router.push("/ResumeUploader")} 
                  className="px-4 py-2 border rounded-md text-black">
                  Upload Another
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Accordion({ title, children, open = false }: any) {
  const [isOpen, setIsOpen] = useState(open);
  return (
    <div className="bg-[#cfeeea] rounded-md p-3 text-black">
      <div 
        className="flex justify-between items-center cursor-pointer text-black"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h4 className="font-semibold text-black">{title}</h4>
        <span className="text-black">{isOpen ? "▴" : "▾"}</span>
      </div>
      {isOpen && (
        <div className="mt-3 text-black">
          {children}
        </div>
      )}
    </div>
  );
}
