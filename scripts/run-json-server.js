const net = require("net");
const { spawn } = require("child_process");

const PORT = Number(process.env.JSON_SERVER_PORT || 3000);

function isPortInUse(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;

    const finish = (value) => {
      if (!done) {
        done = true;
        socket.destroy();
        resolve(value);
      }
    };

    socket.setTimeout(1000);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", (error) => {
      if (error.code === "ECONNREFUSED") {
        finish(false);
        return;
      }
      finish(true);
    });

    socket.connect(port, "127.0.0.1");
  });
}

async function run() {
  const occupied = await isPortInUse(PORT);

  if (occupied) {
    console.log(`Port ${PORT} is already in use. Skipping json-server start.`);
    process.exit(0);
  }

  const child = spawn(`npx json-server --watch db.json --port ${PORT}`, {
    stdio: "inherit",
    shell: true
  });

  child.on("exit", (code) => process.exit(code ?? 0));
}

run().catch((error) => {
  console.error("Failed to start json-server:", error);
  process.exit(1);
});
