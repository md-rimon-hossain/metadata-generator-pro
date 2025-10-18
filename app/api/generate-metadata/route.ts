import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

const requestTimestamps: number[] = [];
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_REQUESTS_PER_MINUTE = 10;

function checkRateLimit(): boolean {
  const now = Date.now();
  // Remove timestamps older than 1 minute
  while (
    requestTimestamps.length > 0 &&
    requestTimestamps[0] < now - RATE_LIMIT_WINDOW
  ) {
    requestTimestamps.shift();
  }

  if (requestTimestamps.length >= MAX_REQUESTS_PER_MINUTE) {
    return false;
  }

  requestTimestamps.push(now);
  return true;
}

interface RequestBody {
  images: Array<{
    imageBase64: string;
    fileName: string;
  }>;
  platform: string;
  titleMinWords?: number;
  titleMaxWords?: number;
  keywordCount?: number;
}

interface MetadataResponse {
  success: boolean;
  results?: Array<{
    fileName: string;
    title: string;
    keywords: string[];
  }>;
  error?: string;
}

const PLATFORM_PROMPTS: Record<string, string> = {
  "adobe-stock":
    "Generate professional stock photo metadata for Adobe Stock. Provide a compelling title and relevant keywords.",
  shutterstock:
    "Generate stock photo metadata for Shutterstock. Provide a descriptive title and relevant keywords.",
  "getty-images":
    "Generate premium stock photo metadata for Getty Images. Provide an elegant title and relevant keywords.",
  istockphoto:
    "Generate affordable stock photo metadata for iStockphoto. Provide a clear title and relevant keywords.",
  dreamstime:
    "Generate community stock photo metadata for Dreamstime. Provide a descriptive title and relevant keywords.",
  alamy:
    "Generate stock photo metadata for Alamy. Provide a detailed title and relevant keywords.",
  pond5:
    "Generate creative content metadata for Pond5. Provide an engaging title and relevant keywords.",
  depositphotos:
    "Generate stock photo metadata for Depositphotos. Provide a descriptive title and relevant keywords.",
};

export async function POST(request: Request): Promise<Response> {
  try {
    if (!checkRateLimit()) {
      return Response.json(
        {
          success: false,
          error: "Rate limit exceeded. Maximum 10 requests per minute.",
        },
        { status: 429 }
      );
    }

    // Get API key from header or environment variable
    const apiKey =
      request.headers.get("X-API-Key") || process.env.GOOGLE_API_KEY || "";

    if (!apiKey) {
      return Response.json(
        {
          success: false,
          error: "API key is required. Please provide a Gemini API key.",
        },
        { status: 401 }
      );
    }

    const body: RequestBody = await request.json();
    const {
      images,
      platform,
      titleMinWords = 3,
      titleMaxWords = 8,
      keywordCount = 5,
    } = body;

    if (!images || images.length === 0 || !platform) {
      return Response.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Use the provided API key
    const genAIInstance = new GoogleGenerativeAI(apiKey);
    const model = genAIInstance.getGenerativeModel({
      model: "gemini-2.0-flash",
    });

    const prompt = `${
      PLATFORM_PROMPTS[platform] || PLATFORM_PROMPTS["adobe-stock"]
    }

Analyze these ${images.length} image(s) and provide metadata for EACH image.

For EACH image (numbered 1-${images.length}), provide:
1. A compelling title with ${titleMinWords}-${titleMaxWords} words (max 100 characters) - DO NOT use colons (:) in titles, use commas or natural language instead
2. Exactly ${keywordCount} relevant keywords

IMPORTANT: Titles must NOT contain colons (:). Use natural phrases separated by commas if needed.

Respond in JSON array format:
[
  {
    "imageNumber": 1,
    "title": "Your title here",
    "keywords": ["keyword1", "keyword2", "keyword3", ...]
  },
  {
    "imageNumber": 2,
    "title": "Your title here",
    "keywords": ["keyword1", "keyword2", "keyword3", ...]
  }
]`;

    // Prepare all images for the API call
    const imageParts = images.map((img) => ({
      inlineData: {
        data: img.imageBase64,
        mimeType: "image/jpeg",
      },
    }));

    const response = await model.generateContent([
      {
        text: prompt,
      },
      ...imageParts,
    ]);

    const responseText = response.response.text();

    // Parse JSON array from response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON from response");
    }

    const metadataArray = JSON.parse(jsonMatch[0]);

    // Map results to filenames and clean up titles
    const results = metadataArray.map((metadata: any, index: number) => ({
      fileName: images[index].fileName,
      title: metadata.title.replace(/:/g, ","), // Replace all colons with commas
      keywords: metadata.keywords,
    }));

    return Response.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error("Error generating metadata:", error);

    let errorMessage = "Failed to generate metadata";
    let statusCode = 500;

    if (error instanceof Error) {
      if (error.message.includes("API key")) {
        errorMessage = "API key not configured";
        statusCode = 500;
      } else if (error.message.includes("rate limit")) {
        errorMessage = "API rate limit exceeded. Please try again later.";
        statusCode = 429;
      } else if (error.message.includes("parse")) {
        errorMessage = "Failed to parse API response";
        statusCode = 500;
      } else {
        errorMessage = error.message;
      }
    }

    return Response.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: statusCode }
    );
  }
}
