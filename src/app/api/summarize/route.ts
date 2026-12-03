import { extractTextFromUrl } from "@/utils/url";
import { groq } from "@ai-sdk/groq";
import { streamText } from "ai";

import { createRequire } from "module";

const require = createRequire(import.meta.url);

export const maxDuration = 30;

const MODELS = [
  "openai/gpt-oss-120b",
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "llama-3.1-8b-instant",
];

export async function POST(req: Request) {
  try {
    const { prompt, format, file, url, summaryLength, customInstructions } =
      await req.json();

    let sourceText = prompt;

    if (url) {
      try {
        sourceText = await extractTextFromUrl(url);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to extract content from URL.";
        return new Response(JSON.stringify({ error: message }), {
          status: 400,
        });
      }
    } else if (file?.data && file?.mediaType === "application/pdf") {
      const pdfBuffer = Buffer.from(file.data, "base64");
      const pdfModule = require("pdf-parse");
      const pdfParse = pdfModule.default ?? pdfModule;

      let extractedText = "";
      if (typeof pdfParse === "function") {
        // pdf-parse v1.x
        const parsed = await pdfParse(pdfBuffer);
        extractedText = parsed.text;
      } else if (pdfModule.PDFParse) {
        // pdf-parse v2.x
        const parser = new pdfModule.PDFParse({ data: pdfBuffer });
        const parsed = await parser.getText();
        extractedText = parsed.text;
      }

      sourceText = extractedText?.trim();

      if (!sourceText) {
        return new Response(
          JSON.stringify({
            error:
              "Could not extract readable text from this PDF. It may be a scanned image.",
          }),
          { status: 400 },
        );
      }
    }

    const input = `
      You are an expert research assistant. Distill the following content into a high-quality summary.
      
      Requirements:
      - Format: ${format}
      - Detail Level: ${summaryLength || "Balanced"}
      ${customInstructions ? `- Additional Instructions: ${customInstructions}` : ""}
      - Output: Use clean Markdown formatting. Do not use generic introductions like "Here is the summary".
      
      Content to summarize:
      """
      ${sourceText}
      """
    `;

    for (let i = 0; i < MODELS.length; i++) {
      try {
        const result = streamText({
          model: groq(MODELS[i]),
          maxRetries: 0,
          abortSignal: AbortSignal.timeout(8000),
          prompt: input,
          temperature: 0.3,
        });

        const iterator = result.textStream[Symbol.asyncIterator]();
        const firstChunk = await iterator.next();

        const stream = new ReadableStream({
          async start(controller) {
            if (!firstChunk.done && firstChunk.value) {
              controller.enqueue(new TextEncoder().encode(firstChunk.value));
            }
            for await (const chunk of {
              [Symbol.asyncIterator]: () => iterator,
            }) {
              controller.enqueue(new TextEncoder().encode(chunk));
            }
            controller.close();
          },
        });

        return new Response(stream, {
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      } catch (err: unknown) {
        const isLastModel = i === MODELS.length - 1;
        if (isLastModel) throw err;
        console.warn(
          `${MODELS[i]} failed, falling back to ${MODELS[i + 1]}...`,
        );
      }
    }

    return new Response(JSON.stringify({ error: "All models unavailable" }), {
      status: 503,
    });
  } catch (error: unknown) {
    console.error("AI Streaming Error:", error);
    const status = (error as { statusCode?: number })?.statusCode || 500;
    const message =
      error instanceof Error ? error.message : "Failed to generate summary";
    return new Response(JSON.stringify({ error: message }), { status });
  }
}
