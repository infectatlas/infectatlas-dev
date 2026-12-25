import fs from "node:fs";
import path from "node:path";
import { renderPrerenderRoute } from "../src/entry-prerender.tsx";
import {
  escapeHtml,
  PRERENDER_POC_ROUTES,
  serializeJsonLd,
  type HeadMetadata,
} from "../src/seo/head.ts";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const TEMPLATE_PATH = path.join(DIST_DIR, "index.html");
const ROOT_PLACEHOLDER = '<div id="root"></div>';

function buildInjectedHeadTags(head: HeadMetadata): string {
  const tags: string[] = [
    `<link rel="canonical" href="${escapeHtml(head.canonical)}" />`,
  ];

  if (head.og) {
    tags.push(
      `<meta property="og:title" content="${escapeHtml(head.og.title)}" data-poc-og="true" />`,
      `<meta property="og:description" content="${escapeHtml(head.og.description)}" data-poc-og="true" />`,
      `<meta property="og:url" content="${escapeHtml(head.og.url)}" data-poc-og="true" />`,
      `<meta property="og:type" content="${escapeHtml(head.og.type)}" data-poc-og="true" />`
    );
  }

  if (head.jsonLd && head.jsonLdId) {
    tags.push(
      `<script id="${escapeHtml(head.jsonLdId)}" type="application/ld+json">${serializeJsonLd(head.jsonLd)}</script>`
    );
  }

  return tags.map((tag) => `    ${tag}`).join("\n");
}

function injectIntoTemplate(template: string, html: string, head: HeadMetadata): string {
  const titleRegex = /<title>[\s\S]*?<\/title>/;
  const descriptionRegex = /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/;

  if (!titleRegex.test(template)) {
    throw new Error("Template dist/index.html is missing <title> tag.");
  }
  if (!descriptionRegex.test(template)) {
    throw new Error('Template dist/index.html is missing <meta name="description"> tag.');
  }
  if (!template.includes(ROOT_PLACEHOLDER)) {
    throw new Error(`Template dist/index.html is missing ${ROOT_PLACEHOLDER}.`);
  }
  if (!template.includes("</head>")) {
    throw new Error("Template dist/index.html is missing </head>.");
  }

  let output = template.replace(titleRegex, () => `<title>${escapeHtml(head.title)}</title>`);
  output = output.replace(
    descriptionRegex,
    () => `<meta name="description" content="${escapeHtml(head.description)}" />`
  );
  output = output.replace("</head>", () => `${buildInjectedHeadTags(head)}\n  </head>`);
  output = output.replace(
    ROOT_PLACEHOLDER,
    () => `<div id="root" data-prerendered="true">${html}</div>`
  );

  return output;
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`Missing built template at ${TEMPLATE_PATH}. Run vite build first.`);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
  const generatedFiles: string[] = [];

  for (const route of PRERENDER_POC_ROUTES) {
    if (route.endsWith("/")) {
      throw new Error(`Prerender route must not have a trailing slash: ${route}`);
    }

    const { html, head } = renderPrerenderRoute(route);
    const pageHtml = injectIntoTemplate(template, html, head);

    const outPath = path.join(DIST_DIR, `${route.replace(/^\/+/, "")}.html`);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, pageHtml, "utf8");
    generatedFiles.push(path.relative(process.cwd(), outPath));
  }

  console.log(`Prerendered ${generatedFiles.length} Phase 1 PoC route(s):`);
  for (const file of generatedFiles) {
    console.log(`  - ${file}`);
  }
}

main();
