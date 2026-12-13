/*
 * Lanzador de las suites de auditoría.
 *
 * Uso:
 *   node test/run.js                 -> ejecuta todas las suites
 *   node test/run.js transactions    -> solo transacciones
 *   node test/run.js products        -> solo productos
 *
 * Cada suite se ejecuta en su propio proceso (una conexión Sequelize por
 * proceso). Los logs completos y el resumen JSON se guardan en test/logs/.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SUITES = {
  transactions: path.join(__dirname, 'transactions.test.js'),
  products: path.join(__dirname, 'products.test.js')
};

const requested = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const names = requested.length ? requested : Object.keys(SUITES);

const unknown = names.filter((name) => !SUITES[name]);
if (unknown.length) {
  console.error(`Suite(s) desconocida(s): ${unknown.join(', ')}`);
  console.error(`Suites disponibles: ${Object.keys(SUITES).join(', ')}`);
  process.exit(2);
}

if (typeof fetch !== 'function') {
  console.error('Este proyecto necesita Node 18 o superior (fetch nativo).');
  process.exit(2);
}

const runId = new Date().toISOString().replace(/[:.]/g, '-');
const logDir = path.join(__dirname, 'logs');
fs.mkdirSync(logDir, { recursive: true });

const summaries = [];

console.log('');
console.log('============================================================');
console.log(' AUDITORIA DE RUTAS - NebriPop');
console.log(` Run: ${runId}`);
console.log(` Suites: ${names.join(', ')}`);
console.log(' Los tests usan la base de datos real y limpian sus datos.');
console.log('============================================================');

for (const name of names) {
  const logFile = path.join(logDir, `${runId}-${name}.log`);
  const summaryFile = path.join(logDir, `${runId}-${name}.json`);

  console.log('');
  console.log(`>>> Suite: ${name}`);
  console.log(`>>> Log:   ${logFile}`);

  const result = spawnSync(process.execPath, [SUITES[name]], {
    stdio: 'inherit',
    env: {
      ...process.env,
      TEST_LOG_FILE: logFile,
      TEST_SUMMARY_FILE: summaryFile
    }
  });

  if (result.error) {
    console.error(`No se pudo lanzar la suite ${name}: ${result.error.message}`);
    summaries.push({ suite: name, total: 0, passed: 0, failed: 1, error: result.error.message });
    continue;
  }

  let summary = null;
  try {
    summary = JSON.parse(fs.readFileSync(summaryFile, 'utf8'));
  } catch {
    summary = {
      suite: name,
      total: 0,
      passed: 0,
      failed: 1,
      error: `La suite terminó con código ${result.status} sin escribir resumen. Revisa ${logFile}`
    };
  }

  summary.exitCode = result.status;
  summaries.push(summary);
}

// ---------------------------------------------------------------------------
// Resumen global
// ---------------------------------------------------------------------------
const total = summaries.reduce((sum, item) => sum + (item.total || 0), 0);
const passed = summaries.reduce((sum, item) => sum + (item.passed || 0), 0);
const failed = summaries.reduce((sum, item) => sum + (item.failed || 0), 0);

console.log('');
console.log('============================================================');
console.log(' RESUMEN GLOBAL');
console.log('============================================================');

for (const summary of summaries) {
  const status = summary.failed ? 'CON FALLOS' : 'OK';
  console.log(
    `${summary.suite.padEnd(14)} ${String(summary.passed || 0).padStart(3)} PASS / ` +
      `${String(summary.failed || 0).padStart(3)} FAIL / ${String(summary.total || 0).padStart(3)} TOTAL  [${status}]`
  );
  if (summary.error) console.log(`  ! ${summary.error}`);
}

console.log('');
console.log(`${passed} PASS / ${failed} FAIL / ${total} TOTAL`);
console.log('');
console.log('Logs completos:');
for (const name of names) {
  console.log(`  ${path.join(logDir, `${runId}-${name}.log`)}`);
}
const globalSummaryFile = path.join(logDir, `${runId}-summary.json`);
fs.writeFileSync(
  globalSummaryFile,
  JSON.stringify({ runId, total, passed, failed, suites: summaries }, null, 2)
);
console.log(`Resumen JSON:   ${globalSummaryFile}`);
console.log('');
console.log('Un FAIL NO significa que el test esté mal: significa que la ruta no');
console.log('cumple el comportamiento esperado. Abre el log y busca la línea FAIL');
console.log('para ver "esperado X | obtenido Y" y el detalle del efecto real.');
console.log('');

process.exit(failed === 0 ? 0 : 1);
