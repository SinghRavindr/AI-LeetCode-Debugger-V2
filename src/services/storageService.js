
const API_KEY_STORAGE = "groqApiKey";

// Restrict storage access to trusted extension contexts
export async function initializeSecureStorage() {

  await chrome.storage.local.setAccessLevel({
    accessLevel: "TRUSTED_CONTEXTS"
  });

}

// Save or update the Groq API key
export async function saveApiKey(apiKey) {

  if (typeof apiKey !== "string") {

    throw new Error("Invalid API key.");

  }

  const cleanedKey = apiKey.trim();

  if (!cleanedKey) {

    throw new Error("API key cannot be empty.");

  }

  if (!cleanedKey.startsWith("gsk_")) {

    throw new Error("Invalid Groq API key format.");

  }

  if (!/^gsk_[a-zA-Z0-9]+$/.test(cleanedKey)) {

    throw new Error(
      "API key contains invalid characters."
    );

  }

  await initializeSecureStorage();

  await chrome.storage.local.set({
    [API_KEY_STORAGE]: cleanedKey
  });

}

// Retrieve the saved Groq API key
export async function getApiKey() {

  await initializeSecureStorage();

  const result = await chrome.storage.local.get(
    API_KEY_STORAGE
  );

  return result[API_KEY_STORAGE] || "";

}

// Remove the saved Groq API key
export async function removeApiKey() {

  await initializeSecureStorage();

  await chrome.storage.local.remove(
    API_KEY_STORAGE
  );

}

// Check whether an API key is configured
export async function hasApiKey() {

  const apiKey = await getApiKey();

  return Boolean(apiKey);

}
