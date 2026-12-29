---
title: "Twelve Days of Shipmas: Five"
---

_...Eight maids a-milking..._

Okay, enough about syntax highlighting. Let's travel back to a fun interaction I
had at RubyConf this year!

## My `Time.at` RubyConf 2026

One of my favorite things about recent {Ruby,Rails}Confs is the Hack Space
during Community Day. At the last RailsConf, I helped someone [contribute to
Rails][] for the first time, and for RubyConf, I wanted to bring a few ideas to
the Ruby team that I hoped they could help _me_ with.

[contribute to Rails]: https://github.com/rails/rails/pull/55315

One of those ideas was optimizing `Time.at`, since [`Paquito`][] uses that
method to deserialize `Time` values. I had already done some profiling, and, with
the help of [Peter Zhu][], I had a [pull request][] open by the end of the
session.

[`Paquito`]: https://github.com/Shopify/paquito
[Peter Zhu]: https://peterzhu.ca/
[pull request]: https://github.com/ruby/ruby/pull/17906

Surprisingly, I think the most interesting thing we discussed that day is
actually _not_ the optimizations we landed. Since we were looking into
`Time.at`, naturally, we pulled up its definition in [`timev.rb`][]

[`timev.rb`]: https://github.com/Shopify/ruby/blob/0bdf2580e8f97e4d281f5bb23addca1049ea4c88/timev.rb#L329-L335

```ruby
def self.at(time, subsec = false, unit = :microsecond, in: nil)
  if Primitive.mandatory_only?
    Primitive.time_s_at1(time)
  else
    Primitive.time_s_at(time, subsec, unit, Primitive.arg!(:in))
  end
end
```

and that led to the ~~obvious~~ _more interesting_ question: wtf is
`Primitive.mandatory_only?` ?

## Day 5: `Primitive.mandatory_only?`

Kevin Newton has a really great series[^1] on YARV, CRuby's virtual machine, and
it includes [a post on `Primitive`][]. However, it only really covers how
`Time.at`'s `time_s_at` and `time_s_at1` work, not `mandatory_only?`.

[a post on `Primitive`]: https://kddnewton.com/2022/12/23/advent-of-yarv-part-23

Thankfully, at RubyConf we also had [Alan Wu][], and he helpfully explained that
`mandatory_only?` actually causes the virtual machine to generate _two_ separate
instruction sequences for the method.

[Alan Wu]: https://alanwu.space/

Oh, that's pretty interesting! But what do the instruction sequences look like?
I knew that one way to view the disassembly was to pass the `--dump=insns` flag
to `ruby`

```console?prompt=$
$ ruby --dump=insns -e "(2 << 6) + 3"
== disasm: #<ISeq:<main>@-e:1 (1,0)-(1,12)>
0000 putobject                              2                         (   1)[Li]
0002 putobject                              6
0004 opt_ltlt                               <calldata!mid:<<, argc:1, ARGS_SIMPLE>[CcCr]
0006 putobject                              3
0008 opt_plus                               <calldata!mid:+, argc:1, ARGS_SIMPLE>[CcCr]
0010 leave
```

but that only works for Ruby code that a user would write. How can we
disassemble standard library methods?

Peter jumped in and showed me the trick, [`RubyVM::InstructionSequence#disasm`][]

[`RubyVM::InstructionSequence#disasm`]: https://docs.ruby-lang.org/en/4.0/RubyVM/InstructionSequence.html#method-c-disasm

```console?prompt=$
$ ruby -e "puts RubyVM::InstructionSequence.of(Time.method(:at)).disasm"
== disasm: #<ISeq:at@<internal:timev>:329 (329,2)-(335,5)>
local table (size: 5, argc: 1 [opts: 2, rest: -1, post: 0, block: -1, kw: 1@0, kwrest: -1])
[ 5] time@0<Arg>[ 4] subsec@1<Opt=0>[ 3] unit@2<Opt=4>[ 2] in@3       [ 1] ?@4
0000 putobject                              false                     ( 329)
0002 setlocal_WC_0                          subsec@1
0004 putobject                              :microsecond
0006 setlocal_WC_0                          unit@2
0008 opt_invokebuiltin_delegate_leave       <builtin!time_s_at/4>, 0  ( 333)[LiCa]
0011 leave
```

Hmm. We can see that `opt_invokebuiltin_delegate_leave` is going to call
`time_s_at`, so this instruction sequence is the `else` branch of `Time.at`. But
where's the other branch? `disasm` isn't including it...

...until Peter [fixed that][] a few days later.

[fixed that]: https://github.com/ruby/ruby/pull/17969

Now, Ruby 4.1 will also show the "mandatory" instruction sequence when you
`disasm` `Time.at` (or any other method with a mandatory instruction sequence)

```console?prompt=$
$ ruby -e "puts RubyVM::InstructionSequence.of(Time.method(:at)).disasm"
== disasm: #<ISeq:at@<internal:timev>:491 (491,2)-(497,5)>
local table (size: 5, argc: 1 [opts: 2, rest: -1, post: 0, block: -1, kw: 1@0, kwrest: -1])
[ 5] time@0<Arg>[ 4] subsec@1<Opt=0>[ 3] unit@2<Opt=4>[ 2] in@3       [ 1] ?@4
0000 putobject                              false                     ( 491)
0002 setlocal_WC_0                          subsec@1
0004 putobject                              :microsecond
0006 setlocal_WC_0                          unit@2
0008 opt_invokebuiltin_delegate_leave       <builtin!time_s_at/4>, 0  ( 495)[LiCa]
0011 leave                                                            ( 497)[Re]

== disasm: #<ISeq:at@<internal:timev>:491 (491,2)-(497,5)>
local table (size: 1, argc: 1 [opts: 0, rest: -1, post: 0, block: -1, kw: -1@-1, kwrest: -1])
[ 1] time@0<Arg>
0000 opt_invokebuiltin_delegate_leave       <builtin!time_s_at1/1>, 0 ( 493)[LiCa]
0003 leave
```

This also helps clarify how `mandatory_only?` makes `Time.at` faster. If
`Time.at` is only called with a `time` argument (the mandatory one), the virtual
machine can immediately execute `opt_invokebuiltin_delegate_leave` instead of
having to juggle the `subsec`, `unit`, and `at` optional arguments.

[Neat.][]🎄

[Neat.]: https://www.youtube.com/watch?v=Hm3JodBR-vs

---

[^1]: Advent of YARV _clearly_ mogs Twelve Days of Shipmas
