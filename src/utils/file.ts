const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024;

export function isPdfFile(file: File) {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}

export function validateFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const isAllowed =
    file.type === "application/pdf" ||
    file.type === "text/plain" ||
    name.endsWith(".pdf") ||
    name.endsWith(".txt") ||
    name.endsWith(".md");

  if (!isAllowed) return "Only PDF, TXT and MD files are supported.";

  if (file.size > MAX_FILE_SIZE_BYTES) return "File must be smaller than 4 MB.";

  return null;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]);
    };
    reader.onerror = (err) => reject(err);
  });
}
