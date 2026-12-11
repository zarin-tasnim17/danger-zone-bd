"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const DynamicMap = dynamic(() => import("./MapClient"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 w-full h-full bg-[#F6F7F9] flex items-center justify-center p-4 select-none">
      <div className="inline-flex items-center gap-2.5 text-sm font-medium text-[#334155] bg-white px-4 py-2.5 rounded-lg border border-[#E2E8F0]">
        <Loader2 className="w-4 h-4 animate-spin text-[#C81E1E]" strokeWidth={1.5} />
        <span>Loading safety map...</span>
      </div>
    </div>
  ),
});

export default DynamicMap;
