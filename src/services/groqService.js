
import { GROQ_CONFIG } from "../constants/apiConfig.js";

import { getApiKey } from "./storageService.js";

import { buildPrompt } from "./promptBuilder.js";


// Convert API errors into understandable messages
function getErrorMessage(status, data) {

  const errorCode = data?.error?.code;

  if (errorCode === "invalid_api_key") {

    return "Invalid Groq API key. Update your API key in extension settings.";

  }

  switch (status) {

    case 400:
      return "Invalid API request. Check the selected model and request configuration.";

    case 401:
      return "Authentication failed. Check your Groq API key.";

    case 403:
      return "Access denied. Check your Groq project and API permissions.";

    case 404:
      return "The selected Groq model is unavailable.";

    case 413:
      return "The request is too large. Try reducing the code or conversation length.";

    case 429:
      return "Groq API rate limit exceeded. Check your usage limits and try again later.";

    case 500:
      return "Groq encountered an internal server error.";

    case 502:
    case 503:
      return "Groq is temporarily unavailable. Try again later.";

    default:
      return `Groq API request failed (HTTP ${status}).`;

  }

}


// Extract generated text from the API response
function extractResponseText(data) {

  const choice = data?.choices?.[0];

  if (!choice) {

    throw new Error(
      "Groq returned no response."
    );

  }

  if (choice.finish_reason === "content_filter") {

    throw new Error(
      "The response was blocked by content filters."
    );

  }

  const text = choice.message?.content?.trim();

  if (!text) {

    throw new Error(

      choice.finish_reason === "length"

        ? "The model reached its completion token limit."

        : "Groq returned an empty response."

    );

  }

  if (choice.finish_reason === "length") {

    return (
      text +
      "\n\n> Response truncated because the completion token limit was reached."
    );

  }

  return text;

}


// Send an authenticated request to Groq
async function sendGroqRequest(apiKey, payload) {

  if (!apiKey?.trim()) {

    throw new Error(
      "No API key configured. Open extension settings and save your Groq API key."
    );

  }

  const endpoint =
    `${GROQ_CONFIG.BASE_URL}/chat/completions`;

  const controller = new AbortController();

  const timeoutId = setTimeout(() => {

    controller.abort();

  }, GROQ_CONFIG.REQUEST_TIMEOUT);

  try {

    const response = await fetch(endpoint, {

      method: "POST",

      headers: {

        "Content-Type": "application/json",

        Authorization: `Bearer ${apiKey}`

      },

      body: JSON.stringify(payload),

      signal: controller.signal,

      credentials: "omit"

    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {

      throw new Error(
        getErrorMessage(response.status, data)
      );

    }

    if (!data) {

      throw new Error(
        "Groq returned an invalid response."
      );

    }

    return {

      text: extractResponseText(data),

      model: data.model || GROQ_CONFIG.MODEL,

      usage: {

        inputTokens:
          data.usage?.prompt_tokens ?? null,

        outputTokens:
          data.usage?.completion_tokens ?? null,

        totalTokens:
          data.usage?.total_tokens ?? null

      }

    };

  } catch (error) {

    if (controller.signal.aborted) {

      throw new Error(
        "The Groq request timed out. Try again."
      );

    }

    if (error instanceof TypeError) {

      throw new Error(
        "Unable to connect to Groq. Check your internet connection."
      );

    }

    throw error;

  } finally {

    clearTimeout(timeoutId);

  }

}


// Generate context-aware debugging assistance
export async function generateAIResponse({

  mode = "debug",
  context,
  userMessage,
  history = []

}) {

  const apiKey = await getApiKey();

  const prompt = buildPrompt({

    mode,
    context,
    userMessage,
    history

  });

  const payload = {

    model: GROQ_CONFIG.MODEL,

    ...prompt,

    max_completion_tokens:
      GROQ_CONFIG.MAX_COMPLETION_TOKENS,

    reasoning_effort:
      GROQ_CONFIG.REASONING_EFFORT,

    stream: false

  };

  return await sendGroqRequest(
    apiKey,
    payload
  );

}


// Verify API key and model connectivity
export async function testGroqConnection() {

  const apiKey = await getApiKey();

  const payload = {

    model: GROQ_CONFIG.MODEL,

    messages: [

      {

        role: "user",

        content: "Reply with only the word OK."

      }

    ],

    max_completion_tokens: 256,

    reasoning_effort: "low",

    stream: false

  };

  const result = await sendGroqRequest(
    apiKey,
    payload
  );

  return {

    success: true,

    model: result.model,

    message: "Groq API connection successful.",

    usage: result.usage

  };

}
