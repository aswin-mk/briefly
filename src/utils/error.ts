export function getReadableError(err: Error | undefined): string | null {
  if (!err) return null;

  try {
    const parsed = JSON.parse(err.message);
    if (parsed.error) return parsed.error;
  } catch {
    // Not JSON, fall back to raw message
  }

  if (
    err.message.includes("503") ||
    err.message.toLowerCase().includes("high demand")
  ) {
    return "The AI model is currently experiencing high demand. Please try again in a few seconds.";
  }

  if (err.message.includes("429")) {
    return "Rate limit reached. Please wait a moment before generating another summary.";
  }

  return (
    err.message || "An unexpected error occurred while generating the summary."
  );
}
