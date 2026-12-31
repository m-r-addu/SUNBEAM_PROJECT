import React from "react";
import "./about.css";
import Header from "../../components/header/header";
import Decoration from "../../../commoncomponents/footerdecoration/footerdecoration"

// Figures from the Sunbeam About page.
const stats = [
  ["28+", "Years of experience", "M12 7v5l4 2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0"],
  ["50,000+", "Students trained", "M2 9l10-5 10 5-10 5L2 9 M6 11v6q6 4 12 0v-6 M22 9v7"],
  ["5+", "Courses offered", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
  ["180+", "Recruiting partners", "M3 7h18v13H3z M8 7V4h8v3 M3 11q9 5 18 0 M12 13v2"],
];

const features = [
  ["C-DAC training", "Study computing at an authorised C-DAC training centre."],
  ["Industry faculty", "Learn how working professionals approach everyday technical problems."],
  ["Practical projects", "Apply each new concept in lab exercises and team projects."],
  ["Flexible batches", "Choose from weekday, weekend, online and classroom options."],
  ["Campus placements", "Meet recruiting companies through campus placement drives."],
  ["Alumni network", "Join more than 50,000 learners who have trained at Sunbeam."],
];

const campuses = [
  ["pune", "Hinjawadi, Pune", "Sunbeam IT Park, Phase 2, Rajiv Gandhi Infotech Park, Hinjawadi, Pune"],
  ["karad", "Karad", "Anuda Chambers, 203 Shaniwar Peth, near Gujar Hospital, Karad 415110"],
];

export default function About() {
  return (<><Header/>
    <main className="sb-about">
      <div className="sb-wrap">
        <div className="sb-intro">
          <span className="sb-tag">★ &nbsp; About Us</span>
          <h1>Sunbeam Institute <span>of Information Technology</span></h1>
          <p>Since 1998, Sunbeam has helped students across Maharashtra turn classroom learning into practical IT skills.</p>
        </div>

        <div className="sb-grid sb-stats">
          {stats.map(([value, label, path]) => (
            <div className="sb-card sb-stat" key={label}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={path} />
              </svg>
              <div><strong>{value}</strong>{label}</div>
            </div>
          ))}
        </div>

        <section className="sb-story">
          <div>
            <h2>Our <span>Story</span></h2>
            <p>Sunbeam started with one training centre in 1998 to help students apply what they learned in college to their first jobs in IT.</p>
            <p>At our Pune and Karad campuses, students practise in labs, build projects together and meet employers through campus placements.</p>
          </div>
          <div className="sb-card sb-purpose">
            <h3>Our Mission</h3>
            <p>Give students the technical skills and hands-on experience they need to start careers in IT.</p>
            <hr />
            <h3>Our Vision</h3>
            <p>Become a trusted choice for IT education in India by keeping courses relevant to the work graduates do.</p>
          </div>
        </section>

        <section>
          <h2>What Makes Us <span>Different</span></h2>
          <div className="sb-grid sb-features">
            {features.map(([title, text]) => (
              <article className="sb-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2>Our <span>Campuses</span></h2>
          <div className="sb-grid sb-campuses">
            {campuses.map(([city, name, address]) => (
              <article className="sb-card" key={city}>
                <div className={`sb-photo sb-${city}`} role="img" aria-label={`Sunbeam campus in ${name}`} />
                <h3>{name}</h3>
                <p>{address}</p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Sunbeam " + address)}`}
                   target="_blank" rel="noopener noreferrer">View on map ↗</a>
              </article>
            ))}
          </div>
        </section>

        <section className="sb-end">
          <h2>About <span>C-DAC</span></h2>
          <p>The Centre for Development of Advanced Computing (C-DAC) is an Indian research and development organisation. Sunbeam offers C-DAC training in areas including software development, embedded systems and big data.</p>
          <div className="sb-actions">
            <a href="/courses">Explore Courses →</a>
            <a href="/contact">Contact Us</a>
          </div>
        </section>
      </div>
      <Decoration/>
    </main></>
  );
}
