import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import connection from './database.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/api/produtos', (req, res) => {
    connection.query('SELECT * FROM rml ORDER BY data_cadastro DESC', (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erro ao buscar produtos',
                error: err.message
            });
        }
        res.json({
            success: true,
            data: results
        });
    });
});

app.post('/api/produtos', (req, res) => {
    const { nome, descricao, preco, quantidade, categoria } = req.body;
    
    if (!nome || !preco || !quantidade) {
        return res.status(400).json({
            success: false,
            message: 'Nome, preço e quantidade são obrigatórios'
        });
    }

    const sql = 'INSERT INTO rml (nome, descricao, preco, quantidade, categoria) VALUES (?, ?, ?, ?, ?)';
    const values = [nome, descricao, preco, quantidade, categoria];

    connection.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erro ao cadastrar produto',
                error: err.message
            });
        }
        res.status(201).json({
            success: true,
            message: 'Produto cadastrado com sucesso',
            data: {
                id: result.insertId,
                nome,
                descricao,
                preco,
                quantidade,
                categoria
            }
        });
    });
});

app.get('/api/produtos/:id', (req, res) => {
    connection.query('SELECT * FROM rml WHERE id = ?', [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erro ao buscar produto',
                error: err.message
            });
        }
        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Produto não encontrado'
            });
        }
        res.json({
            success: true,
            data: results[0]
        });
    });
});

app.put('/api/produtos/:id', (req, res) => {
    const { nome, descricao, preco, quantidade, categoria } = req.body;
    const sql = 'UPDATE rml SET nome = ?, descricao = ?, preco = ?, quantidade = ?, categoria = ? WHERE id = ?';
    const values = [nome, descricao, preco, quantidade, categoria, req.params.id];

    connection.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erro ao atualizar produto',
                error: err.message
            });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Produto não encontrado'
            });
        }
        res.json({
            success: true,
            message: 'Produto atualizado com sucesso'
        });
    });
});

app.delete('/api/produtos/:id', (req, res) => {
    connection.query('DELETE FROM rml WHERE id = ?', [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erro ao deletar produto',
                error: err.message
            });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Produto não encontrado'
            });
        }
        res.json({
            success: true,
            message: 'Produto deletado com sucesso'
        });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`API de produtos: http://localhost:${PORT}/api/produtos`);
});