/**
 * Direct Google Gemini API Service (Frontend Only)
 * No backend needed - all requests go directly from browser to Google AI
 */

import { GoogleGenAI, Type } from "@google/genai";

export interface ImageData {
  imageBase64: string;
  fileName: string;
}

export interface MetadataConfig {
  platform: string | string[];
  titleMinWords: number;
  titleMaxWords: number;
  descriptionMinWords: number;
  descriptionMaxWords: number;
  keywordMinCount: number;
  keywordMaxCount: number;
  silhouetteMode?: boolean;
  customPrompt?: string;
  transparentBg?: boolean;
  singleWordKeywords?: boolean;
  prohibitedWords?: string;
}


/**
 * Define the OpenAPI-style JSON schema for the MetadataResult array.
 */
const METADATA_RESULT_SCHEMA = {
  type: Type.ARRAY,
  description: "An array of metadata objects, one for each image analyzed.",
  items: {
    type: Type.OBJECT,
    properties: {
      imageNumber: {
        type: Type.NUMBER,
        description: "The sequential index (1-based) corresponding to the image's position in the input list.",
      },
      title: {
        type: Type.STRING,
        description: "The best SEO-optimized title for a stock image.",
      },
      keywords: {
        type: Type.ARRAY,
        description: "An array of best relevant keyword strings.",
        items: {
          type: Type.STRING,
        },
        maxItems: 50,
      },
      description: {
        type: Type.STRING,
        description: "A concise, professional, keyword-rich description.",
      },
      category: {
        type: Type.STRING,
        description: "The most relevant category for the image (e.g. nature, business, people, etc.).",
      },
      prompt: {
        type: Type.STRING,
        description: "A prompt that could be used to generate an AI image that closely matches the original.",
      },
    },
    required: ["imageNumber", "title", "keywords", "description", "category", "prompt"],
  },
};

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
  general: "Generate general stock photo metadata",
};

/**
 * Generate metadata for a batch of images using Google Gemini API
 * This runs entirely in the browser - no backend needed
 */
export async function generateMetadataWithGemini(
  images: ImageData[],
  config: MetadataConfig,
  apiKey: string
): Promise<Array<{
  fileName: string;
  title: string;
  keywords: string[];
  description: string;
  category: string;
  prompt: string;
  baseModel:string;
}>> {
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

  console.log({minCount: config.keywordMinCount, maxCount: config.keywordMaxCount});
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

  if(Array.isArray(config.platform) && config.platform.length ===0){
    config.platform = ["general"];
  }

  const platformPrompt = PLATFORM_PROMPTS[config.platform as string] ||  PLATFORM_PROMPTS["general"];

// --- PASTE THIS PROMPT DIRECTLY INTO YOUR CODE ---
const prompt = `You are an expert AI-driven metadata extraction engine for high-volume stock image agencies. Your single objective is to process the input images and generate highly optimized, production-ready metadata *strictly* adhering to all formatting and content constraints below.

Analyze these ${images.length} images and generate all metadata. Your output MUST be a JSON array that precisely matches the schema provided.

**MANDATORY FORMATTING & CONTENT RULES:**
1.  **TITLE** (${config.titleMinWords}-${config.titleMaxWords} words):
    * **Style**: Compelling, descriptive, and natural-sounding. Maximize SEO by front-loading keywords (subject, action, mood).
    * **Constraint**: Use **ONLY** letters, numbers, and spaces. **STRICTLY NO** special characters or punctuation.
    * **Example**: "Vibrant Autumn Landscape with Golden Trees and Clear Blue Sky"

2.  **KEYWORDS** (Target ${config.keywordMinCount} to ${config.keywordMaxCount} keywords, max 50):
    * **Selection**: Generate specific, relevant, high-search-volume keywords. Include a mix of broad, specific, and long-tail terms.
    * **Constraint**: Comma-separated strings. **NO** hashtags. ${config.singleWordKeywords ? "**Keywords MUST be single words.**" : ""}

3.  **DESCRIPTION** (${config.descriptionMinWords}-${config.descriptionMaxWords} words):
    * **Style**: Engaging, informative, and professional. Describe the scene, subject, and emotional impact.
    * **Constraint**: Must be natural, readable sentences. SEO-optimized but conversational.

4.  **CATEGORY**:
    * Assign the **SINGLE MOST** relevant industry category (e.g., Nature, Business, People, Technology, Food, Abstract).

5.  **PROMPT**:
    * Generate the detailed, full-fidelity **Generative AI Prompt** that would perfectly recreate the original image. Include subject, composition, viewpoint, lighting, style, and color palette.

**PLATFORM & ADVANCED DIRECTIVES (Strictly follow these):**
* **Platforms Focus**: ${platformPrompt}
* **Indexing**: The 'imageNumber' field MUST correspond exactly to the 1-based index of the image in the input.

${advancedInstructions ? "\n**ADVANCED SETTINGS**:" + advancedInstructions : ""}

**EXECUTION INSTRUCTION:**
Process this task with **maximum computational efficiency and factual accuracy** to minimize latency. **Do not include any text, reasoning, or narrative outside of the final JSON array.**
`;

  // Prepare images for API
  const imageParts = images.map((img) => ({
    inlineData: {
      data: img.imageBase64,
      mimeType: "image/jpeg"
    }
  }));

  try {
    // Call Google Gemini API directly from browser with structured output
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { text: prompt },
        ...imageParts
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: METADATA_RESULT_SCHEMA,
        temperature: 0.2,
      },
    });

    // The response.text is guaranteed to be valid JSON string (the array)
  const responseText = response.text ?? "";
  const metadataArray = JSON.parse(responseText) as any[];

    // Map results to filenames and clean titles
  const results = metadataArray.map(
      (metadata: any, index: number) => ({
        fileName: images[index].fileName,
        title: metadata.title
          .replace(/[^a-zA-Z0-9\s]/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
        keywords: metadata.keywords || [],
        description: metadata.description || "",
        category: metadata.category || "",
        prompt: metadata.prompt || "",
        baseModel: metadata.baseModel || "leonardo"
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
