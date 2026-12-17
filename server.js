
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;

const MODELO = 'gemini-3.5-flash-lite';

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
- Não leia emojis em voz alta: simplesmente não os inclua
  em suas respostas quando possível.
`;

app.get('/', (req, res) => {
  res.send('TRUTA está acordado! 🤖');
});

app.post('/conversar', async (req, res) => {
  try {
    const mensagem = (req.body.mensagem || '').trim();

    if (!mensagem) {
      return res.status(400).json({
        resposta: 'Fala alguma coisa, criatura! 😂'
      });
    }

    if (!API_KEY) {
      throw new Error('Chave Gemini não configurada no servidor.');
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
        resposta: 'Deu ruim na minha conexão com o cérebro! Tenta de novo daqui a pouco.'
      });
    }

    const texto =
      dados.candidates?.[0]?.content?.parts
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
    console.error('Erro no servidor:', erro.message);

    res.status(500).json({
      resposta: 'Puta merda! Meu cérebro deu uma engasgada. Tenta novamente!'
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`TRUTA ligado na porta ${PORT}!`);
});
