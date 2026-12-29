import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/arrow";
import { JsonLdScript } from "@/components/json-ld-script";
import { PageHead } from "@/components/page-head";
import { pageJsonLd, routeMetadata } from "@/lib/metadata";
import { readiness, site, ui } from "@/lib/strings";

export const metadata: Metadata = routeMetadata(readiness.path);

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default function ReadinessPage() {
  const { outcome, how, areas, production, differ, training, faster, after, cta } = readiness;

  return (
    <>
      <JsonLdScript
        data={pageJsonLd({
          path: readiness.path,
          name: `${readiness.name} | ${site.name}`,
          description: metadata.description as string,
          breadcrumbs: [
            { name: ui.home, path: "/" },
            { name: readiness.name, path: readiness.path },
          ],
          mainEntity: {
            "@type": "Service",
            name: readiness.name,
            description: metadata.description as string,
            areaServed: "GB",
            provider: { "@id": `${site.url}/#organization` },
          },
        })}
      />

      <PageHead
        body={readiness.body}
        crumb={readiness.name}
        eyebrow={readiness.eyebrow}
        title={readiness.title}
      >
        <div className="hero__cta">
          <Link className="btn" href="/contact">
            {ui.cta} <Arrow />
          </Link>
          <Link className="btn btn--ghost" href="#training">
            {training.eyebrow}
          </Link>
        </div>
      </PageHead>

      <section aria-labelledby="outcome-h" className="section section--alt band">
        <div className="shell duo">
          <h2 className="headline" data-reveal="" id="outcome-h">
            {outcome.title}
          </h2>
          <ul className="ticks ticks--lg" data-reveal="">
            {outcome.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="how-h" className="section band" id="how">
        <div className="shell">
          <div className="section__head" data-reveal="">
            <p className="eyebrow">{how.eyebrow}</p>
            <h2 className="headline" id="how-h">
              {how.title}
            </h2>
          </div>
          <ol className="path path--4" data-line="">
            {how.steps.map((step, index) => (
              <li data-reveal="" key={step.name} style={delay(index * 110)}>
                <span className="path__n">{`0${index + 1}`}</span>
                <h3>{step.name}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="areas-h" className="section section--alt band" id="areas">
        <div className="shell">
          <div className="section__head" data-reveal="">
            <p className="eyebrow">{areas.eyebrow}</p>
            <h2 className="headline" id="areas-h">
              {areas.title}
            </h2>
          </div>
          <dl className="spec" data-reveal="">
            {areas.items.map((area) => (
              <div key={area.name}>
                <dt>{area.name}</dt>
                <dd>{area.question}</dd>
              </div>
            ))}
          </dl>
          <div className="aside-line" data-reveal="">
            <p>
              <b>{areas.basis.title}</b> {areas.basis.body}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="production-h" className="section band" id="production">
        <div className="shell">
          <div className="section__head" data-reveal="">
            <p className="eyebrow">{production.eyebrow}</p>
            <h2 className="headline" id="production-h">
              {production.title}
            </h2>
            <p className="lede">{production.lede}</p>
          </div>
          <dl className="spec" data-reveal="">
            {production.items.map((item) => (
              <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>{item.question}</dd>
              </div>
            ))}
          </dl>
          <div className="aside-line" data-reveal="">
            <p>
              <b>{production.note.title}</b> {production.note.body}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="differ-h" className="section section--alt band" id="differ">
        <div className="shell">
          <div className="section__head" data-reveal="">
            <p className="eyebrow">{differ.eyebrow}</p>
            <h2 className="headline" id="differ-h">
              {differ.title}
            </h2>
          </div>
          <div className="duo">
            {differ.items.map((item) => (
              <div data-reveal="" key={item.name}>
                <div className="tile">
                  <h3>{item.name}</h3>
                  <p>{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="training-h"
        className="section band"
        id="training"
      >
        <div className="shell">
          <div className="section__head" data-reveal="">
            <p className="eyebrow">{training.eyebrow}</p>
            <h2 className="headline" id="training-h">
              {training.title}
            </h2>
            <p className="lede">{training.lede}</p>
          </div>
          <div className="cards3">
            {training.sessions.map((session) => (
              <div className="tile" data-reveal="" key={session.name}>
                <h3>{session.name}</h3>
                <p className="label">{session.meta}</p>
                <p>{session.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="faster-h" className="section section--alt band" id="faster">
        <div className="shell">
          <div className="section__head" data-reveal="">
            <p className="eyebrow">{faster.eyebrow}</p>
            <h2 className="headline" id="faster-h">
              {faster.title}
            </h2>
          </div>
          <div className="duo">
            {faster.items.map((item) => (
              <div data-reveal="" key={item.name}>
                <div className="tile">
                  <h3>{item.name}</h3>
                  <p>{item.body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="aside-line" data-reveal="">
            <p>
              <b>{after.title}</b> {after.body}
            </p>
            <Link className="textlink" href={after.link.href}>
              {after.link.label}&nbsp;<Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-h" className="section band">
        <div className="shell cta-band" data-reveal="">
          <h2 className="headline" id="cta-h">
            {cta.title}
          </h2>
          <p className="lede">{cta.lede}</p>
          <div className="hero__cta">
            <Link className="btn" href="/contact">
              {ui.cta} <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
