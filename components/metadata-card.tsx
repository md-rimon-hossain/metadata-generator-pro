"use client";

import React, { memo } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Copy, X, Zap } from "lucide-react";

interface MetadataCardProps {
  result: {
    file: string;
    title: string;
    keywords: string[];
    imageUrl?: string;
    description?: string;
    status: "processing" | "ready" | "completed";
    fileSize: string;
    category?: string;
    prompt?: string;
    baseModel?: string;
  };
  index: number;
  isProcessing: boolean;
  copiedIndex: number | null;
  onCopy: (text: string, index: number) => void;
  onRemove: (index: number) => void;
}

const MetadataCard = memo(
  ({
    result,
    index,
    isProcessing,
    copiedIndex,
    onCopy,
    onRemove,
  }: MetadataCardProps) => {
    console.log(result);

    if (!result) {
      return (
        <>
          <div>
            <div className="rounded-xl border-2 overflow-hidden transition-all duration-300 shadow-lg hover:shadow-xl border-gray-300 dark:border-slate-800/50 bg-white dark:bg-[#282A2C]"></div>
            {/* Image Placeholder */}
            <div className="relative aspect-video bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-800 dark:to-slate-700 overflow-hidden animate-pulse"></div>
          </div>
        </>
      );
    }

    if (result && typeof result.keywords === "string") {
      result.keywords = (result.keywords as string)
        .split(",")
        .map((keyword: string) => keyword.trim());
    }

    return (
      <div
        className={`rounded-xl border-2  transition-all duration-300 shadow-lg hover:shadow-xl ${
          result.status === "completed"
            ? "border-green-300 dark:border-green-800/50 bg-white dark:bg-[#282A2C]"
            : "border-blue-300 dark:border-blue-800/50 bg-white dark:bg-[#282A2C]"
        }`}
        style={{
          contentVisibility: "auto",
          containIntrinsicSize: "400px",
        }}
      >
        {/* Image */}
        <div className="relative aspect-video bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-800 dark:to-slate-700 overflow-hidden">
          {result.imageUrl && (
            <Image
              src={result.imageUrl}
              alt={result.file}
              fill
              loading="lazy"
              quality={75}
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              placeholder="blur"
              blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2UwZTBlMCIvPjwvc3ZnPg=="
            />
          )}
          {result.status === "completed" && (
            <div className="absolute top-2 left-2 z-10">
              <div className="px-2 py-1 rounded-full bg-green-500 flex items-center gap-1 shadow-lg">
                <CheckCircle2 className="w-3 h-3 text-white" />
                <span className="text-xs font-bold text-white">Ready</span>
              </div>
            </div>
          )}
          <div className="absolute top-2 right-2 z-10">
            <button
              onClick={() => onRemove(index)}
              className="bg-red-500 hover:bg-red-600 rounded-lg p-1.5 transition-all shadow-lg"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* File Info */}
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
              File Name: {result.file}
            </p>
            {result.status === "completed" && (
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                Category:{" "}
                <Badge className="text-[10px] px-2 py-0.5 bg-green-200 dark:bg-green-800/30 text-green-700 dark:text-green-300">
                  {result.category || "Uncategorized"}
                </Badge>
              </p>
            )}
            <Badge className="text-[10px] px-2 py-0.5 bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
              {result.fileSize}
            </Badge>
          </div>

          {/* Status */}
          {result.status === "processing" ? (
            <div className="py-6">
              <div className="flex flex-col items-center justify-center gap-3">
                {isProcessing ? (
                  <>
                    {console.log(isProcessing)}
                    <div className="w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      AI Generating Metadata...
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-gray-600 dark:text-slate-400">
                      Ready to Process
                    </span>
                  </>
                )}
              </div>
            </div>
          ) : result.status === "completed" ? (
            <div className="space-y-3">
              {/* Title */}
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/30">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-blue-700 dark:text-blue-400 font-bold uppercase tracking-wide">
                    Title
                  </p>
                  <button
                    onClick={() => onCopy(result.title, index)}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-all hover:scale-110"
                  >
                    {copiedIndex === index ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-900 dark:text-white leading-relaxed font-medium">
                  {result.title}
                </p>
              </div>

              {/* Keywords */}
              <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/30">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-purple-700 dark:text-purple-400 font-bold uppercase tracking-wide">
                    Keywords ({result.keywords.length})
                  </p>
                  <button
                    onClick={() =>
                      onCopy(result.keywords.join(", "), index + 1000)
                    }
                    className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-all hover:scale-110"
                  >
                    {copiedIndex === index + 1000 ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result &&
                    result.keywords?.map((keyword, kIndex) => (
                      <Badge
                        key={kIndex}
                        className="text-xs px-2 py-0.5 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-700 font-medium"
                      >
                        {keyword}
                      </Badge>
                    ))}
                </div>
              </div>

              {/* Description */}
              {result.description && (
                <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-green-700 dark:text-green-400 font-bold uppercase tracking-wide">
                      Description
                    </p>
                    <button
                      onClick={() =>
                        onCopy(result.description || "", index + 2000)
                      }
                      className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-all hover:scale-110"
                    >
                      {copiedIndex === index + 2000 ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-900 dark:text-white leading-relaxed font-medium">
                    {result.description}
                  </p>
                </div>
              )}
              {result.prompt && (
                <div className="p-3 rounded-lg bg-green-50 dark:bg-orange-950/20 border border-green-200 dark:border-green-800/30">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-green-700 dark:text-orange-400 font-bold uppercase tracking-wide">
                      Prompt
                    </p>
                    <button
                      onClick={() =>
                        onCopy(result.prompt || "", index + 3000)
                      }
                      className="text-green-600 dark:text-orange-400 hover:text-green-700 dark:hover:text-green-300 transition-all hover:scale-110"
                    >
                      {copiedIndex === index + 3000 ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-900 dark:text-white leading-relaxed font-medium">
                    {result.prompt}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    );
  }
);

MetadataCard.displayName = "MetadataCard";

export default MetadataCard;
