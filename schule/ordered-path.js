import { element, link } from './dom.js';

function pageLabel([first, last]) {
  return first === last ? `S. ${first}` : `S. ${first}–${last}`;
}

export function referenceDetails(plan, pages) {
  const details = element('details', 'page-reference-settings');
  details.append(
    element('summary', '', 'Buchseiten zum Abgleich'),
    element('p', '', plan.pageNote),
  );
  if (pages) details.append(element('p', 'page-reference-value', pageLabel(pages)));
  const list = element('ul');
  for (const reference of plan.references) {
    const item = element('li');
    item.append(link(reference.url, '', reference.title));
    list.append(item);
  }
  details.append(list);
  return details;
}

function writingFocus(plan, topicHref) {
  const section = element('section', 'writing-focus');
  const grid = element('div', 'writing-focus-grid');
  const heading = element('h2', '', 'Geschichten schreiben');
  for (const group of plan.focus) {
    const card = element('div', 'writing-focus-card');
    const links = element('ul');
    for (const shortcut of group.links) {
      const chapter = plan.topics.find((topic) => topic.subtopics.some((subtopic) => subtopic.pages[0] === shortcut.page));
      const step = chapter.subtopics.find((subtopic) => subtopic.pages[0] === shortcut.page);
      const item = element('li');
      item.append(link(topicHref(chapter.id, step.id), 'writing-link', shortcut.label));
      links.append(item);
    }
    card.append(element('h3', '', group.title), links);
    grid.append(card);
  }
  section.append(heading, grid);
  return section;
}

export function orderedOverview(plan, topicHref, isPracticed) {
  const result = document.createDocumentFragment();
  if (plan.focus?.length) result.append(writingFocus(plan, topicHref));

  const heading = element('div', 'chapter-heading');
  const expand = element('button', 'secondary-button chapter-expand', 'Alle Themen anzeigen');
  expand.type = 'button';
  heading.append(element('h2', '', 'Lernkapitel'), expand);

  const chapters = element('ol', 'chapter-list');
  chapters.setAttribute('role', 'list');
  const panels = plan.topics.map((chapter, index) => {
    const chapterItem = element('li');
    chapterItem.style.setProperty('--milestone-index', String(index));
    const panel = element('details', 'chapter-panel');
    panel.open = index === 0;
    const summary = element('summary', 'chapter-summary');
    const marker = element('span', 'chapter-marker', String(index + 1));
    marker.setAttribute('aria-hidden', 'true');
    const copy = element('span', 'chapter-copy');
    copy.append(element('strong', '', chapter.title), element('span', '', chapter.summary));
    const chevron = element('span', 'chapter-chevron');
    chevron.setAttribute('aria-hidden', 'true');
    summary.append(marker, copy, chevron);

    const topics = element('ol', 'chapter-topics');
    topics.setAttribute('role', 'list');
    for (const step of chapter.subtopics) {
      const item = element('li');
      const entry = link(topicHref(chapter.id, step.id), 'chapter-topic');
      const caption = element('span');
      caption.append(element('span', '', step.title));
      if (isPracticed(chapter.id, step.id)) caption.append(element('span', 'milestone-status chapter-status', 'Geübt'));
      const arrow = element('span', 'chapter-arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      entry.append(caption, element('span', 'chapter-page', pageLabel(step.pages)), arrow);
      item.append(entry);
      topics.append(item);
    }
    panel.append(summary, topics, link(topicHref(chapter.id), 'chapter-link', 'Kapitel öffnen'));
    chapterItem.append(panel);
    chapters.append(chapterItem);
    return panel;
  });

  const refreshButton = () => {
    expand.textContent = panels.every((panel) => panel.open) ? 'Alle Themen einklappen' : 'Alle Themen anzeigen';
  };
  expand.addEventListener('click', () => {
    const open = panels.some((panel) => !panel.open);
    for (const panel of panels) panel.open = open;
    refreshButton();
  });
  for (const panel of panels) panel.addEventListener('toggle', refreshButton);

  result.append(heading, referenceDetails(plan), chapters);
  return result;
}
