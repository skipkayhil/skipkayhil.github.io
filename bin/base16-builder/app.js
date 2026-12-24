import { parse, transform, render } from './builder.js'
const $ = (id) => document.getElementById(id)
const yaml = $('yaml')
const template = $('mustache')
const output = $('output')
const inputs = [yaml, template]

let result
let noticeTimer
function notify(text) {
  $('notice').textContent = text
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    $('notice').textContent = ''
  }, 2200)
}
async function copyTheme() {
  try {
    await navigator.clipboard.writeText(result.text)
  } catch {
    output.focus()
    output.select()
    notify('Theme selected. Copy the selected text.')
    return
  }
  notify('Theme copied')
}

// Textareas render their own text. The separate, noninteractive layer
// only contains line numbers and the validation-error highlight.
function align(field) {
  field.parentElement.style.setProperty('--scroll-offset', `${-field.scrollTop}px`)
}
function updateGutter(field, line) {
  const editor = field.parentElement
  const nums = field.previousElementSibling
  const count = field.value.split('\n').length
  const limit = Math.min(count, 25000)
  nums.textContent = Array.from({ length: limit }, (_, i) => i + 1).join('\n')
  const marked = line >= 1 && line <= count
  editor.toggleAttribute('data-error', marked)
  if (marked) editor.style.setProperty('--line-index', line - 1)
  if (marked && line <= limit) nums.dataset.errorLine = String(line)
  else delete nums.dataset.errorLine
  align(field)
}
for (const field of [...inputs, output])
  field.addEventListener('scroll', () => align(field))
function relativeLuminance(hex) {
  const [r, g, b] = hex
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const workspacePalette = parse(yaml.defaultValue)
const workspaceDark = relativeLuminance(workspacePalette.base00)
const workspaceLight = relativeLuminance(workspacePalette.base07)

const swatches = $('palette').querySelectorAll('.swatch')

function showPalette(scheme) {
  for (const swatch of swatches) {
    const base = swatch.dataset.base
    const color = scheme?.[base]
    swatch.style.setProperty('--swatch', color ? `#${color}` : '')
    // Use the workspace ink with higher contrast, including the empty palette.
    const luminance = relativeLuminance(color ?? workspacePalette.base01)
    const dark = (luminance + 0.05) / (workspaceDark + 0.05)
    const light = (workspaceLight + 0.05) / (luminance + 0.05)
    swatch.dataset.ink = dark > light ? 'dark' : 'light'
    swatch.classList.toggle('low-contrast', Math.max(dark, light) < 4.5)
    swatch.title = color ? `${base} · #${color}` : `${base} · unavailable`
    swatch.setAttribute('aria-label', swatch.title)
  }
}
function diagnosticButton(field) {
  return $(field.getAttribute('aria-describedby')).querySelector('.diagnostic-button')
}
function status(field, error) {
  const button = diagnosticButton(field)
  const message = button.querySelector('.validation-message')
  updateGutter(field, error?.line)
  field.setAttribute('aria-invalid', String(!!error))
  const prefix = error?.line ? `Line ${error.line} · ` : ''
  message.textContent = error ? `${prefix}${error.message}` : ''
  button.title = error ? `${message.textContent}\n\nClick to view details` : ''
}
function validate(field, parseValue) {
  let value
  try {
    value = parseValue(field.value)
  } catch (error) {
    status(field, error)
    return null
  }
  status(field)
  return value
}
function update() {
  $('reset').disabled = inputs.every((field) => field.value === field.defaultValue)
  const scheme = validate(yaml, parse)
  showPalette(scheme)
  // Validate template tags and output even while the scheme is invalid.
  const vars = transform(scheme ?? workspacePalette)
  const text = validate(template, value => render(value, vars))
  // Keep the raw rendered text for copy/download; textareas normalize line endings.
  result = scheme && text !== null ? { text, slug: vars['scheme-slug'] } : null
  output.value = result?.text ?? ''
  updateGutter(output)
  for (const id of ['copy', 'download']) $(id).disabled = !result
}
function example() {
  for (const field of inputs) {
    field.value = field.defaultValue
    field.scrollTo(0, 0)
  }
  update()
  output.scrollTo(0, 0)
}
for (const field of inputs) {
  const button = diagnosticButton(field)
  button.addEventListener('click', () => {
    $('diagnostic-title').textContent = `${field.labels[0].textContent} error`
    $('diagnostic-message').textContent = button.querySelector('.validation-message').textContent
    $('diagnostic').showModal()
  })
  field.addEventListener('input', update)
}
$('reset').addEventListener('click', () => {
  $('confirmReset').returnValue = ''
  $('confirmReset').showModal()
})
$('confirmReset').addEventListener('close', () => {
  if ($('confirmReset').returnValue === 'reset') example()
})
$('copy').addEventListener('click', copyTheme)
$('download').addEventListener('click', () => {
  const slug = result.slug.replace(/[^\p{L}\p{N}_.-]/gu, '').slice(0, 100) || 'theme'
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([result.text], { type: 'text/plain;charset=utf-8' }))
  link.download = `base16-${slug}.txt`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 15000)
})
example()
