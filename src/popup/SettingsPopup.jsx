
import { useState, useEffect } from "react";

import {
  Bot,
  Eye,
  EyeOff,
  Save,
  Trash2,
  Wifi,
  KeyRound,
  ShieldCheck,
  ExternalLink,
  Info,
  CheckCircle2,
  AlertCircle,
  LoaderCircle
} from "lucide-react";

import {
  saveApiKey,
  getApiKey,
  removeApiKey
} from "../services/storageService.js";

import "../styles/popup.css";

function SettingsPopup() {

  const [apiKey, setApiKey] = useState("");
  const [savedKey, setSavedKey] = useState("");

  const [showKey, setShowKey] = useState(false);

  const [loading, setLoading] = useState(true);

  const [activeAction, setActiveAction] = useState(null);

  const [status, setStatus] = useState(null);

  const [connectionVerified, setConnectionVerified] =
    useState(false);

  const [connectedModel, setConnectedModel] =
    useState("");

  const busy = activeAction !== null;

  const isConfigured = Boolean(savedKey);

  const hasChanges = apiKey.trim() !== savedKey;


  // Load saved Groq API key
  useEffect(() => {

    let active = true;

    getApiKey()

      .then(key => {

        if (!active) {
          return;
        }

        setApiKey(key);
        setSavedKey(key);

      })

      .catch(() => {

        if (active) {

          setStatus({

            type: "error",

            message:
              "Unable to load saved API settings."

          });

        }

      })

      .finally(() => {

        if (active) {

          setLoading(false);

        }

      });

    return () => {
      active = false;
    };

  }, []);


  // Save or update Groq API credentials
  async function handleSave() {

    const cleanedKey = apiKey.trim();

    if (!cleanedKey || busy) {
      return;
    }

    setActiveAction("save");
    setStatus(null);

    try {

      await saveApiKey(cleanedKey);

      setApiKey(cleanedKey);
      setSavedKey(cleanedKey);

      setShowKey(false);

      setConnectionVerified(false);
      setConnectedModel("");

      setStatus({

        type: "success",

        message:
          "API key saved successfully. Test the connection to verify it."

      });

    } catch (error) {

      setStatus({

        type: "error",

        message:
          error.message || "Unable to save the API key."

      });

    } finally {

      setActiveAction(null);

    }
  }


  // Remove stored credentials
  async function handleRemove() {

    if (busy) {
      return;
    }

    setActiveAction("remove");
    setStatus(null);

    try {

      await removeApiKey();

      setApiKey("");
      setSavedKey("");

      setShowKey(false);

      setConnectionVerified(false);
      setConnectedModel("");

      setStatus({

        type: "success",

        message: "API key removed successfully."

      });

    } catch {

      setStatus({

        type: "error",

        message: "Unable to remove the API key."

      });

    } finally {

      setActiveAction(null);

    }
  }


  // Test actual Groq API connectivity
  async function handleTest() {

    if (
      busy ||
      !isConfigured ||
      hasChanges
    ) {

      return;

    }

    setActiveAction("test");
    setStatus(null);

    setConnectionVerified(false);
    setConnectedModel("");

    try {

      const response = await chrome.runtime.sendMessage({

        type: "TEST_API_CONNECTION"

      });

      if (!response?.success) {

        throw new Error(

          response?.message ||

          "Unable to connect to Groq."

        );

      }

      setConnectionVerified(true);

      setConnectedModel(response.model || "");

      setStatus({

        type: "success",

        message: "Groq API connection successful."

      });

    } catch (error) {

      setConnectionVerified(false);

      setStatus({

        type: "error",

        message:
          error.message ||
          "Groq connection test failed."

      });

    } finally {

      setActiveAction(null);

    }
  }


  // Determine current configuration status
  function getConfigurationStatus() {

    if (loading) {
      return "Loading...";
    }

    if (activeAction === "test") {
      return "Connecting...";
    }

    if (connectionVerified && !hasChanges) {
      return "Connected";
    }

    if (isConfigured) {
      return "Key saved";
    }

    return "Not configured";

  }


  return (

    <main className="settings-popup">

      {/* Extension header */}
      <header className="popup-header">

        <div className="popup-logo">

          <Bot size={28} />

        </div>

        <div>

          <h1>AI LeetCode Debugger</h1>

          <p>Extension Settings · v1.0.0</p>

        </div>

      </header>


      {/* API configuration */}
      <section className="settings-section">

        <div className="section-heading">

          <div className="section-title">

            <KeyRound size={18} />

            <h2>Groq API Configuration</h2>

          </div>

          <span

            className={`status-indicator ${
              isConfigured ? "configured" : ""
            }`}

          >

            <span className="status-dot" />

            {getConfigurationStatus()}

          </span>

        </div>

        <p className="section-description">

          Connect your Groq API key to enable
          intelligent coding assistance.

        </p>

        <label htmlFor="api-key">

          API Key

        </label>

        <div className="key-input-container">

          <input

            id="api-key"

            type={showKey ? "text" : "password"}

            value={apiKey}

            onChange={event => {

              setApiKey(event.target.value);

              setStatus(null);

              setConnectionVerified(false);
              setConnectedModel("");

            }}

            placeholder="Enter your Groq API key"

            autoComplete="off"

            spellCheck={false}

            disabled={loading || busy}

          />

          <button

            type="button"

            className="visibility-button"

            onClick={() => setShowKey(
              previous => !previous
            )}

            disabled={loading || busy || !apiKey}

            aria-label={
              showKey ? "Hide API key" : "Show API key"
            }

          >

            {showKey

              ? <EyeOff size={18} />

              : <Eye size={18} />

            }

          </button>

        </div>


        {/* Unsaved changes */}
        {hasChanges && !loading && (

          <p className="unsaved-notice">

            You have unsaved changes.

          </p>

        )}


        {/* Save or update API key */}
        <button

          type="button"

          className="primary-button"

          onClick={handleSave}

          disabled={
            loading ||
            busy ||
            !apiKey.trim() ||
            !hasChanges
          }

        >

          {activeAction === "save"

            ? <LoaderCircle
                size={17}
                className="popup-spinner"
              />

            : <Save size={17} />

          }

          {activeAction === "save"

            ? "Saving..."

            : isConfigured

              ? "Update API Key"

              : "Save API Key"

          }

        </button>


        {/* Additional actions */}
        <div className="button-grid">

          <button

            type="button"

            className="secondary-button"

            onClick={handleTest}

            disabled={
              loading ||
              busy ||
              !isConfigured ||
              hasChanges
            }

          >

            {activeAction === "test"

              ? <LoaderCircle
                  size={16}
                  className="popup-spinner"
                />

              : <Wifi size={16} />

            }

            {activeAction === "test"

              ? "Connecting..."

              : "Test Connection"

            }

          </button>

          <button

            type="button"

            className="danger-button"

            onClick={handleRemove}

            disabled={
              loading ||
              busy ||
              (!isConfigured && !apiKey)
            }

          >

            {activeAction === "remove"

              ? <LoaderCircle
                  size={16}
                  className="popup-spinner"
                />

              : <Trash2 size={16} />

            }

            {activeAction === "remove"

              ? "Removing..."

              : "Remove Key"

            }

          </button>

        </div>


        {/* Status messages */}
        {status && (

          <div

            className={`status-message ${status.type}`}

            role="status"

          >

            {status.type === "success"

              ? <CheckCircle2 size={16} />

              : status.type === "error"

                ? <AlertCircle size={16} />

                : <Info size={16} />

            }

            <span>{status.message}</span>

          </div>

        )}


        {/* Connected model information */}
        {connectionVerified && connectedModel && (

          <div className="connected-model">

            <span>Active AI model</span>

            <strong>{connectedModel}</strong>

          </div>

        )}

      </section>


      {/* Privacy information */}
      <section className="privacy-card">

        <div className="section-title">

          <ShieldCheck size={19} />

          <h2>Privacy & Security</h2>

        </div>

        <p>

          Your API key is stored locally in your
          browser, with access restricted to trusted
          extension components.

        </p>

        <p>

          Local storage is not an encrypted
          credential vault. Never share your API key.

        </p>

        <p>

          Your code, problem context, execution results
          and recent conversation messages are sent to
          Groq when you request AI assistance.

        </p>

        <p>

          API usage is subject to your Groq account's
          billing configuration, privacy policies
          and usage limits.

        </p>

      </section>


      {/* Resource links */}
      <section className="resource-links">

        <a

          href="https://console.groq.com/keys"

          target="_blank"

          rel="noopener noreferrer"

        >

          Get a Groq API key

          <ExternalLink size={14} />

        </a>

        <a

          href="https://console.groq.com/settings/limits"

          target="_blank"

          rel="noopener noreferrer"

        >

          Check API usage and limits

          <ExternalLink size={14} />

        </a>

        <a

          href="https://leetcode.com/problemset/"

          target="_blank"

          rel="noopener noreferrer"

        >

          Open LeetCode

          <ExternalLink size={14} />

        </a>

      </section>


      {/* Footer */}
      <footer className="popup-footer">

        <p>AI LeetCode Debugger</p>

        <span>Powered by Groq</span>

      </footer>

    </main>

  );
}

export default SettingsPopup;
