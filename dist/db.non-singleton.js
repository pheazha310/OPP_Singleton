"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createConnection = createConnection;
exports.getCreatedConnections = getCreatedConnections;
const promise_1 = __importDefault(require("mysql2/promise"));
const db_config_1 = __importDefault(require("./db.config"));
let createdConnections = 0;
async function createConnection() {
    const connection = await promise_1.default.createConnection(db_config_1.default);
    createdConnections += 1;
    console.log(`[Non-Singleton] Opened MySQL connection #${createdConnections}`);
    return connection;
}
function getCreatedConnections() {
    return createdConnections;
}
