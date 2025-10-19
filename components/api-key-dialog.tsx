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
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-8 max-w-sm w-full text-center shadow-2xl">
        <AlertCircle className="mx-auto mb-3 w-8 h-8 text-red-400" />
        <h3 className="text-lg font-bold text-white mb-2">Remove API Key?</h3>
        <p className="text-slate-300 mb-4">
          If you clear your API key, you will not be able to generate metadata
          until you enter a new valid key. Are you sure you want to remove it?
        </p>
        <div className="flex gap-3 justify-center mt-4">
          <Button
            onClick={onCancel}
            variant="outline"
            className="border-slate-700 text-slate-300"
          >
            Cancel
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
        <div className="relative w-full max-w-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
          {/* Close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-700 transition-colors text-slate-400 hover:text-white"
            disabled={isValidating}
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
                <h2 className="text-2xl font-bold text-white">
                  Set Up Your API Key
                </h2>
                <p className="text-slate-300 text-base leading-relaxed">
                  To generate professional metadata, you'll need a free Google
                  Gemini API key. Don't worry - it takes less than 2 minutes to
                  get one!
                </p>
              </div>
            </div>

            {/* Benefits Section */}
            <div className="grid grid-cols-1 gap-3 my-6">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <Sparkles className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white text-sm">
                    Your Own API Key
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Generate unlimited metadata using your own secure Gemini API key—powered by Meta Boost AI 😉😎!
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <Shield className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white text-sm">
                    100% Secure & Private
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Your API key is stored only in your browser - we never see
                    or store it
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                <Zap className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white text-sm">
                    Best Quality Results
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Direct access to Google's latest Gemini 2.0 Flash model for
                    premium metadata
                  </p>
                </div>
              </div>
            </div>

            {/* API Key Input */}
            <div className="space-y-3">
              {/* Cleared message */}
              {cleared && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-900/20 border border-yellow-500/50">
                  <AlertCircle className="h-4 w-4 text-yellow-400" />
                  <span className="text-yellow-200 text-sm">
                    API key removed. You must enter a new valid key to use the
                    app.
                  </span>
                </div>
              )}

              <Label
                htmlFor="api-key"
                className="text-sm font-semibold text-white"
              >
                Enter Your API Key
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
                  placeholder="AIza..."
                  className="font-mono text-sm bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent pr-10"
                  disabled={isValidating}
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

              {/* Quick Format Check */}
              {apiKey && !isValidating && !success && !error && (
                <p className="text-xs text-slate-400">
                  {apiKey.startsWith("AIza")
                    ? "✓ Format looks good"
                    : "⚠ API key should start with 'AIza'"}
                </p>
              )}

              {/* Error Message */}
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-900/20 border border-red-500/50">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  <span className="text-red-300 text-sm">{error}</span>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-green-900/20 border border-green-500/50">
                  <CheckCircle2 className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 text-sm">
                    API key validated successfully! Redirecting...
                  </span>
                </div>
              )}
            </div>

            {/* How to Get API Key */}
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 mt-6">
              <h4 className="font-semibold text-white text-sm mb-3 flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                How to Get Your Free API Key
              </h4>
              <ol className="space-y-2 text-xs text-slate-300">
                <li className="flex gap-2">
                  <span className="font-bold text-purple-400">1.</span>
                  <span>
                    Visit{" "}
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline"
                    >
                      Google AI Studio
                    </a>
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-purple-400">2.</span>
                  <span>Sign in with your Google account</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-purple-400">3.</span>
                  <span>Click "Create API Key" button</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-purple-400">4.</span>
                  <span>Copy the key and paste it above</span>
                </li>
              </ol>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-colors"
              >
                Get Your Free API Key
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
                Clear API Key
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleSkip}
                disabled={isValidating}
                className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                Skip for Now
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
                    Validate & Continue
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
