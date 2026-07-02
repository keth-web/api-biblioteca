const express = require('express');
const router = express.Router();
const { readData, saveData } = require('../dataManager');

// POST /emprestimos
router.post('/', (req, res) => {
  const { libroId, membroId, livroId: reqLivroId, membroId: reqMembroId, dataDevolucao } = req.body;
  
  const lId = libroId || reqLivroId || req.body.livro;
  const mId = membroId || reqMembroId || req.body.membro;

  if (!lId || !mId) {
    return res.status(400).json({ error: "Campos obrigatórios faltando!" });
  }

  const livroIdFinal = lId;
  const membroIdFinal = mId;

  const data = readData();
  const livro = data.livros.find(l => l.id === Number(livroIdFinal));
  const membro = data.membros.find(m => m.id === Number(membroIdFinal));

  if (!livro) return res.status(404).json({ error: "Livro não foi encontrado!" });
  if (!membro) return res.status(404).json({ error: "Membro não foi encontrado!" });

  // Regra de Estoque (Validação 409)
  const ativos = data.emprestimos.filter(e => e.livroId === livro.id && !e.devolvido).length;
  if (livro.quantidade - ativos <= 0) {
    return res.status(409).json({ error: "Livro indisponível!" });
  }

  const novoEmprestimo = {
    id: data.emprestimos.length > 0 ? Math.max(...data.emprestimos.map(e => e.id)) + 1 : 1,
    livroId: Number(livroIdFinal),
    membroId: Number(membroIdFinal),
    dataDevolucao, 
    devolvido: false
  };

  data.emprestimos.push(novoEmprestimo);
  saveData(data);
  res.status(201).json(novoEmprestimo);
});

// PUT /emprestimos/:id/devolver
router.put('/:id/devolver', (req, res) => {
  const data = readData();
  const emprestimo = data.emprestimos.find(e => e.id === Number(req.params.id));

  if (!emprestimo) return res.status(404).json({ error: "Empréstimo não foi encontrado!" });

  emprestimo.devolvido = true;
  saveData(data);
  res.status(200).json({ message: "Devolução registrada!" });
});

// GET /emprestimos/ativos 
router.get('/ativos', (req, res) => {
  const data = readData();
  const ativos = data.emprestimos.filter(e => !e.devolvido);
  res.status(200).json(ativos);
});

// GET /stats 
router.get('/stats', (req, res) => {
  const data = readData();
  const contagemLivros = {};

  data.emprestimos.forEach(e => {
    contagemLivros[e.livroId] = (contagemLivros[e.livroId] || 0) + 1;
  });

  const livrosMaisEmprestados = Object.keys(contagemLivros).map(id => {
    const livro = data.livros.find(l => l.id === Number(id));
    return {
      titulo: livro ? livro.titulo : "Desconhecido",
      total_emprestimos: contagemLivros[id]
    };
  }).sort((a, b) => b.total_emprestimos - a.total_emprestimos);

  res.status(200).json(livrosMaisEmprestados); 
});

module.exports = router;
