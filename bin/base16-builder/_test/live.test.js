import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bases, build } from '../dist/builder.js'

// Exercise the actual app's input handlers without a browser dependency.
test('live rendering, independent validation and reset', async (t) => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
  const elements = {}
  function element(props = {}) {
    const attributes = new Map()
    const styles = new Map()
    return Object.assign(new EventTarget(), {
      textContent: '',
      dataset: {},
      scrollTop: 0,
      style: {
        setProperty: (key, value) => styles.set(key, value),
        getPropertyValue: (key) => styles.get(key),
      },
      classList: { toggle() {} },
      getAttribute: (key) => attributes.get(key),
      setAttribute: (key, value) => attributes.set(key, value),
      toggleAttribute: (key, force) => force ? attributes.set(key, '') : attributes.delete(key),
      scrollTo() {},
      focus() { this.focused = true },
      select() { this.selected = true },
      showModal() { this.open = true },
    }, props)
  }
  for (const [id, label, statusId] of [
    ['yaml', 'Scheme', 'yamlStatus'], ['mustache', 'Template', 'templateStatus'], ['output'],
  ]) {
    const defaultValue = html.match(new RegExp('<textarea id="' + id + '"[^>]*>([\\s\\S]*?)</textarea>'))[1]
    const field = elements[id] = element({
      defaultValue, value: defaultValue,
      previousElementSibling: element(), parentElement: element(),
      labels: [{ textContent: label }],
    })
    if (!statusId) continue
    field.setAttribute('aria-describedby', statusId)
    const message = element()
    const button = element({ querySelector: () => message })
    elements[statusId] = element({ querySelector: () => button })
  }
  const swatches = bases.map((base) => element({ dataset: { base } }))
  elements.palette = element({ querySelectorAll: () => swatches })
  for (const id of ['reset', 'confirmReset', 'copy', 'download', 'diagnostic', 'diagnostic-title', 'diagnostic-message', 'notice'])
    elements[id] = element()
  globalThis.document = { getElementById: (id) => elements[id], createElement: () => element() }
  t.after(() => { delete globalThis.document })
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let copied
  const clipboard = { writeText: async (text) => { copied = text } }
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true })
  t.after(() => { delete navigator.clipboard })
  await import('../dist/app.js')

  const { yaml, mustache, output, yamlStatus, templateStatus, copy, download, reset } = elements
  const edit = (field, value) => {
    field.value = value
    field.dispatchEvent(new Event('input'))
  }
  const check = (validScheme, validTemplate, text) => {
    assert.equal(yaml.getAttribute('aria-invalid'), String(!validScheme))
    assert.equal(mustache.getAttribute('aria-invalid'), String(!validTemplate))
    for (const [status, valid] of [[yamlStatus, validScheme], [templateStatus, validTemplate]]) {
      const message = status.querySelector('.diagnostic-button').querySelector('.validation-message')
      assert.equal(!message.textContent, valid)
    }
    assert.equal(output.value, text)
    assert.equal(copy.disabled, !text)
    assert.equal(download.disabled, !text)
    assert.equal(reset.disabled, yaml.value === yaml.defaultValue && mustache.value === mustache.defaultValue)
  }

  check(true, true, build(yaml.value, mustache.value))
  edit(mustache, '{{scheme-name}}: #{{base00-hex}}')
  check(true, true, 'Harmonic Evil: #2b2e3b')
  edit(yaml, yaml.value.replace('2b2e3b', '123456'))
  check(true, true, 'Harmonic Evil: #123456')
  assert.equal(swatches[0].style.getPropertyValue('--swatch'), '#123456')
  assert.equal(swatches[0].title, 'base00 · #123456')
  assert.equal(swatches[0].getAttribute('aria-label'), swatches[0].title)
  copy.dispatchEvent(new Event('click'))
  await Promise.resolve()
  assert.equal(copied, output.value)
  assert.equal(elements.notice.textContent, 'Theme copied')
  clipboard.writeText = async () => { throw new Error('clipboard unavailable') }
  copy.dispatchEvent(new Event('click'))
  await Promise.resolve()
  assert.equal(output.focused, true)
  assert.equal(output.selected, true)
  assert.equal(elements.notice.textContent, 'Theme selected. Copy the selected text.')
  t.mock.timers.tick(2200)
  assert.equal(elements.notice.textContent, '')

  edit(yaml, 'invalid')
  check(false, true, '')
  assert.ok(swatches.every((swatch) => swatch.style.getPropertyValue('--swatch') === ''))
  assert.equal(swatches[0].title, 'base00 · unavailable')
  edit(mustache, 'ok\n{{bad}}')
  check(false, false, '')
  assert.equal(mustache.parentElement.style.getPropertyValue('--line-index'), 1)
  assert.equal(mustache.previousElementSibling.dataset.errorLine, '2')
  assert.equal(mustache.previousElementSibling.textContent, '1\n2')
  templateStatus.querySelector('.diagnostic-button').dispatchEvent(new Event('click'))
  assert.equal(elements.diagnostic.open, true)
  assert.match(elements['diagnostic-message'].textContent, /Line 2.*Unknown Base16 tag/)

  edit(yaml, yaml.defaultValue)
  check(true, false, '')
  edit(mustache, '{{base00-hex}}')
  check(true, true, '2b2e3b')
  assert.equal(mustache.previousElementSibling.dataset.errorLine, undefined)
  assert.equal(mustache.previousElementSibling.textContent, '1')

  edit(mustache, mustache.defaultValue)
  check(true, true, build(yaml.defaultValue, mustache.defaultValue))
  edit(mustache, '{{base00-hex}}')
  check(true, true, '2b2e3b')

  elements.reset.dispatchEvent(new Event('click'))
  assert.equal(elements.confirmReset.open, true)
  elements.confirmReset.returnValue = 'reset'
  elements.confirmReset.dispatchEvent(new Event('close'))
  check(true, true, build(yaml.defaultValue, mustache.defaultValue))
})
