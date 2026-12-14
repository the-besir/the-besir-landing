import { readFile } from "node:fs/promises";
import path from "node:path";
import { Marked, type Tokens } from "marked";

export type SpecTocItem = { id: string; text: string };

export type Spec = {
  title: string;
  html: string;
  toc: SpecTocItem[];
};

const SPEC_DIR = path.join(process.cwd(), "content/spec");

// 한글 제목도 그대로 앵커로 쓴다. 같은 제목이 다시 나오면 -2, -3 을 붙인다.
function createSlugger() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base =
      text
        .toLowerCase()
        .replace(/<[^>]+>/g, "")
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .trim()
        .replace(/\s+/g, "-") || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

export async function loadSpec(slug: string): Promise<Spec | null> {
  "use cache";

  let source: string;
  try {
    source = await readFile(path.join(SPEC_DIR, `${slug}.md`), "utf8");
  } catch {
    return null;
  }

  const slugger = createSlugger();
  const toc: SpecTocItem[] = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }: Tokens.Heading) {
        const id = slugger(text);
        if (depth === 2) toc.push({ id, text });
        const inner = this.parser.parseInline(tokens);
        return `<h${depth} id="${id}"><a href="#${id}">${inner}</a></h${depth}>\n`;
      },
    },
  });

  // 첫 h1 은 페이지 제목으로 따로 쓴다.
  const tokens = marked.lexer(source);
  const titleIndex = tokens.findIndex((t) => t.type === "heading" && t.depth === 1);
  const title = titleIndex >= 0 ? (tokens[titleIndex] as Tokens.Heading).text : slug;
  if (titleIndex >= 0) tokens.splice(titleIndex, 1);

  const html = marked.parser(tokens);
  return { title, html, toc };
}
