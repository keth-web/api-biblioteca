const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    project: "API REST de Gestão de Biblioteca",
    status: "ok",
    message: "Servidor no ar. Implemente as rotas descritas no README.",
  });
});

app.use('/livros', require('./routes/livros'));
app.use('/membros', require('./routes/membros'));
app.use('/emprestimos', require('./routes/emprestimos'));

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

module.exports = app;
