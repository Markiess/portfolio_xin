"use strict";

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href, className) {
  const node = element("a", text, className);
  node.href = href;
  return node;
}

function photo(src, alt, className) {
  const img = element("img", null, className);
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  img.decoding = "async";
  return img;
}

function pageHeading(title, introduction) {
  const heading = element("header", null, "page-intro");
  const h1 = element("h1", title);
  h1.tabIndex = -1;
  heading.append(h1);
  if (introduction) heading.append(element("p", introduction, "lede"));
  return heading;
}

function entry(label, value) {
  const row = element("div", null, "entry");
  row.append(element("dt", label), element("dd", value || "To be added."));
  return row;
}

function aboutPage() {
  const page = element("article", null, "editorial");
  page.append(pageHeading("About Me", profile.introduction));
  const layout = element("div", null, "about-layout");
  const portrait = element("figure", null, "portrait");
  if (profile.portrait) {
    portrait.append(photo(profile.portrait, profile.portraitAlt));
    if (profile.portraitCaption) portrait.append(element("figcaption", profile.portraitCaption, "portrait-caption"));
  } else portrait.append(element("figcaption", "Studio portrait to follow", "lbl"));
  const notes = element("dl", null, "entries");
  const groups = [
    {
      label: "Studio practice",
      placeholder: "Artist statement, influences and design philosophy to follow.",
      fields: [["Artist statement", "statement"], ["Design philosophy", "philosophy"], ["Interests & inspiration", "interests"]]
    },
    {
      label: "Materials & techniques", placeholder: "Materials, techniques and studio skills to follow.",
      fields: [["Materials & techniques", "materials"], ["Skills & practice", "skills"]]
    },
    {
      label: "Background", placeholder: "Education, experience and exhibition history to follow.",
      fields: [["Education", "education"], ["Experience", "experience"], ["Exhibitions & awards", "exhibitions"]]
    }
  ];
  for (const group of groups) {
    const available = group.fields.filter(([, field]) => profile[field]);
    if (available.length) {
      for (const [label, field] of available) notes.append(entry(label, profile[field]));
    } else notes.append(entry(group.label, group.placeholder));
  }
  const cv = entry("Curriculum vitae", "CV to follow.");
  if (profile.cv) cv.lastChild.replaceChildren(link("View CV", profile.cv));
  notes.append(cv);
  layout.append(portrait, notes);
  page.append(layout);
  return page;
}

function contactPage() {
  const page = element("article", null, "editorial contact-page");
  page.append(pageHeading("Contact", profile.contactNote));
  const notes = element("dl", null, "entries");
  for (const contact of profile.contacts) {
    const row = entry(contact.label, contact.value);
    if (contact.href) row.lastChild.replaceChildren(link(contact.value || contact.label, contact.href));
    notes.append(row);
  }
  page.append(notes);
  return page;
}

function projectImage(project) {
  const work = works.find(item => item.id === project.workId);
  if (project.image) return photo(project.image, project.alt || "");
  if (work) return photo(work.image, work.alt);
  return null;
}

function projectsPage() {
  const page = element("article", null, "editorial");
  page.append(pageHeading("Projects"));
  for (const project of projects) {
    const row = link("", "#project/" + project.id, "project-row");
    const img = projectImage(project);
    if (img) row.append(img);
    const copy = element("div");
    copy.append(element("div", project.type + " / " + project.year, "lbl sub"), element("h2", project.title),
      element("p", project.description), element("span", "View project →", "project-link"));
    row.append(copy);
    page.append(row);
  }
  return page;
}

function projectPage(project) {
  const page = element("article", null, "editorial");
  page.append(pageHeading(project.title, project.description));
  const layout = element("div", null, "about-layout");
  const img = projectImage(project);
  if (img) { img.className = "project-photo"; layout.append(img); }
  const text = element("div");
  text.append(element("p", project.type + " / " + project.year, "lbl sub"));
  if (project.sample) text.append(element("p", "Illustrative project brief.", "credit"));
  const notes = element("dl", null, "entries");
  for (const [label, value] of project.sections) notes.append(entry(label, value));
  text.append(notes);
  layout.append(text);
  page.append(layout);
  return page;
}

function indexPage() {
  const page = element("article", null, "editorial catalog");
  page.append(pageHeading("Work index"));
  const list = element("ol");
  for (const work of works) {
    const item = element("li");
    const anchor = link("", "#work/" + work.id);
    anchor.append(element("span", String(work.year), "lbl"), element("span", work.title), element("span", work.category, "lbl"));
    item.append(anchor);
    list.append(item);
  }
  page.append(list);
  return page;
}
