---
title: "Twelve Days of Shipmas: Four"
---

_...Nine ladies dancing..._

Did I mention syntax highlighting is a bit of a rabbit hole? In the [last
post][], I introduced `base16`, and mentioned that it makes applying themes to
many different applications quite easy. Let's talk about how it does this.

[last post]: /2026/12/16/twelve-days-of-shipmas-three.html

## All Your `base16` are Belong to Us

`base16` boils down to two primitives: schemes and templates. Schemes are YAML
files which contain the 8 shades and 8 accents making up a theme. Templates are
mustache files which can be evaluated alongside a scheme to build an
application's theme configuration.

Here are a scheme snippet and a template snippet as concrete examples

```yaml
---
scheme: Harmonic Evil
author: skipkayhil
base00: 2b2e3b
base05: cacedf
```

{% raw %}
```mustache
# Base16 {{scheme-name}} - alacritty color config
# {{scheme-author}}

# Default colors
[colors.primary]
background = '0x{{base00-hex}}'
foreground = '0x{{base05-hex}}'
```
{% endraw %}

and the build output would be

```toml
# Base16 Harmonic Evil - alacritty color config
# skipkayhil

# Default colors
[colors.primary]
background = '0x2b2e3b'
foreground = '0xcacedf'
```

So `base16` isn't so much a specific theme, but a meta-framework for _building_
theme configurations. Creating a new scheme gives you access to a whole library
of templates, and creating a new template gives you access to a whole library of
schemes.

Decentralization also kind of falls out of this idea. Users can source schemes
and templates can from anywhere, and scheme/template authors don't have to be
experts at both to reap the benefits of either one.

## Accessibly Inaccessible

In spite of these design goals, I think `base16` suffers from an accessibility
problem. How is a user actually supposed to build a theme for an application?

Right now, the blessed option is to download/install one of the `base16-builder`
CLIs. There's a handful of different implementations in Rust, Go, etc. and I've
even done some maintenance[^1] on [`base16-builder-ruby`][].

But realistically, who wants to download a binary to build a color scheme? Or,
even worse, a specfic Ruby version and a gem?

[`base16-builder-ruby`]: https://github.com/tinted-theming/base16-builder-ruby

To avoid requiring users to build themes, many template repositories build the
themes themselves. For example, see my [`base16-rouge`][] template which powers
the CSS syntax highlighting on this blog.

[`base16-rouge`]: https://github.com/skipkayhil/base16-rouge/tree/e1f05c1c6b23d5d2ffb8f3f261f9d7b3d3a5fd3d/assets/css

This seems like a nice solution in theory, but it ends up creating more
problems. Now, template authors have to gather a list of schemes to build,
they'll probably use a list that someone else made, and oh no we're centralized
again. In addition, I've seen _many_ template repositories inevitably set up
automation to update their list of built schemes, and the whole thing just ends
up complicated incredibly quickly.

There must be a better way!

## Day 4: `base16-builder` Web

Originally, this post was supposed to be about a completely different
`base16`-related tool I made. But as I started writing about how `base16` works
and its motivations, I thought to myself "can I just fix this?" 

Yes, I can. Enter [`base16-builder-web`][].

[`base16-builder-web`]: https://skipkayhil.github.io/bin/base16-builder/

**Features**

- paste a scheme and a template, and it builds a theme
- copy the built theme to your clipboard
- download the built theme as a file
- very simple scheme/template validation

**Anti-Features**

- no language/binary downloads
- no scheme/template lists

It's aggresively minimal to the point that I still debate whether the nice
validation messages are worth the complexity. But the minimalism also enables
this to effectively be _Finished Software_. Barring some catatrophic bug in the
YAML or Mustache libraries I used, I don't think I'll ever have to touch this
again. _And that's awesome!_ `base16` doesn't have to be complicated.

I hope your Shipmas is simply <span style="color: #fc8083;">c</span><span
style="color: #fba581;">o</span><span style="color: #e3cd94;">l</span><span
style="color: #a9c470;">o</span><span style="color: #92ddce;">r</span><span
style="color: #9fd5fc;">f</span><span style="color: #afb5ff;">u</span><span
style="color: #f0a1d6;">l</span>🎄

---

[^1]: I started by making it work on modern versions of Ruby, and ended up
    optimizing it to run something like 20x faster.
