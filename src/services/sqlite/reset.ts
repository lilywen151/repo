import { SQLITE_DATABASE_NAME } from "./constants.js";
import { sqlite, sqliteReady } from "./sqlite.js";

export const resetData = async () => {
  await sqliteReady;

  return sqlite.execute(`DELETE FROM ${SQLITE_DATABASE_NAME}`);
};
