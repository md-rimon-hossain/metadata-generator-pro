"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { FileUpload } from "@/components/file-upload";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useImageProcessing } from "@/hooks/useImageProcessing";
import { useDebounce } from "@/hooks/useDebounce";
import {
  Sparkles,
  Upload,
  Settings,
  Zap,
  Shield,
  CheckCircle2,
  Key,
  Eye,
  EyeOff,
  AlertCircle,
  Download,
  Trash2,
  Moon,
  Sun,
  Menu,
  HelpCircle,
  Target,
  Image as ImageIcon,
  X,
  Rocket,
  BookOpen,
} from "lucide-react";
import {
  adobeStockImageIcon,
  alamyImageIcon,
  depositPhotos,
  dreamsTime,
  freePikIcon,
  generalImageIcon,
  Image123rfIcon,
  shutterStockImageIcon,
  vecteezyIcon,
} from "@/assets/platform-images";

// Lazy load heavy components
const SettingsSidebar = dynamic(() => import("@/components/settings-sidebar"), {
  ssr: false,
  loading: () => (
    <div className="w-80 bg-white dark:bg-slate-900 animate-pulse" />
  ),
});

const MetadataCard = dynamic(() => import("@/components/metadata-card"), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border-2 h-96 bg-gray-100 dark:bg-slate-800 animate-pulse" />
  ),
});

// Platform configuration
const PLATFORMS = [
  { id: "shutterstock", name: "Shutterstock", image: shutterStockImageIcon },
  { id: "adobe", name: "Adobe Stock", image: adobeStockImageIcon },
  { id: "depositphotos", name: "Depositphotos", image: depositPhotos },
  { id: "dreamstime", name: "Dreamstime", image: dreamsTime },
  { id: "alamy", name: "Alamy", image: alamyImageIcon },
  { id: "123rf", name: "123RF", image: Image123rfIcon },
  { id: "freepik", name: "Freepik", image: freePikIcon },
  { id: "vecteezy", name: "Vecteezy", image: vecteezyIcon },
  { id: "general", name: "General", image: generalImageIcon },
];

interface MetadataResult {
  file: string;
  title: string;
  keywords: string[];
  imageUrl?: string;
  description?: string;
  status: "processing" | "ready" | "completed";
  fileSize: string;
}

export default function Home() {
  // Theme & UI State
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showApiModal, setShowApiModal] = useState(false);
  const [showCompletionAlert, setShowCompletionAlert] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [exportFormat, setExportFormat] = useState<string>("");

  // API Key State
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyError, setApiKeyError] = useState("");
  const [apiKeyValidated, setApiKeyValidated] = useState(false);

  // Images & Results
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<Map<string, string>>(
    new Map()
  );
  const [results, setResults] = useState<MetadataResult[]>([]);
  const [selectedPlatform, setSelectedPlatform] =
    useState<string>("shutterstock");

  // Processing Hook
  const { isProcessing, progress, processImages, cancelProcessing } =
    useImageProcessing();

  console.log(isProcessing);

  // Settings State (debounced to prevent excessive re-renders)
  const [minTitleWords, setMinTitleWords] = useState(7);
  const [maxTitleWords, setMaxTitleWords] = useState(15);
  const [minKeywords, setMinKeywords] = useState(35);
  const [maxKeywords, setMaxKeywords] = useState(42);
  const [minDescWords, setMinDescWords] = useState(5);
  const [maxDescWords, setMaxDescWords] = useState(15);
  const [silhouetteMode, setSilhouetteMode] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");
  const [transparentBg, setTransparentBg] = useState(false);
  const [singleWordKeywords, setSingleWordKeywords] = useState(false);
  const [prohibitedWords, setProhibitedWords] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  // Debounced values to reduce re-renders
  const debouncedMinTitle = useDebounce(minTitleWords, 100);
  const debouncedMaxTitle = useDebounce(maxTitleWords, 100);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Memoize completed count
  const completedCount = useMemo(
    () => results.filter((r) => r.status === "completed").length,
    [results]
  );

  // Initialize app
  useEffect(() => {
    const savedApiKey = localStorage.getItem("gemini_api_key");
    const savedTheme = localStorage.getItem("app_theme") as "light" | "dark";
    const welcomeSeen = localStorage.getItem("welcome_seen");

    if (savedApiKey) {
      setApiKey(savedApiKey);
      setApiKeyValidated(true);
    }

    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    } else {
      setTheme("light");
      localStorage.setItem("app_theme", "light");
    }

    if (welcomeSeen) {
      setShowWelcome(false);
    }

    // Initialize audio
    audioRef.current = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBzGH0fPTgjMGHm7A7+OZTA8PVqzn77BdGAg+ltryxnMpBSh+zPLaizsIGGS56+mihA8MUKXh8bllHAU2jdXzzn0vBSV6yvDdlUELElyx6OqnWBIIQJzf87tiIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKPh8bpmHAU2jdXzzn0vBSV6yvDdlUELElyx6OqmWBIIQJvf87xhIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mjhQ4LTqPh8bppGwU2jdX0zXwvBCR6yvDdlEMMElyx6OuoWRIIQJre87xhIQcugsvz0H8yBSJ2x+/blkILFGS36+yhUREMSKDf8rdoHgU1j9X0y3krBCZ9y/PZkzsHGWK46+mjhA4LTqPh8bppGwU1jdT0zXwvBCR6yvDdlUELElyx6OuoWRIIQJvf87xhIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mjhQ4LTqTh8bppGwU2jdX0zXwvBCR6yvDdlUELElyx6OuoWRIIQJvf87xhIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKPh8bppGwU2jdXzzn0vBSV6yvDdlUELElyx6OqnWBIIQJvf87tiIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKXh8bllHAU2jtXzzn0vBSV6yvDdlEMLElyx6OqnWBMIQJve8rpkIAcugcvz0H4yBiJ3yO/blkMLE2O36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKXh8bllHAU2jdXzzn0vBSV6yvDdlUELElyx"
    );
  }, []);

  // Toggle theme
  const toggleTheme = useCallback(() => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("app_theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  }, [theme]);

  // Handle API key changes
  const handleApiKeyChange = useCallback((value: string) => {
    setApiKey(value);
    setApiKeyError("");

    if (value.trim().length >= 20) {
      setApiKeyValidated(true);
      localStorage.setItem("gemini_api_key", value.trim());
    } else {
      setApiKeyValidated(false);
    }
  }, []);

  // Handle image selection
  const handleImagesSelected = useCallback((files: File[]) => {
    setImages(files);
    const urlMap = new Map<string, string>();
    const newResults: MetadataResult[] = [];

    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      urlMap.set(file.name, url);
      newResults.push({
        file: file.name,
        title: "",
        keywords: [],
        imageUrl: url,
        description: "",
        status: "processing",
        fileSize: `${(file.size / 1024).toFixed(2)} KB`,
      });
    });

    setImagePreviewUrls(urlMap);
    setResults(newResults);
  }, []);

  // Clear images
  const clearImages = useCallback(() => {
    imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    setImages([]);
    setImagePreviewUrls(new Map());
    setResults([]);
  }, [imagePreviewUrls]);

  // Handle processing
  const handleProcessImages = useCallback(async () => {
    if (images.length === 0 || !apiKey.trim()) {
      setApiKeyError("Please enter your Gemini API key to continue");
      return;
    }

    await processImages(images, apiKey, {
      platform: selectedPlatform,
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
      onProgressUpdate: (prog) => {
        // Progress is handled by the hook
      },
      onBatchComplete: (batchResults) => {
        setResults((prev) =>
          prev.map((result) => {
            const matchedResult = batchResults.find(
              (r: any) => r.fileName === result.file
            );
            if (matchedResult) {
              return {
                ...result,
                title: matchedResult.title,
                keywords: matchedResult.keywords,
                description: matchedResult.description || "",
                status: "completed" as const,
              };
            }
            return result;
          })
        );
      },
      onError: (error) => {
        setApiKeyError(error);
      },
    });

    // Show completion alert
    setShowCompletionAlert(true);
    if (audioRef.current) {
      audioRef.current.play().catch(console.error);
    }
    setTimeout(() => setShowCompletionAlert(false), 5000);
  }, [
    images,
    apiKey,
    selectedPlatform,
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
    processImages,
  ]);

  // Export CSV
  const exportCSV = useCallback(() => {
    if (results.length === 0) return;
    const headers = ["File Name", "Title", "Keywords"];
    const rows = results
      .filter((r) => r.status === "completed")
      .map((r) => {
        const fileName =
          exportFormat === "eps"
            ? r.file.replace(/\.(jpg|jpeg|png|webp)$/i, ".eps")
            : r.file;
        return [`"${fileName}"`, `"${r.title}"`, `"${r.keywords.join(", ")}"`];
      });
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `metadata-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [results, exportFormat]);

  // Copy to clipboard
  const copyToClipboard = useCallback((text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  }, []);

  // Remove result
  const removeResult = useCallback((index: number) => {
    setResults((prev) => {
      const result = prev[index];
      if (result.imageUrl) {
        URL.revokeObjectURL(result.imageUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-gray-900 dark:text-white transition-all duration-500">
      {/* Completion Alert */}
      {showCompletionAlert && (
        <div className="fixed top-20 right-6 z-50 animate-in slide-in-from-right duration-300">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border border-green-400/20">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-sm">Processing Complete!</p>
              <p className="text-xs opacity-90">
                {completedCount} images ready for download
              </p>
            </div>
          </div>
        </div>
      )}

      {/* API Modal - Unchanged for brevity */}
      {showApiModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-slate-700">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-5 text-white rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
                    <Key className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">API Configuration</h2>
                    <p className="text-xs text-blue-100">
                      Configure your Google Gemini API key
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowApiModal(false)}
                  className="w-8 h-8 hover:bg-white/20 rounded-lg transition flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {apiKeyValidated && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800/40">
                  <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-green-700 dark:text-green-400">
                      API Key Active
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-500">
                      Your API key is validated and ready to use
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-sm font-bold text-gray-800 dark:text-slate-200 flex items-center gap-2">
                  <Key className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Google Gemini API Key
                </Label>
                <div className="relative">
                  <Input
                    type={showApiKey ? "text" : "password"}
                    placeholder="Enter your Gemini API key"
                    value={apiKey}
                    onChange={(e) => handleApiKeyChange(e.target.value)}
                    className="h-12 pl-4 pr-12 bg-white dark:bg-slate-900/90 border-2 border-gray-300 dark:border-slate-600 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
                  >
                    {showApiKey ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {apiKeyError && (
                  <div className="p-3 rounded-xl bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/25 dark:to-orange-900/25 border-2 border-red-200 dark:border-red-800/40">
                    <p className="text-xs text-red-700 dark:text-red-400 flex items-center gap-2 font-semibold">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {apiKeyError}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/30">
                <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                  <strong className="font-bold">Need an API key?</strong> Click
                  the button below to get a free Google Gemini API key.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() =>
                    window.open(
                      "https://aistudio.google.com/app/apikey",
                      "_blank"
                    )
                  }
                  variant="outline"
                  className="flex-1 h-11"
                >
                  <Key className="w-4 h-4 mr-2" />
                  Get API Key
                </Button>
                <Button
                  onClick={() => setShowApiModal(false)}
                  className="flex-1 h-11 bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  Done
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-slate-800 shadow-lg">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                  AI Metadata Pro
                </h1>
                <p className="text-[10px] text-gray-500 dark:text-slate-500 font-medium">
                  Professional Metadata Generator
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {images.length > 0 && (
              <Badge className="gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                <ImageIcon className="w-3.5 h-3.5" />
                <span className="font-bold">{images.length}</span>
              </Badge>
            )}
            {completedCount > 0 && (
              <Badge className="gap-1.5 px-3 py-1.5 bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-600 dark:text-green-400 border border-green-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="font-bold">{completedCount}</span>
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowApiModal(true)}
              className="text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 relative"
            >
              <Settings className="w-4 h-4" />
              {apiKeyValidated && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="text-gray-600 dark:text-slate-400"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <SettingsSidebar
          sidebarOpen={sidebarOpen}
          minTitleWords={minTitleWords}
          maxTitleWords={maxTitleWords}
          minKeywords={minKeywords}
          maxKeywords={maxKeywords}
          minDescWords={minDescWords}
          maxDescWords={maxDescWords}
          silhouetteMode={silhouetteMode}
          customPrompt={customPrompt}
          transparentBg={transparentBg}
          singleWordKeywords={singleWordKeywords}
          prohibitedWords={prohibitedWords}
          showSettings={showSettings}
          onMinTitleWordsChange={setMinTitleWords}
          onMaxTitleWordsChange={setMaxTitleWords}
          onMinKeywordsChange={setMinKeywords}
          onMaxKeywordsChange={setMaxKeywords}
          onMinDescWordsChange={setMinDescWords}
          onMaxDescWordsChange={setMaxDescWords}
          onSilhouetteModeChange={setSilhouetteMode}
          onCustomPromptChange={setCustomPrompt}
          onTransparentBgChange={setTransparentBg}
          onSingleWordKeywordsChange={setSingleWordKeywords}
          onProhibitedWordsChange={setProhibitedWords}
          onShowSettingsChange={setShowSettings}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
          <div className="p-8 space-y-8">
            {/* Platforms */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                  <Target className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-sm font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">
                  Select Target Platform
                </h2>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                {PLATFORMS.map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => setSelectedPlatform(platform.id)}
                    className={`flex flex-col items-center gap-2 rounded-xl p-3 transition-all duration-300 border-2 ${
                      selectedPlatform === platform.id
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-600/10 scale-105 shadow-lg"
                        : "border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-gray-400"
                    }`}
                  >
                    <div className="w-20 h-20 flex items-center justify-center">
                      <Image
                        src={platform.image}
                        alt={platform.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        selectedPlatform === platform.id
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-gray-700 dark:text-slate-300"
                      }`}
                    >
                      {platform.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Upload or Results */}
            {images.length === 0 ? (
              <div className="w-[700px] mx-auto border-2 border-dashed border-blue-300 dark:border-blue-800/50 rounded-2xl p-12 bg-gradient-to-br from-blue-50/50 to-purple-50/30 dark:from-blue-950/20 dark:to-purple-950/10">
                <div className="text-center space-y-6">
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
                    <Upload className="w-10 h-10 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                      Upload Your Images
                    </h3>
                    <p className="text-gray-600 dark:text-slate-400 text-base font-medium">
                      Drag and drop up to 40 images or click to browse
                    </p>
                  </div>

                  <FileUpload
                    onFilesSelected={handleImagesSelected}
                    maxFiles={40}
                  />

                  <div className="flex items-center gap-3 justify-center p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/10 border border-green-200 dark:border-green-800/30">
                    <Zap className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <p className="text-sm font-bold text-green-700 dark:text-green-300">
                      Batch Process Unlimited Images Instantly
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Process Button */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleProcessImages}
                    disabled={
                      isProcessing ||
                      !apiKey.trim() ||
                      completedCount === images.length
                    }
                    className="flex-1 h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-base shadow-xl disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Processing {Math.round(progress)}%...
                      </>
                    ) : completedCount === images.length &&
                      images.length > 0 ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 mr-2" />
                        All {images.length} Images Completed
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Generate Metadata for {images.length} Images
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={clearImages}
                    variant="outline"
                    className="border-red-300 text-red-600 hover:bg-red-50 h-14 px-4"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>

                {/* Progress */}
                {isProcessing && (
                  <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/10 border border-blue-200 dark:border-blue-800/30">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        AI Processing In Progress
                      </p>
                      <p className="text-sm font-bold text-blue-600 dark:text-blue-400">
                        {Math.round(progress)}%
                      </p>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-300 rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Results Grid */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/10 border border-blue-200 dark:border-blue-800/30">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white">
                          Generated Metadata
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-slate-400">
                          {completedCount} of {results.length} completed
                        </p>
                      </div>
                    </div>
                    {results.length > 0 && (
                      <div className="flex gap-2 items-center">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700">
                          <Label className="text-xs text-gray-700 dark:text-slate-300 font-semibold">
                            EPS Format
                          </Label>
                          <button
                            onClick={() =>
                              setExportFormat(
                                exportFormat === "eps" ? "" : "eps"
                              )
                            }
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all ${
                              exportFormat === "eps"
                                ? "bg-gradient-to-r from-blue-500 to-purple-500"
                                : "bg-gray-300 dark:bg-slate-700"
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition-transform ${
                                exportFormat === "eps"
                                  ? "translate-x-5"
                                  : "translate-x-0.5"
                              }`}
                            />
                          </button>
                        </div>
                        <Button
                          onClick={exportCSV}
                          disabled={completedCount === 0}
                          size="sm"
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white h-10 px-4 font-bold shadow-lg disabled:opacity-50"
                        >
                          <Download className="w-4 h-4 mr-1.5" />
                          Download CSV ({completedCount})
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.map((result, index) => (
                      <MetadataCard
                        key={`${result.file}-${index}`}
                        result={result}
                        index={index}
                        isProcessing={isProcessing}
                        copiedIndex={copiedIndex}
                        onCopy={copyToClipboard}
                        onRemove={removeResult}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
