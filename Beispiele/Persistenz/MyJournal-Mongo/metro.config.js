const http = require('http');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules ?? {}),
  'react-native-screens': path.resolve(__dirname, 'node_modules/react-native-screens'),
};

// Ohne EXPO_PUBLIC_API_URL holt das Handy /api/ über den Expo-Server.
// Der leitet nur diesen Pfad an das Backend auf Port 3000 weiter.
config.server.enhanceMiddleware = (metroMiddleware) => {
  return (req, res, next) => {
    const url = req.url ?? '';
    if (!url.startsWith('/api/')) {
      return metroMiddleware(req, res, next);
    }

    const headers = { ...req.headers, host: '127.0.0.1:3000' };
    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path: url,
        method: req.method,
        headers,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );
    proxyReq.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
      }
      res.end(JSON.stringify({ error: 'Das Backend auf Port 3000 läuft nicht.' }));
    });
    req.pipe(proxyReq);
  };
};

module.exports = config;
