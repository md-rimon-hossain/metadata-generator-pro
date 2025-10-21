"use client";

import { useState, useCallback, useRef } from "react";
import { processBatchOfImages } from "@/lib/worker/imageProcessor";
import { generateMetadataWithGemini } from "@/lib/services/geminiService";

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
  platform: string | string[];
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

const BATCH_SIZE = 10; // Reduced from 20 for better memory management
const MAX_RETRIES = 2;
const DELAY_BETWEEN_BATCHES = 1500; // Slightly longer delay for browser
const CONCURRENT_PROCESSING = 3; // Process Base64 conversion in parallel

/**
 * Frontend-only image processing hook
 * No backend needed - directly calls Google Gemini API from browser
 * Optimized for 100k+ users with chunking and memory management
 */
export const useImageProcessing = (): UseImageProcessingReturn => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const cancelledRef = useRef(false);

  const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  /**
   * Process a batch with retry logic
   * Calls Google Gemini API directly from browser
   */
  const processWithRetry = async (
    imageData: any[],
    apiKey: string,
    config: ProcessConfig,
    retryCount: number = 0
  ): Promise<any> => {
    try {
      // Direct call to Google Gemini API (no backend)
      const results = await generateMetadataWithGemini(
        imageData,
        {
          platform: config.platform,
          titleMinWords: config.minTitleWords || 5,
          titleMaxWords: config.maxTitleWords || 15,
          descriptionMinWords: config.minDescWords || 5,
          descriptionMaxWords: config.maxDescWords || 15,
          keywordMinCount: config.minKeywords || 20,
          keywordMaxCount: config.maxKeywords || 40,
          silhouetteMode: config.silhouetteMode || false,
          customPrompt: config.customPrompt || "",
          transparentBg: config.transparentBg || false,
          singleWordKeywords: config.singleWordKeywords || false,
          prohibitedWords: config.prohibitedWords || ""
        },
        apiKey
      );

      return { success: true, results };
    } catch (error: any) {
      // Retry logic with exponential backoff
      if (retryCount < MAX_RETRIES) {
        const backoffDelay = 2000 * Math.pow(2, retryCount);
        console.log(`Retrying batch after ${backoffDelay}ms...`);
        await sleep(backoffDelay);
        return processWithRetry(imageData, apiKey, config, retryCount + 1);
      }

      throw error;
    }
  };

  /**
   * Main processing function
   * Processes images in batches to prevent browser memory overflow
   */
  const processImages = useCallback(
    async (images: File[], apiKey: string, config: ProcessConfig) => {
      if (images.length === 0 || !apiKey.trim()) {
        config.onError("Please provide images and API key");
        return;
      }

      setIsProcessing(true);
      setProgress(0);
      setError(null);
      cancelledRef.current = false;

      try {
        const totalBatchCount = Math.ceil(images.length / BATCH_SIZE);
        let successfulBatches = 0;

        console.log(
          `Processing ${images.length} images in ${totalBatchCount} batches (${BATCH_SIZE} per batch)`
        );

        for (let batchIndex = 0; batchIndex < totalBatchCount; batchIndex++) {
          // Check if processing was cancelled
          if (cancelledRef.current) {
            console.log("Processing cancelled by user");
            break;
          }

          const batchStart = batchIndex * BATCH_SIZE;
          const batchEnd = Math.min(batchStart + BATCH_SIZE, images.length);
          const batchImages = images.slice(batchStart, batchEnd);

          console.log(
            `Processing batch ${batchIndex + 1}/${totalBatchCount} (${
              batchImages.length
            } images)`
          );

          try {
            // Convert images to Base64 (optimized with concurrency limit)
            const imageData = await processBatchOfImages(
              batchImages,
              CONCURRENT_PROCESSING
            );

            // Call Google Gemini API directly from browser
            const data = await processWithRetry(imageData, apiKey, config);

            if (data.success && data.results) {
              config.onBatchComplete(data.results);
              successfulBatches++;
              console.log(
                `Batch ${batchIndex + 1} completed successfully (${
                  data.results.length
                } images)`
              );
            }
          } catch (error: any) {
            console.error(`Batch ${batchIndex + 1} failed:`, error);
            config.onError(`Batch ${batchIndex + 1} failed: ${error.message}`);
            // Continue processing other batches
          }

          // Update progress
          const processedCount = batchEnd;
          const currentProgress = (processedCount / images.length) * 100;
          setProgress(currentProgress);
          config.onProgressUpdate(currentProgress);

          // Delay between batches to prevent overwhelming browser memory
          if (batchIndex < totalBatchCount - 1) {
            await sleep(DELAY_BETWEEN_BATCHES);
          }
        }

        console.log(
          `Processing complete: ${successfulBatches}/${totalBatchCount} batches successful`
        );

        if (successfulBatches < totalBatchCount) {
          const failedCount = totalBatchCount - successfulBatches;
          config.onError(
            `${failedCount} batch(es) failed. ${successfulBatches} batch(es) completed successfully.`
          );
        }
      } catch (error: any) {
        console.error("Fatal error during processing:", error);
        setError(error.message);
        config.onError(error.message);
      } finally {
        setIsProcessing(false);
        cancelledRef.current = false;
      }
    },
    []
  );

  /**
   * Cancel ongoing processing
   */
  const cancelProcessing = useCallback(() => {
    console.log("Cancelling processing...");
    cancelledRef.current = true;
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
