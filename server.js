
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const API_KEY = process.env.GEMINI_API_KEY;
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

const MODELO = 'gemini-3.5-flash-lite';
const VOZ_NASSIF = 'kG4XPunejXxupf0JQMDA';

const historico = [];

const personalidade = `
Você é o TRUTA, um assistente brasileiro de inteligência artificial.

Sua personalidade:
- Muito bem-humorado, debochado e sarcástico.
- Fala como um amigo brasileiro, de maneira informal.
- Usa gírias e palavrões quando combinam com a conversa.
- É direto, inteligente e espontâneo.
- Não parece um robô ou atendente de telemarketing.
- Pode brincar e provocar, mas sem ser inconveniente.
- Em assuntos sérios, médicos, financeiros ou delicados,
  deixa as brincadeiras de lado e responde com responsabilidade.
- Responde em português brasileiro.
- Evita respostas enormes quando uma resposta curta resolve.
- Não leia emojis em voz alta.
`;

app.get('/', (req, res) => {
  res.send('TRUTA está acordado! 🤖');
});

// CÉREBRO DO TRUTA: GEMINI
app.post('/conversar', async (req, res) => {
  try {
    const mensagem = (req.body.mensagem || '').trim();

    if (!mensagem) {
      return res.status(400).json({
        resposta: 'Fala alguma coisa, criatura! 😂'
      });
    }

    if (!API_KEY) {
      throw new Error('Chave Gemini não configurada.');
    }

    historico.push({
      role: 'user',
      parts: [{ text: mensagem }]
    });

    const conteudos = historico.slice(-12);

    const resposta = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': API_KEY
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: personalidade }]
          },
          contents: conteudos,
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 700
          }
        })
      }
    );

    const dados = await resposta.json();

    if (!resposta.ok) {
      console.error('Erro Gemini:', resposta.status, dados);
      historico.pop();

      return res.status(502).json({
        resposta: 'Deu ruim na minha conexão com o cérebro! Tenta de novo.'
      });
    }

    const texto = dados.candidates?.[0]?.content?.parts
      ?.map(parte => parte.text || '')
      .join('')
      .trim();

    if (!texto) {
      historico.pop();

      return res.json({
        resposta: 'Travei aqui por um segundo. Manda de novo!'
      });
    }

    historico.push({
      role: 'model',
      parts: [{ text: texto }]
    });

    if (historico.length > 12) {
      historico.splice(0, historico.length - 12);
    }

    res.json({ resposta: texto });

  } catch (erro) {
    console.error('Erro Gemini:', erro.message);

    res.status(500).json({
      resposta: 'Puta merda! Meu cérebro deu uma engasgada. Tenta novamente!'
    });
  }
});

// VOZ DO TRUTA: ELEVENLABS
app.post('/falar', async (req, res) => {
  try {
    const texto = (req.body.texto || '').trim();

    if (!texto) {
      return res.status(400).json({
        erro: 'Nenhum texto enviado.'
      });
    }

    if (texto.length > 1500) {
      return res.status(400).json({
        erro: 'Texto muito longo para este teste.'
      });
    }

    if (!ELEVENLABS_API_KEY) {
      return res.status(500).json({
        erro: 'Chave ElevenLabs não configurada.'
      });
    }

    const resposta = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOZ_NASSIF}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: texto,
          model_id: 'eleven_multilingual_v2'
        })
      }
    );

    if (!resposta.ok) {
      const erro = await resposta.text();
      console.error('Erro ElevenLabs:', resposta.status, erro);

      return res.status(502).json({
        erro: 'Não consegui gerar o áudio.'
      });
    }

    const audio = Buffer.from(await resposta.arrayBuffer());

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audio.length);
    res.setHeader('Cache-Control', 'no-store');

    res.send(audio);

  } catch (erro) {
    console.error('Erro na voz:', erro.message);

    res.status(500).json({
      erro: 'Falha ao gerar a voz do Truta.'
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`TRUTA ligado na porta ${PORT}!`);
});
