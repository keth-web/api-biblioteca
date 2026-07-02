const express = require('express');
const router = express.Router();
const { readData, saveData } = require('../dataManager');

// POST /membros
router.post('/', (req, res) => {
  const { nome, email, telefone } = req.body;
  if (!nome || !email || !telefone) {
    return res.status(400).json({ error: "Campos obrigatórios faltando!" });
  }

  const data = readData();
  const novoMembro = {
    id: data.membros.length > 0 ? Math.max(...data.membros.map(m => m.id)) + 1 : 1,
    nome, email, telefone
  };

  data.membros.push(novoMembro);
  saveData(data);
  res.status(201).json(novoMembro);
});

// GET /membros
router.get('/', (req, res) => {
  const data = readData();
  res.status(200).json(data.membros);
});

// GET /membros/:id
router.get('/:id', (req, res) => {
  const data = readData();
  const membro = data.membros.find(m => m.id === Number(req.params.id));
  if (!membro) return res.status(404).json({ error: "Membro não foi encontrado!" });
  res.status(200).json(membro);
});

// PUT /membros/:id
router.put('/:id', (req, res) => {
  const data = readData();
  const idx = data.membros.findIndex(m => m.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Membro não foi encontrado!" });

  const { nome, email, telefone } = req.body;
  if (!nome || !email || !telefone) {
    return res.status(400).json({ error: "Campos obrigatórios faltando!" });
  }

  data.membros[idx] = { id: Number(req.params.id), nome, email, telefone };
  saveData(data);
  res.status(200).json({ message: "Membro atualizado!" });
});

// DELETE /membros/:id
router.delete('/:id', (req, res) => {
  const data = readData();
  const idx = data.membros.findIndex(m => m.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Membro não foi encontrado!" });

  data.membros.splice(idx, 1);
  saveData(data);
  res.status(200).json({ message: "Membro removido!" });
});

// GET /membros/:id/historico
router.get('/:id/historico', (req, res) => {
  const data = readData();
  const membroId = Number(req.params.id);
  
  const historico = data.emprestimos
    .filter(e => e.membroId === membroId)
    .map(e => {
      const livro = data.livros.find(l => l.id === e.livroId);
      return { ...e, tituloLivro: livro ? livro.titulo : "Desconhecido!" };
    });

  res.status(200).json(historico);
});

module.exports = router;