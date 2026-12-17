---
title: "Twelve Days of Shipmas: Two"
---

_...Eleven pipers piping..._

## One Script to Clone Them All

The second project at my very first job in college was creating a Ruby gem to
serve as a shared UI library for all of the Rails microservices in the
organization.

As I worked on this gem, I needed to ensure that the changes I made worked
across all of our applications. Naturally, I wound up with a rapidly increasing
number of git repositories accumulating on my machine. This lead to an important
question: how should I organize all of them?

I ended up standardizing on a URL to path mapping for repositories: if the
repository's origin was `https://github.com/skipkayhil/dotfiles`, then I cloned
it locally at `~/git/zeta/skipkayhil/dotfiles`. I also tried to automate this
workflow with [a shell script][] named `zeta`. Truthfully, I don't remember how
well the script works, but the seeds of the idea were definitely taking root.

[a shell script]: https://github.com/skipkayhil/dotfiles/commit/0bcfc4babac2be6268ec4ac5d12e7ceb0b29a198

When I joined Shopify, I was introduced to [`dev`][], and I was fascinated by
the fact that its `clone` command _also_ used standardized git repository
paths.[^1] It's destination path was slightly different though: it would clone
my `dotfiles` example above to `~/src/github.com/skipkayhil/dotfiles`.

[`dev`]: https://devproductivity.github.io/devproductivity.io/dev-shopifys-all-purpose-development-tool/index.html

Now that I'd had a real taste of the automation, I needed it on my personal
machine as well. We had a "public" version of `dev` called [`minidev`][], but
I'm not a huge fan of Ruby CLIs, so I ended up creating [`sdev`][].

[`minidev`]: https://github.com/burke/minidev
[`sdev`]: https://github.com/skipkayhil/sdev

## Day 2: `sdev` and the Heisenbug

It's grown a lot more features since, but `clone` was the first and only command
in `sdev`'s [initial commit][]. It basically turns

[initial commit]: https://github.com/skipkayhil/sdev/commit/25e9ccdbaba919bc3912fd7f734b2e4ae2140ad8

```console
$ sdev clone dotfiles
```

into

```console
$ git clone git@github.com:skipkayhil/dotfiles.git $HOME/src/github.com/skipkayhil/dotfiles
```

and it even shelled out to `git` for the actual clone.

If you think this is overkill because its just a glorified shell script written
in Rust, you're totally right! And these days its even _more_ overkill because
it uses [`Gitoxide`][] for cloning and [`ratatui`][] for displaying interactive
progress.

[`Gitoxide`]: https://github.com/gitoxidelabs/gitoxide
[`ratatui`]: https://ratatui.rs/

Anyways, in this transition to `ratatui` I ended up introducing a sort of
heisenbug which I've never been able to reliably reproduce. Occasionally,
`clone`-ing a repository would also clear some of my terminal scrollback. It
would usually only affect the output of the `clone` command, but other times
it'd clear the whole visible screen.

Since I cloned repositories so infrequently, and I didn't have a good
reproduction, this bug has gone unfixed for a while but stayed in the back of my
mind.[^1]

## We Can Fix Everything

Recently, while working on improving `clone`'s progress bars, I noticed that the
bug was suddenly _very_ reproducible. Every time I ran `clone` to test it, the
output was cleared when it finished!

With a reproduction in hand, I could see if anything weird was happening by
recording the terminal output with `script`

```console
$ script -q /tmp/out.log
$ cargo run -- clone skipkayhil/dotfiles
```

and after exiting the `script` recording with `<C-d>`, inspecting it

```console
$ cat -v /tmp/out.log
```

<blockquote class="note">

`-v` ensures that `cat` outputs any escapes in a way that the terminal won't try
to interpret, otherwise printing the recorded terminal output would almost
certainly do weird things to your terminal.

</blockquote>

While the output didn't contain any secret `\033`s clearing the screen, it did
provide a hint: towards the end was a `\e[?1049l`, which is
[`LeaveAlternateScreen`][] in `ratatui`.

[`LeaveAlternateScreen`]: https://docs.rs/crossterm/0.29.0/crossterm/terminal/struct.LeaveAlternateScreen.html

<blockquote class="note">

If you're unfamiliar with terminal application internals, the alternate screen
is a separate canvas that full screen terminal applications will use to avoid
clobbering the normal terminal scrollback. These full screen applications
typically start by outputting `\e[?1049h` to enter the alternate screen, and
outputting `\e[?1049l` at exit to leave it.

</blockquote>

But `sdev clone` is _not_ a full screen application and so it _doesn't_ use the
alternate screen! It outputs its progress inline, similarly to `git`.

So why was `sdev` leaving the alternate screen if it was never entered? The
issue is that `ratatui`'s cleanup function, [`ratatui::restore`][], behaves the
same for both alternate-screen-using and non-alternate-screen-using
applications: it _always_ outputs `LeaveAlternateScreen`.

[`ratatui::restore`]: https://docs.rs/ratatui/0.30.2/ratatui/fn.restore.html

Is this actually a problem? If the application never enters the alternate
screen, is trying to leave problematic?

I decided it was time to [RTFM][].

[RTFM]: https://en.wikipedia.org/wiki/RTFM

[Xterm Control Sequences][]. Search for `1 0 4 9` (you won't find it if you
search without spaces). The first result describes `\e[?1049h`, entering the
alternate screen, and the second result describes `\e[?1049l`, leaving it:

[Xterm Control Sequences]: https://www.xfree86.org/current/ctlseqs.html
<!-- PDF version: https://invisible-island.net/xterm/ctlseqs/ctlseqs.pdf -->

> P<sub>s</sub> = 1 0 4 9 → **Use Normal Screen Buffer and restore cursor** as
> in DECRC (unless disabled by the titeInhibit resource). This combines the
> effects of the 1 0 4 7 and 1 0 4 8 modes. Use this with terminfo-based
> applications rather than the 4 7 mode.

*(emphasis mine)*

🎯

So `\e[?1049l` isn't just leaving the alternate screen (that's `1 0 4 7`), it's
also moving the cursor (`1 0 4 8`) to the position saved when entering the
alternate screen. Since `sdev` never enters the alternate screen, the cursor
ends up being restored above the `clone` output and the terminal scrollback is
overwritten!

I [fixed this][] in `sdev` by replacing `ratatui::restore` so that
`LeaveAlternateScreen` is no longer called. I also [opened an issue][] for
`ratatui` so that the [Inline Viewport example][] doesn't recommend using
`ratatui::restore` either.

[fixed this]: https://github.com/skipkayhil/sdev/commit/e36cb8f32b7c7fdb383a952f233e3f7111977fe1
[opened an issue]: https://github.com/ratatui/ratatui/issues/3004
[Inline Viewport example]: https://ratatui.rs/examples/apps/inline/

When drafting the issue, I actually noticed that you can see the bug happening
in the Inline Viewport example's gif:

![Inline Viewport Bug](https://raw.githubusercontent.com/ratatui/ratatui/fb502bd4c00b7761fdf1e4c61668b4d1303f4851/examples/inline.gif)

When the command ends, the cursor resets to the top of the terminal and the next
prompt overwrites the command's output.

There's already been some activity on the `ratatui` issue, so I'm hopeful we can
get a nice upstream fix shipped for anyone else running into this weird bug.

After all, it's Shipmas 🎄

---

[^1]: Now that I've found the cause, I see that it started just over two years
    ago 😭

