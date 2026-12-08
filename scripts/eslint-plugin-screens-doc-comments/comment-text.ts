/*
 * Finds `{@link}` tags in a doc comment, skipping code the way TypeDoc 0.28's
 * block comment lexer does: code is a run of N backticks up to the next run of
 * exactly N, inline code ends at a blank line, a run of 3 or more at the start
 * of a line is a code block, `~~~` is not code, and `\` escapes `{}@/` and a
 * backtick.
 */

// Replaces code and escaped characters with spaces, keeping offsets.
function maskCode(text: string): string {
  const masked = text.split('');
  const mask = (from: number, to: number) => {
    for (let index = from; index < to; index++) {
      if (masked[index] !== '\n') {
        masked[index] = ' ';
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
      mask(index, index + 2);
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
      const code = text.slice(index, end).replace(/\n[ \t]*\*? ?/g, '\n');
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

interface Link {
  target: string;
  index: number;
  length: number;
}

// A target may wrap onto the next line.
export function findLinks(text: string): Link[] {
  return [...maskCode(text).matchAll(/\{[ \t]*@link(?=[\s}])([^}]*)\}/g)].map(
    match => ({
      target: match[1]
        .replace(/\n\s*\*?/g, ' ')
        .split('|')[0]
        .trim(),
      index: match.index,
      length: match[0].length,
    }),
  );
}
