console.log('[AgentRPCFixer] Content script loaded. Ready to relay RPC.');

// This content script is injected into every page.
// It can act as a bridge between the webpage context (potentially untrusted)
// and the trusted background script.

// Example: Listen for RPC requests from the webpage (or an injected script)
// and forward them to the background script.
window.addEventListener('message', (event) => {
  // We only accept messages from ourselves or trusted origins
  if (event.source !== window || !event.data || event.data.source !== 'agent-rpc-client') {
    return;
  }

  if (event.data.type === 'REQUEST_BACKGROUND_RPC') {
    console.log('[AgentRPCFixer] Forwarding RPC request from page to background:', event.data.payload);
    chrome.runtime.sendMessage({ type: 'RPC_REQUEST', payload: event.data.payload })
      .then(response => {
        console.log('[AgentRPCFixer] Background RPC response:', response);
        // Send response back to the original client on the page
        window.postMessage({
          source: 'agent-rpc-fixer',
          type: 'BACKGROUND_RPC_RESPONSE',
          payload: response
        }, '*');
      })
      .catch(error => {
        console.error('[AgentRPCFixer] Error sending message to background:', error);
        window.postMessage({
          source: 'agent-rpc-fixer',
          type: 'BACKGROUND_RPC_ERROR',
          payload: error.message
        }, '*');
      });
  }
});

// For demonstration, we also show how to initiate a message from the webpage
// (e.g., from your agent's client-side script) to our background script.
// This is what you'd type in the browser console.
// This is just for testing the communication path. In a real agent,
// an external controller might use Native Messaging to talk to the background script directly.
declare global {
  interface Window {
    simulateAgentRpc: (method: string, args: any[]) => Promise<any>;
  }
}

window.simulateAgentRpc = (method: string, args: any[]): Promise<any> => {
  return new Promise((resolve, reject) => {
    const handler = (event: MessageEvent) => {
      if (event.source === window && event.data && event.data.source === 'agent-rpc-fixer') {
        if (event.data.type === 'BACKGROUND_RPC_RESPONSE') {
          window.removeEventListener('message', handler);
          resolve(event.data.payload);
        } else if (event.data.type === 'BACKGROUND_RPC_ERROR') {
          window.removeEventListener('message', handler);
          reject(new Error(event.data.payload));
        }
      }
    };
    window.addEventListener('message', handler);

    window.postMessage({
      source: 'agent-rpc-client',
      type: 'REQUEST_BACKGROUND_RPC',
      payload: { method, args }
    }, '*');
  });
};

// Example usage in the browser console:
// simulateAgentRpc('myCustomAgentMethod', ['data1', { id: 123 }])
//   .then(response => console.log('Agent RPC response:', response))
//   .catch(error => console.error('Agent RPC error:', error));
