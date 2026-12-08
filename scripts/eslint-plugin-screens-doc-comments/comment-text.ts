/*
 * Reads a doc comment into its summary and tags, skipping code the way
 * TypeDoc 0.28's block comment lexer does: code is a run of N backticks up to
 * the next run of exactly N, inline code ends at a blank line, a run of 3 or
 * more at the start of a line is a code block, `~~~` is not code, and `\`
 * escapes `{}@/` and a backtick.
 */

interface TagPosition {
  // Includes the `@`.
  name: string;
  index: number;
  length: number;
}

export interface BlockTag extends TagPosition {
  inline: false;
  // The text after the tag on its line.
  rest: string;
  // The text up to the next block tag.
  content: string;
}

export interface InlineTag extends TagPosition {
  inline: true;
  // The text up to the closing `}`, with line breaks read as spaces.
  content: string;
  unclosed: boolean;
  nestedBrace: boolean;
  // The range of the whole tag, from `{` to `}`.
  start: number;
  span: number;
}

export interface DocComment {
  tags: (BlockTag | InlineTag)[];
  summary: string;
  blockTags: (name: string) => BlockTag[];
  blockTag: (name: string) => BlockTag | undefined;
}

// Removes the `*` in front of each line.
const withoutStars = (text: string) => text.replace(/(^|\n)[ \t]*\*/g, '$1');

// Replaces code with `\0` and escaped characters with `\x01`, keeping offsets.
// They differ because a tag can start right after code, but not right after an
// escaped character.
function maskCode(text: string): string {
  const masked = text.split('');
  const mask = (from: number, to: number, char = '\0') => {
    for (let index = from; index < to; index++) {
      if (masked[index] !== '\n') {
        masked[index] = char;
      }
    }
  };
  const ticksAt = (at: number) => {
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

// Matches a tag only where TypeDoc's lexer starts one: at the start of a line
// or after whitespace, a brace, a backtick or masked code (`\0`). This leaves
// out e.g. `a@b.com`.
const TAG = /(?<=^\*?|\n[ \t]*\*?|[\s{}`\0])@[a-z][a-z\d-]*(?=[\s}]|$)/gi;

const isBlockTag = (tag: BlockTag | InlineTag): tag is BlockTag => !tag.inline;

// Every tag outside braces starts a block, even in the middle of a sentence.
// Tags inside an inline tag are ignored.
function findTags(text: string): (BlockTag | InlineTag)[] {
  const masked = maskCode(text);
  const tags: (BlockTag | InlineTag)[] = [];
  let inlineEnd = -1;
  for (const match of masked.matchAll(TAG)) {
    if (match.index < inlineEnd) {
      continue;
    }
    const position = {
      name: match[0],
      index: match.index,
      length: match[0].length,
    };
    const end = match.index + match[0].length;

    // TypeDoc does not allow a line break between `{` and the tag.
    if (/\{[ \t]*$/.test(masked.slice(0, match.index))) {
      const close = masked.indexOf('}', end);
      inlineEnd = close === -1 ? masked.length : close;
      const start = masked.lastIndexOf('{', match.index);
      tags.push({
        ...position,
        inline: true,
        content: withoutStars(text.slice(end, inlineEnd))
          .replace(/\s+/g, ' ')
          .trim(),
        unclosed: close === -1,
        nestedBrace: masked.slice(end, inlineEnd).includes('{'),
        start,
        span: inlineEnd + 1 - start,
      });
    } else {
      tags.push({
        ...position,
        inline: false,
        rest: text.slice(end).split('\n', 1)[0].trim(),
        // Set below, because it ends where the next block tag starts.
        content: '',
      });
    }
  }

  const blockTags = tags.filter(isBlockTag);
  blockTags.forEach((tag, index) => {
    tag.content = withoutStars(
      text.slice(tag.index + tag.length, blockTags[index + 1]?.index),
    ).trim();
  });
  return tags;
}

export function parseDocComment(text: string): DocComment {
  const tags = findTags(text);
  const blockTags = tags.filter(isBlockTag);
  return {
    tags,
    summary: withoutStars(text.slice(0, blockTags[0]?.index)).trim(),
    blockTags: name => blockTags.filter(tag => tag.name === name),
    blockTag: name => blockTags.find(tag => tag.name === name),
  };
}
