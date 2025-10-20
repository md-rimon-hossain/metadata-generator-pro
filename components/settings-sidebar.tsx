"use client";

import React, { memo, useCallback } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Sliders, Settings, ChevronDown, ChevronUp } from "lucide-react";

interface SettingsSidebarProps {
  sidebarOpen: boolean;
  minTitleWords: number;
  maxTitleWords: number;
  minKeywords: number;
  maxKeywords: number;
  minDescWords: number;
  maxDescWords: number;
  silhouetteMode: boolean;
  customPrompt: string;
  transparentBg: boolean;
  singleWordKeywords: boolean;
  prohibitedWords: string;
  showSettings: boolean;
  onMinTitleWordsChange: (value: number) => void;
  onMaxTitleWordsChange: (value: number) => void;
  onMinKeywordsChange: (value: number) => void;
  onMaxKeywordsChange: (value: number) => void;
  onMinDescWordsChange: (value: number) => void;
  onMaxDescWordsChange: (value: number) => void;
  onSilhouetteModeChange: (value: boolean) => void;
  onCustomPromptChange: (value: string) => void;
  onTransparentBgChange: (value: boolean) => void;
  onSingleWordKeywordsChange: (value: boolean) => void;
  onProhibitedWordsChange: (value: string) => void;
  onShowSettingsChange: (value: boolean) => void;
}

// Memoized slider component
const SliderControl = memo(
  ({
    label,
    value,
    min,
    max,
    color,
    onChange,
    bgColor = "#2563eb", // default blue-600
  }: {
    label: string;
    value: number;
    min: number;
    max: number;
    color: string;
    onChange: (value: number) => void;
    bgColor?: string;
  }) => {
    const handleInput = useCallback(
      (e: React.FormEvent<HTMLInputElement>) => {
        onChange(Number((e.target as HTMLInputElement).value));
      },
      [onChange]
    );

    // Calculate percent for fill
    const percent = ((value - min) / (max - min)) * 100;
    // Use a CSS gradient for the fill
    const trackColor =
      color === "blue"
        ? "#2563eb"
        : color === "purple"
        ? "#9333ea"
        : color === "green"
        ? "#22c55e"
        : "#2563eb";

    const bg = `linear-gradient(90deg, ${trackColor} ${percent}%, #e5e7eb ${percent}%)`;

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(Number(e.target.value));
      },
      [onChange]
    );
    return (
      <div className="shadow-sm px-2">
        <div className="flex  justify-between ">
          <Label className="text-sm text-gray-700 dark:text-slate-300 flex items-center g font-medium select-none">
            
            {label}
          </Label>
          <span
            className={`text-xs font-semibold  rounded bg-${color}-100 dark:bg-${color}-900/30 text-${color}-700 dark:text-${color}-400 select-none`}
          >
            {value}
          </span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={handleChange}
          className={`w-full h-1 rounded-full p-0 m-0 appearance-none cursor-pointer accent-${color}-600`}
          style={{ background: bg,  }}
        />
      </div>
    );
  }
);

SliderControl.displayName = "SliderControl";

const SettingsSidebar = memo(
  ({
    sidebarOpen,
    minTitleWords,
    maxTitleWords,
    minKeywords,
    maxKeywords,
    minDescWords,
    maxDescWords,
    silhouetteMode,
    customPrompt,
    transparentBg,
    singleWordKeywords,
    prohibitedWords,
    showSettings,
    onMinTitleWordsChange,
    onMaxTitleWordsChange,
    onMinKeywordsChange,
    onMaxKeywordsChange,
    onMinDescWordsChange,
    onMaxDescWordsChange,
    onSilhouetteModeChange,
    onCustomPromptChange,
    onTransparentBgChange,
    onSingleWordKeywordsChange,
    onProhibitedWordsChange,
    onShowSettingsChange,
  }: SettingsSidebarProps) => {
    return (
      <aside
        className={`${
          sidebarOpen ? "w-full" : "w-0"
        } lg:w-80 bg-white dark:bg-[#282A2C] border-r  dark:border-slate-800 overflow-y-auto transition-all duration-300 flex flex-col shadow-sm custom-scrollbar`}
      >
        <div className="space-y-3 flex-1 px-2 py-1">
          {/* Metadata Customization */}
          <div className="space-y-2 rounded-lg  shadow-sm">
            <div className="flex items-center gap-2 pb-2 border-b dark:border-slate-700">
              <div className="w-6 h-6 rounded-lg  flex items-center justify-center shadow-sm">
                <Sliders className="w-4 h-4 dark:text-white text-black " />
              </div>
              <h3 className="text-md font-semibold text-gray-800 dark:text-slate-200 uppercase tracking-wide">
                Customize Content Params
              </h3>
            </div>

            <SliderControl
              label="Min Title"
              value={minTitleWords}
              min={1}
              max={25}
              color="blue"
              onChange={onMinTitleWordsChange}
            />

            <SliderControl
              label="Max Title"
              value={maxTitleWords}
              min={1}
              max={25}
              color="blue"
              onChange={onMaxTitleWordsChange}
            />

            <SliderControl
              label="Min Keywords"
              value={minKeywords}
              min={1}
              max={50}
              color="blue"
              onChange={onMinKeywordsChange}
            />

            <SliderControl
              label="Max Keywords"
              value={maxKeywords}
              min={1}
              max={50}
              color="blue"
              onChange={onMaxKeywordsChange}
            />

            <SliderControl
              label="Min Desc"
              value={minDescWords}
              min={1}
              max={50}
              color="green"
              onChange={onMinDescWordsChange}
            />

            <SliderControl
              label="Max Desc"
              value={maxDescWords}
              min={1}
              max={50}
              color="green"
              onChange={onMaxDescWordsChange}
            />
          </div>

          {/* Advanced Settings Toggle */}
          <div className="pt-2 border-t border-gray-200 dark:border-slate-700 space-y-2">
            <button
              onClick={() => onShowSettingsChange(!showSettings)}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-gray-800 dark:text-slate-200 uppercase tracking-wide hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all duration-200 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md group"
            >
              <span className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-lg bg-orange-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200">
                  <Settings className="w-3 h-3 text-white" />
                </div>
                Advanced
              </span>
              <div
                className={`transform transition-transform duration-200 ${
                  showSettings ? "rotate-360" : ""
                }`}
              >
                {showSettings ? (
                  <ChevronUp className="w-3.5 h-3.5 text-gray-600 dark:text-slate-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-gray-600 dark:text-slate-400" />
                )}
              </div>
            </button>

            { /* Advanced settings panel with smooth animation */ }
            <div
              style={{
                maxHeight: showSettings ? 600 : 0,
                opacity: showSettings ? 1 : 0,
                overflow: "hidden",
                transition: "max-height 0.3s cubic-bezier(.4,0,.2,1), opacity 0.2s"
              }}
            >
              {showSettings && (
                <div className="space-y-2 p-2 rounded-lg bg-orange-50 dark:bg-[#191919] border border-orange-200 dark:border-slate-700 shadow-sm">
                {/* Silhouette Mode */}
                <div className="flex items-start justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 group">
                  <div className="flex-1 min-w-0">
                    <Label className="text-xs text-gray-800 dark:text-slate-200 cursor-pointer font-semibold block mb-0.5 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors truncate">
                      Silhouette Mode
                    </Label>
                    <p className="text-[9px] text-gray-500 dark:text-slate-500 font-medium truncate">
                      Silhouette images
                    </p>
                  </div>
                  <Switch
                    checked={silhouetteMode}
                    onCheckedChange={onSilhouetteModeChange}
                    className="ml-2 flex-shrink-0"
                  />
                </div>

                {/* Transparent BG */}
                <div className="flex items-start justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 group">
                  <div className="flex-1 min-w-0">
                    <Label className="text-xs text-gray-800 dark:text-slate-200 cursor-pointer font-semibold block mb-0.5 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors truncate">
                      Transparent BG
                    </Label>
                    <p className="text-[9px] text-gray-500 dark:text-slate-500 font-medium truncate">
                      Transparent images
                    </p>
                  </div>
                  <Switch
                    checked={transparentBg}
                    onCheckedChange={onTransparentBgChange}
                    className="ml-2 flex-shrink-0"
                  />
                </div>

                {/* Single Word Keywords */}
                <div className="flex items-start justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 group">
                  <div className="flex-1 min-w-0">
                    <Label className="text-xs text-gray-800 dark:text-slate-200 cursor-pointer font-semibold block mb-0.5 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors truncate">
                      Single Word Keywords
                    </Label>
                    <p className="text-[9px] text-gray-500 dark:text-slate-500 font-medium truncate">
                      One-word keywords only
                    </p>
                  </div>
                  <Switch
                    checked={singleWordKeywords}
                    onCheckedChange={onSingleWordKeywordsChange}
                    className="ml-2 flex-shrink-0"
                  />
                </div>

                {/* Custom Prompt */}
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200">
                  <Label className="text-xs text-gray-800 dark:text-slate-200 font-semibold block mb-1.5">
                    Custom Prompt
                  </Label>
                  <textarea
                    value={customPrompt}
                    onChange={(e) => onCustomPromptChange(e.target.value)}
                    placeholder="Add custom AI instructions..."
                    className="w-full px-2 py-1.5 text-xs bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-400 focus:border-transparent resize-none text-gray-800 dark:text-slate-200 placeholder:text-gray-400 dark:placeholder:text-slate-500"
                    rows={2}
                  />
                </div>

                {/* Prohibited Words */}
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200">
                  <Label className="text-xs text-gray-800 dark:text-slate-200 font-semibold block mb-1.5">
                    Prohibited Words
                  </Label>
                  <input
                    type="text"
                    value={prohibitedWords}
                    onChange={(e) => onProhibitedWordsChange(e.target.value)}
                    placeholder="word1, word2, word3..."
                    className="w-full px-2 py-1.5 text-xs bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-400 focus:border-transparent text-gray-800 dark:text-slate-200 placeholder:text-gray-400 dark:placeholder:text-slate-500"
                  />
                  <p className="text-[9px] text-gray-500 dark:text-slate-500 font-medium mt-1">
                    Comma-separated list of banned words
                  </p>
                </div>
              </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    );
  }
);

SettingsSidebar.displayName = "SettingsSidebar";

export default SettingsSidebar;
