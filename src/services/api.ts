import { GoogleGenAI, Type } from "@google/genai";
import { AIConfig } from "./types";
let aiInstance: GoogleGenAI | null = null;
let currentGeminiKey: string | null = null;

function getAI(config?: AIConfig): GoogleGenAI {
  const customKey = config?.geminiKey;
  
  if (customKey) {
    if (!aiInstance || currentGeminiKey !== customKey) {
      aiInstance = new GoogleGenAI({
        apiKey: customKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      currentGeminiKey = customKey;
    }
    return aiInstance;
  }

  // Use backend proxy if no custom key is provided
  if (!aiInstance || currentGeminiKey !== 'proxy') {
    aiInstance = new GoogleGenAI({
      apiKey: 'proxy-key-not-used', // Dummy key to pass validation
      httpOptions: {
        baseUrl: `${window.location.origin}/api/gemini`,
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    currentGeminiKey = 'proxy';
  }
  
  return aiInstance;
}

function getModelFallbacks(requestedModel: string): string[] {
  const cleanModel = (requestedModel || "").toLowerCase().trim();
  
  if (cleanModel.includes('image')) {
    return [
      'gemini-2.5-flash-image',
      'gemini-3.1-flash-image-preview',
      'gemini-3-pro-image'
    ];
  }
  
  // Standard text models fallback list starting with the requested one if valid
  const standardList = [
    'gemini-3.5-flash',
    'gemini-flash-latest',
    'gemini-3.1-flash-lite',
    'gemini-3-flash-preview'
  ];
  
  const index = standardList.indexOf(cleanModel);
  if (index !== -1) {
    const filtered = standardList.filter(m => m !== cleanModel);
    return [requestedModel, ...filtered];
  }
  
  return [requestedModel, ...standardList];
}

// Proxy object to maintain compatibility with existing call sites
const ai = {
  models: {
    generateContent: async (params: any) => {
      const requestedModel = params.model;
      const fallbacks = getModelFallbacks(requestedModel);
      
      const config = params._config;

      let lastError: any;
      for (const model of fallbacks) {
        try {
          const attemptParams = { ...params, model };
          delete attemptParams._config;
          return await getAI(config).models.generateContent(attemptParams);
        } catch (error: any) {
          lastError = error;
          const errorMessage = error?.message?.toLowerCase() || "";
          const status = error?.status || error?.code || error?.error?.code || 0;
          
          const isRateLimit = status === 429 || errorMessage.includes("429") || errorMessage.includes("too many requests");
          const isServiceUnavailable = status === 503 || status === 504 || 
                                       errorMessage.includes("503") || errorMessage.includes("504") ||
                                       errorMessage.includes("service unavailable") || 
                                       errorMessage.includes("high demand") || 
                                       errorMessage.includes("unavailable") ||
                                       errorMessage.includes("overloaded");
          
          if (isRateLimit || isServiceUnavailable) {
            console.warn(`Model "${model}" experienced transient error (${status}). Trying next fallback...`, error.message);
            continue;
          }
          throw error;
        }
      }
      throw lastError;
    },
    generateContentStream: async (params: any) => {
      const requestedModel = params.model;
      const fallbacks = getModelFallbacks(requestedModel);
      
      const config = params._config;

      let lastError: any;
      for (const model of fallbacks) {
        try {
          const attemptParams = { ...params, model };
          delete attemptParams._config;
          return await getAI(config).models.generateContentStream(attemptParams);
        } catch (error: any) {
          lastError = error;
          const errorMessage = error?.message?.toLowerCase() || "";
          const status = error?.status || error?.code || error?.error?.code || 0;
          
          const isRateLimit = status === 429 || errorMessage.includes("429") || errorMessage.includes("too many requests");
          const isServiceUnavailable = status === 503 || status === 504 || 
                                       errorMessage.includes("503") || errorMessage.includes("504") ||
                                       errorMessage.includes("service unavailable") || 
                                       errorMessage.includes("high demand") || 
                                       errorMessage.includes("unavailable") ||
                                       errorMessage.includes("overloaded");
          
          if (isRateLimit || isServiceUnavailable) {
            console.warn(`Model "${model}" experienced transient error (${status}) during stream. Trying next fallback...`, error.message);
            continue;
          }
          throw error;
        }
      }
      throw lastError;
    }
  },
  chats: {
    create: (params: any) => {
      const config = params._config;
      const attemptParams = { ...params };
      delete attemptParams._config;
      return getAI(config).chats.create(attemptParams);
    }
  }
};

/**
 * Helper to wrap AI calls with automatic retry for transient errors.
 * Includes exponential backoff with jitter.
 */
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 5, initialDelay = 2000): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Extract error details safely
      const errorMessage = error?.message?.toLowerCase() || "";
      const status = error?.status || error?.code || error?.error?.code || 0;
      const statusText = error?.statusText || error?.error?.status || "";
      
      // Detection logic for retryable errors
      const isRateLimit = status === 429 || errorMessage.includes("429") || errorMessage.includes("too many requests");
      const isServiceUnavailable = status === 503 || status === 504 || 
                                   errorMessage.includes("503") || errorMessage.includes("504") ||
                                   errorMessage.includes("service unavailable") || 
                                   errorMessage.includes("high demand") || 
                                   errorMessage.includes("unavailable") ||
                                   statusText.includes("UNAVAILABLE");
      const isInternalError = status === 500 || errorMessage.includes("500") || 
                              errorMessage.includes("internal error") || 
                              errorMessage.includes("rpc failed") ||
                              errorMessage.includes("xhr error") ||
                              errorMessage.includes("deadline exceeded");
      const isNetworkError = errorMessage.includes("fetch failed") || 
                             errorMessage.includes("failed to fetch") || 
                             errorMessage.includes("network error") ||
                             errorMessage.includes("timeout") ||
                             errorMessage.includes("proxy");

      const isRetryable = isRateLimit || isServiceUnavailable || isInternalError || isNetworkError;

      if (isRetryable && i < maxRetries - 1) {
        // Exponential backoff: initialDelay * 2^i
        // Plus random jitter to prevent "thundering herd" effect
        const jitter = Math.random() * 1000;
        const delay = (initialDelay * Math.pow(2, i)) + jitter;
        
        console.warn(`Gemini API transient error (${status || 'unknown'}). Retrying in ${Math.round(delay)}ms... (Attempt ${i + 1}/${maxRetries})`, {
          message: error.message,
          status,
          statusText
        });
        
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // If not retryable or max retries reached, throw
      throw error;
    }
  }
  throw lastError;
}

/**
 * Helper to call OpenRouter via our backend proxy.
 */
async function callOpenRouter(prompt: string, config: AIConfig, taskType: 'analysis' | 'creative' = 'creative'): Promise<string> {
  // Use specific task model, fallback to general openRouterModel, then default to a fallback.
  let finalModel = taskType === 'analysis' 
    ? (config.openRouterAnalysisModel || config.openRouterModel || 'google/gemini-3-flash-preview')
    : (config.openRouterCreativeModel || config.openRouterModel || 'anthropic/claude-3.7-sonnet');
    
  if (finalModel === 'auto') {
    finalModel = taskType === 'analysis' ? 'google/gemini-3-flash-preview' : 'anthropic/claude-3.7-sonnet';
  }

  const response = await fetch('/api/openrouter/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      model: finalModel,
      apiKey: config.openRouterKey
    })
  });

  if (!response.ok) {
    let errorMessage = 'OpenRouter generation failed';
    try {
      if (response.headers.get('content-type')?.includes('application/json')) {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } else {
        const text = await response.text();
        errorMessage = `OpenRouter error (${response.status}): ${text.substring(0, 100)}`;
      }
    } catch (e) {
      errorMessage = `OpenRouter error (${response.status})`;
    }
    throw new Error(errorMessage);
  }

  if (!response.headers.get('content-type')?.includes('application/json')) {
    const text = await response.text();
    throw new Error(`OpenRouter returned non-JSON response: ${text.substring(0, 100)}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}
export { callOpenRouter };
async function getFileBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function resolveSongMetadata(url: string): Promise<string> {
  const tryFetch = async (targetUrl: string, options?: RequestInit) => {
    try {
      const res = await withRetry(() => fetch(targetUrl, options));
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`Fetch to ${targetUrl} failed:`, e);
    }
    return null;
  };

  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const info = await tryFetch(`${origin}/api/youtube/info?url=${encodeURIComponent(url)}`);
      if (info && info.title) {
        return `\n\n[SYSTEM METADATA RESOLUTION]: The URL has been natively resolved to the ACTUAL track: "${info.title}" ${info.author ? 'by ' + info.author : ''}. You MUST base your analysis or generation solely on this real-world track. Do NOT hallucinate the song title.`;
      }
    } else if (url.includes('spotify.com')) {
      // Use the server as a proxy for Spotify to avoid CORS issues if they arise
      const info = await tryFetch(`${origin}/api/metadata/spotify?url=${encodeURIComponent(url)}`);
      if (info && info.title) {
        return `\n\n[SYSTEM METADATA RESOLUTION]: The URL has been natively resolved to the ACTUAL track: "${info.title}". You MUST base your analysis or generation solely on this real-world track. Do NOT hallucinate the song title.`;
      }
      
      // Fallback to direct client-side fetch if server proxy fails or isn't implemented
      const directInfo = await tryFetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`);
      if (directInfo && directInfo.title) {
        return `\n\n[SYSTEM METADATA RESOLUTION]: The URL has been natively resolved to the ACTUAL track: "${directInfo.title}". You MUST base your analysis or generation solely on this real-world track. Do NOT hallucinate the song title.`;
      }
    }
  } catch (e) {
    console.error("Failed to resolve URL natively:", e);
  }
  return "";
}
export { getFileBase64, resolveSongMetadata };
function extractJson(text: string): string {
  if (!text) return "";
  
  // 1. Try to find markdown blocks first
  const blocks = Array.from(text.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/ig));
  if (blocks.length > 0) {
    // If multiple blocks, try to find the one that looks most like our expected JSON
    for (const block of blocks.reverse()) {
      const content = block[1].trim();
      if (content.startsWith('{') && content.endsWith('}')) return content;
    }
    return blocks[blocks.length - 1][1].trim();
  }
  
  // 2. Fallback: Find the first { or [ and last } or ]
  let startObj = text.indexOf('{');
  let endObj = text.lastIndexOf('}');
  let startArr = text.indexOf('[');
  let endArr = text.lastIndexOf(']');
  
  let start = -1;
  let end = -1;
  let isArray = false;
  
  if (startObj !== -1 && endObj !== -1 && startArr !== -1 && endArr !== -1) {
    if (startArr < startObj && endArr > endObj) {
      start = startArr; end = endArr; isArray = true;
    } else {
      start = startObj; end = endObj;
    }
  } else if (startObj !== -1 && endObj !== -1) {
    start = startObj; end = endObj;
  } else if (startArr !== -1 && endArr !== -1) {
    start = startArr; end = endArr; isArray = true;
  }

  if (start !== -1 && end !== -1 && end > start) {
    // Basic validation: is it likely the whole response or just a fragment?
    const candidates = [];
    
    // Find all potential JSON start/end pairs and check them
    let searchStart = 0;
    const openChar = isArray ? '[' : '{';
    const closeChar = isArray ? ']' : '}';
    
    while ((searchStart = text.indexOf(openChar, searchStart)) !== -1) {
      let searchEnd = text.lastIndexOf(closeChar);
      while (searchEnd > searchStart) {
        const potential = text.substring(searchStart, searchEnd + 1).trim();
        if (!isArray && (potential.includes('"markdown"') || potential.includes('"profile"') || potential.includes('"segments"'))) {
          candidates.push(potential);
        } else if (isArray && (potential.includes('"label"') || potential.includes('"text"'))) {
          candidates.push(potential);
        }
        searchEnd = text.lastIndexOf(closeChar, searchEnd - 1);
      }
      searchStart++;
      if (candidates.length > 5) break; // Don't over-search
    }
    
    if (candidates.length > 0) {
      // Return the longest one which is likely the full object
      return candidates.sort((a, b) => b.length - a.length)[0];
    }

    return text.substring(start, end + 1).trim();
  }
  
  return text.trim();
}
/**
 * Sanitizes a potential JSON string from an AI model.
 * Fixes common issues like invalid escape characters, raw newlines, or trailing commas.
 */
function sanitizeJson(jsonStr: string): string {
  if (!jsonStr) return "";
  
  let cleaned = jsonStr.trim();
  
  // 1. Strip potential Markdown code block indicators
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');

  // 2. Fix invalid escapes (e.g., \. or \* which are common AI failures)
  // We keep \", \\, \/, \b, \f, \n, \r, \t, \u
  cleaned = cleaned.replace(/\\([^"\\\/bfnrtu])/g, '$1');
  
  // 3. Handle invalid \u escapes
  cleaned = cleaned.replace(/\\u(?![0-9a-fA-F]{4})/g, 'u');
  
  // 4. Strip trailing commas
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  // 5. Fix common horizontal tabs and other control characters
  cleaned = cleaned.replace(/\t/g, "\\t");
  cleaned = cleaned.replace(/\r/g, "\\r");

  return cleaned;
}

/**
 * Robust JSON parsing that handles minor formatting errors, specifically unescaped newlines and nested quotes.
 */
function safeJsonParse(jsonStr: string): any {
  const sanitized = sanitizeJson(jsonStr);
  
  try {
    return JSON.parse(sanitized);
  } catch (initialError: any) {
    console.warn("Initial JSON parse failed, attempting recovery...", initialError.message);
    
    try {
      // Recovery attempt 1: Fix unescaped newlines inside string values
      // We look for any newline that is NOT followed by a structure that looks like the start of a new key ("key":)
      // or the end of an object/array (} , ]).
      let fixed = sanitized.replace(/\n(?!(?:[ \t]*["}\]])|(?:[ \t]*["\w]+":))/g, "\\n");
      return JSON.parse(fixed);
    } catch (e2) {
      try {
        // Recovery attempt 2: Escape unescaped double quotes in middle of sentences
        // This regex looks for double quotes that are surrounded by characters that 
        // usually suggest they are part of the text rather than JSON structure.
        let fixedQuotes = sanitized.replace(/(?<=[a-zA-Z0-9.,!?;:\s])"(?=[a-zA-Z0-9.,!?;:\s])/g, '\\"');
        // Re-apply newline fix
        fixedQuotes = fixedQuotes.replace(/\n(?!(?:[ \t]*["}\]])|(?:[ \t]*["\w]+":))/g, "\\n");
        return JSON.parse(fixedQuotes);
      } catch (e3) {
        try {
          // Recovery attempt 3: Most aggressive - escape ALL quotes that aren't property-adjacent
          // (i.e., property name or value start/end)
          let aggressive = sanitized.replace(/(?<![:\s[{,])"(?![\s\],}:])/g, '\\"');
          return JSON.parse(aggressive);
        } catch (e4) {
          // Final attempt: provide context
          const pos = initialError.pos !== undefined ? initialError.pos : 0;
          const start = Math.max(0, pos - 100);
          const end = Math.min(sanitized.length, pos + 200);
          const errorContext = sanitized.substring(start, end);
          console.error("All JSON recovery attempts failed.");
          throw new Error(`Failed to parse JSON response: ${initialError.message}. Error near: ...${errorContext}...`);
        }
      }
    }
  }
}

export { ai, withRetry, extractJson, sanitizeJson, safeJsonParse };