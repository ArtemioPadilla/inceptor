/**
 * Which class names does a source file write, and which ones exist in CSS?
 * Pure functions; the CLI is scripts/check-classes.mjs.
 *
 * The built CSS is the authority: Tailwind generates a rule for every
 * candidate it can, so a written class with no selector in the build produces
 * no CSS. Only places that mean "these are classes" are read (class
 * attributes, cn/clsx/cva arguments and the constants they use), so ordinary
 * strings are never mistaken for classes.
 */
import ts from 'typescript';

const CLASS_ATTR = /^(?:class|className|classNames|class:list|[a-z]\w*(?:Class|ClassName))$/;
const MERGERS = new Set(['cn', 'clsx', 'cx', 'twMerge', 'twJoin']);
/** Stands for a value only known at run time: the token it touches is not a whole class. */
const DYNAMIC = '\u0000';

const parse = (code, kind = ts.ScriptKind.TSX) =>
  ts.createSourceFile('x.tsx', code, ts.ScriptTarget.Latest, true, kind);

function declarations(source, into = new Map()) {
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const list = into.get(node.name.text) ?? [];
      list.push(node.initializer);
      into.set(node.name.text, list);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return into;
}

/** Collects the classes an expression can evaluate to. `emit(name, position)`. */
function reader(decls, emit) {
  const seen = new Set();
  const words = (text, at) => {
    for (const word of text.split(/\s+/)) if (word && !word.includes(DYNAMIC)) emit(word, at);
  };

  /** A template literal or a `+` chain as one string, dynamic parts marked. */
  const flatten = (node, parts) => {
    if (ts.isStringLiteralLike(node)) parts.push({ text: node.text });
    else if (ts.isTemplateExpression(node)) {
      parts.push({ text: node.head.text });
      for (const span of node.templateSpans) {
        parts.push({ expr: span.expression }, { text: span.literal.text });
      }
    } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      flatten(node.left, parts);
      flatten(node.right, parts);
    } else parts.push({ expr: node });
    return parts;
  };
  const joined = (node) => {
    const parts = flatten(node, []);
    let text = '';
    const whole = [];
    parts.forEach((part, i) => {
      if (part.text !== undefined) {
        text += part.text;
        return;
      }
      // `a ${open ? 'b' : ''} c`: read the inside only when spaces surround it.
      const before = text === '' || /\s$/.test(text);
      const after = parts
        .slice(i + 1)
        .map((p) => p.text ?? DYNAMIC)
        .join('');
      if (before && (after === '' || /^\s/.test(after))) whole.push(part.expr);
      text += DYNAMIC;
    });
    words(text, node.pos);
    for (const expr of whole) read(expr, false);
  };

  /** `keys`: an object literal here is clsx syntax, so its keys are the classes. */
  function read(node, keys) {
    if (!node) return;
    if (ts.isStringLiteralLike(node)) words(node.text, node.getStart?.() ?? node.pos);
    else if (ts.isTemplateExpression(node)) joined(node);
    else if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.PlusToken) joined(node);
      else if (op === ts.SyntaxKind.AmpersandAmpersandToken) read(node.right, keys);
      else if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
        read(node.left, keys);
        read(node.right, keys);
      }
    } else if (ts.isConditionalExpression(node)) {
      read(node.whenTrue, keys);
      read(node.whenFalse, keys);
    } else if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isNonNullExpression(node) ||
      ts.isSpreadElement(node) ||
      ts.isSpreadAssignment(node) ||
      ts.isJsxExpression(node)
    ) {
      read(node.expression, keys);
    } else if (ts.isArrayLiteralExpression(node)) {
      for (const element of node.elements) read(element, keys);
    } else if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (ts.isSpreadAssignment(property)) read(property.expression, keys);
        else if (keys) {
          const name = property.name;
          if (name && ts.isComputedPropertyName(name)) read(name.expression, false);
          else if (name) words(name.text, name.pos);
        } else if (ts.isPropertyAssignment(property)) read(property.initializer, false);
        else if (ts.isShorthandPropertyAssignment(property)) read(property.name, false);
      }
    } else if (ts.isIdentifier(node)) {
      for (const init of decls.get(node.text) ?? []) {
        if (seen.has(init)) continue;
        seen.add(init);
        read(init, keys);
      }
    } else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      // `tones[kind]`, `styles.card`: any value of a constant in this file.
      if (ts.isIdentifier(node.expression)) read(node.expression, false);
    } else if (ts.isCallExpression(node)) {
      // `[…].filter(Boolean).join(' ')`; other calls are read where they are written.
      const callee = node.expression;
      if (ts.isPropertyAccessExpression(callee) && /^(?:join|filter|trim)$/.test(callee.name.text))
        read(callee.expression, keys);
    }
  }
  return read;
}

/** Every `cn()`, `cva()` and class attribute or property in a TS/TSX source. */
function walkSource(source, read) {
  const property = (object, name) =>
    object.properties.find((p) => ts.isPropertyAssignment(p) && p.name.text === name)?.initializer;
  const visit = (node) => {
    if (ts.isJsxAttribute(node) && CLASS_ATTR.test(node.name.getText(source))) {
      const value = node.initializer;
      if (value) read(value, false);
    } else if (
      ts.isPropertyAssignment(node) &&
      (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
      CLASS_ATTR.test(node.name.text)
    ) {
      read(node.initializer, false);
    } else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      if (MERGERS.has(name)) for (const arg of node.arguments) read(arg, true);
      else if (name === 'cva') {
        const [base, config] = node.arguments;
        read(base, true);
        if (config && ts.isObjectLiteralExpression(config)) {
          const variants = property(config, 'variants');
          if (variants && ts.isObjectLiteralExpression(variants)) {
            for (const group of variants.properties) {
              if (ts.isPropertyAssignment(group)) read(group.initializer, false);
            }
          }
          // compoundVariants' `class` / `className` are properties, read above.
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

/** Index just past the `}` that closes the `{` at `open`, skipping strings. */
function closing(text, open) {
  let depth = 0;
  let quote = null;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i + 1;
  }
  return text.length;
}

/** Keep the line breaks, so positions still give the right line number. */
const blank = (match) => match.replace(/[^\n]/g, ' ');

const ATTRIBUTE =
  /(?<![\w.-])(class:list|class|className|[a-z]\w*(?:Class|ClassName))=(?:"([^"]*)"|'([^']*)'|(\{))/g;

/** Class attributes in markup (.astro templates, .md, .mdx). */
function walkMarkup(markup, decls, emit) {
  for (const m of markup.matchAll(ATTRIBUTE)) {
    const literal = m[2] ?? m[3];
    if (literal !== undefined) {
      for (const word of literal.split(/\s+/)) {
        if (word && !/[{}$]/.test(word)) emit(word, m.index);
      }
      continue;
    }
    const open = m.index + m[0].length - 1;
    const code = parse(`(${markup.slice(open + 1, closing(markup, open) - 1)})`);
    const read = reader(decls, (word) => emit(word, m.index));
    const [statement] = code.statements;
    if (statement && ts.isExpressionStatement(statement)) read(statement.expression, true);
  }
}

/** `[{ name, line }]`: the classes written in one file. */
export function classTokens(file, text) {
  const found = new Map();
  const lineAt = (position) => text.slice(0, position).split('\n').length;
  const emit = (name, position) => {
    const line = lineAt(position);
    found.set(`${line} ${name}`, { name, line });
  };
  const script = (code, offset, kind, decls = new Map()) => {
    const source = parse(code, kind);
    declarations(source, decls);
    walkSource(
      source,
      reader(decls, (name, at) => emit(name, at + offset)),
    );
    return decls;
  };

  if (/\.[jt]sx?$/.test(file)) {
    script(text, 0, /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  } else {
    let markup = text;
    let decls = new Map();
    if (/\.mdx?$/.test(file)) {
      markup = markup.replace(/^(```|~~~)[\s\S]*?^\1/gm, blank).replace(/`[^`\n]*`/g, blank);
    } else {
      const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markup);
      if (front) {
        decls = script(front[1], front[0].indexOf(front[1]), ts.ScriptKind.TS);
        markup = blank(front[0]) + markup.slice(front[0].length);
      }
      markup = markup.replace(/<(script|style)\b[^>]*?(?:\/>|>[\s\S]*?<\/\1>)/g, blank);
    }
    markup = markup.replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}/g, blank);
    walkMarkup(markup, decls, emit);
  }
  return [...found.values()];
}

const CLASS_SELECTOR = /\.((?:\\[0-9a-fA-F]{1,6}\s?|\\[\s\S]|[\w-]|[^\x00-\x7f])+)/g;
const unescape = (name) =>
  name.replace(/\\(?:([0-9a-fA-F]{1,6})\s?|([\s\S]))/g, (_, hex, char) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : char,
  );

/** The class names that some selector of this CSS mentions. */
export function cssClasses(css) {
  const out = new Set();
  let prelude = '';
  let quote = null;
  const text = css.replace(/\/\*[\s\S]*?\*\//g, ' ');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') {
      prelude += c + (text[++i] ?? '');
    } else if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === '{') {
      // Selectors only: at-rule preludes and declarations never define a class.
      if (!prelude.trimStart().startsWith('@')) {
        for (const m of prelude.matchAll(CLASS_SELECTOR)) out.add(unescape(m[1]));
      }
      prelude = '';
    } else if (c === '}' || c === ';') {
      prelude = '';
    } else {
      prelude += c;
    }
  }
  return out;
}
