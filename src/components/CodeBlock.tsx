import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export type CodeLanguage = 'bash' | 'c' | 'text' | 'config' | 'makefile';

interface CodeBlockProps {
  language: CodeLanguage;
  code: string;
  title?: string;
  caption?: string;
  highlightLines?: number[];
}

const C_KEYWORDS = new Set([
  'auto',
  'break',
  'case',
  'const',
  'continue',
  'default',
  'do',
  'else',
  'enum',
  'extern',
  'for',
  'goto',
  'if',
  'inline',
  'register',
  'restrict',
  'return',
  'sizeof',
  'static',
  'struct',
  'switch',
  'typedef',
  'union',
  'volatile',
  'while',
  'NULL',
  'EOF',
  'fork',
  'exec',
  'execl',
  'execv',
  'execvp',
  'wait',
  'waitpid',
  'exit',
  '_exit',
  'kill',
  'signal',
  'sigaction',
  'pipe',
  'read',
  'write',
  'open',
  'close',
]);

const C_TYPES = new Set([
  'void',
  'char',
  'short',
  'int',
  'long',
  'float',
  'double',
  'signed',
  'unsigned',
  'bool',
  '_Bool',
  'size_t',
  'ssize_t',
  'pid_t',
  'uid_t',
  'gid_t',
  'off_t',
  'mode_t',
  'FILE',
]);

const BASH_KEYWORDS = new Set([
  'if',
  'then',
  'else',
  'elif',
  'fi',
  'for',
  'in',
  'do',
  'done',
  'while',
  'until',
  'case',
  'esac',
  'function',
  'echo',
  'printf',
  'export',
  'source',
  'exit',
  'return',
  'cd',
  'pwd',
  'ls',
  'll',
  'mkdir',
  'rmdir',
  'rm',
  'cp',
  'mv',
  'ln',
  'touch',
  'cat',
  'less',
  'head',
  'tail',
  'grep',
  'egrep',
  'find',
  'sort',
  'uniq',
  'wc',
  'cut',
  'tr',
  'awk',
  'sed',
  'xargs',
  'tee',
  'du',
  'df',
  'chmod',
  'chown',
  'chgrp',
  'umask',
  'ps',
  'top',
  'htop',
  'kill',
  'killall',
  'pkill',
  'jobs',
  'fg',
  'bg',
  'sleep',
  'nohup',
  'tar',
  'gzip',
  'gpg',
  'gph',
  'ip',
  'ss',
  'ping',
  'traceroute',
  'arp',
  'dig',
  'curl',
  'ssh',
  'mount',
  'umount',
  'lsblk',
  'fdisk',
  'parted',
  'mkfs',
  'mdadm',
  'pvcreate',
  'vgcreate',
  'lvcreate',
  'cryptsetup',
  'sudo',
  'su',
  'man',
  'which',
  'gcc',
  'make',
  'strace',
  'lsof',
  'true',
  'false',
]);

function tokenizeCLine(
  line: string,
  inBlockComment: boolean
): { nodes: React.ReactNode[]; endsInBlockComment: boolean } {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let key = 0;
  let blockComment = inBlockComment;

  const trimmed = line.trimStart();
  if (!blockComment && trimmed.startsWith('#')) {
    const commentIdx = line.indexOf('//');
    if (commentIdx !== -1) {
      nodes.push(
        <span key={key++} className="tok-preproc">
          {line.slice(0, commentIdx)}
        </span>
      );
      nodes.push(
        <span key={key++} className="tok-comment">
          {line.slice(commentIdx)}
        </span>
      );
    } else {
      nodes.push(
        <span key={key++} className="tok-preproc">
          {line}
        </span>
      );
    }
    return { nodes, endsInBlockComment: false };
  }

  while (i < line.length) {
    if (blockComment) {
      const endIdx = line.indexOf('*/', i);
      if (endIdx === -1) {
        nodes.push(
          <span key={key++} className="tok-comment">
            {line.slice(i)}
          </span>
        );
        return { nodes, endsInBlockComment: true };
      }
      nodes.push(
        <span key={key++} className="tok-comment">
          {line.slice(i, endIdx + 2)}
        </span>
      );
      i = endIdx + 2;
      blockComment = false;
      continue;
    }

    if (line.startsWith('//', i)) {
      nodes.push(
        <span key={key++} className="tok-comment">
          {line.slice(i)}
        </span>
      );
      break;
    }

    if (line.startsWith('/*', i)) {
      const endIdx = line.indexOf('*/', i + 2);
      if (endIdx === -1) {
        nodes.push(
          <span key={key++} className="tok-comment">
            {line.slice(i)}
          </span>
        );
        return { nodes, endsInBlockComment: true };
      }
      nodes.push(
        <span key={key++} className="tok-comment">
          {line.slice(i, endIdx + 2)}
        </span>
      );
      i = endIdx + 2;
      continue;
    }

    const ch = line[i];

    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      nodes.push(
        <span key={key++} className="tok-string">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      const numMatch = line.slice(i).match(/^(0x[0-9a-fA-F]+|\d+(\.\d+)?([eE][+-]?\d+)?[uUlLfF]*)/);
      if (numMatch) {
        nodes.push(
          <span key={key++} className="tok-number">
            {numMatch[0]}
          </span>
        );
        i += numMatch[0].length;
        continue;
      }
    }

    if (/[A-Za-z_]/.test(ch)) {
      const idMatch = line.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if (idMatch) {
        const word = idMatch[0];
        const nextChar = line[i + word.length];
        if (C_KEYWORDS.has(word)) {
          nodes.push(
            <span key={key++} className="tok-keyword">
              {word}
            </span>
          );
        } else if (C_TYPES.has(word)) {
          nodes.push(
            <span key={key++} className="tok-type">
              {word}
            </span>
          );
        } else if (nextChar === '(') {
          nodes.push(
            <span key={key++} className="tok-func">
              {word}
            </span>
          );
        } else {
          nodes.push(word);
        }
        i += word.length;
        continue;
      }
    }

    nodes.push(ch);
    i += 1;
  }

  return { nodes, endsInBlockComment: blockComment };
}

function tokenizeMakefileLine(line: string): React.ReactNode[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [
      <span key="c" className="tok-comment">
        {line}
      </span>,
    ];
  }
  const targetMatch = line.match(/^([A-Za-z0-9_./%-]+)(\s*:)(.*)$/);
  if (targetMatch && !line.startsWith('\t')) {
    return [
      <span key="t" className="tok-func">
        {targetMatch[1]}
      </span>,
      <span key="colon" className="tok-keyword">
        {targetMatch[2]}
      </span>,
      <span key="deps">{highlightMakefileVars(targetMatch[3])}</span>,
    ];
  }
  const assignMatch = line.match(/^([A-Za-z0-9_]+)(\s*[+:?]?=)(.*)$/);
  if (assignMatch) {
    return [
      <span key="var" className="tok-type">
        {assignMatch[1]}
      </span>,
      <span key="eq" className="tok-keyword">
        {assignMatch[2]}
      </span>,
      <span key="val">{highlightMakefileVars(assignMatch[3])}</span>,
    ];
  }
  return highlightMakefileVars(line);
}

function highlightMakefileVars(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\$\([^)]+\)|\$[@<^?*])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(
      <span key={`mv-${k++}`} className="tok-preproc">
        {m[0]}
      </span>
    );
    last = regex.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function tokenizeBashLine(line: string): React.ReactNode[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [
      <span key="bc" className="tok-comment">
        {line}
      </span>,
    ];
  }
  const nodes: React.ReactNode[] = [];
  const regex = /("[^"]*"|'[^']*'|\$\{?[A-Za-z0-9_?*#@]+\}?|2>>?|&>|>>|&&|\|\||-[A-Za-z0-9-]+|\b[A-Za-z_][A-Za-z0-9_+-]*\b|#.*$)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = regex.exec(line)) !== null) {
    if (m.index > last) nodes.push(line.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('#')) {
      nodes.push(
        <span key={`bcom-${k++}`} className="tok-comment">
          {tok}
        </span>
      );
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      nodes.push(
        <span key={`bs-${k++}`} className="tok-string">
          {tok}
        </span>
      );
    } else if (tok.startsWith('$')) {
      nodes.push(
        <span key={`bv-${k++}`} className="tok-type">
          {tok}
        </span>
      );
    } else if (tok === '&&' || tok === '||' || tok.startsWith('>') || tok.startsWith('2>') || tok === '&>') {
      nodes.push(
        <span key={`bo-${k++}`} className="tok-number">
          {tok}
        </span>
      );
    } else if (tok.startsWith('-')) {
      nodes.push(
        <span key={`bf-${k++}`} className="tok-preproc">
          {tok}
        </span>
      );
    } else if (BASH_KEYWORDS.has(tok)) {
      nodes.push(
        <span key={`bk-${k++}`} className="tok-keyword">
          {tok}
        </span>
      );
    } else {
      nodes.push(tok);
    }
    last = regex.lastIndex;
  }
  if (last < line.length) nodes.push(line.slice(last));
  return nodes;
}

function tokenizeConfigLine(line: string): React.ReactNode[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#') || trimmed.startsWith(';')) {
    return [
      <span key="cc" className="tok-comment">
        {line}
      </span>,
    ];
  }
  if (/^\[.+\]$/.test(trimmed)) {
    return [
      <span key="cs" className="tok-func">
        {line}
      </span>,
    ];
  }
  const kvMatch = line.match(/^(\s*[A-Za-z0-9_.-]+)(\s*[=:]\s*)(.*)$/);
  if (kvMatch) {
    return [
      <span key="ck" className="tok-type">
        {kvMatch[1]}
      </span>,
      <span key="ceq" className="tok-keyword">
        {kvMatch[2]}
      </span>,
      <span key="cv" className="tok-string">
        {kvMatch[3]}
      </span>,
    ];
  }
  return [line];
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  language,
  code,
  title,
  caption,
  highlightLines = [],
}) => {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => code.replace(/\n$/, '').split('\n'), [code]);
  const highlightSet = useMemo(() => new Set(highlightLines), [highlightLines]);

  const renderedLines = useMemo(() => {
    let inBlockComment = false;
    return lines.map((line) => {
      if (language === 'c') {
        const res = tokenizeCLine(line, inBlockComment);
        inBlockComment = res.endsInBlockComment;
        return res.nodes;
      }
      if (language === 'makefile') {
        return tokenizeMakefileLine(line);
      }
      if (language === 'bash') {
        return tokenizeBashLine(line);
      }
      if (language === 'config') {
        return tokenizeConfigLine(line);
      }
      return [line];
    });
  }, [lines, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  return (
    <div className="code-block-wrap">
      <div className="code-block-header">
        <div className="code-block-title">
          <span className="code-lang-pill">{language}</span>
          <span>
            {title ||
              (language === 'makefile'
                ? 'Makefile'
                : language === 'bash'
                ? 'Shell / Terminal'
                : language === 'config'
                ? 'Konfiguration'
                : `Beispiel (${language.toUpperCase()})`)}
          </span>
        </div>
        <button type="button" className="code-copy-btn" onClick={handleCopy} aria-label="Code kopieren">
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Kopiert' : 'Kopieren'}</span>
        </button>
      </div>
      <pre className="code-pre">
        <code>
          {renderedLines.map((tokens, idx) => {
            const lineNumber = idx + 1;
            const isHighlighted = highlightSet.has(lineNumber);
            return (
              <div key={lineNumber} className={`code-line${isHighlighted ? ' highlighted' : ''}`}>
                <span className="code-line-num">{lineNumber}</span>
                <span className="code-line-content">{tokens.length > 0 ? tokens : ' '}</span>
              </div>
            );
          })}
        </code>
      </pre>
      {caption && <div className="code-caption">{caption}</div>}
    </div>
  );
};
