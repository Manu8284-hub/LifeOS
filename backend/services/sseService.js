const clients = new Set();

export const registerClient = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  res.write(`data: ${JSON.stringify({ type: 'connected', time: Date.now() })}\n\n`);
  const client = { res, userId: req.user?.id };
  clients.add(client);

  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch (_) {
      clearInterval(heartbeat);
      clients.delete(client);
    }
  }, 25000);
  if (typeof heartbeat.unref === 'function') {
    heartbeat.unref();
  }

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(client);
  });
};

export const broadcastEvent = (type, payload) => {
  const data = JSON.stringify({ type, payload, timestamp: Date.now() });
  for (const client of clients) {
    if (!payload?.userId || String(payload.userId) !== String(client.userId)) continue;
    try {
      client.res.write(`data: ${data}\n\n`);
    } catch (_) {
      clients.delete(client);
    }
  }
};
