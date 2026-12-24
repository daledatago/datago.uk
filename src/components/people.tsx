import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/arrow";
import { aboutPage, people, type Person, ui } from "@/lib/strings";

function Portrait({ person, size }: { person: Person; size: number }) {
  if (person.portrait) {
    return (
      <Image
        alt={person.name}
        className="person__face"
        height={size}
        src={person.portrait}
        unoptimized
        width={size}
      />
    );
  }
  return (
    <span aria-hidden="true" className="person__face person__face--initials">
      {person.initials}
    </span>
  );
}

/** The full cards, for the About page. */
export function PeopleGrid() {
  const text = aboutPage.people;
  return (
    <ul className="people">
      {people.map((person, index) => (
        <li
          className="person"
          data-group={person.group}
          data-reveal=""
          key={person.slug}
          style={{ "--d": `${index * 80}ms` } as React.CSSProperties}
        >
          <Portrait person={person} size={160} />
          <div className="person__say">
            <p className="label">{text.groups[person.group]}</p>
            <h3>{person.name}</h3>
            <p className="person__role">{person.role}</p>
            <p>{person.body}</p>
            <p>
              <a
                className="textlink"
                href={person.linkedin}
                rel="noopener noreferrer"
                target="_blank"
              >
                {text.linkedin}&nbsp;<Arrow />
                <span className="vh">
                  {" "}
                  {person.name} {ui.newTab}
                </span>
              </a>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The short band, for the home page: a face, a name and a role each. */
export function PeopleBand() {
  const text = aboutPage.people;
  return (
    <section aria-labelledby="people-h" className="section section--warm band" id="people">
      <div className="shell">
        <div className="section__head" data-reveal="">
          <p className="eyebrow">{text.eyebrow}</p>
          <h2 className="headline" id="people-h">
            {text.homeTitle}
          </h2>
          <p className="lede">{text.homeLede}</p>
        </div>
        <ul className="faces" data-reveal="">
          {people.map((person) => (
            <li key={person.slug}>
              <Portrait person={person} size={96} />
              <span>
                <b>{person.name}</b>
                <small>{person.role}</small>
              </span>
            </li>
          ))}
        </ul>
        <p className="aside-link" data-reveal="">
          <Link className="textlink" href={text.homeLink.href}>
            {text.homeLink.label}&nbsp;<Arrow />
          </Link>
        </p>
      </div>
    </section>
  );
}
