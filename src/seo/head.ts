import type { Microorganism } from "../data/microorganisms";
import type { Disease } from "../data/diseases";
import { getOrganismCanonicalUrl } from "../lib/organismUrlUtils";

export const SITE_ORIGIN = "https://infectatlas.com";

export const PRERENDER_POC_ROUTES = [
  "/organisms/klebsiella-oxytoca",
  "/organisms/proteus-vulgaris",
  "/organisms/morganella-morganii",
  "/diseases/gas-gangrene",
  "/cellulitis-vs-erysipelas",
] as const;

export type PrerenderPocRoute = (typeof PRERENDER_POC_ROUTES)[number];

const PRERENDER_POC_ROUTE_SET = new Set<string>(PRERENDER_POC_ROUTES);

export function isPrerenderPocRoute(pathname: string): boolean {
  const normalized = pathname.toLowerCase().trim().replace(/\/+$/, "");
  return PRERENDER_POC_ROUTE_SET.has(normalized);
}

export interface OpenGraphMetadata {
  title: string;
  description: string;
  url: string;
  type: "article";
}

export interface HeadMetadata {
  title: string;
  description: string;
  canonical: string;
  jsonLdId?: string;
  jsonLd?: Record<string, unknown>;
  og?: OpenGraphMetadata;
}

export function getOrganismSynonyms(m: Microorganism): string[] {
  const nameLower = m.name.toLowerCase();
  const idLower = m.id.toLowerCase();

  if (nameLower.includes("staphylococcus aureus") || idLower.includes("s-aureus")) {
    return ["S. aureus", "Staph aureus", "MRSA", "MSSA", "Golden Staph"];
  }
  if (nameLower.includes("clostridioides difficile") || idLower.includes("c-diff") || idLower.includes("c-difficile")) {
    return ["Clostridium difficile", "C. diff", "C. difficile", "Pseudomembranous colitis bacillus"];
  }
  if (nameLower.includes("pseudomonas aeruginosa") || idLower.includes("p-aeruginosa")) {
    return ["P. aeruginosa", "Pseudomonas", "Blue-green pigment bacilli"];
  }
  if (nameLower.includes("escherichia coli") || idLower.includes("e-coli")) {
    return ["E. coli", "Uropathogenic Escherichia coli (UPEC)", "EHEC", "ETEC", "STEC"];
  }
  if (nameLower.includes("streptococcus pneumoniae") || idLower.includes("s-pneumoniae")) {
    return ["Pneumococcus", "S. pneumoniae", "Lancet-shaped diplococci"];
  }
  if (nameLower.includes("neisseria meningitidis") || idLower.includes("n-meningitidis")) {
    return ["Meningococcus", "N. meningitidis", "Meningococcal coccus"];
  }
  if (nameLower.includes("streptococcus pyogenes") || idLower.includes("s-pyogenes")) {
    return ["Group A Streptococcus", "GAS", "S. pyogenes", "Flesh-eating bacteria"];
  }
  if (nameLower.includes("streptococcus agalactiae") || idLower.includes("s-agalactiae")) {
    return ["Group B Streptococcus", "GBS", "S. agalactiae", "Neonatal sepsis Streptococcus"];
  }
  if (nameLower.includes("enterococcus") || idLower.includes("faecalis") || idLower.includes("faecium")) {
    return ["VRE (Vancomycin-Resistant Enterococcus)", "Group D Strep", "E. faecalis", "E. faecium"];
  }

  // Generic abbreviation fallback
  const parts = m.name.split(" ");
  if (parts.length >= 2) {
    const abbreviated = `${parts[0].charAt(0)}. ${parts[1]}`;
    return [abbreviated];
  }
  return [];
}

function buildPocOg(path: string, title: string, description: string, canonical: string): OpenGraphMetadata | undefined {
  if (!isPrerenderPocRoute(path)) return undefined;
  return {
    title,
    description,
    url: canonical,
    type: "article",
  };
}

export function buildOrganismHead(pathogen: Microorganism): HeadMetadata {
  const canonicalPath = getOrganismCanonicalUrl(pathogen);
  const canonical = `${SITE_ORIGIN}${canonicalPath}`;

  let pageTitle = `${pathogen.name}: Diagnosis, Shapes & High-Yield Treatments | InfectAtlas`;
  const nameLower = pathogen.name.toLowerCase();
  if (nameLower.includes("staphylococcus aureus")) {
    pageTitle = "Staphylococcus aureus: Symptoms, Diseases, Treatment & MRSA vs MSSA | InfectAtlas";
  } else if (nameLower.includes("clostridioides difficile")) {
    pageTitle = "Clostridioides difficile: C. diff Symptoms, Diagnosis & Treatment | InfectAtlas";
  } else if (nameLower.includes("pseudomonas aeruginosa")) {
    pageTitle = "Pseudomonas aeruginosa: Infections, Resistance & Treatments | InfectAtlas";
  } else if (nameLower.includes("streptococcus pneumoniae")) {
    pageTitle = "Streptococcus pneumoniae: Symptoms, Infections & Treatments | InfectAtlas";
  } else if (nameLower.includes("escherichia coli")) {
    pageTitle = "Escherichia coli: Symptoms, UTI, HUS & Empirical Treatment | InfectAtlas";
  }

  const synonyms = getOrganismSynonyms(pathogen).slice(0, 2).join(", ");
  let metaDesc = `Learn ${pathogen.name} (${synonyms}) identification, diagnostic shapes, therapy choices, and high-yield board review concepts for USMLE, NCLEX, and NAPLEX.`;
  if (nameLower.includes("staphylococcus aureus")) {
    metaDesc = "Learn Staphylococcus aureus identification, common infections, MRSA vs MSSA treatment, clinical pearls, and board-review concepts for USMLE, NCLEX, COMLEX, and NAPLEX.";
  } else if (nameLower.includes("clostridioides difficile")) {
    metaDesc = "Master Clostridioides difficile (C. diff) identification, toxin assays, oral vancomycin vs fidaxomicin treatment, and high-yield board exam questions.";
  } else if (nameLower.includes("pseudomonas aeruginosa")) {
    metaDesc = "Study Pseudomonas aeruginosa clinical manifestations, distinguishing biochemical tests, and anti-pseudomonal beta-lactam susceptibility guidelines.";
  }

  const mainDisease = pathogen.diseases[0];
  const qaList = [
    {
      "@type": "Question",
      "name": `Is ${pathogen.name} Gram-positive or Gram-negative?`,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": `${pathogen.name} is classified as a ${pathogen.gramStatus} ${pathogen.shape || "bacterium"}. It typically presents as ${pathogen.arrangement || "individual cellular structures"} in microbiological morphology.`
      }
    },
    {
      "@type": "Question",
      "name": `What are the laboratory identification features of ${pathogen.name}?`,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": `${pathogen.name} exhibits critical diagnostic biomarkers and clinical characteristics including: ${pathogen.characteristics.join(", ")}.`
      }
    }
  ];

  if (mainDisease) {
    qaList.push({
      "@type": "Question",
      "name": `What is the standard treatment for ${mainDisease.name} caused by ${pathogen.name}?`,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": `Standard guideline antimicrobial treatment suggests: ${mainDisease.treatment}. ${mainDisease.clinicalPearl ? `Clinical Pearl: ${mainDisease.clinicalPearl}` : ""}`
      }
    });
  }

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        "@id": `${canonical}#webpage`,
        "url": canonical,
        "name": pageTitle,
        "description": metaDesc,
        "aspect": ["microbiology", "diagnosis", "antimicrobial treatment", "clinical guidelines"],
        "mainEntity": {
          "@type": "MedicalCondition",
          "name": `${pathogen.name} infection`,
          "possibleTreatment": pathogen.diseases.map((d) => ({
            "@type": "MedicalTherapy",
            "name": d.treatment
          })),
          "associatedAnatomy": {
            "@type": "AnatomicalStructure",
            "name": "Human Host System"
          }
        },
        "publisher": {
          "@type": "Organization",
          "name": "InfectAtlas",
          "logo": {
            "@type": "ImageObject",
            "url": `${SITE_ORIGIN}/assets/favicon.ico`
          }
        }
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        "mainEntity": qaList
      }
    ]
  };

  return {
    title: pageTitle,
    description: metaDesc,
    canonical,
    jsonLdId: "pathogen-jsonld-schema",
    jsonLd: schemaData,
    og: buildPocOg(canonicalPath, pageTitle, metaDesc, canonical),
  };
}

export function buildDiseaseHead(disease: Disease): HeadMetadata {
  const canonicalPath = `/diseases/${disease.slug}`;
  const canonical = `${SITE_ORIGIN}${canonicalPath}`;
  const pageTitle = `${disease.name}: Symptoms, Causes, Pathogens & Treatment | InfectAtlas`;
  const metaDesc = disease.metaDescription;

  const listElement = [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Clinical Reference Catalog",
      "item": `${SITE_ORIGIN}/organisms`
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Clinical Infectious Diseases",
      "item": `${SITE_ORIGIN}/diseases`
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": disease.name,
      "item": canonical
    }
  ];

  const qaList = disease.faqs.map((faq) => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.answer
    }
  }));

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        "@id": `${canonical}#webpage`,
        "url": canonical,
        "name": pageTitle,
        "description": metaDesc,
        "aspect": ["pathology", "diagnosis", "antimicrobial principles", "clinical presentation"],
        "mainEntity": {
          "@type": "MedicalCondition",
          "name": disease.name,
          "possibleTreatment": disease.relatedAntibiotics.map((ab) => ({
            "@type": "MedicalTherapy",
            "name": ab.name
          })),
          "associatedAnatomy": {
            "@type": "AnatomicalStructure",
            "name": "Human Host Organ System"
          }
        },
        "publisher": {
          "@type": "Organization",
          "name": "InfectAtlas",
          "logo": {
            "@type": "ImageObject",
            "url": `${SITE_ORIGIN}/assets/favicon.ico`
          }
        }
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        "mainEntity": qaList
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        "itemListElement": listElement
      }
    ]
  };

  return {
    title: pageTitle,
    description: metaDesc,
    canonical,
    jsonLdId: "disease-jsonld-schema",
    jsonLd: schemaData,
    og: buildPocOg(canonicalPath, pageTitle, metaDesc, canonical),
  };
}

export function buildComparisonHead(item: {
  slug: string;
  title: string;
  subtitle: string;
  intro: string;
}): HeadMetadata {
  const canonicalPath = `/${item.slug}`;
  const canonical = `${SITE_ORIGIN}${canonicalPath}`;
  const pageTitle = `${item.title} - ${item.subtitle} | Study Comparison | InfectAtlas`;
  const metaDesc = item.intro.substring(0, 155) + "...";

  return {
    title: pageTitle,
    description: metaDesc,
    canonical,
    og: buildPocOg(canonicalPath, pageTitle, metaDesc, canonical),
  };
}

export function removePocOpenGraphTags(): void {
  if (typeof document === "undefined") return;
  document.querySelectorAll('meta[data-poc-og="true"]').forEach((node) => node.remove());
}

export function syncOpenGraphTags(og?: OpenGraphMetadata): void {
  if (typeof document === "undefined") return;

  if (!og) {
    removePocOpenGraphTags();
    return;
  }

  const entries: Array<[string, string]> = [
    ["og:title", og.title],
    ["og:description", og.description],
    ["og:url", og.url],
    ["og:type", og.type],
  ];

  for (const [property, content] of entries) {
    let tag = document.querySelector(`meta[property="${property}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("property", property);
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", content);
    tag.setAttribute("data-poc-og", "true");
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
