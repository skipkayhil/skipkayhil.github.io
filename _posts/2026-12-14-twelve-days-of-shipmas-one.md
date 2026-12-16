---
title: "Twelve Days of Shipmas: One"
---

_Twelve drummers drumming..._

I have a bad habit of thinking about things too much instead of shipping, so I'm
going to fix that this year by shipping a bunch of things and then writing about
them for twelve days in a row. Wish me luck! 😅

## Packground

I think I first learned about [`MessagePack`][] at my first[^1] RailsConf in
2022, shortly after I joined Shopify. I watched [Chris Salzberg's talk][] on how
Shopify replaced `Marshal` cache serialization with `MessagePack`, and I
remember thinking that this guy was a _wizard_[^2] because he could so easily
derive meaning from all the raw bytes on the screen.

[`MessagePack`]: https://msgpack.org/index.html
[Chris Salzberg's talk]: https://chrissalzberg.com/speaking/#caching-without-marshal
<!-- Caching Without Marshal https://youtu.be/T096iKLMBwQ?si=0B4hKyceliIfZESl -->

`MessagePack` is safer than `Marshal` and `YAML`, faster than `YAML` and
`JSON`[^3], and more compact? Brilliant, let's use it for everything!

- [`Bootsnap`] caches your `YAML` files as `MessagePack` to make your app
  boot faster
- [`Paquito`] provides utilities for serializing entries in `Rails.cache` and
  columns in Active Record models as `MessagePack`
- We even wrote a `MessagePack` serializer for our [schema cache][]!

[`Bootsnap`]: https://github.com/rails/bootsnap
[`Paquito`]: https://github.com/Shopify/paquito
[schema cache]: https://kirshatrov.com/posts/schema-cache

Now, before getting into what the `MessagePack` format actually looks like, let
me introduce my newly shipped project: `picopack`.

## Day 1: `picopack`

```
commit 4dadb4470a021099b372b207790a1a67a2963f5a
Author: Hartley McGuire
Date:   Sat Mar 28 16:30:48 2026 -0400

    bundle gem picopack
```

[`picopack`][] is a small gem I started back in March which aims to be a pure
Ruby implementation of `MessagePack` (as opposed to the standard implementation,
[`msgpack`][], which has a C extension). It is still _very_ work-in-progress,
but I figured it may be a good time to 🚢 as I recently had a need for some
fast, pure Ruby serialization in another project.

[`picopack`]: https://github.com/skipkayhil/picopack/tree/v0.1.0
[`msgpack`]: https://github.com/msgpack/msgpack-ruby

The whole gem is still a single file (for now), so we can trace through it to
get a decent idea of how the `MessagePack` format works.

The entrypoint is `Picopack.load`

```ruby
module Picopack
  module_function

  def load(buffer)
    Parser.new(buffer).read
  end
end
```

It constructs a `Parser`

```ruby
class Parser
  def initialize(buffer)
    @buffer = buffer
    @cursor = 0
  end
end
```

which holds the `@buffer` being parsed as well as a `@cursor` to the next byte
in the `@buffer` to read.

After initializing the `Parser`, `load` then calls `Parser#read`, which is the
main parsing loop. This is where things get interesting

```ruby
def read
  byte = read_byte

  case byte
  when 0xc0 then nil
  when 0xc2 then false
  when 0xc3 then true
  # ...
  end
end
```

`MessagePack` is a binary format, meaning everything is encoded in raw bytes, as
opposed to something like `JSON` which is designed to be more human readable
with quotes, brackets, and braces. In `JSON`, you can tell where a value will
start and stop based on those delimiters, but in `MessagePack` that information
is encoded in `type` bytes.

These `type` bytes actually encode two pieces of information: the `type` of the
value being parsed, and how many _more_ bytes should be read to get the value.
Sometimes _zero_ more bytes need to be read because the value is fully embedded
inside the type byte!

This is the case for some simple types as seen in `Parser#read` above. If you
read the `type` byte and get `0xc0`, `0xc2`, or `0xc3`, you already know the
value is `nil`/`false`/`true` and can stop there.

Compare that with the code to read a `fixstr`

```ruby
case byte
# fixstr
when 0xa0, 0xa1, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xab, 0xac, 0xad, 0xae, 0xaf,
     0xb0, 0xb1, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xbb, 0xbc, 0xbd, 0xbe, 0xbf
  len = byte & 31

  str = @buffer.byteslice(@cursor, len)
  @cursor += len
  str
end
```

As opposed to having a single `type` byte, `fixstr` actually has 32! In addition
to indicating that the value will be a String, each `fixstr` `type` also embeds
the String's length: `0xa0` is a String of length zero, `0xa1` is a String of
length one, etc.

After getting the length from the type, that many more bytes should be read to
get the String value itself.

The code may be more clear if it was written like this

```ruby
case byte
# fixstr
when 0xa0
  @cursor += 1
  +""
when 0xa1
  str = @buffer.byteslice(@cursor, 1)
  @cursor += 1
  str
when 0xa2
  str = @buffer.byteslice(@cursor, 2)
  @cursor += 2
  str
# etc
end
```

and maybe this could be more performant (?), but for simplicity sake I went with
the grouped `case` for now.

For Strings where the length is too large to be embedded in the type, additional
bytes are used to indicate the length. For example, `str 8`

```ruby
case byte
# str 8
when 0xd9
  len = read_byte
  
  str = @buffer.byteslice(@cursor, len)
  @cursor += len
  str
end
```

The `8` in `str 8` means the length of the String will be up to `2^8` bytes
long, so after reading the type byte and getting `0xd9`, we then read another
byte to get the String's exact length. Longer string types like `str 16` and
`str 32` require reading more bytes after the type to get the length (two and
four bytes, respectively).

Finally, I'll mention one of the container types, `fixarray`

```ruby
case byte
# fixarray
when 0x90, 0x91, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0x9b, 0x9c, 0x9d, 0x9e, 0x9f
  len = byte & 15
  i = 0
  array = Array.new(len)
  
  while i < len
    array[i] = read
  
    i += 1
  end
  
  array
end
```

It behaves like `fixstr` with an embedded length, but instead of reading
additional _bytes_ to construct its value, it `read`s additional _values_ to
populate the Array.

And that's basically it! Or at least, those are the different types of types
that I've implemented in `picopack` so far. In total, `MessagePack` has [255
built-in types][], and the rest of the to-be-implemented types are different
combinations of lengths (`fixint`, `int 8`, ..., `int 64`) and types (`bin`,
`ext`, `float`).

[255 built-in types]: https://github.com/msgpack/msgpack/blob/8aa09e2a6a9180a49fc62ecfefe149f063cc5e4b/spec.md

I would eventually like to implement the rest of the types, but I stopped after
implementing enough[^4] to de-serialize an Active Record model dumped with
`Paquito`. At Shopify, deserializing models from `memcached` has consistently
been one of the single hottest functions in our monolith, and I wanted to know
how `picopack` would compare to `msgpack` at this task.

The repository contains a benchmark script that you can run yourself, here are
the results on my machine

```console
$ bundle exec ruby bench/ar.rb
=== load ===
ruby 4.0.10 (2026-11-19 revision a704b7cd95) +PRISM [x86_64-linux]
Warming up --------------------------------------
msgpack load (after)    10.723k i/100ms
picopack load (after)
                         2.943k i/100ms
Calculating -------------------------------------
msgpack load (after)    101.860k (± 2.1%) i/s    (9.82 μs/i) -    514.704k in   5.055323s
picopack load (after)
                         35.462k (± 2.1%) i/s   (28.20 μs/i) -    179.523k in   5.064582s

Comparison:
msgpack load (after):   101859.9 i/s
picopack load (after):    35462.4 i/s - 2.87x  slower
```

we're about 3x slower on the interpreter

```console
$ bundle exec ruby --yjit bench/ar.rb
=== load ===
ruby 4.0.10 (2026-11-19 revision a704b7cd95) +YJIT +PRISM [x86_64-linux]
Warming up --------------------------------------
msgpack load (after)    10.738k i/100ms
picopack load (after)
                         6.130k i/100ms
Calculating -------------------------------------
msgpack load (after)    105.046k (± 2.0%) i/s    (9.52 μs/i) -    526.162k in   5.011001s
picopack load (after)
                         75.554k (± 3.5%) i/s   (13.24 μs/i) -    380.060k in   5.036810s

Comparison:
msgpack load (after):   105046.1 i/s
picopack load (after):    75554.2 i/s - 1.39x  slower
```

but only 1.4x slower with YJIT, nice!

With the usual caveat that comparing the performance of unfinished software can
be misleading since its literally missing features, I think 1.4x slower is a
pretty decent place to be. I haven't done much optimization research, or much of
anything since I last touched the repo eight months ago. With Ruby 4.1 coming
soon with an improved YJIT and ZJIT, maybe these numbers will improve for free? 

Anyways, I hope you enjoyed unpacking the `MessagePack` format with me, happy
Shipmas 🎄

---

[^1]: Does RailsConf 2021 count? It was fully virtual

[^2]: Having now worked with him, he _is_ a wizard

[^3]: The Ruby `JSON` gem is actually pretty competitive with the `msgpack` gem
    these days in terms of speed, so `Bootsnap` removed `JSON` file caching in
    version [`1.19.0`](https://github.com/rails/bootsnap/pull/508).

[^4]: Actually, one more type is needed to de-serialize `datetime` columns, but
    its a bit more complicated so I didn't get to it yet...
