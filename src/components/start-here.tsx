import Link from "next/link";
import { Arrow } from "@/components/arrow";
import { startHere } from "@/lib/strings";

/** The two ways in: the readiness assessment and the training. */
export function StartHere() {
  return (
    <section aria-labelledby="start-h" className="section section--tight band" id="start">
      <div className="shell">
        <div className="section__head" data-reveal="">
          <p className="eyebrow">{startHere.eyebrow}</p>
          <h2 id="start-h">{startHere.title}</h2>
          <p className="lede">{startHere.lede}</p>
        </div>
        <div className="duo">
          {startHere.items.map((item) => (
            <div data-reveal="" key={item.name}>
              <div className="tile tile--fact">
                <h3>{item.name}</h3>
                <p>{item.body}</p>
                <p>
                  <Link className="textlink" href={item.link.href}>
                    {item.link.label}&nbsp;<Arrow />
                  </Link>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
