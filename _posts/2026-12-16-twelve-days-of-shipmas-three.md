---
title: "Twelve Days of Shipmas: Three"
---

_...Ten lords a-leaping..._

## Nothing New Under the Sun

I've always had a thing for syntax highlighting.

Back in BVE (Before VS Code Era), one of the first general purpose text editors
I used consistently was [Atom][]. It was cool how easy it was to customize with
extensions and, of course, syntax themes.

One of those early themes I can remember using was [Solarized][].

[Atom]: https://github.com/atom/atom
[Solarized]: https://ethanschoonover.com/solarized

<style>
figure,figure p,figure pre{margin:0}
figcaption {text-align:center}
</style>

<style>
.solarized {
background-color: #002b36; color: #93a1a1;
.TSVariableBuiltin {font-style: italic; color: #dc322f}
.TSKeywordFunction {color: #6c71c4}
.TSOperator {color: #93a1a1}
.-spell {}
.TSParameter {color: #93a1a1}
.TSPunctDelimiter {color: #d33682}
.TSPunctSpecial {color: #d33682}
.TSPunctBracket {color: #93a1a1}
.TSString {color: #859900}
.TSStringEscape {color: #2aa198}
.TSStringRegex {color: #2aa198}
.TSComment {font-style: italic; color: #657b83}
.TSNumber {color: #cb4b16}
.TSFuncBuiltin {font-style: italic; color: #268bd2}
.TSConstant {color: #cb4b16}
.TSSymbol {color: #859900}
.TSFloat {color: #cb4b16}
.TSFunction {color: #268bd2}
.TSInclude {color: #268bd2}
.TSField {color: #93a1a1}
.TSType {color: #b58900}
.TSKeyword {color: #6c71c4}
.TSVariable {color: #dc322f}
</style>
<figure>

<pre class="solarized">
<span class="TSVariable"><span class="TSFunction"><span class="TSInclude">require</span></span></span> <span class="TSString">&quot;</span><span class="TSString">gem</span><span class="TSString">&quot;</span>

<span class="TSVariable">string</span> <span class="TSOperator">=</span> <span class="TSString">&quot;</span><span class="TSString">base16</span><span class="TSString">&quot;</span>
<span class="TSVariable">symbol</span> <span class="TSOperator">=</span> <span class="TSSymbol">:base16</span>
<span class="TSVariable">fixnum</span> <span class="TSOperator">=</span> <span class="TSNumber">0</span>
<span class="TSVariable">float</span>  <span class="TSOperator">=</span> <span class="TSFloat">0.00</span>
<span class="TSVariable">array</span>  <span class="TSOperator">=</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Array</span></span></span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">new</span></span>
<span class="TSVariable">array</span>  <span class="TSOperator">=</span> <span class="TSPunctBracket">[</span><span class="TSString">'</span><span class="TSString">chris</span><span class="TSString">'</span><span class="TSPunctDelimiter">,</span> <span class="TSNumber">85</span><span class="TSPunctBracket">]</span>
<span class="TSVariable">hash</span>   <span class="TSOperator">=</span> <span class="TSPunctBracket">{</span><span class="TSString">&quot;</span><span class="TSString">test</span><span class="TSString">&quot;</span> <span class="TSOperator">=&gt;</span> <span class="TSString">&quot;</span><span class="TSString">test</span><span class="TSString">&quot;</span><span class="TSPunctBracket">}</span>
<span class="TSVariable">regexp</span> <span class="TSOperator">=</span> <span class="TSOperator"><span class="TSPunctBracket">/</span></span><span class="TSString"><span class="TSStringRegex">[abc]</span></span><span class="TSOperator"><span class="TSPunctBracket">/</span></span>

<span class="TSComment"><span class="-spell"><span class="TSComment"># This is a comment</span></span></span>
<span class="TSKeyword">class</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span>
  
  <span class="TSVariable"><span class="TSFunction"><span class="TSFuncBuiltin">attr_accessor</span></span></span> <span class="TSSymbol">:name</span>
  
  <span class="TSKeywordFunction">def</span> <span class="TSVariable"><span class="TSFunction">initialize</span></span><span class="TSPunctBracket">(</span><span class="TSVariable"><span class="TSParameter">attributes</span></span> <span class="TSOperator">=</span> <span class="TSPunctBracket">{</span><span class="TSPunctBracket">}</span><span class="TSPunctBracket">)</span>
    <span class="TSField">@name</span> <span class="TSOperator">=</span> <span class="TSVariable">attributes</span><span class="TSPunctBracket">[</span><span class="TSSymbol">:name</span><span class="TSPunctBracket">]</span>
  <span class="TSKeyword"><span class="TSKeywordFunction">end</span></span>
  
  <span class="TSKeywordFunction">def</span> <span class="TSVariableBuiltin">self</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">greet</span></span>
    <span class="TSString">&quot;</span><span class="TSString">hello</span><span class="TSString">&quot;</span>
  <span class="TSKeyword">end</span>
<span class="TSKeyword">end</span>

<span class="TSVariable">person1</span> <span class="TSOperator">=</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">new</span></span><span class="TSPunctBracket">(</span><span class="TSSymbol">:name</span> <span class="TSOperator">=&gt;</span> <span class="TSString">&quot;</span><span class="TSString">Chris</span><span class="TSString">&quot;</span><span class="TSPunctBracket">)</span>
<span class="TSVariable"><span class="TSFunction">print</span></span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">::</span><span class="TSVariable"><span class="TSFunction">greet</span></span><span class="TSPunctDelimiter">,</span> <span class="TSString">&quot;</span><span class="TSString"> </span><span class="TSString">&quot;</span><span class="TSPunctDelimiter">,</span> <span class="TSVariable">person1</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">name</span></span><span class="TSPunctDelimiter">,</span> <span class="TSString">&quot;</span><span class="TSStringEscape">\n</span><span class="TSString">&quot;</span>
<span class="TSVariable"><span class="TSFunction">puts</span></span> <span class="TSString">&quot;</span><span class="TSString">another </span><span class="TSPunctSpecial">#{</span><span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">::</span><span class="TSVariable"><span class="TSFunction">greet</span></span><span class="TSPunctBracket"><span class="TSPunctSpecial">}</span></span><span class="TSString"> </span><span class="TSPunctSpecial">#{</span><span class="TSVariable">person1</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">name</span></span><span class="TSPunctBracket"><span class="TSPunctSpecial">}</span></span><span class="TSString">&quot;</span>
</pre>

<figcaption>

_`base16-solarized` + [`RRethy/base16-nvim`][]_

</figcaption>
</figure>

I was definitely sold on the author's explanation of its origin

> I designed this colorscheme with both precise [CIELAB][] lightness
> relationships and a refined set of hues based on fixed color wheel
> relationships. It has been tested extensively in real world use on color
> calibrated displays (as well as uncalibrated/intentionally miscalibrated
> displays) and in a variety of lighting conditions.

[CIELAB]: http://en.wikipedia.org/wiki/Lab_color_space

Considering how many themes are based on vibes or intuitive taste, I thought
that this was pretty unique. It made sense to me that color theory might be able
to elevate a theme from "this looks nice" to "this looks nice _and_ is also
optimal".

However, while I like the scheme in theory, I also knew that Solarized wasn't
the optimal theme _for me_.

## Time for New Material

The theme "family" I've historically been most drawn to is Material. I just love
how bright and vibrant the colors are. Compared to these, themes like Solarized
feel kind of washed out? I'm not exactly sure how to describe it 😅.

<style>
.materia {
background-color: #263238; color: #cdd3de;
.TSVariableBuiltin {color: #ec5f67; font-style: italic}
.TSKeywordFunction {color: #82aaff}
.TSOperator {color: #cdd3de}
.-spell {}
.TSParameter {color: #cdd3de}
.TSPunctDelimiter {color: #ec5f67}
.TSPunctSpecial {color: #ec5f67}
.TSPunctBracket {color: #cdd3de}
.TSString {color: #8bd649}
.TSStringEscape {color: #80cbc4}
.TSStringRegex {color: #80cbc4}
.TSComment {color: #707880; font-style: italic}
.TSNumber {color: #ea9560}
.TSFuncBuiltin {color: #89ddff; font-style: italic}
.TSConstant {color: #ea9560}
.TSSymbol {color: #8bd649}
.TSFloat {color: #ea9560}
.TSFunction {color: #89ddff}
.TSInclude {color: #89ddff}
.TSField {color: #cdd3de}
.TSType {color: #ffcc00}
.TSKeyword {color: #82aaff}
.TSVariable {color: #ec5f67}
}
</style>
<figure>

<pre class="materia">
<span class="TSVariable"><span class="TSFunction"><span class="TSInclude">require</span></span></span> <span class="TSString">&quot;</span><span class="TSString">gem</span><span class="TSString">&quot;</span>

<span class="TSVariable">string</span> <span class="TSOperator">=</span> <span class="TSString">&quot;</span><span class="TSString">base16</span><span class="TSString">&quot;</span>
<span class="TSVariable">symbol</span> <span class="TSOperator">=</span> <span class="TSSymbol">:base16</span>
<span class="TSVariable">fixnum</span> <span class="TSOperator">=</span> <span class="TSNumber">0</span>
<span class="TSVariable">float</span>  <span class="TSOperator">=</span> <span class="TSFloat">0.00</span>
<span class="TSVariable">array</span>  <span class="TSOperator">=</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Array</span></span></span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">new</span></span>
<span class="TSVariable">array</span>  <span class="TSOperator">=</span> <span class="TSPunctBracket">[</span><span class="TSString">'</span><span class="TSString">chris</span><span class="TSString">'</span><span class="TSPunctDelimiter">,</span> <span class="TSNumber">85</span><span class="TSPunctBracket">]</span>
<span class="TSVariable">hash</span>   <span class="TSOperator">=</span> <span class="TSPunctBracket">{</span><span class="TSString">&quot;</span><span class="TSString">test</span><span class="TSString">&quot;</span> <span class="TSOperator">=&gt;</span> <span class="TSString">&quot;</span><span class="TSString">test</span><span class="TSString">&quot;</span><span class="TSPunctBracket">}</span>
<span class="TSVariable">regexp</span> <span class="TSOperator">=</span> <span class="TSOperator"><span class="TSPunctBracket">/</span></span><span class="TSString"><span class="TSStringRegex">[abc]</span></span><span class="TSOperator"><span class="TSPunctBracket">/</span></span>

<span class="TSComment"><span class="-spell"><span class="TSComment"># This is a comment</span></span></span>
<span class="TSKeyword">class</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span>
  
  <span class="TSVariable"><span class="TSFunction"><span class="TSFuncBuiltin">attr_accessor</span></span></span> <span class="TSSymbol">:name</span>
  
  <span class="TSKeywordFunction">def</span> <span class="TSVariable"><span class="TSFunction">initialize</span></span><span class="TSPunctBracket">(</span><span class="TSVariable"><span class="TSParameter">attributes</span></span> <span class="TSOperator">=</span> <span class="TSPunctBracket">{</span><span class="TSPunctBracket">}</span><span class="TSPunctBracket">)</span>
    <span class="TSField">@name</span> <span class="TSOperator">=</span> <span class="TSVariable">attributes</span><span class="TSPunctBracket">[</span><span class="TSSymbol">:name</span><span class="TSPunctBracket">]</span>
  <span class="TSKeyword"><span class="TSKeywordFunction">end</span></span>
  
  <span class="TSKeywordFunction">def</span> <span class="TSVariableBuiltin">self</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">greet</span></span>
    <span class="TSString">&quot;</span><span class="TSString">hello</span><span class="TSString">&quot;</span>
  <span class="TSKeyword">end</span>
<span class="TSKeyword">end</span>

<span class="TSVariable">person1</span> <span class="TSOperator">=</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">new</span></span><span class="TSPunctBracket">(</span><span class="TSSymbol">:name</span> <span class="TSOperator">=&gt;</span> <span class="TSString">&quot;</span><span class="TSString">Chris</span><span class="TSString">&quot;</span><span class="TSPunctBracket">)</span>
<span class="TSVariable"><span class="TSFunction">print</span></span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">::</span><span class="TSVariable"><span class="TSFunction">greet</span></span><span class="TSPunctDelimiter">,</span> <span class="TSString">&quot;</span><span class="TSString"> </span><span class="TSString">&quot;</span><span class="TSPunctDelimiter">,</span> <span class="TSVariable">person1</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">name</span></span><span class="TSPunctDelimiter">,</span> <span class="TSString">&quot;</span><span class="TSStringEscape">\n</span><span class="TSString">&quot;</span>
<span class="TSVariable"><span class="TSFunction">puts</span></span> <span class="TSString">&quot;</span><span class="TSString">another </span><span class="TSPunctSpecial">#{</span><span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">::</span><span class="TSVariable"><span class="TSFunction">greet</span></span><span class="TSPunctBracket"><span class="TSPunctSpecial">}</span></span><span class="TSString"> </span><span class="TSPunctSpecial">#{</span><span class="TSVariable">person1</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">name</span></span><span class="TSPunctBracket"><span class="TSPunctSpecial">}</span></span><span class="TSString">&quot;</span>
</pre>

<figcaption>

_`base16-materia` + [`RRethy/base16-nvim`][]_

</figcaption>
</figure>

At this point I don't remember how many different flavors of Material I may have
tried, because I ended up sticking with one specific variant around [eight years
ago][] (at least): [`base16-materia`][].

[eight years ago]: https://github.com/skipkayhil/dotfiles/commit/9f598b35339af89952ec5d7dc4cd752375172e51
[`base16-materia`]: https://github.com/Defman21/base16-materia-scheme

I _really_ loved this scheme. Hopefully that's self evident based on how long I
stuck with it. I've also fully bought into the [`base16`][] ecosystem since it makes
it _so_ easy to take my theme everywhere.[^1]

[`base16`]: https://github.com/chriskempson/base16

However, `base16-materia` wasn't quite _perfect_. It has (in my opinion) one
major flaw, which is that it reuses one of its colors.[^2]

I think I always knew that the only way I would get an _endgame_ theme was to
make one myself. The only missing piece was finding the right inspiration...

## Day 3: `base16-harmonic-evil-scheme`

The [Evil Martians][] always seem to be on the forefront of new technologies,
and color theory is no exception. They've written multiple articles about
OKCLH, which is a new way to define colors in CSS. Here's a quick intro from
their [first post about it][]

[Evil Martians]: https://evilmartians.com/
[first post about it]: https://evilmartians.com/chronicles/oklch-a-color-picker-made-to-help-think-perceptively

> OKLCH is a new way of encoding colors (like HEX, RGBA, or HSL). It always has
> predictable lightness after color transformations (compared to HSL), it’s
> capable of encoding a wider range of colors, it offers native browser support,
> and unlike LCH and Lab, it has no hue shift when chroma is changed.

In addition to building tooling around OKCLH, they also created an OKCLH color
palette, [Harmony][]. Bright, vivid colors _and_ a basis in color theory? This
was exactly what I was looking for.

[Harmony]: https://evilmartians.com/opensource/harmony

<style>
.harmonic-evil {
background-color: #2b2e3b; color: #cacedf;
.TSVariableBuiltin {color: #fc8083; font-style: italic}
.TSKeywordFunction {color: #afb5ff}
.TSOperator {color: #cacedf}
.TSNumber {color: #fba581}
.TSParameter {color: #cacedf}
.TSPunctDelimiter {color: #f0a1d6}
.TSPunctSpecial {color: #f0a1d6}
.TSPunctBracket {color: #cacedf}
.TSString {color: #a9c470}
.-spell {}
.TSStringEscape {color: #92ddce}
.TSStringRegex {color: #92ddce}
.TSComment {color: #808393; font-style: italic}
.TSInclude {color: #9fd5fc}
.TSConstant {color: #fba581}
.TSFuncBuiltin {color: #9fd5fc; font-style: italic}
.TSFloat {color: #fba581}
.TSFunction {color: #9fd5fc}
.TSSymbol {color: #a9c470}
.TSField {color: #cacedf}
.TSType {color: #e3cd94}
.TSKeyword {color: #afb5ff}
.TSVariable {color: #fc8083}
}
</style>
<figure>

<pre class="harmonic-evil">
<span class="TSVariable"><span class="TSFunction"><span class="TSInclude">require</span></span></span> <span class="TSString">&quot;</span><span class="TSString">gem</span><span class="TSString">&quot;</span>

<span class="TSVariable">string</span> <span class="TSOperator">=</span> <span class="TSString">&quot;</span><span class="TSString">base16</span><span class="TSString">&quot;</span>
<span class="TSVariable">symbol</span> <span class="TSOperator">=</span> <span class="TSSymbol">:base16</span>
<span class="TSVariable">fixnum</span> <span class="TSOperator">=</span> <span class="TSNumber">0</span>
<span class="TSVariable">float</span>  <span class="TSOperator">=</span> <span class="TSFloat">0.00</span>
<span class="TSVariable">array</span>  <span class="TSOperator">=</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Array</span></span></span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">new</span></span>
<span class="TSVariable">array</span>  <span class="TSOperator">=</span> <span class="TSPunctBracket">[</span><span class="TSString">'</span><span class="TSString">chris</span><span class="TSString">'</span><span class="TSPunctDelimiter">,</span> <span class="TSNumber">85</span><span class="TSPunctBracket">]</span>
<span class="TSVariable">hash</span>   <span class="TSOperator">=</span> <span class="TSPunctBracket">{</span><span class="TSString">&quot;</span><span class="TSString">test</span><span class="TSString">&quot;</span> <span class="TSOperator">=&gt;</span> <span class="TSString">&quot;</span><span class="TSString">test</span><span class="TSString">&quot;</span><span class="TSPunctBracket">}</span>
<span class="TSVariable">regexp</span> <span class="TSOperator">=</span> <span class="TSOperator"><span class="TSPunctBracket">/</span></span><span class="TSString"><span class="TSStringRegex">[abc]</span></span><span class="TSOperator"><span class="TSPunctBracket">/</span></span>

<span class="TSComment"><span class="-spell"><span class="TSComment"># This is a comment</span></span></span>
<span class="TSKeyword">class</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span>
  
  <span class="TSVariable"><span class="TSFunction"><span class="TSFuncBuiltin">attr_accessor</span></span></span> <span class="TSSymbol">:name</span>
  
  <span class="TSKeywordFunction">def</span> <span class="TSVariable"><span class="TSFunction">initialize</span></span><span class="TSPunctBracket">(</span><span class="TSVariable"><span class="TSParameter">attributes</span></span> <span class="TSOperator">=</span> <span class="TSPunctBracket">{</span><span class="TSPunctBracket">}</span><span class="TSPunctBracket">)</span>
    <span class="TSField">@name</span> <span class="TSOperator">=</span> <span class="TSVariable">attributes</span><span class="TSPunctBracket">[</span><span class="TSSymbol">:name</span><span class="TSPunctBracket">]</span>
  <span class="TSKeyword"><span class="TSKeywordFunction">end</span></span>
  
  <span class="TSKeywordFunction">def</span> <span class="TSVariableBuiltin">self</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">greet</span></span>
    <span class="TSString">&quot;</span><span class="TSString">hello</span><span class="TSString">&quot;</span>
  <span class="TSKeyword">end</span>
<span class="TSKeyword">end</span>

<span class="TSVariable">person1</span> <span class="TSOperator">=</span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">new</span></span><span class="TSPunctBracket">(</span><span class="TSSymbol">:name</span> <span class="TSOperator">=&gt;</span> <span class="TSString">&quot;</span><span class="TSString">Chris</span><span class="TSString">&quot;</span><span class="TSPunctBracket">)</span>
<span class="TSVariable"><span class="TSFunction">print</span></span> <span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">::</span><span class="TSVariable"><span class="TSFunction">greet</span></span><span class="TSPunctDelimiter">,</span> <span class="TSString">&quot;</span><span class="TSString"> </span><span class="TSString">&quot;</span><span class="TSPunctDelimiter">,</span> <span class="TSVariable">person1</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">name</span></span><span class="TSPunctDelimiter">,</span> <span class="TSString">&quot;</span><span class="TSStringEscape">\n</span><span class="TSString">&quot;</span>
<span class="TSVariable"><span class="TSFunction">puts</span></span> <span class="TSString">&quot;</span><span class="TSString">another </span><span class="TSPunctSpecial">#{</span><span class="TSConstant"><span class="TSType"><span class="TSType">Person</span></span></span><span class="TSPunctDelimiter">::</span><span class="TSVariable"><span class="TSFunction">greet</span></span><span class="TSPunctBracket"><span class="TSPunctSpecial">}</span></span><span class="TSString"> </span><span class="TSPunctSpecial">#{</span><span class="TSVariable">person1</span><span class="TSPunctDelimiter">.</span><span class="TSVariable"><span class="TSFunction">name</span></span><span class="TSPunctBracket"><span class="TSPunctSpecial">}</span></span><span class="TSString">&quot;</span>
</pre>

<figcaption>

_`base16-harmonic-evil` + [`RRethy/base16-nvim`][]_

</figcaption>
</figure>

The end result is [`base16-harmonic-evil-scheme`][]. I've been using it for
almost two years now, and I can't imagine switching away from it. And since it's
built on `base16`, it was trivial to update all of my tools to use it.

Now, I can stop finally stop getting distracted by thinking about duplicate
colors and get back to shipping 🚢🎄

[`base16-harmonic-evil-scheme`]: https://github.com/skipkayhil/base16-harmonic-evil-scheme
[`RRethy/base16-nvim`]: https://github.com/RRethy/base16-nvim

---

[^1]: Currently, `nvim`, `alacritty`, `ghostty`, `fzf`, and this blog!

[^2]: `base08` and `base0F` are both `#EC5F67` (red).
