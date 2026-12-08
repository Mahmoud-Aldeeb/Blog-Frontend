import type { ReactNode } from "react";

type Block =
  | { kind: "code"; language: string; code: string }
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string };

const FENCE = /^\s*```/;

/**
 * The composer is a plain textarea, so this is the whole markup a post has: a
 * blank line ends a paragraph, "## " starts a heading, and ``` opens a code
 * block that runs until the next ```. Nothing here turns author text into HTML.
 */
export const parsePostBody = (source: string): Block[] => {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  let paragraph: string[] = [];
  let code: string[] | null = null;
  let language = "";

  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    if (text) blocks.push({ kind: "paragraph", text });
    paragraph = [];
  };

  for (const line of lines) {
    if (code) {
      if (FENCE.test(line)) {
        blocks.push({ kind: "code", language, code: code.join("\n") });
        code = null;
        language = "";
      } else {
        code.push(line);
      }
      continue;
    }

    if (FENCE.test(line)) {
      flushParagraph();
      code = [];
      language = line.trim().replace(/^```/, "").trim();
      continue;
    }

    if (line.trim() === "") {
      flushParagraph();
      continue;
    }

    if (/^##\s+/.test(line)) {
      flushParagraph();
      blocks.push({ kind: "heading", text: line.replace(/^##\s+/, "").trim() });
      continue;
    }

    paragraph.push(line.trim());
  }

  if (code) blocks.push({ kind: "code", language, code: code.join("\n") });
  flushParagraph();
  return blocks;
};

/** Inline `code` spans, split on the backticks so no other markup is interpreted. */
const withInlineCode = (text: string): ReactNode[] =>
  text
    .split("`")
    .map((part, index) =>
      index % 2 === 1 ? <code key={index}>{part}</code> : part
    );

/** What a card shows: the body without code blocks, backticks or heading marks. */
export const previewText = (source: string): string =>
  source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`/g, "")
    .replace(/^##\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

const PostBody = ({ text }: { text?: string }) => {
  if (!text) return null;

  return (
    <div className="post-body">
      {parsePostBody(text).map((block, index) => {
        if (block.kind === "code") {
          return (
            <pre key={index} className="post-code">
              <code>{block.code}</code>
            </pre>
          );
        }
        if (block.kind === "heading") {
          return (
            <h2 key={index} className="post-heading">
              {block.text}
            </h2>
          );
        }
        return <p key={index}>{withInlineCode(block.text)}</p>;
      })}
    </div>
  );
};

export default PostBody;
