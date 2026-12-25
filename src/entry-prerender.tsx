import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { InnerApp } from "./App";
import { microorganismsData } from "./data/microorganisms";
import { diseasesData } from "./data/diseases";
import { COMPARISONS_DATA } from "./components/ComparisonsSEO";
import { getOrganismCanonicalUrl } from "./lib/organismUrlUtils";
import {
  buildComparisonHead,
  buildDiseaseHead,
  buildOrganismHead,
  isPrerenderPocRoute,
  type HeadMetadata,
} from "./seo/head";

export interface PrerenderResult {
  html: string;
  head: HeadMetadata;
}

function resolveRouteHead(route: string): HeadMetadata {
  if (route.startsWith("/organisms/")) {
    const organism = microorganismsData.find(
      (m) => getOrganismCanonicalUrl(m) === route
    );
    if (!organism) {
      throw new Error(`Organism not found for prerender route: ${route}`);
    }
    return buildOrganismHead(organism);
  }

  if (route.startsWith("/diseases/")) {
    const slug = route.slice("/diseases/".length).toLowerCase();
    const disease =
      diseasesData.find((d) => d.slug.toLowerCase() === slug) ||
      diseasesData.find(
        (d) => d.alternateSlugs && d.alternateSlugs.some((alt) => alt.toLowerCase() === slug)
      );
    if (!disease) {
      throw new Error(`Disease not found for prerender route: ${route}`);
    }
    return buildDiseaseHead(disease);
  }

  const slug = route.replace(/^\/|\/$/g, "").toLowerCase();
  const comparison = COMPARISONS_DATA.find((c) => c.slug.toLowerCase() === slug);
  if (!comparison) {
    throw new Error(`Comparison not found for prerender route: ${route}`);
  }
  return buildComparisonHead(comparison);
}

export function renderPrerenderRoute(route: string): PrerenderResult {
  const normalized = route.trim().replace(/\/+$/, "");
  if (!isPrerenderPocRoute(normalized)) {
    throw new Error(`Route is not in the approved Phase 1 prerender allowlist: ${route}`);
  }

  const head = resolveRouteHead(normalized);
  if (!head.og) {
    throw new Error(`Missing PoC Open Graph metadata for allowlisted route: ${normalized}`);
  }

  const html = renderToString(
    <StrictMode>
      <StaticRouter location={normalized}>
        <InnerApp />
      </StaticRouter>
    </StrictMode>
  );

  if (!html.trim()) {
    throw new Error(`Empty HTML rendered for route: ${normalized}`);
  }

  return { html, head };
}
