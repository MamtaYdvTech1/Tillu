import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";

const dataDir = path.join(process.cwd(), ".pgdata");

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "postgres",
    password: "postgres",
    port: 5432,
    persistent: true,
  });

  try {
    await pg.initialise();
  } catch {
    // Already initialised
  }

  await pg.start();

  try {
    await pg.createDatabase("tillu");
    console.log("Created database 'tillu'");
  } catch {
    // Database already exists
  }

  console.log("Local PostgreSQL running on postgresql://postgres:postgres@127.0.0.1:5432/tillu");

  const shutdown = async () => {
    console.log("Stopping local PostgreSQL...");
    await pg.stop();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Failed to start local PostgreSQL:", err);
  process.exit(1);
});
