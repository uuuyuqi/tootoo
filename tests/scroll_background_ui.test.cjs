const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('native scroll bounce can use the page background in either Studio theme', () => {
  const root = path.join(__dirname, '..');
  const swift = fs.readFileSync(path.join(root, 'macos/main.swift'), 'utf8');
  const ui = fs.readFileSync(path.join(root, 'ui/index.html'), 'utf8');
  const controller = swift.split('class TelemetryWebViewController:')[1].split('func evalJS')[0];
  assert.match(controller, /let wv = WKWebView\(/);
  assert.doesNotMatch(controller, /drawsBackground|underPageBackgroundColor/);

  for (const selector of [/:root\s*\{([^}]+)\}/, /\[data-theme="dark"\]\s*\{([^}]+)\}/]) {
    assert.match(ui.match(selector)[1], /--bg:\s*#[\da-f]{6};/i);
  }
  assert.match(ui, /body\s*\{[^}]*background-color:\s*var\(--bg\)/);
});
