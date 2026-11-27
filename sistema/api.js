const express = require('express');
const db = require('./db');

const router = express.Router();
const chave = 'saep';

function hoje() {
    return new Date().toLocaleDateString('en-CA');
}

router.get('/usuario', (req, res) => {
    res.json({ nome: req.session.usuario });
});

router.get('/tutores', async (req, res) => {
    const busca = req.query.busca || '';
    const [rows] = await db.query(
        'SELECT id, nome, CAST(AES_DECRYPT(cpf, ?) AS CHAR) AS cpf, telefone, email FROM tutores WHERE nome LIKE ?',
        [chave, '%' + busca + '%']
    );
    res.json(rows);
});

router.post('/tutores', async (req, res) => {
    const [r] = await db.query(
        'INSERT INTO tutores (nome, cpf, telefone, email) VALUES (?, AES_ENCRYPT(?, ?), ?, ?)',
        [req.body.nome, req.body.cpf, chave, req.body.telefone, req.body.email]
    );
    res.json({ id: r.insertId });
});

router.put('/tutores/:id', async (req, res) => {
    await db.query(
        'UPDATE tutores SET nome = ?, cpf = AES_ENCRYPT(?, ?), telefone = ?, email = ? WHERE id = ?',
        [req.body.nome, req.body.cpf, chave, req.body.telefone, req.body.email, req.params.id]
    );
    res.json({ mensagem: 'Tutor atualizado' });
});

router.delete('/tutores/:id', async (req, res) => {
    const [pets] = await db.query('SELECT id FROM pets WHERE tutor_id = ?', [req.params.id]);
    if (pets.length > 0) return res.status(400).json({ erro: 'Exclua os pets do tutor primeiro' });
    await db.query('DELETE FROM tutores WHERE id = ?', [req.params.id]);
    res.json({ mensagem: 'Tutor excluido' });
});

router.get('/pets', async (req, res) => {
    const [rows] = await db.query(
        'SELECT pets.*, tutores.nome AS tutor FROM pets JOIN tutores ON tutores.id = pets.tutor_id'
    );
    res.json(rows);
});

router.post('/pets', async (req, res) => {
    const [r] = await db.query(
        'INSERT INTO pets (nome, especie, raca, tutor_id) VALUES (?, ?, ?, ?)',
        [req.body.nome, req.body.especie, req.body.raca, req.body.tutor_id]
    );
    res.json({ id: r.insertId });
});

router.put('/pets/:id', async (req, res) => {
    await db.query(
        'UPDATE pets SET nome = ?, especie = ?, raca = ?, tutor_id = ? WHERE id = ?',
        [req.body.nome, req.body.especie, req.body.raca, req.body.tutor_id, req.params.id]
    );
    res.json({ mensagem: 'Pet atualizado' });
});

router.delete('/pets/:id', async (req, res) => {
    const [ags] = await db.query('SELECT id FROM agendamentos WHERE pet_id = ?', [req.params.id]);
    if (ags.length > 0) return res.status(400).json({ erro: 'Cancele os agendamentos do pet primeiro' });
    await db.query('DELETE FROM pets WHERE id = ?', [req.params.id]);
    res.json({ mensagem: 'Pet excluido' });
});

router.get('/agendamentos', async (req, res) => {
    const [rows] = await db.query(
        `SELECT a.id, a.pet_id, a.data_agendamento, a.descricao,
                p.nome AS pet, p.especie, p.raca,
                t.nome AS tutor, CAST(AES_DECRYPT(t.cpf, ?) AS CHAR) AS cpf, t.telefone, t.email
         FROM agendamentos a
         JOIN pets p ON p.id = a.pet_id
         JOIN tutores t ON t.id = p.tutor_id
         ORDER BY a.data_agendamento`,
        [chave]
    );
    res.json(rows);
});

router.post('/agendamentos', async (req, res) => {
    if (req.body.data_agendamento < hoje()) return res.status(400).json({ erro: 'Nao e possivel agendar em uma data passada' });
    const [r] = await db.query(
        'INSERT INTO agendamentos (pet_id, data_agendamento, descricao) VALUES (?, ?, ?)',
        [req.body.pet_id, req.body.data_agendamento, req.body.descricao]
    );
    res.json({ id: r.insertId });
});

router.put('/agendamentos/:id', async (req, res) => {
    if (req.body.data_agendamento < hoje()) return res.status(400).json({ erro: 'Nao e possivel agendar em uma data passada' });
    await db.query(
        'UPDATE agendamentos SET pet_id = ?, data_agendamento = ?, descricao = ? WHERE id = ?',
        [req.body.pet_id, req.body.data_agendamento, req.body.descricao, req.params.id]
    );
    res.json({ mensagem: 'Agendamento atualizado' });
});

router.delete('/agendamentos/:id', async (req, res) => {
    await db.query('DELETE FROM agendamentos WHERE id = ?', [req.params.id]);
    res.json({ mensagem: 'Agendamento excluido' });
});

module.exports = router;
