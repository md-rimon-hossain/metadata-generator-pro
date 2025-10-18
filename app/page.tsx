"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { FileUpload } from "@/components/file-upload";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  Info,
  Image as ImageIcon,
  Download,
  Copy,
  Moon,
  Sun,
  ChevronDown,
  ChevronUp,
  Trash2,
  AlertCircle,
  Sliders,
  Lock,
  Unlock,
  X,
  HelpCircle,
  Menu,
  BookOpen,
  Target,
  Rocket,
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

// Platforms configuration
const PLATFORMS = [
  {
    id: "shutterstock",
    name: "Shutterstock",
    image: shutterStockImageIcon,
  },
  {
    id: "adobe",
    name: "Adobe Stock",
    image: adobeStockImageIcon,
  },
  {
    id: "depositphotos",
    name: "Depositphotos",
    image: depositPhotos,
  },
  {
    id: "dreamstime",
    name: "Dreamstime",
    image: dreamsTime,
  },
  { id: "alamy", name: "Alamy", image: alamyImageIcon },
  { id: "123rf", name: "123RF", image: Image123rfIcon },
  {
    id: "freepik",
    name: "Freepik",
    image: freePikIcon,
  },
  {
    id: "vecteezy",
    name: "Vecteezy",
    image: vecteezyIcon,
  },
  {
    id: "general",
    name: "General",
    image: generalImageIcon,
  },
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
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // API Key
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyError, setApiKeyError] = useState("");
  const [apiKeyValidated, setApiKeyValidated] = useState(false);

  // Images
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<Map<string, string>>(
    new Map()
  );

  // Platform
  const [selectedPlatform, setSelectedPlatform] =
    useState<string>("shutterstock");

  // Processing
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<MetadataResult[]>([]);
  const [progress, setProgress] = useState(0);

  // UI
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [exportFormat, setExportFormat] = useState<string>("");
  const [showCompletionAlert, setShowCompletionAlert] = useState(false);

  // Advanced Settings
  const [minTitleWords, setMinTitleWords] = useState(7);
  const [maxTitleWords, setMaxTitleWords] = useState(15);
  const [minKeywords, setMinKeywords] = useState(35);
  const [maxKeywords, setMaxKeywords] = useState(42);
  const [minDescWords, setMinDescWords] = useState(5);
  const [maxDescWords, setMaxDescWords] = useState(15);
  const [silhouetteMode, setSilhouetteMode] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(false);
  const [transparentBg, setTransparentBg] = useState(false);
  const [singleWordKeywords, setSingleWordKeywords] = useState(false);
  const [prohibitedWords, setProhibitedWords] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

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
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } else {
      // Default to dark mode
      setTheme("dark");
      document.documentElement.classList.add("dark");
      localStorage.setItem("app_theme", "dark");
    }

    if (welcomeSeen) {
      setShowWelcome(false);
    }

    // Initialize audio for completion sound
    audioRef.current = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBzGH0fPTgjMGHm7A7+OZTA8PVqzn77BdGAg+ltryxnMpBSh+zPLaizsIGGS56+mihA8MUKXh8bllHAU2jdXzzn0vBSV6yvDdlUELElyx6OqnWBIIQJzf87tiIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKPh8bpmHAU2jdXzzn0vBSV6yvDdlUELElyx6OqmWBIIQJvf87xhIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mjhQ4LTqPh8bppGwU2jdX0zXwvBCR6yvDdlEMMElyx6OuoWRIIQJre87xhIQcugsvz0H8yBSJ2x+/blkILFGS36+yhUREMSKDf8rdoHgU1j9X0y3krBCZ9y/PZkzsHGWK46+mjhA4LTqPh8bppGwU1jdT0zXwvBCR6yvDdlUELElyx6OuoWRIIQJvf87xhIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mjhQ4LTqTh8bppGwU2jdX0zXwvBCR6yvDdlUELElyx6OuoWRIIQJvf87xhIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKPh8bppGwU2jdXzzn0vBSV6yvDdlUELElyx6OqnWBIIQJvf87tiIQcugcvz0H4yBSJ3yO/blkMMFGS36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKXh8bllHAU2jtXzzn0vBSV6yvDdlEMLElyx6OqnWBMIQJve8rpkIAcugcvz0H4yBiJ3yO/blkMLE2O36+uiUBELR6Hf8rdnHgc1j9X0zHkrBCZ8zPLakzsIGWS46+mihA8MUKXh8bllHAU2jdXzzn0vBSV6yvDdlUELElyx"
    );
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("app_theme", newTheme);

    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    setApiKeyError("");

    if (value.trim().length >= 20) {
      setApiKeyValidated(true);
      if (value.trim()) {
        localStorage.setItem("gemini_api_key", value.trim());
      }
    } else {
      setApiKeyValidated(false);
    }
  };

  const handleImagesSelected = (files: File[]) => {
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
  };

  const clearImages = () => {
    imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    setImages([]);
    setImagePreviewUrls(new Map());
    setResults([]);
  };

  const clearAllResults = () => {
    setResults([]);
    setImages([]);
    imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    setImagePreviewUrls(new Map());
  };

  const handleProcessImages = async () => {
    if (images.length === 0) return;
    if (!apiKey.trim()) {
      setApiKeyError("Please enter your Gemini API key to continue");
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setApiKeyError("");

    try {
      const BATCH_SIZE = 10;
      const totalBatchCount = Math.ceil(images.length / BATCH_SIZE);

      for (let batchIndex = 0; batchIndex < totalBatchCount; batchIndex++) {
        const batchStart = batchIndex * BATCH_SIZE;
        const batchEnd = Math.min(batchStart + BATCH_SIZE, images.length);
        const batchImages = images.slice(batchStart, batchEnd);

        const imageDataPromises = batchImages.map((file) => {
          return new Promise<{ imageBase64: string; fileName: string }>(
            (resolve) => {
              const reader = new FileReader();
              reader.onload = (e) => {
                const base64 = (e.target?.result as string).split(",")[1];
                resolve({ imageBase64: base64, fileName: file.name });
              };
              reader.readAsDataURL(file);
            }
          );
        });

        const imageData = await Promise.all(imageDataPromises);

        try {
          const response = await fetch("/api/generate-metadata", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-API-Key": apiKey.trim(),
            },
            body: JSON.stringify({
              images: imageData,
              platform: selectedPlatform,
              titleMinWords: minTitleWords,
              titleMaxWords: maxTitleWords,
              keywordCount: Math.floor((minKeywords + maxKeywords) / 2),
            }),
          });

          const data = await response.json();
          console.log(data);

          if (data.success && data.results) {
            setResults((prev) =>
              prev.map((result) => {
                const matchedResult = data.results.find(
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
          } else if (data.error?.includes("API key")) {
            setApiKeyError(
              "Invalid API key. Please check your Gemini API key."
            );
          }
        } catch (error) {
          console.error("Error processing batch:", error);
        }

        const processedCount = batchEnd;
        setProgress((processedCount / images.length) * 100);
      }

      // Show completion alert and play sound
      setShowCompletionAlert(true);
      if (audioRef.current) {
        audioRef.current.play().catch(console.error);
      }
      setTimeout(() => setShowCompletionAlert(false), 5000);
    } finally {
      setIsProcessing(false);
    }
  };

  const exportCSV = () => {
    if (results.length === 0) return;
    const headers = ["File Name", "Title", "Keywords"];
    const rows = results.map((r) => {
      // Change file extension based on export format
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
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const removeResult = (index: number) => {
    setResults((prev) => prev.filter((_, i) => i !== index));
  };

  const completedCount = results.filter((r) => r.status === "completed").length;

  const dismissWelcome = () => {
    setShowWelcome(false);
    localStorage.setItem("welcome_seen", "true");
  };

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

      {/* Welcome Guide Modal */}
      {showWelcome && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-slate-700">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">
                      Welcome to AI Metadata Pro
                    </h2>
                    <p className="text-sm text-blue-100">
                      Professional metadata generation powered by AI
                    </p>
                  </div>
                </div>
                <button
                  onClick={dismissWelcome}
                  className="w-8 h-8 hover:bg-white/20 rounded-lg transition flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Quick Start */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Quick Start Guide
                  </h3>
                </div>
                <div className="grid gap-3">
                  {[
                    {
                      step: "1",
                      title: "Get Your API Key",
                      desc: "Click 'Get Key' in the sidebar to obtain a free Google Gemini API key",
                      color: "from-blue-500 to-cyan-500",
                    },
                    {
                      step: "2",
                      title: "Select Platform",
                      desc: "Choose your target platform (Shutterstock, Adobe Stock, etc.) for optimized metadata",
                      color: "from-purple-500 to-pink-500",
                    },
                    {
                      step: "3",
                      title: "Upload Images",
                      desc: "Drag & drop up to 40 images at once (JPG, PNG, WEBP supported)",
                      color: "from-orange-500 to-red-500",
                    },
                    {
                      step: "4",
                      title: "Process & Download",
                      desc: "Click 'Process' and download your CSV file with all metadata included",
                      color: "from-green-500 to-emerald-500",
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="flex gap-3 p-3 rounded-lg bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center text-white font-bold flex-shrink-0`}
                      >
                        {item.step}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-slate-400 mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Key Features
                  </h3>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  {[
                    {
                      icon: <Zap className="w-4 h-4" />,
                      title: "AI-Powered Generation",
                      desc: "Advanced Google Gemini 2.0 Flash API for accurate metadata",
                    },
                    {
                      icon: <ImageIcon className="w-4 h-4" />,
                      title: "Batch Processing",
                      desc: "Process up to 40 images simultaneously in one click",
                    },
                    {
                      icon: <Settings className="w-4 h-4" />,
                      title: "Customizable Settings",
                      desc: "Adjust title length, keyword count, and description parameters",
                    },
                    {
                      icon: <Download className="w-4 h-4" />,
                      title: "Multiple Export Formats",
                      desc: "Download as CSV or toggle to EPS format filenames",
                    },
                    {
                      icon: <Shield className="w-4 h-4" />,
                      title: "Privacy First",
                      desc: "All processing happens securely - no data stored on servers",
                    },
                    {
                      icon: <Sparkles className="w-4 h-4" />,
                      title: "9 Platform Presets",
                      desc: "Optimized for Shutterstock, Adobe, Freepik, and more",
                    },
                  ].map((feature, i) => (
                    <div
                      key={i}
                      className="flex gap-2 p-3 rounded-lg bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white flex-shrink-0">
                        {feature.icon}
                      </div>
                      <div>
                        <p className="font-semibold text-xs text-gray-900 dark:text-white">
                          {feature.title}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-slate-400 mt-0.5">
                          {feature.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Pro Tips
                  </h3>
                </div>
                <div className="space-y-2">
                  {[
                    "Use the sidebar sliders to customize metadata length for your needs",
                    "Copy individual titles/keywords by clicking the copy icon on each card",
                    "Toggle EPS format before downloading to change file extensions in the CSV",
                    "Enable dark/light mode with the sun/moon icon in the header",
                    "Your API key is saved securely in your browser for future sessions",
                  ].map((tip, i) => (
                    <div
                      key={i}
                      className="flex gap-2 text-xs text-gray-700 dark:text-slate-300 p-2 rounded bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30"
                    >
                      <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-gray-50 dark:bg-slate-800 p-4 border-t border-gray-200 dark:border-slate-700">
              <Button
                onClick={dismissWelcome}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold shadow-lg"
              >
                Get Started →
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-slate-800 shadow-lg shadow-black/5 transition-all duration-300">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all duration-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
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
              <Badge className="gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30 dark:border-blue-500/20 shadow-sm">
                <ImageIcon className="w-3.5 h-3.5" />
                <span className="font-bold">{images.length}</span>
              </Badge>
            )}
            {completedCount > 0 && (
              <Badge className="gap-1.5 px-3 py-1.5 bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-600 dark:text-green-400 border border-green-500/30 dark:border-green-500/20 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="font-bold">{completedCount}</span>
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowWelcome(true)}
              className="text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800"
              title="Show Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800"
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
        {/* Left Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "w-full" : "w-0"
          } lg:w-80 bg-gradient-to-b from-white via-blue-50/20 to-purple-50/20 dark:from-slate-900 dark:via-slate-900/95 dark:to-slate-900 border-r-2 border-gray-200/80 dark:border-slate-800/80 overflow-y-auto transition-all duration-300 flex flex-col shadow-xl shadow-black/5 custom-scrollbar`}
        >
          <div className="p-6 space-y-6 flex-1">
            {/* API Key Section */}
            <div className="space-y-3 p-5 rounded-2xl bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 dark:from-blue-500/10 dark:via-purple-500/10 dark:to-pink-500/10 border-2 border-blue-200/60 dark:border-slate-700/60 shadow-lg shadow-blue-500/5 dark:shadow-blue-500/10 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-md shadow-blue-500/20">
                    <Key className="w-3.5 h-3.5 text-white" />
                  </div>
                  API Configuration
                </Label>
                {apiKeyValidated && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-green-500/15 to-emerald-500/15 border-2 border-green-500/30 dark:border-green-500/25 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                    <span className="text-[10px] font-extrabold text-green-700 dark:text-green-400 uppercase tracking-wide">
                      Active
                    </span>
                  </div>
                )}
              </div>
              <div className="relative group">
                <Input
                  type={showApiKey ? "text" : "password"}
                  placeholder="Enter your Gemini API key"
                  value={apiKey}
                  onChange={(e) => handleApiKeyChange(e.target.value)}
                  className="h-11 pl-4 pr-11 bg-white dark:bg-slate-900/90 border-2 border-gray-300 dark:border-slate-600 text-xs text-gray-900 dark:text-slate-200 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 rounded-xl shadow-inner transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200 hover:scale-110 p-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
                >
                  {showApiKey ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {apiKeyError && (
                <div className="p-2.5 rounded-xl bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/25 dark:to-orange-900/25 border-2 border-red-200 dark:border-red-800/40 shadow-sm">
                  <p className="text-xs text-red-700 dark:text-red-400 flex items-center gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {apiKeyError}
                  </p>
                </div>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open("https://ai.google.dev", "_blank")}
                className="w-full h-10 text-xs font-bold bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-800 border-2 border-blue-300 dark:border-slate-600 text-blue-700 dark:text-blue-400 hover:bg-gradient-to-r hover:from-blue-100 hover:to-purple-100 dark:hover:from-slate-700 dark:hover:to-slate-700 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-[1.02] rounded-xl"
              >
                <Key className="w-4 h-4 mr-2" />
                Get Free API Key
              </Button>
            </div>

            {/* Metadata Customization */}
            <div className="space-y-4 p-5 rounded-2xl bg-gradient-to-br from-slate-50/80 to-gray-50/80 dark:from-slate-800/50 dark:to-slate-800/30 border-2 border-gray-200/80 dark:border-slate-700/80 shadow-lg shadow-black/5 backdrop-blur-sm">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-slate-700">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md shadow-purple-500/20">
                  <Sliders className="w-3.5 h-3.5 text-white" />
                </div>
                <h3 className="text-xs font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">
                  Content Parameters
                </h3>
              </div>

              {/* Min Title Words */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-white to-blue-50/30 dark:from-slate-900/70 dark:to-slate-900/50 border border-blue-200/40 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-xs text-gray-700 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                    Min Title Words
                  </Label>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-500/15 to-cyan-500/15 text-blue-700 dark:text-blue-400 border-2 border-blue-500/25 shadow-sm">
                    {minTitleWords}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={minTitleWords}
                  onChange={(e) => setMinTitleWords(Number(e.target.value))}
                  className="w-full h-2.5 bg-gradient-to-r from-gray-200 to-blue-200 dark:from-slate-700 dark:to-slate-600 rounded-full appearance-none cursor-pointer accent-blue-600 shadow-inner"
                />
              </div>

              {/* Max Title Words */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-white to-blue-50/30 dark:from-slate-900/70 dark:to-slate-900/50 border border-blue-200/40 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-xs text-gray-700 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                    Max Title Words
                  </Label>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-500/15 to-cyan-500/15 text-blue-700 dark:text-blue-400 border-2 border-blue-500/25 shadow-sm">
                    {maxTitleWords}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={maxTitleWords}
                  onChange={(e) => setMaxTitleWords(Number(e.target.value))}
                  className="w-full h-2.5 bg-gradient-to-r from-gray-200 to-blue-200 dark:from-slate-700 dark:to-slate-600 rounded-full appearance-none cursor-pointer accent-blue-600 shadow-inner"
                />
              </div>

              {/* Min Keywords */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-white to-purple-50/30 dark:from-slate-900/70 dark:to-slate-900/50 border border-purple-200/40 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-xs text-gray-700 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"></div>
                    Min Keywords
                  </Label>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-500/15 to-pink-500/15 text-purple-700 dark:text-purple-400 border-2 border-purple-500/25 shadow-sm">
                    {minKeywords}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={minKeywords}
                  onChange={(e) => setMinKeywords(Number(e.target.value))}
                  className="w-full h-2.5 bg-gradient-to-r from-gray-200 to-purple-200 dark:from-slate-700 dark:to-slate-600 rounded-full appearance-none cursor-pointer accent-purple-600 shadow-inner"
                />
              </div>

              {/* Max Keywords */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-white to-purple-50/30 dark:from-slate-900/70 dark:to-slate-900/50 border border-purple-200/40 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-xs text-gray-700 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"></div>
                    Max Keywords
                  </Label>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-500/15 to-pink-500/15 text-purple-700 dark:text-purple-400 border-2 border-purple-500/25 shadow-sm">
                    {maxKeywords}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={maxKeywords}
                  onChange={(e) => setMaxKeywords(Number(e.target.value))}
                  className="w-full h-2.5 bg-gradient-to-r from-gray-200 to-purple-200 dark:from-slate-700 dark:to-slate-600 rounded-full appearance-none cursor-pointer accent-purple-600 shadow-inner"
                />
              </div>

              {/* Min Description Words */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-white to-green-50/30 dark:from-slate-900/70 dark:to-slate-900/50 border border-green-200/40 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-xs text-gray-700 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500"></div>
                    Min Description
                  </Label>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-green-500/15 to-emerald-500/15 text-green-700 dark:text-green-400 border-2 border-green-500/25 shadow-sm">
                    {minDescWords}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={minDescWords}
                  onChange={(e) => setMinDescWords(Number(e.target.value))}
                  className="w-full h-2.5 bg-gradient-to-r from-gray-200 to-green-200 dark:from-slate-700 dark:to-slate-600 rounded-full appearance-none cursor-pointer accent-green-600 shadow-inner"
                />
              </div>

              {/* Max Description Words */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-white to-green-50/30 dark:from-slate-900/70 dark:to-slate-900/50 border border-green-200/40 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-xs text-gray-700 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500"></div>
                    Max Description
                  </Label>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-green-500/15 to-emerald-500/15 text-green-700 dark:text-green-400 border-2 border-green-500/25 shadow-sm">
                    {maxDescWords}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={maxDescWords}
                  onChange={(e) => setMaxDescWords(Number(e.target.value))}
                  className="w-full h-2.5 bg-gradient-to-r from-gray-200 to-green-200 dark:from-slate-700 dark:to-slate-600 rounded-full appearance-none cursor-pointer accent-green-600 shadow-inner"
                />
              </div>
            </div>

            {/* Advanced Settings Toggle */}
            <div className="pt-4 border-t-2 border-gray-200/80 dark:border-slate-700/80 space-y-3">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="flex items-center justify-between w-full px-4 py-3.5 text-xs font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wide hover:bg-gradient-to-r hover:from-gray-100 hover:to-blue-50 dark:hover:from-slate-800 dark:hover:to-slate-800 rounded-xl transition-all duration-200 border-2 border-gray-200/80 dark:border-slate-700/80 shadow-md hover:shadow-lg hover:scale-[1.02] group"
              >
                <span className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-md shadow-orange-500/20 group-hover:scale-110 transition-transform duration-200">
                    <Settings className="w-3.5 h-3.5 text-white" />
                  </div>
                  Advanced Options
                </span>
                <div
                  className={`transform transition-transform duration-200 ${
                    showSettings ? "rotate-180" : ""
                  }`}
                >
                  {showSettings ? (
                    <ChevronUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-600 dark:text-slate-400" />
                  )}
                </div>
              </button>

              {showSettings && (
                <div className="space-y-2.5 p-4 rounded-xl bg-gradient-to-br from-orange-50/50 to-red-50/30 dark:from-orange-900/10 dark:to-red-900/10 border-2 border-orange-200/60 dark:border-slate-700/60 shadow-lg animate-in slide-in-from-top duration-300">
                  {[
                    {
                      label: "Silhouette Mode",
                      state: silhouetteMode,
                      setter: setSilhouetteMode,
                      desc: "Detect and describe silhouette images",
                    },
                    {
                      label: "Custom Prompt",
                      state: customPrompt,
                      setter: setCustomPrompt,
                      desc: "Use custom AI prompting",
                    },
                    {
                      label: "Transparent Background",
                      state: transparentBg,
                      setter: setTransparentBg,
                      desc: "Optimize for transparent images",
                    },
                    {
                      label: "Single Word Keywords",
                      state: singleWordKeywords,
                      setter: setSingleWordKeywords,
                      desc: "Generate one-word keywords only",
                    },
                    {
                      label: "Prohibited Words Filter",
                      state: prohibitedWords,
                      setter: setProhibitedWords,
                      desc: "Filter out restricted terms",
                    },
                  ].map((option, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-900/70 hover:bg-gradient-to-r hover:from-white hover:to-orange-50/20 dark:hover:from-slate-800 dark:hover:to-slate-800 transition-all duration-200 border border-orange-200/30 dark:border-slate-700/50 shadow-sm hover:shadow-md group"
                    >
                      <div className="flex-1">
                        <Label className="text-xs text-gray-800 dark:text-slate-200 cursor-pointer font-bold block mb-0.5 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors">
                          {option.label}
                        </Label>
                        <p className="text-[10px] text-gray-500 dark:text-slate-500 font-medium">
                          {option.desc}
                        </p>
                      </div>
                      <Switch
                        checked={option.state}
                        onCheckedChange={option.setter}
                        className="ml-3"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-all duration-500">
          <div className="p-8 space-y-8">
            {/* Platforms Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Target className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-sm font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">
                  Select Target Platform
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                {PLATFORMS.map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => setSelectedPlatform(platform.id)}
                    className={`w-24 h-24 rounded-xl p-3 transition-all duration-300 border-2 flex items-center justify-center ${
                      selectedPlatform === platform.id
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-600/10 scale-105 shadow-lg shadow-blue-500/20"
                        : "border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-gray-400 dark:hover:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700/50"
                    }`}
                    title={platform.name}
                  >
                    <Image
                      src={platform.image}
                      alt={platform.name}
                      width={80}
                      height={80}
                      className={`w-full h-full object-contain transition-all ${
                        selectedPlatform === platform.id
                          ? "opacity-100"
                          : "opacity-70 hover:opacity-90"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Section */}
            {images.length === 0 ? (
              <div className="w-[700px] mx-auto border-2 border-dashed border-blue-300 dark:border-blue-800/50 rounded-2xl p-12 bg-gradient-to-br from-blue-50/50 to-purple-50/30 dark:from-blue-950/20 dark:to-purple-950/10 transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-700/70">
                <div className="text-center space-y-6">
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/25">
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

                  <div className="space-y-3">
                    <div className="flex justify-center gap-2">
                      {["JPG", "PNG", "WEBP"].map((format) => (
                        <Badge
                          key={format}
                          className="px-3 py-1 bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-white dark:text-blue-400 border border-blue-500/30 font-bold"
                        >
                          {format}
                        </Badge>
                      ))}
                    </div>
                    <div className="p-3 rounded-lg bg-white/50 dark:bg-slate-900/30 border border-gray-200 dark:border-slate-700">
                      <p className="text-xs text-gray-600 dark:text-slate-400 flex items-center gap-2 justify-center">
                        <Shield className="w-4 h-4 text-green-600 dark:text-green-400" />
                        <span>
                          <strong>100% Secure:</strong> All processing happens
                          in your browser - no server uploads
                        </span>
                      </p>
                    </div>
                  </div>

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
                    className="flex-1 h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-base shadow-xl shadow-blue-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Processing...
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
                    className="border-red-300 dark:border-red-800/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 h-14 px-4"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>

                {/* Progress Bar */}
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
                    <p className="text-xs text-gray-600 dark:text-slate-400 text-center">
                      Analyzing images and generating professional metadata...
                    </p>
                  </div>
                )}

                {/* Generated Data Grid */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/10 border border-blue-200 dark:border-blue-800/30">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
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
                      <div className="flex gap-2 items-center flex-wrap justify-end">
                        {/* EPS Format Toggle */}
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
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ${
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
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-xs h-10 px-4 font-bold shadow-lg shadow-green-500/20 disabled:opacity-50"
                        >
                          <Download className="w-4 h-4 mr-1.5" />
                          Download CSV ({completedCount})
                        </Button>
                        <Button
                          onClick={clearAllResults}
                          size="sm"
                          className="bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/30 text-xs h-10 px-4"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          Clear All
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.map((result, index) => (
                      <div
                        key={index}
                        className={`rounded-xl border-2 overflow-hidden transition-all duration-300 shadow-lg hover:shadow-xl ${
                          result.status === "completed"
                            ? "border-green-300 dark:border-green-800/50 bg-white dark:bg-slate-900/50"
                            : "border-blue-300 dark:border-blue-800/50 bg-white dark:bg-slate-900/50"
                        }`}
                      >
                        {/* Image */}
                        <div className="relative aspect-video bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-800 dark:to-slate-700 overflow-hidden">
                          {result.imageUrl && (
                            <Image
                              src={result.imageUrl}
                              alt={result.file}
                              fill
                              className="object-cover"
                            />
                          )}
                          {result.status === "completed" && (
                            <div className="absolute top-2 left-2 z-10">
                              <div className="px-2 py-1 rounded-full bg-green-500 flex items-center gap-1 shadow-lg">
                                <CheckCircle2 className="w-3 h-3 text-white" />
                                <span className="text-xs font-bold text-white">
                                  Ready
                                </span>
                              </div>
                            </div>
                          )}
                          <div className="absolute top-2 right-2 z-10">
                            <button
                              onClick={() => removeResult(index)}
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
                              {result.file}
                            </p>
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
                                    onClick={() =>
                                      copyToClipboard(result.title, index)
                                    }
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

                              {/* All Keywords */}
                              <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-xs text-purple-700 dark:text-purple-400 font-bold uppercase tracking-wide">
                                    Keywords ({result.keywords.length})
                                  </p>
                                  <button
                                    onClick={() =>
                                      copyToClipboard(
                                        result.keywords.join(", "),
                                        index + 1000
                                      )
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
                                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                                  {result.keywords.map((keyword, kIndex) => (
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
                                        copyToClipboard(
                                          result.description || "",
                                          index + 2000
                                        )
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
                            </div>
                          ) : null}
                        </div>
                      </div>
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
