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
  Loader2,
} from "lucide-react";
import { ApiKeyDialog } from "@/components/api-key-dialog";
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
    <div className="w-80 bg-white dark:bg-[#282A2C] animate-pulse" />
  ),
});

const MetadataCard = dynamic(() => import("@/components/metadata-card"), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border-2 h-96 bg-gray-100 dark:bg-[#282A2C] animate-pulse" />
  ),
});

// Platform configuration
const PLATFORMS = [
  { id: "general", name: "General", image: generalImageIcon },
  { id: "adobe", name: "Adobe Stock", image: adobeStockImageIcon },
  { id: "shutterstock", name: "Shutterstock", image: shutterStockImageIcon },
  { id: "depositphotos", name: "Depositphotos", image: depositPhotos },
  { id: "dreamstime", name: "Dreamstime", image: dreamsTime },
  { id: "alamy", name: "Alamy", image: alamyImageIcon },
  { id: "123rf", name: "123RF", image: Image123rfIcon },
  { id: "freepik", name: "Freepik", image: freePikIcon },
  { id: "vecteezy", name: "Vecteezy", image: vecteezyIcon },
];

interface MetadataResult {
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
  const [apiKeyValidated, setApiKeyValidated] = useState(false);
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  const [apiKeyError, setApiKeyError] = useState("");
  const [apiKeyChecked, setApiKeyChecked] = useState(false);
  const [apiKeySkipped, setApiKeySkipped] = useState(false);

  // Images & Results
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<Map<string, string>>(
    new Map()
  );
  const [results, setResults] = useState<MetadataResult[]>([]);
  // Multi-platform selection
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    "adobe",
  ]);

  // Processing Hook
  const { isProcessing, progress, processImages, cancelProcessing } =
    useImageProcessing();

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

    if (savedApiKey && savedApiKey.length > 20) {
      setApiKey(savedApiKey);
      setApiKeyValidated(true);
      setShowApiKeyDialog(false);
    } else if (!apiKeySkipped) {
      setShowApiKeyDialog(true);
    }
    setApiKeyChecked(true);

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
  }, [apiKeySkipped]);

  // Toggle theme
  const toggleTheme = useCallback(() => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("app_theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  }, [theme]);

  // Handle API key dialog result
  const handleValidApiKey = useCallback((key: string) => {
    setApiKey(key);
    setApiKeyValidated(true);
    setShowApiKeyDialog(false);
    setApiKeyError("");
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
      platform: selectedPlatforms,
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
                category: matchedResult.category || "",
                prompt: matchedResult.prompt || "",
                baseModel: matchedResult.baseModel || "leonardo",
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
    selectedPlatforms,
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
  // Multi-platform CSV export
  const exportAllCSVs = useCallback(() => {
    if (results.length === 0) return;

    selectedPlatforms.forEach((platform) => {
      let csv = "";
      let headers: any = [];
      let rows: any = [];
      if (["adobe", "shutterstock"].includes(platform)) {
        headers = ['"Filename"', '"Title"', '"Keywords"'];
        rows = results
          .filter((r) => r.status === "completed")
          .map((r) => {
            const fileName =
              exportFormat === "eps"
                ? r.file.replace(/\.(jpg|jpeg|png|webp)$/i, ".eps")
                : r.file;
            console.log(fileName);
            return [
              `"${fileName}"`,
              `"${r.title}"`,
              `"${r.keywords.join(",")}"`,
            ];
          });
      } else if (
        [
          "general",
          "123rf",
          "alamy",
          "depositphotos",
          "dreamstime",
          "vecteezy",
        ].includes(platform)
      ) {
        headers = ['"Filename"', '"Title"', '"Description"', '"Keywords"'];
        rows = results
          .filter((r) => r.status === "completed")
          .map((r) => {
            const fileName =
              exportFormat === "eps"
                ? r.file.replace(/\.(jpg|jpeg|png|webp)$/i, ".eps")
                : r.file;
            return [
              `"${fileName}"`,
              `"${r.title}"`,
              `"${r.description || ""}"`,
              `"${r.keywords.join(",")}"`,
            ];
          });
      } else if (platform === "freepik") {
        headers = [
          '"File name"',
          '"Title"',
          '"Keywords"',
          '"Prompt"',
          '"Base-Model"',
        ];
        rows = results
          .filter((r) => r.status === "completed")
          .map((r) => {
            const fileName =
              exportFormat === "eps"
                ? r.file.replace(/\.(jpg|jpeg|png|webp)$/i, ".eps")
                : r.file;
            return [
              `"${fileName}"`,
              `"${r.title}"`,
              `"${r.keywords.join(",")}"`,
              `"${r.prompt || ""}"`,
              `"${r.baseModel || "leonardo"}"`,
            ];
          });
        csv = [
          headers.join(";"),
          ...rows.map((row: any) => row.join(";")),
        ].join("\n");
      }
      if (!csv) {
        csv = [
          headers.join(","),
          ...rows.map((row: any) => row.join(",")),
        ].join("\n");
      }
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `metadata-${platform}-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }, [results, selectedPlatforms, exportFormat]);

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

  const BATCH_SIZE = 10; // Number of images per batch
  const totalBatches = Math.ceil(images.length / BATCH_SIZE);
  const currentBatch = Math.ceil(completedCount / BATCH_SIZE);

  if (!apiKeyChecked) return null;

  return (
    <>
      {/* API Key Dialog (blocks app until valid) */}
      <ApiKeyDialog
        open={(showApiKeyDialog || !apiKeyValidated) && !apiKeySkipped}
        onOpenChange={(open) => setShowApiKeyDialog(open)}
        onValidApiKey={handleValidApiKey}
        initialApiKey={apiKey}
        onSkip={() => setApiKeySkipped(true)}
      />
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

        {/* API Modal removed: replaced by ApiKeyDialog */}

        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#282A2C] backdrop-blur-xl border-b border-gray-200 dark:border-slate-800">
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
                    Meta Boost AI
                  </h1>
                  <p className="text-[10px] text-gray-500 dark:text-slate-500 font-medium">
                    Professional Metadata Generator
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* API Key status pill */}
              <button
                onClick={() => {
                  setApiKeySkipped(false);
                  setShowApiKeyDialog(true);
                }}
                title={
                  apiKeyValidated
                    ? "API key configured — using our best model for higher-quality metadata. Click to update."
                    : "No API key found — required to generate metadata. Click to add."
                }
                aria-label={apiKeyValidated ? "API key set" : "Enter API key"}
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  apiKeyValidated
                    ? "bg-green-50 text-green-800 border-green-200 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-200"
                    : "bg-red-50 text-red-800 border-red-200 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-200"
                }`}
              >
                <Key
                  className={`w-4 h-4 ${
                    apiKeyValidated ? "text-green-600" : "text-red-600"
                  }`}
                />
                <span>
                  {apiKeyValidated ? "Your are All set" : "Add API Key"}
                </span>
              </button>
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
          <main className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-[#191919] dark:via-[#191919] dark:to-[#191919]">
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
                      onClick={() =>
                        setSelectedPlatforms((prev) =>
                          prev.includes(platform.id)
                            ? prev.filter((id) => id !== platform.id)
                            : [...prev, platform.id]
                        )
                      }
                      className={`flex items-center gap-2 rounded-xl p-2 transition-all duration-300 border-2 ${
                        selectedPlatforms.includes(platform.id)
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-600/10 scale-105 shadow-lg"
                          : "border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-gray-400"
                      }`}
                    >
                      <div className="w-[30px] h-[30px] flex items-center justify-center">
                        <Image
                          src={platform.image}
                          alt={platform.name}
                          width={80}
                          height={80}
                          className=" object-contain"
                          loading="lazy"
                        />
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          selectedPlatforms.includes(platform.id)
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-gray-700 dark:text-slate-300"
                        }`}
                      >
                        {platform.name}
                      </span>
                      {selectedPlatforms.includes(platform.id) && (
                        <CheckCircle2 className="w-4 h-4 text-blue-500 ml-1" />
                      )}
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
                  {/* Compact Progress & Batch Info */}

                  <div className="pb-4  mx-auto  space-y-4">
                    <div className="flex w-full justify-between items-center gap-4 flex-wrap">
                      <div className="flex-1"></div>
                      <button
                        onClick={handleProcessImages}
                        disabled={
                          isProcessing ||
                          !apiKey.trim() ||
                          images.length === 0 ||
                          completedCount === images.length
                        }
                        className="flex-1 flex items-center justify-center h-10 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-base shadow-xl rounded-full disabled:opacity-50  gap-2 h"
                      >
                        {isProcessing ? (
                          <>
                            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Processing {Math.round(progress)}%...
                          </>
                        ) : completedCount === images.length &&
                          images.length > 0 ? (
                          <>
                            <CheckCircle2 className="w-5 h-5" />
                            All {completedCount} Images Metadata Generated
                          </>
                        ) : (
                          <>
                            <Zap className="w-5 h-5" />
                            Ready to process {images.length} Images
                          </>
                        )}
                      </button>
                      {/* Processing reassurance banner */}
                      {isProcessing && (
                        <div className="absolute left-1/2 transform -translate-x-1/2 top-0 z-40">
                          <div className="max-w-3xl w-[720px] bg-[#282A2C]   border border-blue-200 dark:border-slate-700 rounded-xl shadow-2xl p-4 flex items-center gap-4">
                            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white">
                              <Loader2 className="w-5 h-5 animate-spin" />
                            </div>
                            <div className="flex-1">
                              <p className="font-bold text-md text-white dark:text-white">
                                Crafting premium metadata — sit back, we got
                                this.
                              </p>
                              <p className="text-xs border border-white/30 p-2 rounded-xl dark:bg-[#303030] text-white dark:text-slate-300 mt-1">
                                We re using our best model to deliver
                                higher-quality titles & keywords than other
                                generators. It may take slightly longer than the
                                ETA, but the output is tuned for stock
                                platforms. ETA:{" "}
                                <span className="font-semibold">
                                  {Math.max(
                                    0,
                                    (images.length - completedCount) * 2
                                  )}
                                  s
                                </span>
                              </p>
                              <p className="text-[11px] text-gray-200 dark:text-slate-400 mt-2">
                                Pro tip: silhouette mode and custom prompts make
                                results even better.
                              </p>
                            </div>
                            <div className="flex-shrink-0 text-sm text-gray-700 dark:text-slate-300">
                              <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-800/30 dark:text-blue-200">
                                Premium Mode
                              </Badge>
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="flex-1 flex justify-end gap-3">
                        {images.length > 0 && (
                          <Badge className="gap-1.5 px-3 h-10 bg-blue-400 border text-white border-blue-500/30">
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span className="font-bold">
                              {images.length} Selected Images
                            </span>
                          </Badge>
                        )}
                        {completedCount > 0 && (
                          <Badge className="gap-1.5 px-3 h-10 bg-green-500 text-white border border-green-500/30">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span className="font-bold">
                              {completedCount} images completed
                            </span>
                          </Badge>
                        )}
                      </div>
                    </div>

                    {isProcessing && (
                      <div className="relative flex items-center w-full h-6 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-300 rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-xs">
                          {Math.round(progress)}%
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <div className="flex gap-3 text-sm font-semibold text-gray-800 dark:text-slate-200">
                        <button className="h-10 px-4 border border-white/30 rounded-4xl ">
                          Batch:{" "}
                          <span className="text-blue-600 dark:text-blue-400">
                            {currentBatch}/{totalBatches}
                          </span>
                        </button>
                        <button className="h-10 border border-white/30 rounded-4xl px-4 ">
                          Images:{" "}
                          <span className="text-green-600 dark:text-green-400">
                            {completedCount}/{images.length}
                          </span>
                        </button>
                        <button className="h-10 border border-white/30 rounded-4xl px-4 ">
                          Remaining images:{" "}
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {images.length - completedCount}
                          </span>
                        </button>
                        <button className="h-10 border border-white/30 rounded-4xl px-4 ">
                          Estimated Time:{" "}
                          <span className="text-green-600 dark:text-green-400">
                            {Math.max(0, (images.length - completedCount) * 2)}s
                          </span>
                        </button>
                      </div>

                      <div className="flex gap-2 items-center">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700">
                          <Label className="text-xs text-gray-700 dark:text-slate-300 font-semibold">
                            EPS Format
                          </Label>
                          <button
                            onClick={() =>
                              setExportFormat((prev) =>
                                prev === "eps" ? "" : "eps"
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
                          onClick={exportAllCSVs}
                          disabled={completedCount === 0}
                          size="sm"
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white h-10 px-4 font-bold shadow-lg disabled:opacity-50"
                        >
                          <Download className="w-4 h-4 mr-1.5" />
                          Download CSVs ({selectedPlatforms.length})
                          {selectedPlatforms.length > 1 && (
                            <span className="ml-1 text-xs font-normal">
                              (Multi-Platform)
                            </span>
                          )}
                          {selectedPlatforms.length === 0 && (
                            <span className="ml-1 text-xs font-normal">
                              (No Platform Selected)
                            </span>
                          )}
                        </Button>
                        <Button
                          onClick={clearImages}
                          variant="outline"
                          className="!bg-[#EE636D] h-10  px-4"
                        >
                          All CLEAR <Trash2 className="w-4 h-4 text-white" />{" "}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Results Grid */}
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                      {results.map((result, index) => (
                        <MetadataCard
                          key={`${result.file}-${index}`}
                          result={result}
                          index={index}
                          isProcessing={isProcessing}
                          copiedIndex={copiedIndex}
                          onCopy={copyToClipboard}
                          onRemove={removeResult}
                          onUpdate={(i, updated) => {
                            setResults((prev) =>
                              prev.map((result, idx) =>
                                idx === i
                                  ? {
                                      ...result,
                                      title: updated.title ?? result.title,
                                      keywords:
                                        updated.keywords ?? result.keywords,
                                      description:
                                        updated.description ??
                                        result.description,
                                      prompt: updated.prompt ?? result.prompt,
                                      category:
                                        updated.category ?? result.category,
                                    }
                                  : result
                              )
                            );
                          }}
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
    </>
  );
}
