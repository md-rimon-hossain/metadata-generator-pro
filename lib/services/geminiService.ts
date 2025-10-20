/**
 * Direct Google Gemini API Service (Frontend Only)
 * No backend needed - all requests go directly from browser to Google AI
 */

import { GoogleGenAI } from "@google/genai";

export interface ImageData {
  imageBase64: string;
  fileName: string;
}

export interface MetadataConfig {
  platform: string;
  titleMinWords: number;
  titleMaxWords: number;
  descriptionMinWords: number;
  descriptionMaxWords: number;
  keywordCount: number;
  silhouetteMode?: boolean;
  customPrompt?: string;
  transparentBg?: boolean;
  singleWordKeywords?: boolean;
  prohibitedWords?: string;
}

export interface MetadataResult {
  fileName: string;
  title: string;
  keywords: string[];
  description: string;
}

const PLATFORM_PROMPTS: Record<string, string> = {
  "adobe-stock": "Generate professional stock photo metadata for Adobe Stock",
  adobe: "Generate professional stock photo metadata for Adobe Stock",
  shutterstock: "Generate stock photo metadata for Shutterstock",
  "getty-images": "Generate premium stock photo metadata for Getty Images",
  istockphoto: "Generate affordable stock photo metadata for iStockphoto",
  dreamstime: "Generate community stock photo metadata for Dreamstime",
  alamy: "Generate stock photo metadata for Alamy",
  pond5: "Generate creative content metadata for Pond5",
  depositphotos: "Generate stock photo metadata for Depositphotos",
  "123rf": "Generate stock photo metadata for 123RF",
  freepik: "Generate stock photo metadata for Freepik",
  vecteezy: "Generate stock photo metadata for Vecteezy",
  general: "Generate general stock photo metadata"
};

/**
 * Generate metadata for a batch of images using Google Gemini API
 * This runs entirely in the browser - no backend needed
 */
export async function generateMetadataWithGemini(
  images: ImageData[],
  config: MetadataConfig,
  apiKey: string
): Promise<MetadataResult[]> {
  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error("API key is required");
  }

  if (images.length === 0) {
    throw new Error("No images provided");
  }

  // Initialize Google AI with user's API key
  const genAI = new GoogleGenAI({apiKey: apiKey.trim()});
  // const model = genAI.getGenerativeModel({
  //   model: "gemini-2.5-flash"
  // });

  // Build advanced settings instructions
  let advancedInstructions = "";

  if (config.silhouetteMode) {
    advancedInstructions +=
      "\n- **SILHOUETTE MODE**: Focus on silhouettes, outlines, and shadow shapes. Emphasize contrast, dramatic lighting, and minimalist composition.";
  }

  if (config.transparentBg) {
    advancedInstructions +=
      "\n- **TRANSPARENT BACKGROUND**: Include keywords like 'transparent', 'isolated', 'png', 'cutout', 'no background'.";
  }

  if (config.singleWordKeywords) {
    advancedInstructions +=
      "\n- **SINGLE WORD KEYWORDS ONLY**: All keywords MUST be single words. NO multi-word phrases.";
  }

  if (config.prohibitedWords && config.prohibitedWords.trim()) {
    const bannedWords = config.prohibitedWords
      .split(",")
      .map((w) => w.trim())
      .filter((w) => w);
    if (bannedWords.length > 0) {
      advancedInstructions += `\n- **PROHIBITED WORDS**: NEVER use: ${bannedWords.join(
        ", "
      )}`;
    }
  }

  if (config.customPrompt && config.customPrompt.trim()) {
    advancedInstructions += `\n- **CUSTOM INSTRUCTIONS**: ${config.customPrompt.trim()}`;
  }

  const platformPrompt =
    PLATFORM_PROMPTS[config.platform] || PLATFORM_PROMPTS["general"];

  const prompt = `You are a professional SEO and metadata expert. ${platformPrompt}.

Analyze these ${images.length} images and generate highly optimized metadata.

**CRITICAL REQUIREMENTS:**

1. **TITLES** (${config.titleMinWords}-${config.titleMaxWords} words):
   - Compelling, natural, and readable
   - Front-load important keywords (subject, colors, mood)
   - **ONLY letters, numbers, and spaces - NO special characters**
   - Natural sentences, not keyword lists
   - Example: "Dreamy Lavender Field with Glowing Tulip Accents and Ethereal Light"

2. **KEYWORDS** (exactly ${config.keywordCount} keywords):
   - Highly relevant and specific
   - Mix of broad and long-tail keywords
   - Comma-separated, no hashtags${
     config.singleWordKeywords ? "\n   - **SINGLE WORDS ONLY**" : ""
   }

3. **DESCRIPTIONS** (${config.descriptionMinWords}-${
    config.descriptionMaxWords
  } words):
   - Engaging and informative
   - Natural, readable sentences
   - SEO-friendly but conversational
${advancedInstructions ? "\n**ADVANCED SETTINGS:**" + advancedInstructions : ""}

**IMPORTANT:**
- Return ONLY valid JSON array
- No markdown, no code blocks
- Titles: ONLY letters, numbers, spaces

**JSON FORMAT:**
[
  {
    "imageNumber": 1,
    "title": "Professional Business Meeting Team Collaboration Office Space",
    "keywords": ["business", "meeting", "teamwork", "collaboration", "office"],
    "description": "Professional business team collaborating in modern office space"
  }
]

Generate metadata for all ${images.length} images now:`;

  // Prepare images for API
  const imageParts = images.map((img) => ({
    inlineData: {
      data: img.imageBase64,
      mimeType: "image/jpeg"
    }
  }));

  try {
    // Call Google Gemini API directly from browser
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash", // or your preferred model
      contents: [
        { text: prompt },
        ...imageParts
      ]
    });
console.log(response);
    const responseText = response.candidates?.[0]?.content?.parts?.[0]?.text ?? ""

    // Parse JSON from response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON from AI response");
    }

    const metadataArray = JSON.parse(jsonMatch[0]);

    // Map results to filenames and clean titles
    const results: MetadataResult[] = metadataArray.map(
      (metadata: any, index: number) => ({
        fileName: images[index].fileName,
        title: metadata.title
          .replace(/[^a-zA-Z0-9\s]/g, " ") // Remove special chars
          .replace(/\s+/g, " ") // Replace multiple spaces
          .trim(),
        keywords: metadata.keywords || [],
        description: metadata.description || ""
      })
    );

    return results;
  } catch (error: any) {
    // Handle API errors
    if (error.message?.includes("API key")) {
      throw new Error("Invalid API key. Please check your Gemini API key.");
    }
    if (error.message?.includes("quota")) {
      throw new Error("API quota exceeded. Please try again later.");
    }
    if (error.message?.includes("rate limit")) {
      throw new Error("Rate limit exceeded. Please wait a moment.");
    }
    throw new Error(error.message || "Failed to generate metadata");
  }
}
