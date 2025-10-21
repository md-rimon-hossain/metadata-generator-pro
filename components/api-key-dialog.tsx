"use client";

import React, { useState } from "react";
// Simple confirmation modal for clearing API key
function ConfirmClearModal({
  open,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-clear-title"
        className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-sm w-full text-center shadow-2xl"
      >
        <AlertCircle className="mx-auto mb-3 w-8 h-8 text-red-400" />
        <h3
          id="confirm-clear-title"
          className="text-lg font-bold text-white mb-2"
        >
          Remove saved API key?
        </h3>
        <p className="text-slate-300 mb-4 text-sm">
          Clearing the saved API key will stop metadata generation until a new
          valid key is entered. This action cannot be undone locally.
        </p>
        <div className="flex gap-3 justify-center mt-4">
          <Button
            onClick={onCancel}
            variant="outline"
            className="border-slate-700 text-slate-300"
          >
            Keep Key
          </Button>
          <Button
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Remove Key
          </Button>
        </div>
      </div>
    </div>
  );
}
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ExternalLink,
  Key,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Shield,
  Zap,
  Loader2,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

interface ApiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onValidApiKey: (apiKey: string) => void;
  initialApiKey?: string;
  onSkip?: () => void;
}
export function ApiKeyDialog(props: ApiKeyDialogProps) {
  const {
    open,
    onOpenChange,
    onValidApiKey,
    initialApiKey = "",
    onSkip,
  } = props;
  const [apiKey, setApiKey] = useState(initialApiKey);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  // Handle clear API key
  const handleClearApiKey = () => {
    setShowConfirmClear(true);
  };

  const confirmClearApiKey = () => {
    localStorage.removeItem("gemini_api_key");
    setApiKey("");
    setShowConfirmClear(false);
    setCleared(true);
    setError(null);
    setSuccess(false);
    // Optionally, force user to re-enter key by not calling onValidApiKey
  };

  const cancelClearApiKey = () => {
    setShowConfirmClear(false);
  };

  const handleValidate = async () => {
    if (!apiKey.trim()) {
      setError("Please enter an API key");
      return;
    }

    setIsValidating(true);
    setError(null);
    setSuccess(false);

    try {
      const { validateGeminiApiKey } = await import("@/lib/api-validator");
      const result = await validateGeminiApiKey(apiKey.trim());

      if (result.isValid) {
        setSuccess(true);
        setError(null);

        // Save to localStorage
        localStorage.setItem("gemini_api_key", apiKey.trim());

        // Wait a bit to show success message
        setTimeout(() => {
          onValidApiKey(apiKey.trim());
          onOpenChange(false);
        }, 1500);
      } else {
        setError(result.message || "Invalid API key");
        setSuccess(false);
      }
    } catch (err: any) {
      setError(err.message || "Failed to validate API key");
      setSuccess(false);
    } finally {
      setIsValidating(false);
    }
  };

  const handleSkip = () => {
    setCleared(false);
    onOpenChange(false);
    if (onSkip) onSkip();
  };

  if (!open) return null;

  return (
    <>
      <ConfirmClearModal
        open={showConfirmClear}
        onConfirm={confirmClearApiKey}
        onCancel={cancelClearApiKey}
      />
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apikey-title"
          className="relative w-full max-w-2xl bg-[#282A2C] border border-slate-700 rounded-xl shadow-2xl overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-700 transition-colors text-slate-400 hover:text-white"
            disabled={isValidating}
            aria-label="Close API Key dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 md:p-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30">
                <Key className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h2 id="apikey-title" className="text-2xl font-bold text-white">
                  Connect your Google Gemini API Key
                </h2>
                <p className="text-slate-300 text-sm leading-relaxed">
                  A short, secure setup to unlock high-quality, platform-ready
                  metadata. This only stores the key locally in your browser.
                </p>
              </div>
            </div>

            {/* Benefits Section (concise, professional) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-6">
              <div className="flex flex-col gap-2 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  <h4 className="font-semibold text-white text-sm">
                    Higher quality
                  </h4>
                </div>
                <p className="text-xs text-slate-400">
                  Direct access to premium models tuned for titles, descriptions
                  & keywords.
                </p>
              </div>
              <div className="flex flex-col gap-2 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  <h4 className="font-semibold text-white text-sm">
                    Private by default
                  </h4>
                </div>
                <p className="text-xs text-slate-400">
                  Your key never leaves your browser — we don't send it to our
                  servers.
                </p>
              </div>
              <div className="flex flex-col gap-2 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-400" />
                  <h4 className="font-semibold text-white text-sm">
                    Fast & flexible
                  </h4>
                </div>
                <p className="text-xs text-slate-400">
                  Works with advanced features (silhouette mode, custom prompts)
                  for precise results.
                </p>
              </div>
            </div>

            {/* Clear instructions + Input */}
            <div className="space-y-4">
              {cleared && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-900/20 border border-yellow-500/50">
                  <AlertCircle className="h-4 w-4 text-yellow-400" />
                  <span className="text-yellow-200 text-sm">
                    Saved API key removed. Enter a new key to resume metadata
                    generation.
                  </span>
                </div>
              )}

              <Label
                htmlFor="api-key"
                className="text-sm font-semibold text-white"
              >
                Paste your Google Gemini API key
              </Label>
              <div className="relative">
                <Input
                  id="api-key"
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setError(null);
                    setSuccess(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !isValidating) {
                      handleValidate();
                    }
                  }}
                  placeholder="Paste API key here"
                  className="font-mono text-sm bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent pr-10"
                  disabled={isValidating}
                  aria-describedby="api-key-help"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white focus:outline-none"
                  onClick={() => setShowApiKey((v) => !v)}
                  aria-label={showApiKey ? "Hide API key" : "Show API key"}
                  disabled={isValidating}
                >
                  {showApiKey ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              <p id="api-key-help" className="text-xs text-slate-400">
                The key is stored only in your browser. It should start with{" "}
                <span className="font-mono">AIza</span> for Google API keys.
              </p>

              {apiKey && !isValidating && !success && !error && (
                <p className="text-xs text-slate-400">
                  {apiKey.startsWith("AIza")
                    ? "Format looks good"
                    : "Key format looks unusual"}
                </p>
              )}

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-900/20 border border-red-500/50">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  <span className="text-red-300 text-sm">{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-green-900/20 border border-green-500/50">
                  <CheckCircle2 className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 text-sm">
                    API key validated and saved locally.
                  </span>
                </div>
              )}
            </div>

            {/* Step-by-step small guide */}
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 mt-6">
              <h4 className="font-semibold text-white text-sm mb-3">
                Quick start — 4 steps
              </h4>
              <ol className="space-y-2 text-xs text-slate-300 list-decimal list-inside">
                <li>Open Google AI Studio (link below).</li>
                <li>Create a new API key in your account.</li>
                <li>Copy the key and paste it into the field above.</li>
                <li>
                  Click <strong>Validate & Continue</strong> to save locally.
                </li>
              </ol>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-colors"
              >
                Get your free API key
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-2 mt-8">
              <Button
                type="button"
                variant="outline"
                onClick={handleClearApiKey}
                className="border-red-500 text-red-300 hover:bg-red-900/30 hover:text-white"
                disabled={isValidating || !apiKey}
              >
                Remove saved key
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleSkip}
                disabled={isValidating}
                className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                {
                  apiKey.trim() ? "You are All set Skip for now." : "Skip for now"
                }
              </Button>
              <Button
                type="button"
                onClick={handleValidate}
                disabled={isValidating || !apiKey.trim()}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold"
              >
                {isValidating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Validate & continue
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
