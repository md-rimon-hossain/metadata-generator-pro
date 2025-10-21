"use client";

import React, { memo, useState, useRef, useEffect } from "react";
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
  setIsProcessing?: (processing: boolean) => void;
  copiedIndex: number | null;
  onCopy: (text: string, index: number) => void;
  onRemove: (index: number) => void;
  onUpdate?: (
    index: number,
    updated: Partial<{
      title: string;
      keywords: string[];
      description?: string;
      prompt?: string;
      category?: string;
    }>
  ) => void;
}

const MetadataCard = memo(
  ({
    result,
    index,
    isProcessing,
    copiedIndex,
    onCopy,
    onRemove,
    onUpdate,
  }: MetadataCardProps) => {
    if (!result) return null;

    if (result && typeof result.keywords === "string") {
      result.keywords = (result.keywords as unknown as string)
        .split(",")
        .map((k: string) => k.trim());
    }

    return (
      <div
        className={`rounded-xl border-2  transition-all duration-300 shadow-lg hover:shadow-xl ${
          result.status === "completed"
            ? "border-green-300 dark:border-green-800/50 bg-white dark:bg-[#282A2C]"
            : "border-blue-300 dark:border-blue-800/50 bg-white dark:bg-[#282A2C]"
        }`}
        style={{ contentVisibility: "auto", containIntrinsicSize: "400px" }}
      >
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

        <div className="p-4 space-y-3">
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

          {result.status === "processing" ? (
            <div className="py-6">
              <div className="flex flex-col items-center justify-center gap-3">
                {isProcessing ? (
                  <>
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
              <EditableField
                label="Title"
                value={result.title}
                index={index}
                copiedIndex={copiedIndex}
                copyIndex={index}
                onCopy={(text) => onCopy(text, index)}
                onUpdate={onUpdate}
                className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/30"
              />

              <EditableField
                label={`Keywords (${result.keywords?.length ?? 0})`}
                value={result.keywords?.join(", ") ?? ""}
                index={index}
                copiedIndex={copiedIndex}
                copyIndex={index + 1000}
                onCopy={(text) => onCopy(text, index + 1000)}
                onUpdate={onUpdate}
                isKeywords
                className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/30"
              >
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
              </EditableField>

              {result.description && (
                <EditableField
                  label="Description"
                  value={result.description}
                  index={index}
                  copiedIndex={copiedIndex}
                  copyIndex={index + 2000}
                  onCopy={(text) => onCopy(text, index + 2000)}
                  onUpdate={onUpdate}
                  isMultiline
                  className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30"
                />
              )}

              {result.prompt && (
                <EditableField
                  label="Prompt"
                  value={result.prompt}
                  index={index}
                  copiedIndex={copiedIndex}
                  copyIndex={index + 3000}
                  onCopy={(text) => onCopy(text, index + 3000)}
                  onUpdate={onUpdate}
                  isMultiline
                  className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950/10 border border-orange-200 dark:border-orange-800/10"
                />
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

// Small reusable inline editor component
function EditableField({
  label,
  value,
  index,
  copiedIndex,
  copyIndex,
  onCopy,
  onUpdate,
  children,
  isMultiline = false,
  isKeywords = false,
  className,
}: {
  label: string;
  value?: string;
  index: number;
  copiedIndex: number | null;
  copyIndex?: number;
  onCopy: (text: string) => void | ((text: string, idx: number) => void);
  onUpdate?: (
    index: number,
    updated: Partial<{
      title: string;
      keywords: string[];
      description?: string;
      prompt?: string;
      category?: string;
    }>
  ) => void;
  children?: React.ReactNode;
  isMultiline?: boolean;
  isKeywords?: boolean;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value ?? "");
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setText(value ?? "");
  }, [value]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      // move cursor to end
      const el: any = inputRef.current;
      if (el.setSelectionRange) {
        const len = el.value?.length ?? 0;
        el.setSelectionRange(len, len);
      }
    }
  }, [editing]);

  const handleSave = () => {
    setEditing(false);
    if (!onUpdate) return;
    if (isKeywords) {
      const keywords = text
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      onUpdate(index, { keywords });
    } else if (label.toLowerCase().includes("title")) {
      onUpdate(index, { title: text });
    } else if (label.toLowerCase().includes("description")) {
      onUpdate(index, { description: text });
    } else if (label.toLowerCase().includes("prompt")) {
      onUpdate(index, { prompt: text });
    } else {
      onUpdate(index, { description: text });
    }
  };

  const handleCancel = () => {
    setText(value ?? "");
    setEditing(false);
  };

  return (
    <div
      className={
        className ??
        "p-3 rounded-lg bg-white/50 dark:bg-black/5 border border-gray-200 dark:border-slate-800/30"
      }
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-bold uppercase tracking-wide">{label}</p>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              typeof onCopy === "function" ? onCopy(text as string) : undefined
            }
            className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-all hover:scale-110"
          >
            {copiedIndex === (copyIndex ?? index) ? (
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => setEditing((s) => !s)}
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-all px-2 py-1 rounded"
          >
            {editing ? "Close" : "Edit"}
          </button>
        </div>
      </div>

      {editing ? (
        <div className="space-y-2">
          {isMultiline ? (
            <textarea
              ref={(el) => {
                inputRef.current = el;
                return;
              }}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full p-2 rounded border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-sm"
              rows={4}
            />
          ) : (
            <input
              ref={(el) => {
                inputRef.current = el;
                return;
              }}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full p-2 rounded border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-sm"
            />
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="px-3 py-1 border rounded text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div>
          {children ?? (
            <p className="text-xs text-gray-900 dark:text-white leading-relaxed font-medium">
              {value}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
