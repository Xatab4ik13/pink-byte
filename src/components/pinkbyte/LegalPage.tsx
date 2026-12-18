import { Fragment, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { pageUrl } from "@/lib/seo";
import { Header } from "./Hero";
import { Footer } from "./Closing";
import { LEGAL_DATE, LEGAL_DOCS, LEGAL_LINKS, LEGAL_VERSION, type LegalBlock, type LegalPath } from "./legal-docs";

const LINK = "font-medium text-foreground underline underline-offset-4 hover:no-underline";

/** Head of a document page: its own title, description and canonical address. */
export function legalHead(path: LegalPath) {
  const doc = LEGAL_DOCS[path];
  return {
    meta: [
      { title: doc.metaTitle },
      { name: "description", content: doc.description },
      { property: "og:title", content: doc.metaTitle },
      { property: "og:description", content: doc.description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: pageUrl(path) },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: pageUrl(path) }],
  };
}

/** Turns [text](address) into links; site pages go through the router, outside ones open in a new tab. */
function inline(text: string): ReactNode {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    const found = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!found) return <Fragment key={index}>{part}</Fragment>;
    const [, label, href = ""] = found;
    const page = LEGAL_LINKS.find((item) => item.to === href);
    if (page) return <Link key={index} to={page.to} className={LINK}>{label}</Link>;
    if (href === "/kontakty") return <Link key={index} to="/kontakty" hash="rekvizity" className={LINK}>{label}</Link>;
    return <a key={index} href={href} target="_blank" rel="noreferrer" className={LINK}>{label}</a>;
  });
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{inline(block)}</p>;
  if ("list" in block) return <ul className="list-disc space-y-2 pl-5">{block.list.map((item) => <li key={item}>{inline(item)}</li>)}</ul>;
  return (
    <div className="pb-legal-table overflow-x-auto rounded-2xl border border-border" tabIndex={0} role="group" aria-label="Таблица, прокручивается по горизонтали">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
        <thead><tr>{block.table.head.map((cell) => <th key={cell} scope="col" className="border-b border-border bg-card px-4 py-3 font-bold">{cell}</th>)}</tr></thead>
        <tbody>
          {block.table.rows.map((row) => (
            <tr key={row[0]} className="border-b border-border align-top last:border-b-0">
              {row.map((cell, at) => <td key={at} className={at === 0 ? "px-4 py-3 font-semibold break-words" : "px-4 py-3"}>{inline(cell)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LegalPage({ path }: { path: LegalPath }) {
  const doc = LEGAL_DOCS[path];
  return (
    <>
      <Header tone="light" />
      <main className="pb-legal container-pb pt-8 pb-8 md:pt-12">
        <h1 className="max-w-4xl font-display text-[2rem] font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">{doc.title}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
          <p>Редакция {LEGAL_VERSION} от {LEGAL_DATE}</p>
          <Button type="button" variant="outline" onClick={() => window.print()} className="pb-no-print h-9 rounded-full px-4 text-sm font-semibold">Распечатать</Button>
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="Содержание документа" className="pb-no-print lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto">
            <p className="text-sm font-bold">Содержание</p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {doc.sections.map((section, at) => (
                <li key={section.id}><a href={`#${section.id}`} className="inline-block py-1 text-foreground/75 underline-offset-4 hover:text-foreground hover:underline">{at + 1}. {section.title}</a></li>
              ))}
            </ol>
          </nav>
          <article className="max-w-[46rem] text-base leading-relaxed text-foreground/85">
            <p className="text-lg leading-relaxed text-foreground">{inline(doc.intro)}</p>
            {doc.sections.map((section, at) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="mt-10 scroll-mt-6 space-y-4">
                <h2 id={`${section.id}-title`} className="text-xl font-bold text-foreground md:text-2xl">{at + 1}. {section.title}</h2>
                {section.blocks.map((block, index) => <Block key={index} block={block} />)}
              </section>
            ))}
            <nav aria-label="Другие документы" className="pb-no-print mt-12 border-t border-border pt-6 text-sm">
              <p className="font-bold text-foreground">Другие документы</p>
              <ul className="mt-3 space-y-2">
                {LEGAL_LINKS.filter((item) => item.to !== path).map((item) => (
                  <li key={item.to}><Link to={item.to} className={LINK}>{LEGAL_DOCS[item.to].title}</Link></li>
                ))}
              </ul>
            </nav>
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}
