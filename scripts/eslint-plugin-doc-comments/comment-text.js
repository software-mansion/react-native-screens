/*
 * Reads a doc comment into its summary and tags, skipping code the way
 * TypeDoc 0.28's block comment lexer does: code is a run of N backticks up to
 * the next run of exactly N, inline code ends at a blank line, a run of 3 or
 * more at the start of a line is a code block, `~~~` is not code, and `\`
 * escapes `{}@/` and a backtick.
 */

// The text without the `*` in front of each line.
const withoutStars = text => text.replace(/(^|\n)[ \t]*\*/g, '$1');

// Replaces code with `\0` and escaped characters with `\x01`, keeping offsets.
function maskCode(text) {
  const masked = text.split('');
  const mask = (from, to, char = '\0') => {
    for (let index = from; index < to; index++) {
      if (masked[index] !== '\n') {
        masked[index] = char;
      }
    }
  };
  const ticksAt = at => {
    let end = at;
    while (text[end] === '`') {
      end++;
    }
    return end - at;
  };

  let index = 0;
  while (index < text.length) {
    if (text[index] === '\\' && '{}@/`'.includes(text[index + 1] ?? '')) {
      mask(index, index + 2, '\x01');
      index += 2;
      continue;
    }
    if (text[index] !== '`') {
      index++;
      continue;
    }

    const ticks = ticksAt(index);
    // The comment's first line follows `/**`, so it never starts a code block.
    const lineStart = text.lastIndexOf('\n', index - 1) + 1;
    const isCodeBlock =
      ticks >= 3 &&
      lineStart > 0 &&
      /^[\s*]*$/.test(text.slice(lineStart, index));
    let close = index + ticks;
    while (close < text.length) {
      if (text[close] === '`') {
        const run = ticksAt(close);
        if (run === ticks) {
          break;
        }
        close += run;
      } else if (text[close] === '\\' && text[close + 1] !== '\n') {
        close += 2;
      } else {
        close++;
      }
    }

    if (close < text.length) {
      const end = close + ticks;
      const code = withoutStars(text.slice(index, end));
      if (isCodeBlock || !/\n\s*\n/.test(code)) {
        mask(index, end);
        index = end;
      } else {
        index += ticks;
      }
    } else if (isCodeBlock && text.trimEnd().includes('\n', index)) {
      mask(index, text.length);
      index = text.length;
    } else {
      index += ticks;
    }
  }
  return masked.join('');
}

// A tag as TypeDoc reads it: `@` where a token starts (at a line start, after
// whitespace, a brace, a backtick that opens no code, or code), letters, then
// letters, digits or `-`, then whitespace, `}` or the end. Masked code and
// escaped characters do not end a tag name.
const TAG = /(?<=^\*?|\n[ \t]*\*?|[\s{}`\0])@[a-z][a-z\d-]*(?=[\s}]|$)/gi;

// `{@link}` is inline; `@remarks` and `@react-navigation` in a sentence are
// block tags. An inline tag runs to the next `}`; tags in its text are not
// tags. `rest` is the text after a tag on its line; `content` the text up to
// the next block tag, or for an inline tag up to its `}`, with line breaks
// read as spaces. `start` and `span` cover an inline tag from `{` to `}`.
function findTags(text) {
  const masked = maskCode(text);
  const tags = [];
  let inlineEnd = -1;
  for (const match of masked.matchAll(TAG)) {
    if (match.index < inlineEnd) {
      continue;
    }
    const end = match.index + match[0].length;
    const lineEnd = text.indexOf('\n', end);
    const tag = {
      name: match[0],
      inline: /\{[ \t]*$/.test(masked.slice(0, match.index)),
      index: match.index,
      length: match[0].length,
      rest: text.slice(end, lineEnd === -1 ? undefined : lineEnd).trim(),
    };
    if (tag.inline) {
      const close = masked.indexOf('}', end);
      inlineEnd = close === -1 ? masked.length : close;
      tag.unclosed = close === -1;
      tag.nestedBrace = masked.slice(end, inlineEnd).includes('{');
      tag.content = withoutStars(text.slice(end, inlineEnd))
        .replace(/\s+/g, ' ')
        .trim();
      tag.start = masked.lastIndexOf('{', match.index);
      tag.span = inlineEnd + 1 - tag.start;
    }
    tags.push(tag);
  }
  const blockTags = tags.filter(tag => !tag.inline);
  blockTags.forEach((tag, index) => {
    tag.content = withoutStars(
      text.slice(tag.index + tag.length, blockTags[index + 1]?.index),
    ).trim();
  });
  return tags;
}

// `summary` is the text before the first block tag; `tag(name)` the first tag
// of that name.
function parseDocComment(text) {
  const tags = findTags(text);
  const firstBlockTag = tags.find(tag => !tag.inline);
  return {
    tags,
    summary: withoutStars(text.slice(0, firstBlockTag?.index)).trim(),
    tag: name => tags.find(tag => tag.name === name),
  };
}

module.exports = { parseDocComment };
