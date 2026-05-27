const http = require("http");
const mysql = require("mysql2/promise");

const PORT = 3000;

const dbConfig = {
  host: "localhost",
  user: "root",
  password: "",
  database: "ChatBotTests"
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify(data));
}

function isPositiveInteger(value) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0;
}

function isValidText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

async function getConnection() {
  return await mysql.createConnection(dbConfig);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  try {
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
      const aParam = url.searchParams.get("a");
      const bParam = url.searchParams.get("b");
      const cParam = url.searchParams.get("c");

      const a = Number(aParam);
      const b = Number(bParam);
      const c = Number(cParam);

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

    if (url.pathname === "/getAllItems" && req.method === "GET") {
      const connection = await getConnection();

      const [items] = await connection.execute(
        "SELECT id, name, `desc` FROM Items"
      );

      await connection.end();

      sendJson(res, 200, items);
      return;
    }

    if (url.pathname === "/addItem" && req.method === "POST") {
      const name = url.searchParams.get("name");
      const desc = url.searchParams.get("desc");

      if (!isValidText(name) || !isValidText(desc)) {
        sendJson(res, 400, null);
        return;
      }

      const connection = await getConnection();

      const [result] = await connection.execute(
        "INSERT INTO Items (name, `desc`) VALUES (?, ?)",
        [name.trim(), desc.trim()]
      );

      const [items] = await connection.execute(
        "SELECT id, name, `desc` FROM Items WHERE id = ?",
        [result.insertId]
      );

      await connection.end();

      sendJson(res, 200, items[0]);
      return;
    }

    if (url.pathname === "/deleteItem" && req.method === "POST") {
      const id = url.searchParams.get("id");

      if (!isPositiveInteger(id)) {
        sendJson(res, 400, null);
        return;
      }

      const connection = await getConnection();

      const [items] = await connection.execute(
        "SELECT id, name, `desc` FROM Items WHERE id = ?",
        [Number(id)]
      );

      if (items.length === 0) {
        await connection.end();
        sendJson(res, 200, {});
        return;
      }

      await connection.execute(
        "DELETE FROM Items WHERE id = ?",
        [Number(id)]
      );

      await connection.end();

      sendJson(res, 200, items[0]);
      return;
    }

    if (url.pathname === "/updateItem" && req.method === "POST") {
      const id = url.searchParams.get("id");
      const name = url.searchParams.get("name");
      const desc = url.searchParams.get("desc");

      if (
        !isPositiveInteger(id) ||
        !isValidText(name) ||
        !isValidText(desc)
      ) {
        sendJson(res, 400, null);
        return;
      }

      const connection = await getConnection();

      const [oldItems] = await connection.execute(
        "SELECT id, name, `desc` FROM Items WHERE id = ?",
        [Number(id)]
      );

      if (oldItems.length === 0) {
        await connection.end();
        sendJson(res, 200, {});
        return;
      }

      await connection.execute(
        "UPDATE Items SET name = ?, `desc` = ? WHERE id = ?",
        [name.trim(), desc.trim(), Number(id)]
      );

      const [updatedItems] = await connection.execute(
        "SELECT id, name, `desc` FROM Items WHERE id = ?",
        [Number(id)]
      );

      await connection.end();

      sendJson(res, 200, updatedItems[0]);
      return;
    }

    sendJson(res, 404, {
      header: "Not found"
    });
  } catch (error) {
    console.error(error);

    sendJson(res, 500, {
      header: "Server error"
    });
  }
});

server.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}/`);
});