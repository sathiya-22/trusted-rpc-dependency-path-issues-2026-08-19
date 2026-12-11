import './background';

describe('Background Script RPC Handler', () => {
  let messageListener: (message: any, sender: any, sendResponse: any) => boolean | void;

  beforeEach(() => {
    jest.clearAllMocks();
    // Retrieve the registered chrome.runtime.onMessage listener
    const addListenerMock = chrome.runtime.onMessage.addListener as jest.Mock;
    const lastCall = addListenerMock.mock.calls[addListenerMock.mock.calls.length - 1];
    messageListener = lastCall[0];
  });

  test('should process valid RPC_REQUEST and return success response asynchronously', () => {
    const message = {
      type: 'RPC_REQUEST',
      payload: { method: 'testMethod', args: [1, 'two'] }
    };
    const sendResponse = jest.fn();
    const sender = {};

    const isAsync = messageListener(message, sender, sendResponse);

    expect(isAsync).toBe(true);
    expect(sendResponse).toHaveBeenCalledWith({
      type: 'RPC_RESPONSE',
      success: true,
      data: 'Processed testMethod with arguments: [1,"two"]'
    });
  });

  test('should handle unknown message types with acknowledgment', () => {
    const message = { type: 'UNKNOWN_TYPE' };
    const sendResponse = jest.fn();
    const sender = {};

    const isAsync = messageListener(message, sender, sendResponse);

    expect(isAsync).toBe(false);
    expect(sendResponse).toHaveBeenCalledWith({
      type: 'ACK',
      received: true
    });
  });
});
