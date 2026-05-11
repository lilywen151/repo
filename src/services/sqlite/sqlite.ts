import { createClient, type Client } from "@libsql/client";
import fs from "fs";
import path from "path";
import { extractAuthTokenFromUrl } from "../../utils/extractAuthTokenFromUrl.js";
import {
  SQLITE_DATABASE_NAME,
  SQLITE_KEY_EVENT_NAME,
  SQLITE_KEY_TIMESTAMP_NAME,
} from "./constants.js";

const DEFAULT_SQLITE_URL = "file:/app/data/analog.db";

const initSchema = async () => {
  await sqlite.execute(`
    CREATE TABLE IF NOT EXISTS ${SQLITE_DATABASE_NAME} (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ${SQLITE_KEY_EVENT_NAME} TEXT NOT NULL,
      ${SQLITE_KEY_TIMESTAMP_NAME} INTEGER NOT NULL
    );
  `);

  await sqlite.execute(
    `CREATE INDEX IF NOT EXISTS idx_${SQLITE_KEY_EVENT_NAME} ON ${SQLITE_DATABASE_NAME}(${SQLITE_KEY_EVENT_NAME});`,
  );
  await sqlite.execute(
    `CREATE INDEX IF NOT EXISTS idx_${SQLITE_KEY_TIMESTAMP_NAME} ON ${SQLITE_DATABASE_NAME}(${SQLITE_KEY_TIMESTAMP_NAME});`,
  );
};

const connectionString =
  (process.env.ANALOG_SQLITE_URL as string | undefined) || DEFAULT_SQLITE_URL;

const { url, authToken } = extractAuthTokenFromUrl(connectionString);

if (url.startsWith("file:")) {
  const databasePath = url.replace(/^file:/, "");
  const databaseDirectory = path.dirname(databasePath);

  if (databaseDirectory && databaseDirectory !== ".") {
    fs.mkdirSync(databaseDirectory, { recursive: true });
  }
}

export const sqlite: Client = createClient({
  url,
  ...(authToken ? { authToken } : null),
});

export const sqliteReady = initSchema();
