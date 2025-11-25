"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StepProgress from "../components/StepProgress";

export default function ResumeUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [jdText, setJdText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const BACKEND_URL = "http://127.0.0.1:8000";
  const router = useRouter();

  const handleFileChange = (e: any) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setFileName(f.name);
      setMessage("");
    }
  };

  const handleUpload = async () => {
    if (!file) return setMessage("⚠️ Please upload a resume file.");
    if (!jdText.trim()) return setMessage("⚠️ Please enter a job description.");

    setUploading(true);
    setMessage("");

    try {
      const form = new FormData();
      form.append("resume_file", file);
      form.append("jd_text", jdText);

      const res = await fetch(`${BACKEND_URL}/process_all`, {
        method: "POST",
        body: form,
      });

      const data = await res.json();

      localStorage.setItem("ats_score", String(data.ats_score ?? 0));
      localStorage.setItem("keywords", JSON.stringify(data.keywords ?? []));
      localStorage.setItem("optimized_resume", JSON.stringify(data.suggestions ?? "No suggestions"));
      localStorage.setItem("alternate_profiles", JSON.stringify(data.alternate_profiles ?? []));
      localStorage.setItem("run_scan", "1");

      router.push("/scanner");
    } catch (e) {
      console.error(e);
      setMessage("❌ Upload failed. Check backend.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3eef8] flex flex-col items-center p-8">

      {/* Step Progress */}
      <div className="w-full mb-12">
        <StepProgress />
      </div>

      {/* Page Container */}
      <div className="w-full max-w-3xl flex flex-col items-center gap-10">

        {/* Upload Card */}
        <div className="w-full bg-[#a8dadc] p-8 rounded-xl shadow-lg flex flex-col items-center">

          {/* Drag & Drop Box */}
          <label
            htmlFor="upload-input"
            className="w-full h-48 bg-[#d9f2f2] flex flex-col items-center justify-center 
                       border border-dashed border-gray-600 rounded-lg cursor-pointer
                       hover:bg-[#cce8e8] transition shadow-md"
          >
            <p className="font-semibold text-black">Click to upload or drag and drop</p>
            <p className="text-sm text-black">PDF, DOC, DOCX</p>
          </label>

          <input
            id="upload-input"
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={handleFileChange}
          />

          {fileName && (
            <div className="mt-3 px-4 py-2 text-sm bg-white rounded-md shadow text-black">
              {fileName}
            </div>
          )}
        </div>

        {/* Job Description Box */}
        <div className="w-full bg-[#a8dadc] p-6 rounded-xl shadow-lg">
          <textarea
            placeholder="Enter job description..."
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            className="w-full h-40 p-3 rounded-lg bg-white border border-gray-400 text-black
                       focus:ring-2 focus:ring-[#457b9d] outline-none"
          />
        </div>

        {/* Upload Button (moved upward for visibility) */}
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="px-10 py-3 bg-[#457b9d] text-white rounded-lg font-semibold shadow-md
                     hover:bg-[#356d8a] transition"
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>

        {message && <p className="text-red-600 font-semibold">{message}</p>}
      </div>
    </div>
  );
}
