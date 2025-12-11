const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const srcDir = path.join(projectRoot, "src");
const distDir = path.join(projectRoot, "dist");

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

const parseEnvValue = (key) => {
  let value = process.env[key];
  const envPath = path.join(projectRoot, ".env");

  if (value) {
    return value;
  }

  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, "utf-8");
    for (const line of content.split(/\r?\n/)) {
      if (!line || line.trim().startsWith("#") || !line.includes("=")) continue;
      const [envKey, ...rest] = line.split("=");
      if (envKey.trim() === key) {
        value = rest.join("=").trim();
        break;
      }
    }
  }

  return value || "http://localhost:8000/api";
};

const copyAsset = (filename) => {
  const srcPath = path.join(srcDir, filename);
  const destPath = path.join(distDir, filename);
  fs.copyFileSync(srcPath, destPath);
};

const build = () => {
  ensureDir(distDir);
  fs.rmSync(distDir, { recursive: true, force: true });
  ensureDir(distDir);

  const apiBaseUrl = parseEnvValue("API_BASE_URL");

  copyAsset("index.html");
  copyAsset("styles.css");
  copyAsset("main.js");

  const envScript = `window.APP_CONFIG = { apiBaseUrl: "${apiBaseUrl}" };\n`;
  fs.writeFileSync(path.join(distDir, "env.js"), envScript, "utf-8");

  console.log(`Build complete. API base URL: ${apiBaseUrl}`);
};

if (require.main === module) {
  build();
}

module.exports = { build };
