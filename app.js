const express = require('express');
const session = require('express-session');
const db = require('./db');

const app = express();
const livres = ['/login.html', '/cadastro.html', '/style.css', '/script.js', '/login', '/cadastro'];

app.use(express.json());
app.use(session({
    secret: 'clinica',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 30 * 60 * 1000 }
}));

app.use((req, res, next) => {
    if (!req.session.usuario && !livres.includes(req.path)) return res.redirect('/login.html');
    next();
});

app.use(express.static('public'));
app.use('/api', require('./api'));

app.post('/login', async (req, res) => {
    const [rows] = await db.query(
        'SELECT * FROM usuarios WHERE email = ? AND senha = SHA2(?, 256)',
        [req.body.email, req.body.senha]
    );
    if (rows.length == 0) return res.status(401).json({ erro: 'Email ou senha incorretos' });
    req.session.usuario = rows[0].nome;
    res.json({ nome: rows[0].nome });
});

app.post('/cadastro', async (req, res) => {
    const [rows] = await db.query('SELECT id FROM usuarios WHERE email = ?', [req.body.email]);
    if (rows.length > 0) return res.status(400).json({ erro: 'Email ja cadastrado' });
    await db.query(
        'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, SHA2(?, 256))',
        [req.body.nome, req.body.email, req.body.senha]
    );
    res.json({ mensagem: 'Usuario cadastrado' });
});

app.get('/sair', (req, res) => {
    req.session.destroy(() => res.redirect('/login.html'));
});

app.listen(3000, () => console.log('http://localhost:3000'));
