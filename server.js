const http = require("http");

const PORT = 3000;

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/") {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8"
    });

    res.end("<h1>Привет, Октагон!</h1>");
    return;
  }

  if (url.pathname === "/static") {
    sendJson(res, 200, {
      header: "Hello",
      body: "Octagon NodeJS Test"
    });

    return;
  }

  if (url.pathname === "/dynamic") {
    const a = Number(url.searchParams.get("a"));
    const b = Number(url.searchParams.get("b"));
    const c = Number(url.searchParams.get("c"));

    if (
      !url.searchParams.has("a") ||
      !url.searchParams.has("b") ||
      !url.searchParams.has("c") ||
      !Number.isFinite(a) ||
      !Number.isFinite(b) ||
      !Number.isFinite(c)
    ) {
      sendJson(res, 400, {
        header: "Error"
      });

      return;
    }

    const result = (a * b * c) / 3;

    sendJson(res, 200, {
      header: "Calculated",
      body: String(result)
    });

    return;
  }

  sendJson(res, 404, {
    header: "Not found"
  });
});

server.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}/`);
});