// Everything on the page comes from this folder. Edit here, not in the layout code.

export const site = {
  name: "Akhil Gogineni",
  tagline: "Software engineer interested in distributed systems, infrastructure, data engineering, and agentic AI.",
  intro: [
    "I'm a BS/MS Computer Science student at the University of Virginia with a minor in Data Science.",
    "Interested in distributed systems, infrastructure, data engineering, and agentic AI.",
  ],
  github: "https://github.com/AkhilGogineni",
  linkedin: "https://www.linkedin.com/in/akhilgogineni",
  // Shown automatically once public/resume.pdf exists (see app/page.tsx).
  resume: "/resume.pdf",
  // Stored in pieces so simple scrapers don't pick it up from the HTML.
  email: { user: "akhilgogineni", domain: "gmail", tld: "com" },
};

export const experience = [
  {
    org: "Workday",
    role: "Software Development Engineer Intern",
    where: "Pleasanton, CA",
    when: "May 2026 – Aug 2026",
    note: null as string | null,
  },
  {
    org: "University of Virginia",
    role: "Undergraduate Teaching Assistant, Computer Systems Organization",
    where: "Charlottesville, VA",
    when: "Aug 2025 – May 2026",
    note: "Office hours and debugging sessions for 100+ students on C, x86 assembly, memory, and caching.",
  },
];

export const education = {
  school: "University of Virginia",
  degree: "B.S. + M.S. Computer Science, Minor in Data Science",
  when: "Aug 2024 – May 2028 (expected)",
  certs: [
    "AWS Certified Data Engineer – Associate",
    "AWS AI Practitioner",
    "AWS Cloud Practitioner",
  ],
};
