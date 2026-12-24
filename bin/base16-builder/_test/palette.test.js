import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bases, parse } from '../dist/builder.js'

const read = (name) => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8')
const css = read('style.css')
const defaultValue = (id) => read('index.html').match(new RegExp('<textarea id="' + id + '"[^>]*>([\\s\\S]*?)</textarea>'))[1]
const scheme = parse(defaultValue('yaml'))

test('workspace palette and brand assets match the Harmonic Evil example', () => {
  assert.equal(scheme.scheme, 'Harmonic Evil')
  const colors = new Set(bases.map((key) => '#' + scheme[key]))
  const declared = new Map([...css.matchAll(/--(base\w+): (#[\da-f]{6});/g)].map(([, key, hex]) => [key, hex]))
  const referenced = new Set([...css.matchAll(/var\(--(base\w+)\b/g)].map(([, key]) => key))
  assert.deepEqual([...declared.keys()].sort(), [...referenced].sort())
  for (const [key, hex] of declared) {
    assert.ok(bases.includes(key), key + ' is outside the Base16 palette')
    assert.equal(hex, '#' + scheme[key])
  }
  for (const text of [css, read('index.html'), read('favicon.svg'), read('app.js')]) {
    for (const color of text.match(/#[\da-f]{6}\b/gi) ?? []) {
      assert.ok(colors.has(color), color + ' is outside the workspace palette')
    }
  }
})

test('favicon uses the same wrench as the header, in base00 without a background', () => {
  const favicon = read('favicon.svg')
  assert.match(favicon, /fill="none"/)
  assert.doesNotMatch(favicon, /<rect\b/)
  const mark = read('index.html').match(/<h1>(<svg.*?<\/svg>)/)[1]
  assert.equal(favicon.match(/<path d="([^"]+)"/)[1], mark.match(/<path d="([^"]+)"/)[1])
  assert.match(mark, /viewBox="-2 -2 20 20"/)
  assert.match(mark, /aria-hidden="true"/)
  assert.match(css, /h1 svg \{\s*width: 22px;\s*height: 22px;\s*fill: var\(--base0E\);/)
  assert.doesNotMatch(read('index.html'), /mark\.svg/)
  assert.ok(favicon.includes('fill="#' + scheme.base00 + '"'))
  assert.match(read('index.html'), /rel="icon" href="favicon.svg"/)
})

test('interface SVG sprite defines each icon once and all references resolve', () => {
  const html = read('index.html')
  const ids = [...html.matchAll(/<symbol id="(icon-[^"]+)" /g)].map((match) => match[1])
  assert.deepEqual(ids.sort(), ['icon-check', 'icon-error'])
  const refs = [...html.matchAll(/<use href="#(icon-[^"]+)"/g)].map((match) => match[1])
  assert.deepEqual(refs.sort(), ['icon-check', 'icon-check', 'icon-error', 'icon-error'])
  assert.doesNotMatch(read('app.js'), /createElementNS|data-icon/)
})

test('download uses a fixed text extension without a save dialog', () => {
  const html = read('index.html')
  const app = read('app.js')
  assert.doesNotMatch(html, /id="(?:save|saveForm|filename)"/)
  assert.match(html, /<button id="copy" title="Copy theme" disabled>Copy<\/button>/)
  assert.match(html, /<button id="download" title="Download theme" disabled>Download<\/button>/)
  assert.doesNotMatch(css, /max-width: 350px/)
  assert.doesNotMatch(app, /saveForm|filename|showModal\(\).*download/)
  assert.match(app, /link\.download = `base16-\$\{slug\}\.txt`/)
})

test('each editor has a static line number gutter', () => {
  const html = read('index.html')
  const gutters = [...html.matchAll(/<div class="editor"><pre class="numbers" aria-hidden="true"><\/pre><textarea id="([^"]+)"/g)]
  assert.deepEqual(gutters.map(([, id]) => id), ['yaml', 'mustache', 'output'])
  assert.doesNotMatch(html, /<template\b/)
  assert.doesNotMatch(read('app.js'), /cloneNode|const clone =/)
  assert.match(css, /\.numbers\[data-error-line\]::after \{\s*content: attr\(data-error-line\);/)
})

test('both validation indicators are declared in each input heading', () => {
  const html = read('index.html')
  for (const [id, label] of [['yamlStatus', 'scheme'], ['templateStatus', 'template']]) {
    const status = html.match(new RegExp('id="' + id + '">([\\s\\S]*?)</span></div>'))[1]
    assert.ok(status.includes('class="valid-status" title="Valid ' + label + '"'))
    assert.match(status, /class="valid-status"[^>]*>.*<use href="#icon-check"/)
    assert.ok(status.includes('class="visually-hidden">Valid ' + label + '</span>'))
    assert.match(status, /class="diagnostic-button" aria-haspopup="dialog" aria-controls="diagnostic">.*<use href="#icon-error"/)
  }
  assert.match(css, /\.validation > \* \{\s*display: none;/)
  assert.match(css, /\.panel:has\(textarea\[aria-invalid="false"\]\) \.valid-status,\s*\.panel:has\(textarea\[aria-invalid="true"\]\) \.diagnostic-button \{\s*display: flex;/)
  assert.doesNotMatch(read('app.js'), /\.hidden\s*=/)
  assert.doesNotMatch(css, /--(?:bg|text|accent|border|muted|green)\b/)
})

test('all 16 swatches are noninteractive and declared with their corresponding Base16 keys', () => {
  const html = read('index.html')
  const palette = html.match(/<section id="palette"[^>]*>([\s\S]*?)<\/section>/)[1]
  const swatches = [...palette.matchAll(/<div class="swatch" data-base="([^"]+)" role="img" aria-label="[^"]+"><span>([^<]+)<\/span><\/div>/g)]
  assert.deepEqual(swatches.map(([, base, label]) => [base, label]), bases.map((base) => [base, base.slice(-2)]))
  assert.doesNotMatch(palette, /<button\b|tabindex=/)
  assert.doesNotMatch(read('app.js'), /swatch\.addEventListener/)
  assert.doesNotMatch(css, /\.swatch:(?:hover|focus-visible|disabled)/)
})

test('header owns its layout and shares the workspace inset', () => {
  const html = read('index.html')
  assert.match(html, /<header>\s*<h1>/)
  assert.doesNotMatch(css, /\.bar\b/)
  assert.match(css, /header \{[^}]*display: grid;[^}]*padding-inline: var\(--inset\);[^}]*border-bottom: 1px solid var\(--base01\);/)
  assert.match(css, /#reset \{[^}]*justify-self: end;[^}]*padding-inline-end: 0;/)
  assert.match(html, /<button id="reset"[^>]* disabled>Reset<\/button>/)
  assert.match(css, /scroll-padding-top: 76px;/)
  assert.doesNotMatch(css, /scroll-margin-top: 110px/)
})

test('the example uses native textarea defaults without trailing blank lines', () => {
  assert.equal(scheme.scheme, 'Harmonic Evil')
  assert.equal(scheme.author, 'skipkayhil')
  assert.equal(defaultValue('yaml').split('\n').length, 19)
  const template = defaultValue('mustache')
  assert.equal(template, ['/* {{scheme-name}} */', ':root {', ...bases.map((key) => '  --' + key + ': #{{' + key + '-hex}};'), '}'].join('\n'))
  assert.ok(!defaultValue('yaml').endsWith('\n'))
  assert.doesNotMatch(read('app.js'), /exampleYaml|exampleTemplate/)
  assert.match(read('app.js'), /field.value = field.defaultValue/)
})

test('swatch ink and editor scroll styling are resolved by CSS', () => {
  const app = read('app.js')
  assert.match(app, /swatch\.dataset\.ink = dark > light \? 'dark' : 'light'/)
  assert.doesNotMatch(app, /style\.transform|setProperty\('--button-color'/)
  assert.match(css, /\.swatch\s*\{[^}]*color: var\(--base07\);/)
  assert.match(css, /\.swatch\[data-ink="dark"\] \{\s*color: var\(--base00\);/)
  assert.match(css, /\.numbers,\s*\.editor\[data-error\]::before \{\s*transform: translateY\(var\(--scroll-offset, 0px\)\);/)
})
