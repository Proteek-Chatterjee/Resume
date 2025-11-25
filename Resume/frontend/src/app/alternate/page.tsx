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

export default function AlternatePage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("alternate_profiles");
    setProfiles(safeParse(raw, []));
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#f3eef8] p-8 text-black">
      <div className="max-w-6xl mx-auto text-black">

        <div className="mb-8">
          <StepProgress />
        </div>

        <div className="text-center mb-6 text-black">
          <h1 className="text-3xl font-bold text-black">Alternate Career Paths</h1>
          <p className="text-black mt-2">Based on your resume, here are alternate job roles that match your skills.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden text-black">
          <table className="w-full text-black">
            <thead className="bg-[#cfeeea] text-black">
              <tr>
                <th className="p-4 text-left text-black">#</th>
                <th className="p-4 text-left text-black">Job Title</th>
                <th className="p-4 text-left text-black">Match %</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={3} className="p-6 text-center text-black">Loading...</td></tr>
              ) : profiles.length === 0 ? (
                <tr><td colSpan={3} className="p-6 text-center text-black">No alternate profiles found.</td></tr>
              ) : (
                profiles.map((p, idx) => (
                  <tr key={idx} className="odd:bg-white even:bg-gray-100 text-black">
                    <td className="p-4 text-black">{idx + 1}</td>
                    <td className="p-4 font-medium text-black">{p.job_title}</td>
                    <td className="p-4 text-black font-semibold">{p.match}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-center gap-4">
          <button 
            onClick={() => router.push("/resumepage")}
            className="px-4 py-2 border rounded text-black">
            Back to Results
          </button>

          <button 
            onClick={() => router.push("/ResumeUploader")}
            className="px-4 py-2 bg-[#457b9d] text-white rounded">
            Re-upload Resume
          </button>
        </div>

      </div>
    </div>
  );
}
