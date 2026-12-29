import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

// Conservative comment & whitespace stripper that respects quotes, template literals, and regexes
function minifyJs(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  let state = 'code'; // code, single, double, template, linecomment, blockcomment
  let prevNonSpace = '';

  const isRegexStart = () => {
    return (
      !prevNonSpace ||
      '([{:;,=!?&|+-*%^~<>'.includes(prevNonSpace)
    );
  };

  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    if (state === 'code') {
      if (ch === '/' && next === '/') {
        state = 'linecomment';
        i += 2;
        continue;
      }
      if (ch === '/' && next === '*') {
        state = 'blockcomment';
        i += 2;
        continue;
      }
      if (ch === "'") {
        state = 'single';
        out += ch;
        prevNonSpace = ch;
        i++;
        continue;
      }
      if (ch === '"') {
        state = 'double';
        out += ch;
        prevNonSpace = ch;
        i++;
        continue;
      }
      if (ch === '`') {
        state = 'template';
        out += ch;
        prevNonSpace = ch;
        i++;
        continue;
      }
      if (ch === '/' && isRegexStart()) {
        // Consume regex literal verbatim
        out += ch;
        i++;
        let inClass = false;
        while (i < n) {
          const rc = code[i];
          out += rc;
          if (rc === '\\') {
            i++;
            if (i < n) out += code[i];
          } else if (rc === '[') {
            inClass = true;
          } else if (rc === ']') {
            inClass = false;
          } else if (rc === '/' && !inClass) {
            i++;
            break;
          }
          i++;
        }
        prevNonSpace = '/';
        continue;
      }
      if (/\s/.test(ch)) {
        const hadNewline = ch === '\n' || ch === '\r';
        while (i < n && /\s/.test(code[i])) i++;
        const after = code[i] || '';
        const prevChar = out[out.length - 1] || '';
        if (hadNewline && prevChar && prevChar !== '\n' && after && !'{}();,'.includes(prevChar) && !'})];,'.includes(after)) {
          out += '\n';
        } else if (
          prevChar &&
          after &&
          /[A-Za-z0-9_$]/.test(prevChar) &&
          /[A-Za-z0-9_$]/.test(after)
        ) {
          out += ' ';
        } else if (
          prevChar &&
          after &&
          (prevChar === '+' && after === '+' || prevChar === '-' && after === '-')
        ) {
          out += ' ';
        } else if (hadNewline && prevChar === '}' && /[A-Za-z0-9_$]/.test(after)) {
          out += '\n';
        }
        continue;
      }
      out += ch;
      prevNonSpace = ch;
      i++;
    } else if (state === 'linecomment') {
      if (ch === '\n') {
        state = 'code';
        // Preserve newline so ASI stays safe
        if (out[out.length - 1] && out[out.length - 1] !== '\n') out += '\n';
      }
      i++;
    } else if (state === 'blockcomment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        i += 2;
      } else {
        i++;
      }
    } else if (state === 'single' || state === 'double' || state === 'template') {
      const quote = state === 'single' ? "'" : state === 'double' ? '"' : '`';
      out += ch;
      if (ch === '\\' && i + 1 < n) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) {
        state = 'code';
        prevNonSpace = ch;
      }
      i++;
    }
  }
  return out.replace(/\n{2,}/g, '\n').trim();
}

const cssSrc = readFileSync(join(rootDir, 'styles.css'), 'utf-8');
const cssMin = minifyCss(cssSrc);
writeFileSync(join(rootDir, 'styles.min.css'), cssMin, 'utf-8');
console.log(`styles.css: ${cssSrc.length} -> styles.min.css: ${cssMin.length} bytes`);

for (const name of ['script', 'case-study']) {
  const src = readFileSync(join(rootDir, `${name}.js`), 'utf-8');
  const min = minifyJs(src);
  writeFileSync(join(rootDir, `${name}.min.js`), min, 'utf-8');
  console.log(`${name}.js: ${src.length} -> ${name}.min.js: ${min.length} bytes`);
}
