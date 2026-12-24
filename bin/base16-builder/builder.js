import { load, FAILSAFE_SCHEMA, parseEvents, getScalarValue, EVENT_ID } from './vendor/js-yaml.js'
import Mustache from './vendor/mustache.js'

export const bases = Array.from({ length: 16 }, (_, i) => `base0${i.toString(16).toUpperCase()}`)

// Locations on errors are one-based; a missing line means there is no
// reliable source location (for example, a required field is absent).
function locatedError(message, source, offset) {
  const error = new Error(message)
  if (Number.isInteger(offset) && offset >= 0 && offset <= source.length)
    error.line = source.slice(0, offset).split(/\r\n|\r|\n/).length
  return error
}

// Only look up source ranges after a field fails validation. YAML parser
// events distinguish top-level keys from comments, values and nested keys.
function fieldError(message, yaml, field) {
  try {
    let depth = 0
    let key = true
    const anchors = new Map()
    for (const event of parseEvents(yaml)) {
      const { type, anchorStart, anchorEnd } = event
      if (type === EVENT_ID.POP) {
        depth--
        continue
      }
      const collection = type === EVENT_ID.MAPPING || type === EVENT_ID.SEQUENCE
      const scalar = type === EVENT_ID.SCALAR
      const alias = type === EVENT_ID.ALIAS
      let value
      if (scalar) value = getScalarValue(yaml, event)
      else if (alias) value = anchors.get(yaml.slice(anchorStart, anchorEnd))
      if (!alias && anchorStart >= 0) anchors.set(yaml.slice(anchorStart, anchorEnd), value)
      if (depth === 2) {
        if (key && value === field)
          return locatedError(message, yaml, scalar ? event.valueStart : anchorStart)
        key = !key
      }
      if (collection || type === EVENT_ID.DOCUMENT) depth++
    }
  } catch {
    // Source lookup must never mask the original validation error.
  }
  return new Error(message)
}

export function parse(yaml) {
  if (!yaml.trim()) throw new Error('Paste a Base16 scheme to start.')
  if (yaml.length > 65536) throw new Error('Use a scheme under 64 KiB.')
  let data
  try {
    data = load(yaml, { schema: FAILSAFE_SCHEMA })
  } catch (error) {
    if (Number.isInteger(error.mark?.line)) error.line = error.mark.line + 1
    throw error
  }
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new Error('Expected a YAML mapping with scheme, author and 16 colors.')
  const scheme = {}
  for (const field of ['scheme', 'author']) {
    if (typeof data[field] !== 'string' || !data[field].trim())
      throw fieldError(`Add a nonempty ${field} field.`, yaml, field)
    scheme[field] = data[field].trim()
  }
  for (const base of bases) {
    if (!Object.hasOwn(data, base))
      throw new Error(`Missing ${base}. Include all colors from base00 to base0F.`)
    const hex = data[base]
    if (typeof hex !== 'string' || !/^[0-9a-f]{6}$/i.test(hex))
      throw fieldError(`${base} needs six hex digits, e.g. "002b36". Omit the #.`, yaml, base)
    scheme[base] = hex
  }
  return scheme
}

function toHsl([r, g, b]) {
  const high = Math.max(r, g, b)
  const low = Math.min(r, g, b)
  const delta = high - low
  const light = (high + low) / 510
  if (!delta) return [0, 0, light]
  let hue
  if (high === r) hue = (g - b) / delta
  else if (high === g) hue = (b - r) / delta + 2
  else hue = (r - g) / delta + 4
  return [(hue < 0 ? hue + 6 : hue) / 6, delta / (255 - Math.abs(high + low - 255)), light]
}

export function transform(scheme) {
  const vars = {
    'scheme-name': scheme.scheme,
    'scheme-author': scheme.author,
    'scheme-slug': scheme.scheme.toLowerCase().replace(/\s+/g, '-'),
  }
  for (const base of bases) {
    const hex = scheme[base]
    const parts = hex.match(/../g)
    const rgb = parts.map((c) => parseInt(c, 16))
    const hsl = toHsl(rgb)
    vars[`${base}-hex`] = hex
    vars[`${base}-hex-bgr`] = [...parts].reverse().join('')
    for (let i = 0; i < 3; i++) {
      const channel = 'rgb'[i]
      vars[`${base}-hex-${channel}`] = parts[i]
      vars[`${base}-rgb-${channel}`] = String(rgb[i])
      vars[`${base}-dec-${channel}`] = String(rgb[i] / 255)
      vars[`${base}-hsl-${'hsl'[i]}`] = String(hsl[i])
    }
  }
  return vars
}

// The entire Base16 view consists of flat, known scalar tags. Validate
// section bodies too, so typos cannot silently produce a broken theme.
function checkTags(tokens, vars, template, depth = 0) {
  for (const [kind, key, start, , children] of tokens) {
    if (kind === 'text' || kind === '!' || kind === '=') continue
    if (kind === '>')
      throw locatedError(
        'Partials require additional files. Paste a single self-contained template.',
        template,
        start,
      )
    if (!(key === '.' && depth) && !Object.hasOwn(vars, key))
      throw locatedError(
        `Unknown Base16 tag “${key.slice(0, 70)}”. Check the spelling and case.`,
        template,
        start,
      )
    if (children) {
      if (depth >= 32) throw locatedError('Too many nested sections.', template, start)
      checkTags(children, vars, template, depth + 1)
    }
  }
}

export function render(template, vars) {
  if (!template.trim()) throw new Error('Paste a Mustache template.')
  if (template.length > 524288) throw new Error('Use a template under 512 KiB.')
  const writer = new Mustache.Writer()
  let tokens
  try {
    tokens = writer.parse(template)
  } catch (error) {
    // Mustache syntax diagnostics include the offset where parsing failed.
    const offset = error.message.match(/ at (\d+)$/)
    if (offset) throw locatedError(error.message, template, Number(offset[1]))
    throw error
  }
  checkTags(tokens, vars, template)
  const result = writer.render(template, vars, undefined, { escape: String })
  if (!result.trim()) throw new Error('The template produced an empty theme.')
  return result
}

export function build(yaml, template) {
  return render(template, transform(parse(yaml)))
}
