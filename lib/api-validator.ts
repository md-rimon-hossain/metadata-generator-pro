/**
 * API Key Validator
 * Validates Gemini API key by making a test request
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  message?: string;
}

/**
 * Validate Gemini API key
 * Makes a lightweight test request to verify the key works
 */
export async function validateGeminiApiKey(
  apiKey: string
): Promise<ValidationResult> {
  // Check if key is empty
  if (!apiKey || apiKey.trim().length === 0) {
    return {
      isValid: false,
      error: "API key is required",
      message: "Please enter your Gemini API key to continue.",
    };
  }

  // Check basic format (Gemini keys typically start with "AIza")
  if (!apiKey.trim().startsWith("AIza")) {
    return {
      isValid: false,
      error: "Invalid API key format",
      message:
        "Gemini API keys should start with 'AIza'. Please check your key and try again.",
    };
  }

  // Validate key length (typical Gemini keys are 39 characters)
  if (apiKey.trim().length < 30) {
    return {
      isValid: false,
      error: "API key too short",
      message:
        "The API key appears to be incomplete. Please verify and try again.",
    };
  }

  try {
    // Make a lightweight test request to validate the key
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey.trim());
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    // Test with a minimal prompt
    const result = await model.generateContent("test");
    const response = await result.response;

    // If we get here without throwing, the key is valid
    if (response) {
      return {
        isValid: true,
        message:
          "API key validated successfully! You're ready to generate metadata.",
      };
    }

    return {
      isValid: false,
      error: "Unexpected response",
      message: "Unable to validate API key. Please try again.",
    };
  } catch (error: any) {
    console.error("API validation error:", error);

    // Parse specific error types
    if (
      error.message?.includes("API_KEY_INVALID") ||
      error.message?.includes("invalid")
    ) {
      return {
        isValid: false,
        error: "Invalid API key",
        message:
          "The API key you entered is invalid. Please check your Gemini AI Studio and try again.",
      };
    }

    if (error.message?.includes("quota") || error.message?.includes("limit")) {
      return {
        isValid: false,
        error: "Quota exceeded",
        message:
          "Your API key has reached its quota limit. Please check your Google AI Studio dashboard.",
      };
    }

    if (
      error.message?.includes("permission") ||
      error.message?.includes("denied")
    ) {
      return {
        isValid: false,
        error: "Permission denied",
        message:
          "Your API key doesn't have the required permissions. Please enable Gemini API in your Google Cloud Console.",
      };
    }

    // Generic error
    return {
      isValid: false,
      error: "Validation failed",
      message:
        error.message ||
        "Unable to validate API key. Please check your internet connection and try again.",
    };
  }
}

/**
 * Quick format check without making API call
 * Useful for instant feedback while typing
 */
export function quickFormatCheck(apiKey: string): {
  valid: boolean;
  hint?: string;
} {
  if (!apiKey || apiKey.trim().length === 0) {
    return { valid: false, hint: "API key is required" };
  }

  if (!apiKey.trim().startsWith("AIza")) {
    return { valid: false, hint: "Should start with 'AIza'" };
  }

  if (apiKey.trim().length < 30) {
    return { valid: false, hint: "Key appears incomplete" };
  }

  return { valid: true };
}
