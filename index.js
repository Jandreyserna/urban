const express = require('express');
const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
    res.send('node.js corriendo desde docker');
});

app.listen(PORT, () => {
    console.log('Servidor escuchando en el puerto ${PORT}');
});