import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { unified } from "unified";

export type TocHeading = {
  id: string;
  text: string;
  depth: 2 | 3;
};

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
};

function collectText(node: HastNode): string {
  if (typeof node.value === "string") {
    return node.value;
  }

  if (!node.children) {
    return "";
  }

  return node.children.map(collectText).join("");
}

function collectHeadings(toc: TocHeading[]) {
  return () => (tree: unknown) => {
    const walk = (node: HastNode) => {
      if (
        node.type === "element" &&
        (node.tagName === "h2" || node.tagName === "h3")
      ) {
        const id =
          typeof node.properties?.id === "string" ? node.properties.id : null;

        if (id) {
          toc.push({
            id,
            text: collectText(node).trim(),
            depth: node.tagName === "h2" ? 2 : 3,
          });
        }
      }

      node.children?.forEach(walk);
    };

    walk(tree as HastNode);
  };
}

export async function renderMarkdown(markdown: string): Promise<{
  html: string;
  toc: TocHeading[];
}> {
  const toc: TocHeading[] = [];

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeKatex, {
      strict: "ignore",
    })
    .use(rehypeSlug)
    .use(collectHeadings(toc))
    .use(rehypeAutolinkHeadings, {
      behavior: "append",
      properties: {
        className: ["heading-anchor"],
        ariaLabel: "链接到此标题",
      },
      content: {
        type: "element",
        tagName: "span",
        properties: { "aria-hidden": "true" },
        children: [{ type: "text", value: "#" }],
      },
    })
    .use(rehypePrettyCode, {
      theme: "github-light",
      keepBackground: false,
    })
    .use(rehypeStringify)
    .process(markdown);

  return { html: String(file), toc };
}

export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/(?<!\\)\$[^$\n]+\$/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function estimateReadingTime(markdown: string): number {
  const text = markdownToPlainText(markdown);
  const cjkCount = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinCount = (
    text.replace(/[\u4e00-\u9fff]/g, " ").match(/[A-Za-z0-9]+/g) ?? []
  ).length;

  return Math.max(1, Math.ceil(cjkCount / 420 + latinCount / 220));
}
