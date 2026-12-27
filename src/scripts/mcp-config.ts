import { copyText, downloadText, flash } from './clipboard';
import { highlightJson, highlightToml } from './highlight';

type Client = 'cursor' | 'claude' | 'codex' | 'gemini';
type Transport = 'stdio' | 'http';

type EnvPair = { key: string; value: string };

function parseArgs(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function parseEnv(raw: string): EnvPair[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const index = line.indexOf('=');
      if (index === -1) return { key: line, value: '' };
      return { key: line.slice(0, index).trim(), value: line.slice(index + 1).trim() };
    })
    .filter((pair) => pair.key);
}

function envObject(pairs: EnvPair[]): Record<string, string> | undefined {
  if (!pairs.length) return undefined;
  return Object.fromEntries(pairs.map((pair) => [pair.key, pair.value]));
}

function tomlString(value: string): string {
  return JSON.stringify(value);
}

export function buildMcpConfig(options: {
  client: Client;
  name: string;
  transport: Transport;
  command: string;
  args: string;
  env: string;
  url: string;
}): { filename: string; language: 'json' | 'toml'; text: string } {
  const name = options.name.trim() || 'my-server';
  const args = parseArgs(options.args);
  const env = envObject(parseEnv(options.env));

  if (options.client === 'codex') {
    const lines = [`[mcp_servers.${name}]`];
    if (options.transport === 'http') {
      lines.push(`url = ${tomlString(options.url.trim())}`);
    } else {
      lines.push(`command = ${tomlString(options.command.trim() || 'npx')}`);
      if (args.length) lines.push(`args = [${args.map(tomlString).join(', ')}]`);
      if (env) {
        lines.push('');
        lines.push(`[mcp_servers.${name}.env]`);
        for (const [key, value] of Object.entries(env)) lines.push(`${key} = ${tomlString(value)}`);
      }
    }
    return { filename: 'config.toml', language: 'toml', text: `${lines.join('\n')}\n` };
  }

  const server: Record<string, unknown> = {};
  if (options.transport === 'http') {
    if (options.client === 'gemini') server.httpUrl = options.url.trim();
    else server.url = options.url.trim();
    if (options.client === 'claude') server.type = 'http';
  } else {
    server.command = options.command.trim() || 'npx';
    if (args.length) server.args = args;
    if (env) server.env = env;
  }

  const payload = { mcpServers: { [name]: server } };
  const filename =
    options.client === 'cursor' ? 'mcp.json' : options.client === 'claude' ? '.mcp.json' : 'settings.json';
  return { filename, language: 'json', text: `${JSON.stringify(payload, null, 2)}\n` };
}

export function initMcpConfig(): void {
  const client = document.querySelector<HTMLSelectElement>('#mcp-client');
  const name = document.querySelector<HTMLInputElement>('#mcp-name');
  const transport = document.querySelector<HTMLSelectElement>('#mcp-transport');
  const command = document.querySelector<HTMLInputElement>('#mcp-command');
  const args = document.querySelector<HTMLTextAreaElement>('#mcp-args');
  const env = document.querySelector<HTMLTextAreaElement>('#mcp-env');
  const url = document.querySelector<HTMLInputElement>('#mcp-url');
  const stdioFields = document.querySelector<HTMLElement>('#stdio-fields');
  const httpFields = document.querySelector<HTMLElement>('#http-fields');
  const preview = document.querySelector('#mcp-preview');
  const filenameEl = document.querySelector('#mcp-filename');
  const copyBtn = document.querySelector<HTMLButtonElement>('#copy-mcp');
  const downloadBtn = document.querySelector<HTMLButtonElement>('#download-mcp');
  if (!client || !name || !transport || !command || !args || !env || !url || !stdioFields || !httpFields || !preview || !filenameEl || !copyBtn || !downloadBtn) return;

  let latest = buildMcpConfig({
    client: 'cursor',
    name: 'filesystem',
    transport: 'stdio',
    command: 'npx',
    args: '-y\n@modelcontextprotocol/server-filesystem\n/tmp',
    env: '',
    url: '',
  });

  const render = () => {
    const isHttp = transport.value === 'http';
    stdioFields.hidden = isHttp;
    httpFields.hidden = !isHttp;
    latest = buildMcpConfig({
      client: client.value as Client,
      name: name.value,
      transport: transport.value as Transport,
      command: command.value,
      args: args.value,
      env: env.value,
      url: url.value,
    });
    filenameEl.textContent = latest.filename;
    preview.innerHTML = latest.language === 'toml' ? highlightToml(latest.text) : highlightJson(latest.text);
  };

  [client, name, transport, command, args, env, url].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(latest.text);
    if (ok) flash(copyBtn, 'Copied!');
  });
  downloadBtn.addEventListener('click', () => {
    downloadText(latest.filename.replace(/^\./, ''), latest.text, latest.language === 'toml' ? 'text/plain' : 'application/json');
    flash(downloadBtn, 'Downloaded!');
  });
  document.querySelector('#load-example')?.addEventListener('click', (event) => {
    client.value = 'cursor';
    name.value = 'filesystem';
    transport.value = 'stdio';
    command.value = 'npx';
    args.value = '-y\n@modelcontextprotocol/server-filesystem\n/tmp';
    env.value = 'LOG_LEVEL=info';
    url.value = '';
    render();
    flash(event.currentTarget as HTMLButtonElement, 'Loaded!');
  });
  render();
}
