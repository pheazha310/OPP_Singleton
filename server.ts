import dotenv from "dotenv";
import express, { Request, Response } from "express";
import { Connection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import MySqlSingleton from "./db.singleton";
import { createConnection, getCreatedConnections } from "./db.non-singleton";

dotenv.config();

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  created_at: Date;
}

const app = express();
const port = Number(process.env.PORT || 3000);
const dbMode = process.env.DB_MODE || "singleton";

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "MySQL API demo",
    dbMode,
    routes: {
      getUsers: "GET /api/users",
      createUser: "POST /api/users"
    },
    expectations:
      dbMode === "singleton"
        ? "10 requests API = 1 connection"
        : "10 requests API = 10 connections"
  });
});

app.get("/api/users", async (_req: Request, res: Response) => {
  let connection: Connection | null = null;

  try {
    if (dbMode === "singleton") {
      connection = await MySqlSingleton.getInstance();
    } else {
      connection = await createConnection();
    }

    const [rows] = await connection.execute<UserRow[]>(
      "SELECT id, name, email, created_at FROM users ORDER BY id DESC"
    );

    res.json({
      pattern: dbMode,
      requestsExpectation:
        dbMode === "singleton"
          ? "10 requests API = 1 connection"
          : "10 requests API = 10 connections",
      openedConnections:
        dbMode === "singleton"
          ? MySqlSingleton.createdConnections
          : getCreatedConnections(),
      data: rows
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  } finally {
    if (dbMode !== "singleton" && connection) {
      await connection.end();
    }
  }
});

app.post("/api/users", async (req: Request, res: Response) => {
  let connection: Connection | null = null;

  try {
    const { name, email } = req.body as { name?: string; email?: string };

    if (!name || !email) {
      res.status(400).json({ error: "name and email are required" });
      return;
    }

    if (dbMode === "singleton") {
      connection = await MySqlSingleton.getInstance();
    } else {
      connection = await createConnection();
    }

    const [result] = await connection.execute<ResultSetHeader>(
      "INSERT INTO users (name, email) VALUES (?, ?)",
      [name, email]
    );

    res.status(201).json({
      pattern: dbMode,
      requestsExpectation:
        dbMode === "singleton"
          ? "10 requests API = 1 connection"
          : "10 requests API = 10 connections",
      openedConnections:
        dbMode === "singleton"
          ? MySqlSingleton.createdConnections
          : getCreatedConnections(),
      insertedId: result.insertId
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  } finally {
    if (dbMode !== "singleton" && connection) {
      await connection.end();
    }
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port} with DB_MODE=${dbMode}`);
});
