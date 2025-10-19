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
  descriptionMinWords?: number;
  descriptionMaxWords?: number;
  keywordCount?: number;
  silhouetteMode?: boolean;
  customPrompt?: string;
  transparentBg?: boolean;
  singleWordKeywords?: boolean;
  prohibitedWords?: string;
}

interface MetadataResponse {
  success: boolean;
  results?: Array<{
    fileName: string;
    title: string;
    keywords: string[];
    description?: string;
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
      titleMinWords = 7,
      titleMaxWords = 15,
      descriptionMinWords = 5,
      descriptionMaxWords = 15,
      keywordCount = 40,
      silhouetteMode = false,
      customPrompt = "",
      transparentBg = false,
      singleWordKeywords = false,
      prohibitedWords = "",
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
      model: "gemini-2.5-flash-preview-09-2025"
    });

    // Build advanced settings instructions
    let advancedInstructions = "";

    if (silhouetteMode) {
      advancedInstructions +=
        "\n- **SILHOUETTE MODE**: Focus on silhouettes, outlines, and shadow shapes. Emphasize contrast, dramatic lighting, and minimalist composition in titles and keywords.";
    }

    if (transparentBg) {
      advancedInstructions +=
        "\n- **TRANSPARENT BACKGROUND**: These images have transparent backgrounds. Include keywords like 'transparent', 'isolated', 'png', 'cutout', 'no background', 'isolated element'.";
    }

    if (singleWordKeywords) {
      advancedInstructions +=
        "\n- **SINGLE WORD KEYWORDS ONLY**: All keywords MUST be single words. NO multi-word phrases. Example: 'business meeting' becomes 'business', 'meeting'. 'modern office' becomes 'modern', 'office'.";
    }

    if (prohibitedWords && prohibitedWords.trim()) {
      const bannedWords = prohibitedWords
        .split(",")
        .map((w) => w.trim())
        .filter((w) => w);
      if (bannedWords.length > 0) {
        advancedInstructions += `\n- **PROHIBITED WORDS**: NEVER use these words in titles, keywords, or descriptions: ${bannedWords.join(
          ", "
        )}. Avoid them completely.`;
      }
    }

    if (customPrompt && customPrompt.trim()) {
      advancedInstructions += `\n- **CUSTOM INSTRUCTIONS**: ${customPrompt.trim()}`;
    }

    const prompt = `You are a professional SEO and metadata expert. Analyze these ${
      images.length
    } images and generate highly optimized, engaging metadata for ${platform}.

**CRITICAL REQUIREMENTS:**

1. **TITLES** (${titleMinWords}-${titleMaxWords} words):
   - Each title should be ${titleMinWords}-${titleMaxWords} words.
   - ${platform}-optimized for maximum visibility
   -Titles must be compelling, natural, and readable.
   -Front-load the most important keywords (subject, colors, mood, key elements) at the start.
   -Avoid keyword stuffing, commas, repeated words, or unnecessary characters.
   -**IMPORTANT: Use ONLY letters, numbers, and spaces - NO special characters (:,;-!?@#$%&*()[]{})</> etc.)**
   -Use simple natural language separated by spaces only
   -Optimize for SEO and stock visibility.
   -Titles should feel like natural sentences, not lists of tags.
   -excellent for aesthetic appeal, but could be slightly shorter for SEO and clarity
   -EXAMPLE OUTPUT STYLE:  
  -Dreamy Lavender Field with Glowing Tulip Accents and Ethereal Light Waves"

2. **KEYWORDS** (exactly ${keywordCount} keywords):
   - Highly relevant and specific
   - Mix of broad and long-tail keywords
   - Include variations and related terms
   - ${platform}-optimized search terms
   - Comma-separated, no hashtags${
     singleWordKeywords
       ? "\n   - **MUST BE SINGLE WORDS ONLY - NO PHRASES**"
       : ""
   }

3. **DESCRIPTIONS** (${descriptionMinWords}-${descriptionMaxWords} words):
   - Engaging and informative
   - Natural, readable sentences
   - Include key selling points
   - SEO-friendly but conversational
   - Describe what makes the image valuable
${advancedInstructions ? "\n**ADVANCED SETTINGS:**" + advancedInstructions : ""}

**IMPORTANT FORMATTING:**
- Return ONLY valid JSON array
- No markdown, no code blocks, no extra text
- Titles must be clean with NO special characters - only letters, numbers, and spaces
- Each image must have: imageNumber, title, keywords (array), description

**JSON FORMAT:**
[
  {
    "imageNumber": 1,
    "title": "Professional Business Meeting Team Collaboration Office Space",
    "keywords": ["business", "meeting", "teamwork", "collaboration", "office", "professional", "corporate", "team", "discussion", "workplace", "conference", "presentation", "strategy", "planning", "success"],
    "description": "Professional business team collaborating in modern office space with natural lighting and contemporary design elements"
  },
  {
    "imageNumber": 2,
    "title": "...",
    "keywords": [...],
    "description": "..."
  }
]

Generate metadata for all ${images.length} images now:`;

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

    // Map results to filenames and clean up titles (remove ALL special characters)
    const results = metadataArray.map((metadata: any, index: number) => ({
      fileName: images[index].fileName,
      title: metadata.title
        .replace(/[^a-zA-Z0-9\s]/g, " ") // Replace all special chars with space
        .replace(/\s+/g, " ") // Replace multiple spaces with single space
        .trim(), // Remove leading/trailing spaces
      keywords: metadata.keywords,
      description: metadata.description || "",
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
