"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const db_singleton_1 = __importDefault(require("./db.singleton"));
const db_non_singleton_1 = require("./db.non-singleton");
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = Number(process.env.PORT || 3000);
const dbMode = process.env.DB_MODE || "singleton";
app.use(express_1.default.json());
app.get("/", (_req, res) => {
    res.json({
        message: "MySQL API demo",
        dbMode,
        routes: {
            getUsers: "GET /api/users",
            createUser: "POST /api/users"
        },
        expectations: dbMode === "singleton"
            ? "10 requests API = 1 connection"
            : "10 requests API = 10 connections"
    });
});
app.get("/api/users", async (_req, res) => {
    let connection = null;
    try {
        if (dbMode === "singleton") {
            connection = await db_singleton_1.default.getInstance();
        }
        else {
            connection = await (0, db_non_singleton_1.createConnection)();
        }
        const [rows] = await connection.execute("SELECT id, name, email, created_at FROM users ORDER BY id DESC");
        res.json({
            pattern: dbMode,
            requestsExpectation: dbMode === "singleton"
                ? "10 requests API = 1 connection"
                : "10 requests API = 10 connections",
            openedConnections: dbMode === "singleton"
                ? db_singleton_1.default.createdConnections
                : (0, db_non_singleton_1.getCreatedConnections)(),
            data: rows
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: message });
    }
    finally {
        if (dbMode !== "singleton" && connection) {
            await connection.end();
        }
    }
});
app.post("/api/users", async (req, res) => {
    let connection = null;
    try {
        const { name, email } = req.body;
        if (!name || !email) {
            res.status(400).json({ error: "name and email are required" });
            return;
        }
        if (dbMode === "singleton") {
            connection = await db_singleton_1.default.getInstance();
        }
        else {
            connection = await (0, db_non_singleton_1.createConnection)();
        }
        const [result] = await connection.execute("INSERT INTO users (name, email) VALUES (?, ?)", [name, email]);
        res.status(201).json({
            pattern: dbMode,
            requestsExpectation: dbMode === "singleton"
                ? "10 requests API = 1 connection"
                : "10 requests API = 10 connections",
            openedConnections: dbMode === "singleton"
                ? db_singleton_1.default.createdConnections
                : (0, db_non_singleton_1.getCreatedConnections)(),
            insertedId: result.insertId
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: message });
    }
    finally {
        if (dbMode !== "singleton" && connection) {
            await connection.end();
        }
    }
});
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port} with DB_MODE=${dbMode}`);
});
