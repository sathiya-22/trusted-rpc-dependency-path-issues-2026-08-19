console.log('[AgentRPCFixer] Background script loaded. Awaiting messages.');

// This background script acts as a trusted intermediary.
// It can receive messages from content scripts (or other extensions/native apps)
// and process them within its own trusted context.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[AgentRPCFixer] Message received in background:', message);

  if (message.type === 'RPC_REQUEST') {
    const { method, args } = message.payload;
    console.log(`[AgentRPCFixer] Processing RPC request: method='${method}', args=`, args);

    // Simulate an RPC operation that might otherwise fail due to trust path issues
    // if initiated from a less-trusted context.
    // In a real scenario, this is where you'd call browser APIs,
    // interact with other trusted extensions, or relay to a native application.
    const result = `Processed ${method} with arguments: ${JSON.stringify(args)}`;

    // Send a response back to the sender
    sendResponse({ type: 'RPC_RESPONSE', success: true, data: result });
    return true; // Indicates an asynchronous response
  }

  // Handle other message types or simply acknowledge
  sendResponse({ type: 'ACK', received: true });
  return false; // No async response for other messages
});
