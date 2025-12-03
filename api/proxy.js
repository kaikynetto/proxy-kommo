import express from 'express';
import fetch from 'node-fetch';

const app = express();

// Permite receber JSON
app.use(express.json());

// Proxy genérico
app.all('/api/:path*', async (req, res) => {
  try {
    // Monta URL final para Kommo
    const kommoUrl = `https://nsemfronteiras.kommo.com/${req.params.path}${req.params[0] ?? ''}${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`;

    // Recebe Bearer token da requisição original
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Bearer token obrigatório' });
    }

    // Headers para Kommo
    const headers = {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0',
      Accept: '*/*',
      Origin: 'https://nsemfronteiras.kommo.com',
      Referer: 'https://nsemfronteiras.kommo.com',
      Authorization: authHeader, // usa o Bearer que veio na requisição
    };

    // Faz requisição para Kommo
    const response = await fetch(kommoUrl, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? null : JSON.stringify(req.body),
    });

    const data = await response.text();

    // Retorna status e corpo
    res.status(response.status).send(data);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro no proxy' });
  }
});

export default app;

