import { spawn } from "node:child_process";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

async function waitForServer(server) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) {
      throw new Error("O servidor Next.js encerrou antes de ficar pronto.");
    }
    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error("O servidor Next.js não respondeu a tempo.");
}

export default async function setup({ provide }) {
  const server = spawn("npx", ["next", "start", "--port", String(PORT)], {
    detached: true,
    stdio: "ignore",
  });

  await waitForServer(server);
  provide("baseUrl", BASE_URL);

  return () => {
    process.kill(-server.pid, "SIGTERM");
  };
}
