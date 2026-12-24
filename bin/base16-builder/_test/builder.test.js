import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bases, parse, transform, build } from '../dist/builder.js'

const colors =
  '000000 000001 123e45 808080 ffffff 7cafc2 ff0000 00ff00 0000ff 123456 ABCDEF ff00ff ffff00 00ffff 010203 00ff01'.split(
    ' ',
  )
const yaml = [
  'scheme: Night Sky',
  'author: "Sam & Jo"',
  ...bases.map((b, i) => b + ': ' + colors[i]),
].join('\n')
const vars = transform(parse(yaml))
test('all 227 variables are defined and render', () => {
  assert.equal(Object.keys(vars).length, 227)
  const keys = ['scheme-name', 'scheme-slug', 'scheme-author']
  for (const b of bases)
    for (const suffix of 'hex hex-bgr hex-r hex-g hex-b rgb-r rgb-g rgb-b dec-r dec-g dec-b hsl-h hsl-s hsl-l'.split(
      ' ',
    ))
      keys.push(b + '-' + suffix)
  assert.ok(keys.every((k) => typeof vars[k] === 'string' && vars[k].length))
  assert.equal(
    build(yaml, keys.map((k) => '{{' + k + '}}').join('|')),
    keys.map((k) => vars[k]).join('|'),
  )
})
test('fixed output including raw author, whitespace, comments, slug, hex, components and final newline', () => {
  assert.equal(
    build(
      yaml,
      '/* {{scheme-name}} by {{scheme-author}} */\r\n.{{scheme-slug}} {\r\n  color: #{{base02-hex}};\r\n  background: rgb({{base05-rgb-r}}, {{base05-rgb-g}}, {{base05-rgb-b}});\r\n}\r\n',
    ),
    '/* Night Sky by Sam & Jo */\r\n.night-sky {\r\n  color: #123e45;\r\n  background: rgb(124, 175, 194);\r\n}\r\n',
  )
  assert.equal(
    build(
      yaml,
      '{{! note }}{{#scheme-author}}{{.}}{{/scheme-author}} {{{base0A-hex}}} {{base01-hex}} {{base05-hex-bgr}}',
    ),
    'Sam & Jo ABCDEF 000001 c2af7c',
  )
})
test('normalized HSL and decimals', () => {
  for (const [i, hsl] of [
    [0, [0, 0, 0]],
    [4, [0, 0, 1]],
    [6, [0, 1, 0.5]],
    [7, [1 / 3, 1, 0.5]],
    [8, [2 / 3, 1, 0.5]],
    [11, [5 / 6, 1, 0.5]],
    [5, [196.28571428571428 / 360, 70 / 192, 318 / 510]],
  ]) {
    ;[...'hsl'].forEach((c, j) =>
      assert.ok(Math.abs(Number(vars[bases[i] + '-hsl-' + c]) - hsl[j]) < 1e-12),
    )
  }
  assert.equal(vars['base05-dec-g'], String(175 / 255))
})
test('malformed inputs are rejected', () => {
  for (const input of [
    '',
    yaml + '\nbase00: aaaaaa',
    yaml.replace('base00', 'bad'),
    yaml.replace('000001', '123'),
    yaml.replace('000001', '[abcdef]'),
    yaml.replace('author', 'writer'),
  ])
    assert.throws(() => parse(input))
  for (const input of [
    '',
    '{{bad}}',
    '{{base00-hex',
    '{{#scheme-name}}',
    '{{>partial}}',
  ])
    assert.throws(() => build(yaml, input))
})

test('prototype properties and extra YAML fields are not exposed to templates', () => {
  const extra = yaml + '\n__proto__: {unexpected: value}\nconstructor: ignored'
  assert.deepEqual(parse(extra), parse(yaml))
  assert.deepEqual(transform(parse(extra)), vars)
  for (const key of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'constructor.name']) {
    assert.throws(() => build(extra, '{{' + key + '}}'), /Unknown Base16 tag/)
    assert.throws(() => build(extra, '{{#scheme-name}}{{' + key + '}}{{/scheme-name}}'), /Unknown Base16 tag/)
  }
})

test('scheme diagnostics locate actual top-level keys and YAML parser errors', () => {
  const cases = [
    [yaml.replace('000001', '123'), 4, /base01 needs six hex digits/],
    [yaml.replace('author: "Sam & Jo"', 'author: ""'), 2, /nonempty author/],
    [yaml.replace('base00: 000000', 'extra: {base00: bad}\n"base00": bad'), 4, /base00 needs/],
    [yaml.replace('base00: 000000', 'extra: [base00, other]\nbase00: [bad]'), 4, /base00 needs/],
    [yaml.replace('base00: 000000', 'key: &color base00\n*color : bad'), 4, /base00 needs/],
    [yaml.replace('base00: 000000', '? base00\n: bad'), 3, /base00 needs/],
    [
      '{\n' + yaml.replace('base00: 000000', '"base00": bad').split('\n').join(',\n') + '\n}',
      4,
      /base00 needs/,
    ],
    [yaml.replace('000001', '123').replaceAll('\n', '\r\n'), 4, /base01 needs/],
    [yaml + '\nbase00: 111111', 19, /duplicated mapping key/],
    [yaml + '\nextra: [bad', 19, /unexpected end/],
    [yaml.replace('base00: 000000', 'other: 000000'), undefined, /Missing base00/],
    [yaml.replace('author: "Sam & Jo"', 'other: "Sam & Jo"'), undefined, /nonempty author/],
    ['', undefined, /Paste a Base16 scheme/],
  ]
  for (const [input, line, message] of cases)
    assert.throws(
      () => parse(input),
      (error) => {
        assert.ok(error instanceof Error)
        assert.match(error.message, message)
        assert.equal(error.line, line)
        return true
      },
    )
})

test('template diagnostics locate tags, nested sections and syntax errors', () => {
  const cases = [
    ['ok\n{{bad}}', 2, /Unknown Base16 tag/],
    ['ok\r\n{{>partial}}', 2, /Partials require/],
    ['{{#scheme-name}}\n{{bad}}\n{{/scheme-name}}', 2, /Unknown Base16 tag/],
    ['ok\n{{= <% %> =}}\n<%bad%>', 3, /Unknown Base16 tag/],
    ['ok\n{{/scheme-name}}', 2, /Unopened section/],
    ['ok\n{{base00-hex', 2, /Unclosed tag/],
    ['ok\n{{#scheme-name}}\nHello', 3, /Unclosed section/],
    [
      '{{#scheme-name}}\n'.repeat(33) + '{{/scheme-name}}'.repeat(33),
      33,
      /Too many nested sections/,
    ],
    ['{{= | =}}', undefined, /Invalid tags/],
    ['{{! comment }}', undefined, /empty theme/],
  ]
  for (const [input, line, message] of cases)
    assert.throws(
      () => build(yaml, input),
      (error) => {
        assert.ok(error instanceof Error)
        assert.match(error.message, message)
        assert.equal(error.line, line)
        return true
      },
    )
})
