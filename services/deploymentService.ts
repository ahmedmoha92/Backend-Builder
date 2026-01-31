import { ApiFunction } from '../types';

export interface DeploymentStatus {
  status: 'idle' | 'uploading' | 'building' | 'ready' | 'error';
  url?: string;
  error?: string;
}

export const deployToVercel = async (
  func: ApiFunction,
  token: string,
  onProgress: (status: DeploymentStatus) => void
) => {
  try {
    onProgress({ status: 'uploading' });

    const safeName = func.name.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
    const projectName = `nexus-api-${safeName}`;

    // 1. Prepare files for Vercel
    const paramNames = func.parameters.map(p => p.name).join(', ');
    const destructuringLine = paramNames.length > 0
      ? `const { ${paramNames} } = req.body;`
      : '';

    const serverJsContent = `
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const controller = require('./controller');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Explicit CORS headers for Vercel
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, X-API-KEY');
  if (req.method === 'OPTIONS') return res.status(200).end();
  next();
});

// In-memory storage for items
const itemsStore = new Map();

// API Endpoint - POST (Create/Execute)
app.post('/api/${func.name}', (req, res) => {
  try {
    const result = controller.executeLogic(req.body);
    const itemId = Date.now().toString();
    const item = {
      id: itemId,
      data: result,
      payload: req.body,
      createdAt: new Date().toISOString()
    };
    itemsStore.set(itemId, item);
    res.json({ success: true, data: result, id: itemId });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// API Endpoint - GET (View item by ID)
app.get('/api/${func.name}/:id', (req, res) => {
  try {
    const itemId = req.params.id;
    const item = itemsStore.get(itemId);
    if (!item) {
      return res.status(404).json({ 
        error: "Item not found",
        success: false 
      });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(400).json({ 
      error: error.message || "An error occurred",
      success: false 
    });
  }
});

// API Endpoint - PUT (Modify item by ID)
app.put('/api/${func.name}/:id', (req, res) => {
  try {
    const itemId = req.params.id;
    const item = itemsStore.get(itemId);
    if (!item) {
      return res.status(404).json({ 
        error: "Item not found",
        success: false 
      });
    }
    // Re-execute with new payload
    const result = controller.executeLogic(req.body);
    const updatedItem = {
      id: itemId,
      data: result,
      payload: req.body,
      createdAt: item.createdAt,
      updatedAt: new Date().toISOString()
    };
    itemsStore.set(itemId, updatedItem);
    res.json({ success: true, data: result, id: itemId });
  } catch (error) {
    res.status(400).json({ 
      error: error.message || "An error occurred during modification",
      success: false 
    });
  }
});

// Embedded Client Portal Template
const portalHtml = \`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nexus API | \${func.name}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&family=JetBrains+Mono&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #020617; color: #f8fafc; }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .glass { background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(12px); border: 1px solid rgba(51, 65, 85, 0.5); }
        .glow { box-shadow: 0 0 20px rgba(99, 102, 241, 0.2); }
    </style>
</head>
<body class="min-h-screen flex items-center justify-center p-6">
    <div class="max-w-2xl w-full space-y-8">
        <header class="text-center">
            <div class="inline-block bg-indigo-600/10 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border border-indigo-500/20 mb-4">
                API Live Portal
            </div>
            <h1 class="text-4xl font-extrabold tracking-tight mb-2 bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                \${func.name}
            </h1>
            <p class="text-slate-400 font-medium">\${func.description}</p>
        </header>

        <div class="glass rounded-[32px] p-8 glow space-y-6">
            <div class="space-y-4">
                <div class="flex items-center justify-between px-1">
                    <label class="text-[10px] font-black uppercase tracking-widest text-slate-500">Payload Settings</label>
                    <span class="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold border border-slate-700">POST / PUT / GET</span>
                </div>
                <textarea id="payload" 
                    class="w-full h-48 bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 mono text-xs focus:outline-none focus:border-indigo-500/50 transition-all leading-relaxed">\${JSON.stringify(Object.fromEntries(func.parameters.map(p => [p.name, p.type === 'number' ? 0 : p.type === 'boolean' ? false : 'value'])), null, 4)}</textarea>
            </div>

            <div class="space-y-4">
                <label class="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Item ID (for GET/PUT - leave empty for POST)</label>
                <input id="itemId" type="text" placeholder="Leave empty to create new" 
                    class="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3 mono text-xs focus:outline-none focus:border-indigo-500/50 transition-all">
            </div>

            <div class="space-y-4">
                <label class="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Security Token (Optional)</label>
                <input id="key" type="password" placeholder="nx_..." 
                    class="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3 mono text-xs focus:outline-none focus:border-indigo-500/50 transition-all">
            </div>

            <div class="grid grid-cols-3 gap-3">
                <button onclick="runTest('POST')" id="btn-post" class="py-4 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl font-extrabold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-900/40">
                    POST
                </button>
                <button onclick="runTest('GET')" id="btn-get" class="py-4 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl font-extrabold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-emerald-900/40">
                    GET
                </button>
                <button onclick="runTest('PUT')" id="btn-put" class="py-4 bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl font-extrabold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-amber-900/40">
                    PUT
                </button>
            </div>
        </div>

        <div id="recent-tests-container" class="glass rounded-[32px] p-6 glow">
            <div class="flex items-center justify-between mb-4">
                <span class="text-[10px] font-black uppercase tracking-widest text-indigo-400">Recent Tests</span>
                <button onclick="clearRecentTests()" class="text-[9px] text-slate-500 hover:text-slate-300 font-bold uppercase">Clear</button>
            </div>
            <div id="recent-tests" class="space-y-2 max-h-48 overflow-y-auto">
                <!-- Recent tests will be inserted here -->
            </div>
        </div>

        <div id="result-container" class="hidden glass rounded-[32px] overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-800/50 bg-white/5 flex items-center justify-between">
                <span class="text-[10px] font-black uppercase tracking-widest text-indigo-400">Execution Result</span>
                <span id="status" class="text-[10px] font-bold px-2 py-0.5 rounded">READY</span>
            </div>
            <pre id="output" class="p-8 mono text-xs text-slate-300 overflow-auto max-h-80 leading-relaxed"></pre>
        </div>

        <footer class="text-center pt-8 border-t border-slate-800/50">
            <p class="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                Powered by AI Engine • Secure Local Storage
            </p>
        </footer>
    </div>

    <script>
        const STORAGE_KEY = 'nexus_recent_tests_${func.name}';
        
        function getRecentTests() {
            try {
                const stored = localStorage.getItem(STORAGE_KEY);
                return stored ? JSON.parse(stored) : [];
            } catch (e) {
                return [];
            }
        }
        
        function saveRecentTest(test) {
            const recent = getRecentTests();
            recent.unshift(test);
            const limited = recent.slice(0, 10); // Keep last 10
            localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
            renderRecentTests();
        }
        
        function clearRecentTests() {
            localStorage.removeItem(STORAGE_KEY);
            renderRecentTests();
        }
        
        function loadTest(test) {
            document.getElementById('payload').value = JSON.stringify(test.payload, null, 4);
            if (test.id) {
                document.getElementById('itemId').value = test.id;
            }
        }
        
        function loadTestFromData(element) {
            const testJson = element.getAttribute('data-test');
            const test = JSON.parse(testJson);
            loadTest(test);
        }
        
        function renderRecentTests() {
            const container = document.getElementById('recent-tests');
            const tests = getRecentTests();
            
            if (tests.length === 0) {
                container.innerHTML = '<p class="text-[10px] text-slate-600 text-center py-4">No recent tests</p>';
                return;
            }
            
            container.innerHTML = tests.map((test, idx) => {
                const date = new Date(test.timestamp);
                const timeStr = date.toLocaleTimeString();
                const payloadPreview = JSON.stringify(test.payload).substring(0, 50) + '...';
                const testJson = JSON.stringify(test);
                return '<div data-test=\\"' + testJson.replace(/"/g, '&quot;') + '\\" onclick=\\"loadTestFromData(this)\\" class=\\"p-3 bg-slate-950/50 border border-slate-800 rounded-xl cursor-pointer hover:border-indigo-500/50 transition-all\\">' +
                    '<div class=\\"flex items-center justify-between mb-1\\">' +
                    '<span class=\\"text-[9px] font-bold text-indigo-400\\">' + test.method + ' - ' + test.status + '</span>' +
                    '<span class=\\"text-[9px] text-slate-600\\">' + timeStr + '</span>' +
                    '</div>' +
                    '<p class=\\"text-[9px] text-slate-500 mono truncate\\">' + payloadPreview.replace(/"/g, '&quot;') + '</p>' +
                    (test.id ? '<p class=\\"text-[8px] text-slate-600 mt-1\\">ID: ' + test.id + '</p>' : '') +
                    '</div>';
            }).join('');
        }
        
        async function runTest(method) {
            const btnPost = document.getElementById('btn-post');
            const btnGet = document.getElementById('btn-get');
            const btnPut = document.getElementById('btn-put');
            const output = document.getElementById('output');
            const container = document.getElementById('result-container');
            const statusLabel = document.getElementById('status');
            const payload = document.getElementById('payload').value;
            const key = document.getElementById('key').value;
            const itemId = document.getElementById('itemId').value.trim();

            [btnPost, btnGet, btnPut].forEach(btn => {
                btn.disabled = true;
                btn.style.opacity = '0.5';
            });

            container.classList.remove('hidden');
            output.innerText = 'Processing request...';

            try {
                const start = performance.now();
                let url = '/api/${func.name}';
                if (method === 'GET' || method === 'PUT') {
                    if (!itemId) {
                        throw new Error('Item ID is required for GET and PUT requests');
                    }
                    url += '/' + itemId;
                }

                const options = {
                    method: method,
                    headers: { 'Content-Type': 'application/json', 'X-API-KEY': key }
                };

                if (method !== 'GET') {
                    options.body = payload;
                }

                const response = await fetch(url, options);
                const data = await response.json();
                const end = performance.now();
                const responseTime = Math.round(end - start);

                statusLabel.innerText = 'HTTP ' + response.status + ' (' + responseTime + 'ms)';
                statusLabel.className = 'text-[10px] font-bold px-2 py-0.5 rounded ' + (response.ok ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400');
                output.innerText = JSON.stringify(data, null, 4);
                container.scrollIntoView({ behavior: 'smooth' });

                // Save to recent tests
                try {
                    const payloadObj = JSON.parse(payload);
                    saveRecentTest({
                        method: method,
                        status: response.status,
                        payload: payloadObj,
                        id: data.id || itemId || null,
                        timestamp: Date.now(),
                        responseTime: responseTime
                    });
                } catch (e) {
                    // Ignore parse errors for saving
                }

                // Update item ID if returned
                if (data.id && method === 'POST') {
                    document.getElementById('itemId').value = data.id;
                }
            } catch (err) {
                statusLabel.innerText = 'ERROR';
                statusLabel.className = 'text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-400';
                output.innerText = err.message;
            } finally {
                [btnPost, btnGet, btnPut].forEach(btn => {
                    btn.disabled = false;
                    btn.style.opacity = '1';
                });
            }
        }

        // Initialize recent tests on load
        window.addEventListener('DOMContentLoaded', () => {
            renderRecentTests();
        });
    </script>
</body>
</html>
\`;

app.get('/api/${func.name}', (req, res) => res.send(portalHtml));
app.get('/', (req, res) => res.send(portalHtml));

module.exports = app;
`;

    const controllerJsContent = `
/**
 * AI Generated Logic for: ${func.name}
 */
exports.executeLogic = (payload) => {
  ${destructuringLine.replace('req.body', 'payload')}
  
  // --- START OF AI GENERATED CODE ---
  ${func.generatedCode}
  // --- END OF AI GENERATED CODE ---
};
`;

    const packageJsonContent = JSON.stringify({
      name: projectName,
      version: "1.0.0",
      dependencies: {
        "express": "^4.18.2",
        "cors": "^2.8.5",
        "body-parser": "^1.20.2"
      }
    }, null, 2);

    const vercelConfigContent = JSON.stringify({
      version: 2,
      rewrites: [
        { "source": "/(.*)", "destination": "/server.js" }
      ]
    }, null, 2);

    // 2. Create the deployment
    const response = await fetch('https://api.vercel.com/v13/deployments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: projectName,
        files: [
          { file: 'server.js', data: serverJsContent },
          { file: 'controller.js', data: controllerJsContent },
          { file: 'package.json', data: packageJsonContent },
          { file: 'vercel.json', data: vercelConfigContent },
        ],
        projectSettings: {
          framework: null,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to create deployment');
    }

    const deployment = await response.json();
    const deploymentId = deployment.id;

    onProgress({ status: 'building', url: `https://${deployment.url}` });

    // 3. Poll for status
    let isReady = false;
    while (!isReady) {
      await new Promise(resolve => setTimeout(resolve, 3000));

      const statusResponse = await fetch(`https://api.vercel.com/v13/deployments/${deploymentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        if (statusData.status === 'READY') {
          isReady = true;
          onProgress({ status: 'ready', url: `https://${statusData.url}` });
        } else if (statusData.status === 'ERROR') {
          throw new Error('Vercel build failed');
        }
      }
    }

  } catch (error: any) {
    onProgress({ status: 'error', error: error.message });
  }
};
