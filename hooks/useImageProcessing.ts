"use client";

import { useState, useCallback, useRef } from "react";
import { processBatchOfImages } from "@/lib/worker/imageProcessor";

export interface MetadataResult {
  file: string;
  title: string;
  keywords: string[];
  imageUrl?: string;
  description?: string;
  status: "processing" | "ready" | "completed";
  fileSize: string;
}

interface UseImageProcessingReturn {
  isProcessing: boolean;
  progress: number;
  error: string | null;
  processImages: (
    images: File[],
    apiKey: string,
    config: ProcessConfig
  ) => Promise<void>;
  cancelProcessing: () => void;
}

interface ProcessConfig {
  platform: string;
  minTitleWords: number;
  maxTitleWords: number;
  minKeywords: number;
  maxKeywords: number;
  minDescWords?: number;
  maxDescWords?: number;
  silhouetteMode?: boolean;
  customPrompt?: string;
  transparentBg?: boolean;
  singleWordKeywords?: boolean;
  prohibitedWords?: string;
  onProgressUpdate: (progress: number) => void;
  onBatchComplete: (results: any[]) => void;
  onError: (error: string) => void;
}

const BATCH_SIZE = 20;
const MAX_RETRIES = 2;
const DELAY_BETWEEN_BATCHES = 1000;
const REQUEST_TIMEOUT = 60000;

export const useImageProcessing = (): UseImageProcessingReturn => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const processWithRetry = async (
    imageData: any[],
    apiKey: string,
    config: ProcessConfig,
    retryCount: number = 0
  ): Promise<any> => {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const response = await fetch("/api/generate-metadata", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": apiKey.trim(),
        },
        body: JSON.stringify({
          images: imageData,
          platform: config.platform,
          titleMinWords: config.minTitleWords,
          titleMaxWords: config.maxTitleWords,
          descriptionMinWords: config.minDescWords || 5,
          descriptionMaxWords: config.maxDescWords || 15,
          keywordCount: Math.floor(
            (config.minKeywords + config.maxKeywords) / 2
          ),
          silhouetteMode: config.silhouetteMode || false,
          customPrompt: config.customPrompt || "",
          transparentBg: config.transparentBg || false,
          singleWordKeywords: config.singleWordKeywords || false,
          prohibitedWords: config.prohibitedWords || "",
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.results) {
        return data;
      } else if (data.error?.includes("API key")) {
        throw new Error("Invalid API key");
      } else {
        throw new Error(data.error || "Unknown error");
      }
    } catch (error: any) {
      clearTimeout(timeoutId);

      if (error.name === "AbortError") {
        throw new Error("Request timeout");
      }

      if (retryCount < MAX_RETRIES) {
        await sleep(2000 * Math.pow(2, retryCount)); // Exponential backoff
        return processWithRetry(imageData, apiKey, config, retryCount + 1);
      }

      throw error;
    }
  };

  const processImages = useCallback(
    async (images: File[], apiKey: string, config: ProcessConfig) => {
      if (images.length === 0 || !apiKey.trim()) {
        return;
      }

      setIsProcessing(true);
      setProgress(0);
      setError(null);

      try {
        const totalBatchCount = Math.ceil(images.length / BATCH_SIZE);
        let successfulBatches = 0;

        for (let batchIndex = 0; batchIndex < totalBatchCount; batchIndex++) {
          const batchStart = batchIndex * BATCH_SIZE;
          const batchEnd = Math.min(batchStart + BATCH_SIZE, images.length);
          const batchImages = images.slice(batchStart, batchEnd);

          try {
            // Process images to base64 in parallel (non-blocking)
            const imageData = await processBatchOfImages(batchImages, 5);

            // Make API call with retry logic
            const data = await processWithRetry(imageData, apiKey, config);

            if (data.success && data.results) {
              config.onBatchComplete(data.results);
              successfulBatches++;
            }
          } catch (error: any) {
            console.error(`Batch ${batchIndex + 1} failed:`, error);
            config.onError(error.message);
          }

          // Update progress
          const processedCount = batchEnd;
          const currentProgress = (processedCount / images.length) * 100;
          setProgress(currentProgress);
          config.onProgressUpdate(currentProgress);

          // Delay between batches (except last)
          if (batchIndex < totalBatchCount - 1) {
            await sleep(DELAY_BETWEEN_BATCHES);
          }
        }

        if (successfulBatches < totalBatchCount) {
          console.warn(
            `Completed with ${successfulBatches}/${totalBatchCount} successful batches`
          );
        }
      } catch (error: any) {
        console.error("Fatal error during processing:", error);
        setError(error.message);
        config.onError(error.message);
      } finally {
        setIsProcessing(false);
        abortControllerRef.current = null;
      }
    },
    []
  );

  const cancelProcessing = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsProcessing(false);
    setProgress(0);
  }, []);

  return {
    isProcessing,
    progress,
    error,
    processImages,
    cancelProcessing,
  };
};
