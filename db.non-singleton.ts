import mysql, { Connection } from "mysql2/promise";
import dbConfig from "./db.config";

let createdConnections = 0;

export async function createConnection(): Promise<Connection> {
  const connection = await mysql.createConnection(dbConfig);
  createdConnections += 1;
  console.log(`[Non-Singleton] Opened MySQL connection #${createdConnections}`);
  return connection;
}

export function getCreatedConnections(): number {
  return createdConnections;
}
