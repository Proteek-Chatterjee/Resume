"use client";
import StepProgress from "../components/StepProgress";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function ScanProgress() {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const flag = localStorage.getItem("run_scan");
    if (flag === "1") {
      setAllowed(true);
      localStorage.removeItem("run_scan");
    }
  }, []);

  useEffect(() => {
    if (!allowed) return;
    if (progress < 100) {
      const timer = setInterval(() => setProgress((p) => p + 1), 30);
      return () => clearInterval(timer);
    } else {
      setTimeout(() => setIsDone(true), 300);
      const redirect = setTimeout(() => router.push("/resumepage"), 900);
      return () => clearTimeout(redirect);
    }
  }, [progress, allowed, router]);

  return (
    <div className="relative h-screen bg-[#f6f2ff] flex items-center justify-center">
      <div className="absolute top-0 left-0 w-full z-30"><StepProgress /></div>
      <div className="flex flex-col items-center">
        <motion.div className="w-48 h-48 rounded-full bg-gradient-to-b from-[#a8dadc] to-[#457b9d] flex items-center justify-center shadow-lg" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
          <span className="text-4xl font-semibold text-white">{progress}%</span>
        </motion.div>
        <p className="mt-4 text-lg">{isDone ? "Scan Complete!" : "Scanning..."}</p>
      </div>
    </div>
  );
}
