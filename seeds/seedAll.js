require("dotenv").config();
const { spawn } = require("child_process");

// Runs categories -> products -> users (optional).
// Usage: node seeds/seedAll.js

const tasks = [
  "seeds/categories.seed.js",
  "seeds/products.seed.js",
  "seeds/users.seed.js"
];

function run(file) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [file], { stdio: "inherit" });
    p.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${file} exited with code ${code}`));
    });
  });
}

(async () => {
  for (const t of tasks) {
    await run(t);
  }
})();
