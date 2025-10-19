// Web Worker for heavy image processing tasks
// This runs in a separate thread to avoid blocking the UI

export interface ImageProcessTask {
  file: File;
  fileName: string;
}

export interface ImageProcessResult {
  imageBase64: string;
  fileName: string;
}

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
          fileName: file.name,
        });
      } catch (error) {
        reject(new Error(`Failed to process ${file.name}`));
      }
    };

    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
};

// Batch processing with concurrency control
export const processBatchOfImages = async (
  files: File[],
  concurrency: number = 5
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
    } catch (error) {
      console.error(`Error processing ${file.name}:`, error);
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
  return results;
};
