// Web Worker for heavy image processing tasks
// This runs in a separate thread to avoid blocking the UI
// Optimized for browser memory with chunked processing

export interface ImageProcessTask {
  file: File;
  fileName: string;
}

export interface ImageProcessResult {
  imageBase64: string;
  fileName: string;
}

/**
 * Convert a single image to Base64
 * Optimized to prevent memory leaks
 */
export const processImageToBase64 = (
  file: File
): Promise<ImageProcessResult> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const base64 = (e.target?.result as string).split(",")[1];
        resolve({
          imageBase64: base64,
          fileName: file.name
        });
      } catch (error) {
        reject(new Error(`Failed to process ${file.name}`));
      }
    };

    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
};

/**
 * Batch processing with concurrency control
 * Prevents browser from freezing with large images
 * Uses queue system to limit memory usage
 */
export const processBatchOfImages = async (
  files: File[],
  concurrency: number = 3 // Reduced default for better memory management
): Promise<ImageProcessResult[]> => {
  const results: ImageProcessResult[] = [];
  const queue = [...files];
  const processing: Promise<void>[] = [];

  const processNext = async (): Promise<void> => {
    const file = queue.shift();
    if (!file) return;

    try {
      const result = await processImageToBase64(file);
      results.push(result);

      // Log progress for debugging
      console.log(`Processed ${results.length}/${files.length}: ${file.name}`);
    } catch (error) {
      console.error(`Error processing ${file.name}:`, error);
      // Continue processing other files even if one fails
    }

    if (queue.length > 0) {
      await processNext();
    }
  };

  // Start initial concurrent tasks
  for (let i = 0; i < Math.min(concurrency, files.length); i++) {
    processing.push(processNext());
  }

  await Promise.all(processing);

  console.log(
    `Batch complete: ${results.length}/${files.length} images processed`
  );

  return results;
};
