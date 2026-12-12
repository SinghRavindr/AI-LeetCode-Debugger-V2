# AI LeetCode Debugger

An AI-powered Chrome extension that provides context-aware debugging, hints, code explanations, and optimization suggestions directly within LeetCode.

## Features

- Automatic extraction of problem statements, source code, and execution results.
- Four assistance modes: Debug, Hints, Explain, and Optimise.
- Interactive AI chat with follow-up questions.
- Draggable and resizable interface.
- Syntax highlighting and Markdown support.
- Local API key storage and token usage tracking.
- Support for multiple programming languages.

## Tech Stack

- React.js
- Tailwind CSS
- JavaScript
- Vite
- Chrome Manifest V3
- Groq API (GPT-OSS 120B)

## Installation

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Build the extension:

   ```bash
   npm run build:extension
   ```

4. Open `chrome://extensions/`.
5. Enable Developer Mode.
6. Click **Load unpacked** and select the `dist` folder.

## Configuration

1. Generate a free API key at [Groq Console](https://console.groq.com/keys).
2. Open the extension settings.
3. Enter and save your API key.
4. Test the connection.
5. Open any LeetCode problem and launch AI Debugger.

## Privacy

API keys are stored locally with restricted access.
Coding context is sent to Groq when an AI request is initiated.
No separate backend or database is required.

## Limitations

- Requires an internet connection and a Groq API key.
- Subject to API rate limits.
- Conversations reset when switching problems or refreshing the page.

## Author

Ravindra Singh

[GitHub](https://github.com/SinghRavindr)
