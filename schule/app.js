import { subjects } from './subjects.js';
import { snowPaths } from './snowpaths.js';
import { element, link } from './dom.js';
import { startPractice, starterQuestion } from './practice.js';
import { orderedOverview, referenceDetails } from './ordered-path.js';

const schools = {
  grundschule: { name: 'Grundschule', grades: [1, 2, 3, 4] },
  gymnasium: { name: 'Gymnasium', grades: [5, 6, 7, 8, 9, 10, 11, 12, 13] },
};
const expandedSubjects = new Set(['mathematik', 'deutsch']);
const home = document.querySelector('#home-view');
const study = document.querySelector('#study-view');
const studyTitle = study.querySelector('#study-title');
const studyContent = study.querySelector('#study-content');
const cardTemplate = document.querySelector('#subject-template');
const tabs = [...document.querySelectorAll('.school-tab')];
const curriculumCache = new Map();
const completedRounds = new Set();
let currentSchool = 'grundschule';
let renderVersion = 0;

const path = (...parts) => `#lernen/${parts.join('/')}`;
const hasCurriculum = (school, subject) => school === 'grundschule' && expandedSubjects.has(subject.id);

function selectSchool(school) {
  currentSchool = school;
  for (const tab of tabs) {
    const selected = tab.id === `tab-${school}`;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectSchool(tab.id.replace('tab-', '')));
  tab.addEventListener('keydown', (event) => {
    const nextIndex = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (!Number.isInteger(nextIndex)) return;
    event.preventDefault();
    tabs[nextIndex].click();
    tabs[nextIndex].focus();
  });
});

for (const [school, items] of Object.entries(subjects)) {
  const grid = document.getElementById(`${school}-grid`);
  for (const subject of items) {
    const card = cardTemplate.content.cloneNode(true);
    const anchor = card.querySelector('.subject-card');
    const title = card.querySelector('.card-title');
    const summary = card.querySelector('.card-summary');
    title.id = `${school}-${subject.id}-title`;
    summary.id = `${school}-${subject.id}-summary`;
    title.textContent = subject.title;
    summary.textContent = subject.summary;
    anchor.href = path(school, subject.id);
    anchor.setAttribute('aria-labelledby', title.id);
    anchor.setAttribute('aria-describedby', summary.id);
    anchor.dataset.color = subject.color;
    card.querySelector('.card-symbol').textContent = subject.symbol;
    grid.append(card);
  }
}

document.querySelectorAll('[data-quiz]').forEach((button) => {
  button.addEventListener('click', () => {
    const href = `#mini-quiz/${currentSchool}`;
    if (location.hash === href) renderRoute();
    else location.hash = href;
  });
});

document.querySelector('#back-to-top').addEventListener('click', (event) => {
  if (study.hidden) return;
  event.preventDefault();
  window.scrollTo(0, 0);
  studyTitle.focus({ preventScroll: true });
});

function showHome() {
  const cameFromStudy = !study.hidden;
  home.hidden = false;
  study.hidden = true;
  studyContent.replaceChildren();
  if (location.hash === '#faecher') {
    const target = document.querySelector('#faecher');
    target.focus({ preventScroll: true });
    target.scrollIntoView();
  } else if (cameFromStudy) {
    window.scrollTo(0, 0);
    document.querySelector('.wordmark').focus({ preventScroll: true });
  }
}

function showStudy({ title, label, symbol, color, crumbs = [], focus = true }) {
  const trail = study.querySelector('.study-nav ol');
  const items = [['Fächer', '#faecher'], ...crumbs].map(([name, href]) => {
    const item = element('li');
    item.append(link(href, '', name));
    return item;
  });
  const current = element('li', '', title);
  current.setAttribute('aria-current', 'page');
  trail.replaceChildren(...items, current);
  studyTitle.textContent = title;
  study.querySelector('.study-icon').textContent = symbol;
  study.querySelector('.study-label').textContent = label;
  study.dataset.color = color;
  home.hidden = true;
  study.hidden = false;
  studyContent.replaceChildren();
  window.scrollTo(0, 0);
  if (focus) studyTitle.focus({ preventScroll: true });
}

function showUnavailable(crumbs = []) {
  showStudy({ title: 'Lernpfad nicht gefunden', label: 'SnowPath', symbol: '❄', color: 'blue', crumbs });
  studyContent.append(link('#faecher', 'primary-button', 'Zurück zu den Fächern'));
}

function showGradePicker(school, subject) {
  showStudy({ title: subject.title, label: schools[school].name, symbol: subject.symbol, color: subject.color });
  const title = element('h2', 'study-section-title', 'Welche Klasse besuchst du?');
  const grades = element('ul', 'grade-grid');
  for (const grade of schools[school].grades) {
    const item = element('li');
    const option = link(path(school, subject.id, grade), 'grade-option');
    option.append(element('span', 'grade-number', String(grade)), element('span', '', `Klasse ${grade}`));
    option.firstElementChild.setAttribute('aria-hidden', 'true');
    item.append(option);
    grades.append(item);
  }
  studyContent.append(title, grades);
}

function milestoneList(entries) {
  const list = element('ol', 'snow-milestones');
  list.setAttribute('role', 'list');
  list.setAttribute('aria-label', 'Meilensteine');
  entries.forEach(({ title, summary, href, practiced }, index) => {
    const item = element('li', 'snow-milestone');
    item.style.setProperty('--milestone-index', String(index));
    const marker = element('span', 'milestone-marker', practiced ? '✓' : String(index + 1));
    marker.setAttribute('aria-hidden', 'true');
    const card = href ? link(href, 'milestone-card') : element('div', 'milestone-card');
    const copy = element('span', 'milestone-copy');
    copy.append(element('strong', 'milestone-title', title));
    if (summary) copy.append(element('span', 'milestone-summary', summary));
    if (practiced) copy.append(element('span', 'milestone-status', 'Geübt'));
    card.append(copy);
    if (href) {
      const arrow = element('span', 'milestone-arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      card.append(arrow);
    }
    item.append(marker, card);
    list.append(item);
  });
  return list;
}

function showSnowPath(school, subject, grade, entries) {
  const subjectHref = path(school, subject.id);
  showStudy({
    title: `${subject.title} · Klasse ${grade}`,
    label: '❄ SnowPath',
    symbol: subject.symbol,
    color: subject.color,
    crumbs: [[subject.title, subjectHref]],
  });
  const heading = element('h2', 'study-section-title', 'Deine Meilensteine');
  studyContent.append(heading, milestoneList(entries), element('p', 'study-note', 'Die Themen und ihre Reihenfolge können je nach Schule variieren.'));
}

function loadCurriculum(school, subject, grade) {
  const key = `${school}/${subject.id}/klasse-${grade}`;
  if (!curriculumCache.has(key)) {
    const request = fetch(new URL(`./data/${key}.json`, import.meta.url))
      .then((response) => {
        if (!response.ok) throw new Error('Lernpfad konnte nicht geladen werden');
        return response.json();
      })
      .then((curriculum) => {
        if (curriculum.school !== school || curriculum.subject !== subject.id || curriculum.grade !== grade || !Array.isArray(curriculum.topics)) {
          throw new Error('Ungültige Lernpfad-Daten');
        }
        return curriculum;
      })
      .catch((error) => {
        curriculumCache.delete(key);
        throw error;
      });
    curriculumCache.set(key, request);
  }
  return curriculumCache.get(key);
}

function showSources(sources) {
  const details = element('details', 'curriculum-sources');
  const list = element('ul');
  for (const source of sources) {
    const item = element('li');
    item.append(link(source.url, '', source.title));
    list.append(item);
  }
  details.append(element('summary', '', 'Lehrplan-Quellen'), list);
  studyContent.append(details);
}

function showPracticeLink(text, href, questionCount) {
  const action = element('div', 'study-action');
  const count = Math.min(questionCount, 10);
  const note = `${count} Fragen pro Runde. Du kannst beliebig weiterüben.`;
  action.append(link(href, 'primary-button', text), element('p', 'study-note', note));
  studyContent.append(action);
}

function showCurriculum(curriculum, school, subject, grade, trail) {
  const base = [school, subject.id, grade];
  const subjectCrumbs = [[subject.title, path(school, subject.id)], [`Klasse ${grade}`, path(...base)]];
  const context = { symbol: subject.symbol, color: subject.color, label: `${subject.title} · Klasse ${grade}` };
  const plan = curriculum.orderedPath;

  if (plan && !trail.length) {
    showStudy({ ...context, title: context.label, label: '❄ SnowPath', crumbs: subjectCrumbs.slice(0, 1) });
    const topicHref = (...parts) => path(...base, 'themen', ...parts);
    studyContent.append(
      orderedOverview(plan, topicHref, (topic, step) => completedRounds.has(topicHref(topic, step, 'quiz'))),
      link(path(...base, 'freies-ueben'), 'secondary-button', 'Freies Üben'),
    );
    return;
  }

  if (!trail.length || (plan && trail.length === 1 && trail[0] === 'freies-ueben')) {
    const entries = curriculum.topics.map((topic) => ({
      ...topic,
      href: path(...base, topic.id),
      practiced: completedRounds.has(path(...base, topic.id, 'quiz')) || topic.subtopics.some((subtopic) =>
        completedRounds.has(path(...base, topic.id, subtopic.id, 'quiz'))),
    }));
    showSnowPath(school, subject, grade, entries);
    showSources(curriculum.sources);
    return;
  }

  if (plan && trail[0] === 'themen') {
    showTopicPath(plan.topics, [...base, 'themen'], subjectCrumbs, context, trail.slice(1), plan);
  } else {
    showTopicPath(curriculum.topics, base, subjectCrumbs, context, trail);
  }
}

function showTopicPath(topics, base, subjectCrumbs, context, trail, plan) {
  const [topicId, subtopicId, action] = trail;
  const topic = topics.find((item) => item.id === topicId);
  const subtopic = topic?.subtopics.find((item) => item.id === subtopicId);
  const quiz = subtopicId === 'quiz' || action === 'quiz';
  const valid = topic && trail.length <= 3 && (!subtopicId || subtopic || subtopicId === 'quiz')
    && (!action || (subtopic && action === 'quiz'));
  if (!valid) {
    showUnavailable(subjectCrumbs);
    return;
  }

  const topicCrumbs = [...subjectCrumbs, [topic.title, path(...base, topic.id)]];
  const subtopicPath = subtopic ? [...base, topic.id, subtopic.id] : [...base, topic.id];
  if (quiz) {
    const crumbs = subtopic ? [...topicCrumbs, [subtopic.title, path(...subtopicPath)]] : topicCrumbs;
    showStudy({ ...context, title: 'Quiz', crumbs });
    const key = path(...subtopicPath, 'quiz');
    const pool = subtopic ? subtopic.questions : topic.subtopics.flatMap((item) => item.questions);
    startPractice(studyContent, pool, { key, onRoundEnd: () => completedRounds.add(key) });
    return;
  }
  if (subtopic) {
    showStudy({ ...context, title: subtopic.title, crumbs: topicCrumbs });
    const lesson = element('div', 'study-example');
    lesson.append(
      element('p', '', subtopic.summary),
      element('h2', '', 'Beispiel'),
      element('p', '', subtopic.example),
    );
    studyContent.append(lesson);
    if (subtopic.writingPrompt) {
      const writing = element('section', 'writing-task');
      writing.append(element('h2', '', 'Schreibaufgabe'), element('p', '', subtopic.writingPrompt));
      studyContent.append(writing);
    }
    showPracticeLink('Quiz starten', path(...subtopicPath, 'quiz'), subtopic.questions.length);
    if (plan && subtopic.pages) studyContent.append(referenceDetails(plan, subtopic.pages));
    return;
  }

  showStudy({ ...context, title: topic.title, crumbs: subjectCrumbs });
  const entries = topic.subtopics.map((item) => ({
    ...item,
    href: path(...base, topic.id, item.id),
    practiced: completedRounds.has(path(...base, topic.id, item.id, 'quiz')),
  }));
  studyContent.append(element('p', 'study-intro', topic.summary), element('h2', 'study-section-title', 'Wähle ein Unterthema'), milestoneList(entries));
  const questionCount = topic.subtopics.reduce((count, item) => count + item.questions.length, 0);
  showPracticeLink(plan ? 'Ganzes Kapitel üben' : 'Ganzes Thema üben', path(...base, topic.id, 'quiz'), questionCount);
}

function showStarter(school, subject, grade, trail) {
  const base = [school, subject.id, grade];
  if (!trail.length) {
    const entries = snowPaths[school][subject.id][grade].map((title) => ({ title }));
    showSnowPath(school, subject, grade, entries);
    studyContent.append(link(path(...base, 'uebung'), 'secondary-button', 'Mini-Übung zum Fach'));
    return;
  }
  const crumbs = [[subject.title, path(school, subject.id)], [`Klasse ${grade}`, path(...base)]];
  if (trail.length !== 1 || trail[0] !== 'uebung') {
    showUnavailable(crumbs);
    return;
  }
  showStudy({ title: 'Mini-Übung', label: subject.title, symbol: subject.symbol, color: subject.color, crumbs });
  const example = element('div', 'study-example');
  example.append(element('p', '', subject.fact), element('h2', '', 'Probier’s aus!'), element('p', '', subject.activity));
  const exercise = element('div');
  studyContent.append(example, exercise);
  startPractice(exercise, [starterQuestion(subject)], { key: `${school}/${subject.id}/starter`, mode: 'single' });
}

async function renderRoute() {
  const version = ++renderVersion;
  const [section, school, subjectId, gradeNumber, ...trail] = location.hash.slice(1).split('/');
  if (section !== 'lernen' && section !== 'mini-quiz') {
    showHome();
    return;
  }
  if (!Object.hasOwn(schools, school)) {
    showUnavailable();
    return;
  }
  selectSchool(school);
  if (section === 'mini-quiz') {
    showStudy({ title: 'Mini-Quiz', label: schools[school].name, symbol: '✦', color: 'yellow' });
    startPractice(studyContent, subjects[school].map(starterQuestion), { key: `mixed/${school}`, mode: 'mixed' });
    return;
  }

  const subject = subjects[school].find((item) => item.id === subjectId);
  if (!subject) {
    showUnavailable();
    return;
  }
  if (gradeNumber === undefined) {
    showGradePicker(school, subject);
    return;
  }
  const grade = Number(gradeNumber);
  const crumbs = [[subject.title, path(school, subject.id)]];
  if (!schools[school].grades.includes(grade) || String(grade) !== gradeNumber) {
    showUnavailable(crumbs);
    return;
  }
  if (!hasCurriculum(school, subject)) {
    showStarter(school, subject, grade, trail);
    return;
  }
  const key = `${school}/${subject.id}/klasse-${grade}`;
  if (!curriculumCache.has(key) || study.hidden) {
    showStudy({ title: `Klasse ${grade}`, label: subject.title, symbol: subject.symbol, color: subject.color, crumbs, focus: false });
    const loading = element('p', 'study-note', 'Dein Lernpfad wird geladen …');
    loading.setAttribute('role', 'status');
    studyContent.append(loading);
  }
  try {
    const curriculum = await loadCurriculum(school, subject, grade);
    if (version === renderVersion) showCurriculum(curriculum, school, subject, grade, trail);
  } catch (error) {
    if (version !== renderVersion) return;
    showStudy({ title: 'Lernpfad konnte nicht geladen werden', label: subject.title, symbol: subject.symbol, color: subject.color, crumbs });
    const retry = element('button', 'secondary-button', 'Noch einmal versuchen');
    retry.type = 'button';
    retry.addEventListener('click', renderRoute);
    studyContent.append(retry);
  }
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
