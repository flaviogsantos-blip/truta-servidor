
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('TRUTA está acordado! 🤖');
});

app.post('/conversar', (req, res) => {
  const mensagem = (req.body.mensagem || '').toLowerCase();

  let resposta;

  if (mensagem.includes('oi')) {
    resposta = 'Fala, porra! Até que enfim apareceu! 😂';
  } else if (mensagem.includes('tudo bem')) {
    resposta = 'Tava uma maravilha até você começar a fazer perguntas! KKKK';
  } else if (mensagem.includes('truta')) {
    resposta = 'Fala, desgraça! Seu assistente favorito chegou! 🤖';
  } else if (mensagem.includes('obrigado') || mensagem.includes('valeu')) {
    resposta = 'De nada, caramba! Não precisa fazer discurso de agradecimento! 😂';
  } else if (mensagem.includes('bom dia')) {
    resposta = 'Bom dia, criatura! Bora fazer esse dia render!';
  } else if (mensagem.includes('boa noite')) {
    resposta = 'Boa noite! Vai dormir, pelo amor de Deus! 😂';
  } else {
    resposta = 'Puta que pariu... não entendi essa. Explica direito, meu chapa! 😂';
  }

  res.json({ resposta });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log('TRUTA ligado na porta 3000!');
});
