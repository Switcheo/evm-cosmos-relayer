import WebSocket from 'isomorphic-ws';
import { SafeWebSocket } from '../../listeners/AxelarListener/AxelarListener';

jest.mock('../../logger', () => ({ logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() } }))

// 10.255.255.1 never answers, so a socket to it stays CONNECTING until it is closed.
const UNREACHABLE = 'ws://10.255.255.1:26657/websocket';

describe('SafeWebSocket', () => {
  it('survives a close mid-handshake, as reconnecting-websocket does on a connect timeout', async () => {
    const ws = new SafeWebSocket(UNREACHABLE);
    // the listener it was built with is the one left once reconnecting-websocket strips its own
    expect(ws.listenerCount('error')).toBe(1);

    const errors: string[] = [];
    ws.on('error', (error) => errors.push(error.message));
    ws.close();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(errors).toEqual(['WebSocket was closed before the connection was established']);
  });

  it('a plain socket has no standing error listener, so the same close is fatal', () => {
    const ws = new WebSocket(UNREACHABLE);
    expect(ws.listenerCount('error')).toBe(0);
    // A listener is attached only here, so this test process does not crash.
    ws.on('error', () => undefined);
    ws.close();
  });
});
