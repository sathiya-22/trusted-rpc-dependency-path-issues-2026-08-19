# Agent Browser RPC Trust Path Fixer

## The Problem
Developers building agentic AI systems that interact with web browsers often encounter a frustrating security error: "'Trusted RPC dependency is not within a trusted code path'". This typically happens when a browser extension, crucial for agent functionality (e.g., controlling the browser, extracting data, or interacting with web elements), attempts to initialize or communicate, but its code path is not recognized as "trusted" by the browser's security mechanisms. This effectively cripples agents relying on these browser interactions, preventing them from accessing necessary functionalities. This is not a problem with the agent's logic itself, but with the environment's security posture regarding the browser extension.

## Why this Project Shape/Stack?
This problem is fundamentally about the browser's security model and the execution context of extensions. A browser extension, specifically a WebExtension, is the most direct and effective way to address this. It allows us to:
1. **Directly interact with the browser's APIs**: We can inspect and potentially influence the trust context of other extensions or provide a secure RPC bridge.
2. **Operate within the browser's security sandbox**: This allows us to observe and potentially log the events leading to the "trusted path" error more effectively than an external process.
3. **Provide a trusted intermediary**: Our extension can act as a trusted "broker" for RPC calls between an external agent controller and other browser extensions, ensuring all communication passes through a recognized and trusted code path.

We've chosen a minimalist WebExtension (manifest v3) in TypeScript to demonstrate the core concept. It provides a simple content script that can be injected into pages and a background script that acts as an RPC relay, showing how a "trusted" extension can bridge communication.

## Setup and Usage (Zero API Keys Required)

This prototype does not involve LLMs directly, as the problem is purely environmental/security-related within the browser. Therefore, no API keys are needed or supported.

1.  **Clone this repository:**
    ```bash
    git clone https://github.com/your-org/agent-browser-rpc-fixer.git
    cd agent-browser-rpc-fixer
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Build the extension:**
    ```bash
    npm run build
    ```
    This will create a `dist` directory containing the compiled extension.

4.  **Load the extension in your browser:**
    *   **Google Chrome:**
        1.  Open Chrome and navigate to `chrome://extensions`.
        2.  Enable "Developer mode" using the toggle in the top right.
        3.  Click "Load unpacked".
        4.  Navigate to the `dist` directory inside your cloned project and select it.
    *   **Mozilla Firefox:**
        1.  Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
        2.  Click "Load Temporary Add-on...".
        3.  Navigate to the `dist` directory and select the `manifest.json` file.

5.  **Observe the functionality:**
    *   Once loaded, navigate to any webpage.
    *   Open your browser's developer console (F12).
    *   You should see a log message from our content script: `[AgentRPCFixer] Content script loaded. Ready to relay RPC.`
    *   To simulate an RPC call *through* our trusted extension:
        *   In the browser's developer console, type:
            ```javascript
            chrome.runtime.sendMessage({ type: 'RPC_REQUEST', payload: { method: 'exampleMethod', args: ['arg1', 123] } });
            ```
        *   You will see a log in the *extension's background page console* (which you can access via `chrome://extensions` -> "Inspect views: background page" for Chrome, or `about:debugging` -> "Inspect" for Firefox) indicating the request was received and processed.
        *   You'll also see a response logged in the webpage's console, showing the successful relay.

This demonstrates how a trusted extension can receive RPC requests (e.g., from an external agent controller via Native Messaging, or from another less-trusted extension via message passing) and relay them or process them using its own trusted context, thus bypassing the "trusted code path" issues for other components.

## Optional Real-LLM Adapter
Not applicable. This project addresses a browser security and trust path issue, not an LLM interaction problem.

---
