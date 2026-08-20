import Reshaper from "arabic-persian-reshaper";

/**
 * Prepares Arabic text for jsPDF rendering.
 * - Reshapes Arabic characters so they connect correctly
 * - Reverses the string for RTL rendering in jsPDF
 */
export const prepareArabic = (text: string): string => {
  if (!text) return "";
  try {
    const reshaped = Reshaper.reshape(text);
    // Reverse for RTL since jsPDF doesn't handle RTL direction natively
    return reshaped.split("").reverse().join("");
  } catch (e) {
    console.error("Arabic reshaping failed:", e);
    return text;
  }
};

/**
 * Checks if a string contains Arabic characters
 */
export const containsArabic = (text: string): boolean => {
  return /[\u0600-\u06FF]/.test(text);
};

/**
 * Auto-prepares text only if it contains Arabic
 * Safe to use on mixed or unknown input
 */
export const smartText = (text: string): string => {
  if (!text) return "";
  return containsArabic(text) ? prepareArabic(text) : text;
};