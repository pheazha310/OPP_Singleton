import mysql, { Connection } from "mysql2/promise";
import dbConfig from "./db.config";

class MySqlSingleton {
  private static instance: Connection | null = null;
  static createdConnections = 0;

  private constructor() {}

  static async getInstance(): Promise<Connection> {
    if (!MySqlSingleton.instance) {
      MySqlSingleton.instance = await mysql.createConnection(dbConfig);
      MySqlSingleton.createdConnections += 1;
      console.log(
        `[Singleton] Opened MySQL connection #${MySqlSingleton.createdConnections}`
      );
    }

    return MySqlSingleton.instance;
  }
}

export default MySqlSingleton;
