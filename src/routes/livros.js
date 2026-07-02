const express = require('express');
const router = express.Router();
const { readData, saveData } = require('../dataManager');

// POST /livros
router.post('/', (req, res) => {
  const { titulo, autor, ano, isbn, quantidade } = req.body;
  if (!titulo || !autor || !ano || !isbn || quantidade === undefined) {
    return res.status(400).json({ error: "Campos obrigatórios faltando!" });
  }

  const data = readData();
  const novoLivro = {
    id: data.livros.length > 0 ? Math.max(...data.livros.map(l => l.id)) + 1 : 1,
    titulo, autor, ano, isbn, quantidade: Number(quantidade)
  };

  data.livros.push(novoLivro);
  saveData(data);
  res.status(201).json(novoLivro);
});

// GET /livros
router.get('/', (req, res) => {
  const data = readData();
  res.status(200).json(data.livros);
});

// GET /livros/:id
router.get('/:id', (req, res) => {
  const data = readData();
  const livro = data.livros.find(l => l.id === Number(req.params.id));
  if (!livro) return res.status(404).json({ error: "Livro não foi encontrado!" });
  res.status(200).json(livro);
});

// PUT /livros/:id
router.put('/:id', (req, res) => {
  const data = readData();
  const idx = data.livros.findIndex(l => l.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Livro não foi encontrad!" });

  const { titulo, autor, ano, isbn, quantidade } = req.body;
  if (!titulo || !autor || !ano || !isbn || quantidade === undefined) {
    return res.status(400).json({ error: "Campos obrigatórios faltando!" });
  }

  data.livros[idx] = { id: Number(req.params.id), titulo, autor, ano, isbn, quantidade: Number(quantidade) };
  saveData(data);
  res.status(200).json({ message: "Livro atualizado!" });
});

// DELETE /livros/:id
router.delete('/:id', (req, res) => {
  const data = readData();
  const idx = data.livros.findIndex(l => l.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Livro não encontrado" });

  data.livros.splice(idx, 1);
  saveData(data);
  res.status(200).json({ message: "Livro removido!" });
});

module.exports = router;