export function getDatabaseName(uri) {
  if (!uri) {
    throw new Error("INDEX_DB_URI is required.");
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("INDEX_DB_URI is invalid.");
  }

  const databaseName = decodeURIComponent(
    parsed.pathname.replace(/^\/+/, "").split("/")[0] || "",
  );
  if (!databaseName) {
    throw new Error("INDEX_DB_URI must include a database name.");
  }

  return databaseName;
}
