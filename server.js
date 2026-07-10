const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const readline = require('readline/promises');

const ROOT_DIR = __dirname;
const CONFIG_PATH = path.join(ROOT_DIR, 'config', 'app-config.json');
const VERSION_PATH = path.join(ROOT_DIR, 'version.sub15');

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    return {};
  }
}

function parseArgs(argv) {
  const options = {
    dev: false,
    port: null,
    host: null,
    interactive: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dev' || arg === '--develop') {
      options.dev = true;
    } else if (arg === '--no-dev') {
      options.dev = false;
    } else if (arg === '--port') {
      options.port = Number(argv[i + 1]);
      i += 1;
    } else if (arg === '--host') {
      options.host = argv[i + 1];
      i += 1;
    } else if (arg === '--console' || arg === '--interactive') {
      options.interactive = true;
    }
  }

  return options;
}

async function promptConsoleOptions(baseConfig, versionInfo) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    return { baseConfig, versionInfo };
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question('Ativar modo develop? [s/N]: ');
    if (/^(s|sim|y|yes)$/i.test(answer.trim())) {
      baseConfig.developerMode = true;
    }

    const portAnswer = await rl.question(`Porta HTTP [${baseConfig.backendPort || 3000}]: `);
    const parsedPort = Number(portAnswer.trim());
    if (Number.isInteger(parsedPort) && parsedPort > 0) {
      baseConfig.backendPort = parsedPort;
    }

    if (versionInfo.console) {
      versionInfo.console.developerMode = baseConfig.developerMode;
    }
  } finally {
    rl.close();
  }

  return { baseConfig, versionInfo };
}

function createAppServer(options = {}) {
  const config = {
    ...readJson(CONFIG_PATH),
    ...options.config,
  };
  const versionInfo = {
    ...readJson(VERSION_PATH),
    ...options.versionInfo,
  };

  const port = options.port || config.backendPort || process.env.PORT || 3000;
  const host = options.host || config.host || '127.0.0.1';

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.static(ROOT_DIR));

  app.get('/api/config', (_req, res) => {
    res.json({
      ...config,
      backendUrl: `http://${host}:${port}`,
      version: versionInfo.version || 'sub15',
      developerMode: Boolean(config.developerMode),
      appName: config.appName || versionInfo.appName || 'lacuna.js',
    });
  });

  app.get('/api/version', (_req, res) => {
    res.json({
      version: versionInfo.version || 'sub15',
      release: versionInfo.release || '0.1.0',
      appName: config.appName || versionInfo.appName || 'lacuna.js',
      console: versionInfo.console || {},
    });
  });

  app.get('/api/status', (_req, res) => {
    res.json({
      status: 'online',
      appName: config.appName || versionInfo.appName || 'lacuna.js',
      environment: config.developerMode ? 'develop' : 'production',
      version: versionInfo.version || 'sub15',
    });
  });

  app.post('/api/action', (req, res) => {
    const { device, action, value } = req.body || {};
    const response = {
      success: true,
      device,
      action,
      value,
      message: 'Comando recebido pelo backend Lacuna.js',
      developerMode: Boolean(config.developerMode),
    };
    console.log(`[LACUNA ACTION] ${device} -> ${action} (${value})`);
    res.json(response);
  });

  app.get('*', (_req, res) => {
    res.sendFile(path.join(ROOT_DIR, 'index.html'));
  });

  const server = app.listen(port, host, () => {
    console.log('=========================================');
    console.log(`🚀 ${config.appName || versionInfo.appName || 'lacuna.js'} rodando`);
    console.log(`🌐 URL: http://${host}:${port}`);
    console.log(`🧪 Modo develop: ${config.developerMode ? 'ativado' : 'desativado'}`);
    console.log('=========================================');
  });

  return { app, server, config, versionInfo, port, host };
}

async function start() {
  const cli = parseArgs(process.argv.slice(2));
  const config = readJson(CONFIG_PATH);
  const versionInfo = readJson(VERSION_PATH);

  if (cli.dev) {
    config.developerMode = true;
  }
  if (versionInfo.console) {
    versionInfo.console.developerMode = Boolean(config.developerMode);
  }

  if (cli.interactive) {
    await promptConsoleOptions(config, versionInfo);
  }

  return createAppServer({
    config,
    versionInfo,
    port: cli.port || config.backendPort || process.env.PORT || 3000,
    host: cli.host || config.host || '127.0.0.1',
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Falha ao iniciar o backend Lacuna.js:', error);
    process.exit(1);
  });
}

module.exports = { createAppServer, start };
