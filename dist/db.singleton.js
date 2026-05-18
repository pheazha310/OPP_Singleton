"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promise_1 = __importDefault(require("mysql2/promise"));
const db_config_1 = __importDefault(require("./db.config"));
class MySqlSingleton {
    static instance = null;
    static createdConnections = 0;
    constructor() { }
    static async getInstance() {
        if (!MySqlSingleton.instance) {
            MySqlSingleton.instance = await promise_1.default.createConnection(db_config_1.default);
            MySqlSingleton.createdConnections += 1;
            console.log(`[Singleton] Opened MySQL connection #${MySqlSingleton.createdConnections}`);
        }
        return MySqlSingleton.instance;
    }
}
exports.default = MySqlSingleton;
