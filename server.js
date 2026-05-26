// Подключение встроенного модуля Node.js для создания сервера
const http = require("http");

// Сервер будет работать на порту 3000
const PORT = 3000;

// Создание сервера
const server = http.createServer((req, res) => {
    res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8"
    });

    res.end("<h1>Привет, Октагон!</h1>");
});

server.listen(PORT, () => {
    console.log('Сервер запущен: http://localhost:${PORT}/');
});