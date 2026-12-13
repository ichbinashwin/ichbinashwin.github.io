'use strict';

(() => {
  const icons = {
    book: '<path d="M12 5v16M3 4h4a5 5 0 0 1 5 2 5 5 0 0 1 5-2h4v15h-4a5 5 0 0 0-5 2 5 5 0 0 0-5-2H3V4Z"/>',
    paw: '<ellipse cx="6" cy="9.5" rx="2" ry="2.8"/><ellipse cx="10" cy="5.5" rx="2" ry="2.8"/><ellipse cx="15" cy="6" rx="2" ry="2.8"/><ellipse cx="19" cy="10" rx="2" ry="2.8"/><path d="M5 17.5c0-1.5 4-5.5 7-5.5s7 4 7 5.5c0 2.3-2.2 3-4 2.5a8 8 0 0 0-6 0c-1.8.5-4-.2-4-2.5Z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>',
    keyboard: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M8 16h8"/>',
    gamepad: '<path d="M6.6 7h10.8a4 4 0 0 1 3.9 3.2l1 5a2.4 2.4 0 0 1-4 2.2l-2.7-2.5H8.4l-2.7 2.5a2.4 2.4 0 0 1-4-2.2l1-5A4 4 0 0 1 6.6 7Z"/><path d="M7.5 9.7v4M5.5 11.7h4M15.5 11h.01M18 13h.01"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
    chart: '<path d="M3 3v18h18M7 16v-3M12 16V9M17 16V6"/>',
    bulb: '<path d="M9 18h6M10 21h4M8.2 13.5a6 6 0 1 1 7.6 0A2.5 2.5 0 0 0 15 15H9a2.5 2.5 0 0 0-.8-1.5Z"/>',
    flame: '<path d="M12 22c-4.4 0-7-2.9-7-6.5 0-2.6 1.5-4.7 3.5-6.5 0 1.6.8 2.7 1.8 3.1C10 7.6 12.7 6 13 2c4 3 6 7.6 6 12.8 0 4.2-2.7 7.2-7 7.2Z"/><path d="M10 20c-.8-1.8.1-3.2 2-5 1.8 1.8 2.6 3.2 2 5"/>',
    bolt: '<path d="m13.3 2-9 12h7L10.7 22l9-12h-7l.6-8Z"/>',
    mute: '<path d="M11 5 6 9H3v6h3l5 4V5ZM16 9l5 6m0-6-5 6"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
    sparkles: '<path d="M10 2 8 8l-6 2 6 2 2 6 2-6 6-2-6-2-2-6Zm8 13v6m-3-3h6M19 2v4m-2-2h4"/>',
    play: '<path d="M8 5v14l11-7L8 5Z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    hand: '<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1.7a6 6 0 0 1-4.7-2.3l-3.2-4a1.7 1.7 0 0 1 2.6-2.1L8 15"/>',
    restart: '<path d="M3 12a9 9 0 1 1 2.6 6.4M3 5v7h7"/>',
    gauge: '<path d="M4.9 18a9 9 0 1 1 14.2 0H4.9ZM12 14l4-4M7 13h.01M12 8h.01M17 13h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 1M9 2h6m4 3 1.5 1.5"/>',
    trophy: '<path d="M8 21h8m-4-4v4M7 3h10v8a5 5 0 0 1-10 0V3Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    error: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5m0 3h.01"/>',
    expand: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
    shrink: '<path d="M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6"/>',
    previous: '<path d="m14 5-7 7 7 7"/>',
    next: '<path d="m10 5 7 7-7 7"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2"/>',
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  const glyph = name => `<i>${icon(name)}</i>`;
  document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });

  const courses = {
    en: [
      { title: 'Meet F & J', track: 'Home row', hint: 'F · J · Space', text: 'fff jjj fjf jfj ffj jjf' },
      { title: 'Left-hand crew', track: 'Home row', hint: 'A · S · D · F', text: 'asdf fdsa sad dad add fad ads' },
      { title: 'Right-hand crew', track: 'Home row', hint: 'J · K · L · ;', text: 'jkl; ;lkj jk jl kl j; l; jkl;' },
      { title: 'Home row words', track: 'Home row', hint: 'A through ;', text: 'a sad lad; a flask; a dad asks' },
      { title: 'Reach up', track: 'Top row', hint: 'Q through P', text: 'qwer tyui op qwop quiet type power' },
      { title: 'Meet C', track: 'Bottom row', hint: 'C · D · Space', text: 'c c c dcd cdc cdc cdd' },
      { title: 'Reach down', track: 'Bottom row', hint: 'Z through M', text: 'zxcv bnm mix buzz zoom calm move' },
      { title: 'Tiny sentences', track: 'Mixed rows', hint: 'Letters · , · .', text: 'mix, match, and make a map.' },
      { title: 'Number trail', track: 'Number row', hint: '1 through 0', text: '12345 67890 24680 13579 2026' },
      { title: 'Space cadet', track: 'Mixed rows', hint: 'Letters · Numbers', text: '3, 2, 1, blast off. we can fly.' },
    ],
    de: [
      { title: 'F und J', track: 'Home row', hint: 'F · J · Space', text: 'fff jjj fjf jfj ffj jjf' },
      { title: 'Die linke Hand', track: 'Home row', hint: 'A · S · D · F', text: 'asdf fdsa das da fass das' },
      { title: 'Die rechte Hand', track: 'Home row', hint: 'J · K · L · Ö', text: 'jklö ölkj jö kö lö jklö' },
      { title: 'Erste Wörter', track: 'Home row', hint: 'A through Ö', text: 'das glas lag da falk sah das' },
      { title: 'Nach oben', track: 'Top row', hint: 'Q through Ü', text: 'qwertz uiop ü tür ruft' },
      { title: 'Die Taste C', track: 'Bottom row', hint: 'C · D · Space', text: 'c c c dcd cdc cdc cdd' },
      { title: 'Nach unten', track: 'Bottom row', hint: 'Y through M', text: 'yxcv bnm mix möwe bunt mond' },
      { title: 'Umlaute und ß', track: 'Mixed rows', hint: 'Ä · Ö · Ü · ß', text: 'bär, löwe, füße und spaß.' },
      { title: 'Zahlenpfad', track: 'Number row', hint: '1 through 0', text: '12345 67890 24680 13579 2026' },
      { title: 'Ab ins All', track: 'Mixed rows', hint: 'Letters · Numbers', text: '3, 2, 1, los. wir fliegen zum mond.' },
    ],
    es: [
      { title: 'F y J', track: 'Home row', hint: 'F · J · Space', text: 'fff jjj fjf jfj ffj jjf' },
      { title: 'La mano izquierda', track: 'Home row', hint: 'A · S · D · F', text: 'asdf fdsa das da dada fasa' },
      { title: 'La mano derecha', track: 'Home row', hint: 'J · K · L · Ñ', text: 'jklñ ñlkj jñ kñ lñ jklñ' },
      { title: 'Primeras palabras', track: 'Home row', hint: 'A through Ñ', text: 'sal gas hada falda haga' },
      { title: 'Fila superior', track: 'Top row', hint: 'Q through P', text: 'qwer tyui op tipo quiero equipo' },
      { title: 'La tecla C', track: 'Bottom row', hint: 'C · D · Space', text: 'c c c dcd cdc cdc cdd' },
      { title: 'Fila inferior', track: 'Bottom row', hint: 'Z through M', text: 'zxcv bnm boca, mano, zumo' },
      { title: 'La letra Ñ', track: 'Mixed rows', hint: 'Ñ · N', text: 'una niña sueña con una piña.' },
      { title: 'Ruta de números', track: 'Number row', hint: '1 through 0', text: '12345 67890 24680 13579 2026' },
      { title: 'Al espacio', track: 'Mixed rows', hint: 'Letters · Numbers', text: '3, 2, 1, vuela la nave.' },
    ],
  };
  const library = window.typingLibrary;
  for (const [locale, drills] of Object.entries(library.drills)) courses[locale].push(...drills);
  const paragraphId = 'paragraph';
  const trackColors = { 'Home row': 'violet', 'Top row': 'blue', 'Bottom row': 'green', 'Mixed rows': 'amber', 'Number row': 'blue' };
  const el = id => document.getElementById(id);
  const focusPractice = () => el('prompt').focus({ preventScroll: true });
  const isFocusMode = () => document.body.classList.contains('practice-focus');
  let practiceFullscreen = false;

  function showFocusMode(active) {
    document.body.classList.toggle('practice-focus', active);
    const button = el('focus-mode');
    button.setAttribute('aria-pressed', String(active));
    button.title = active ? 'Exit focused practice (Esc)' : 'Expand the practice area';
    button.innerHTML = `${glyph(active ? 'shrink' : 'expand')}<span>${active ? 'Exit focus' : 'Full screen'}</span>`;
  }

  async function expandPractice() {
    if (document.body.dataset.view !== 'practice') navigate('practice');
    showFocusMode(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    focusPractice();
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        if (!isFocusMode() && document.fullscreenElement === document.documentElement) {
          await document.exitFullscreen();
        }
      }
    } catch {
      // The expanded layout also works when the browser declines fullscreen.
    }
  }

  function restorePractice(returnFocus = true) {
    showFocusMode(false);
    if (returnFocus) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      el('focus-mode').focus({ preventScroll: true });
    }
    if (document.fullscreenElement === document.documentElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  document.addEventListener('fullscreenchange', () => {
    const wasFullscreen = practiceFullscreen;
    practiceFullscreen = isFocusMode() && document.fullscreenElement === document.documentElement;
    if (wasFullscreen && !document.fullscreenElement && isFocusMode()) restorePractice();
  });
  el('focus-mode').addEventListener('click', () => isFocusMode() ? restorePractice() : expandPractice());
  const pad = number => String(number).padStart(2, '0');
  const time = ms => {
    const seconds = Math.floor(ms / 1000);
    return `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
  };
  const percent = (correct, attempts) => attempts ? Math.round(correct * 100 / attempts) : 0;
  const wpm = (correct, ms) => correct >= 5 && ms >= 1000 ? Math.round(correct * 12_000 / ms) : null;
  const localDay = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  // Keep earlier progress available after the learner explicitly turns saving on.
  const storageKey = 'typequest-v1';
  const savingKey = 'shragavi-typing-save-v1';
  const newProfile = (language = 'en') => ({ version: 2, language, courses: {} });
  const newRun = () => ({ index: 0, attempts: 0, combo: 0, ms: 0 });
  const cleanData = () => ({
    lesson: 0, runs: {}, finished: {}, history: [], keys: {}, days: {},
    total: { attempts: 0, correct: 0, ms: 0, bestCombo: 0, bestSpeed: 0, xp: 0 },
  });

  function readSavingChoice() {
    try { return localStorage.getItem(savingKey); } catch { return null; }
  }

  function readProfile() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      if (stored?.version === 2 && Object.hasOwn(courses, stored.language) && stored.courses) return stored;
    } catch { /* Storage can be unavailable in private or restricted contexts. */ }
    return null;
  }
  const initialSavingChoice = readSavingChoice();
  let savingProgress = initialSavingChoice === 'on';
  let saveFailed = false;
  let profile = (savingProgress && readProfile()) || newProfile();
  let language = profile.language;
  let lessons = courses[language];
  let data = profile.courses[language] ||= cleanData();

  function showPrivacyState(message = '') {
    el('saving-state').textContent = savingProgress
      ? 'Saving is on. You can turn it off here at any time.'
      : 'Saving is off. All lessons and reports work without it. Progress clears when you reload or close this tab.';
    el('progress-storage-summary').textContent = saveFailed ? 'The latest progress could not be saved.'
      : savingProgress ? 'Progress is saved in this browser.' : 'Progress stays in this tab.';
    el('save-progress-option').hidden = savingProgress;
    el('delete-progress').textContent = savingProgress ? 'Turn off saving and delete progress' : 'Delete progress';
    el('privacy-status').textContent = message;
  }

  function save() {
    if (!savingProgress || readSavingChoice() !== 'on') return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(profile));
      if (saveFailed) {
        saveFailed = false;
        showPrivacyState('Progress saving resumed.');
      }
    } catch {
      if (!saveFailed) {
        saveFailed = true;
        showPrivacyState('Your browser couldn’t save the latest progress. You can keep practicing in this tab.');
      }
    }
  }
  // Start a new active-time interval after an idle gap or a pause in practice.
  const activeWindow = 5_000;
  let lastInput = 0;
  let demoTimer = 0;
  let demonstrating = false;
  let wrong = false;
  let showAll = false;
  let audio;
  let soundOn = false;
  let characterNodes = [];
  let promptParts = [];
  const lessonFor = index => index === paragraphId ? data.paragraph : lessons[index];
  let lesson = lessonFor(data.lesson) ?? lessons[0];
  let run = data.runs[data.lesson] ||= newRun();
  const expectedKey = (index = run.index) => lesson.text[index]?.toLowerCase() ?? '';

  const reports = window.typingProgress;
  const dashboard = reports.createDashboard(weekStart => {
    profile.weekStart = weekStart;
    save();
  });
  const teaching = window.typingKeyboard;
  const fingerFor = key => teaching.fingerFor(key, language);
  const supported = key => teaching.supported(key, language);
  const scene = teaching.create(el('keyboard'), el('finger-guide'), el('finger-flight'), (key, keyboardActivation) => {
    enterKey(key);
    const next = keyboardActivation && el('keyboard').querySelector('.keycap.target');
    if (next) next.focus({ preventScroll: true });
    else focusPractice();
  });

  function showTarget(key) {
    el('target-key').textContent = key ? teaching.label(key) : '✓';
    const finger = fingerFor(key);
    el('target-finger').textContent = key ? `${teaching.fingerNames[finger]} types` : 'Lesson complete';
    el('stage').style.setProperty('--finger-color', teaching.fingerColors[finger] ?? '#d2f2e5');
    el('stage').style.setProperty('--finger-edge', teaching.fingerEdges[finger] ?? '#478b75');
    scene.target(key);
  }
  function feedback(message, type = 'keyboard') {
    el('feedback').replaceChildren();
    el('feedback').insertAdjacentHTML('beforeend', glyph(type));
    el('feedback').append(document.createTextNode(message));
  }
  function drawPrompt() {
    characterNodes = [];
    const samples = lesson.parts ?? [lesson.text];
    promptParts = samples.map((sentence, index) => {
      const text = index < samples.length - 1 ? sentence + ' ' : sentence;
      const start = characterNodes.length;
      const part = document.createElement('div');
      part.className = 'prompt-part';
      let word = document.createElement('span');
      word.className = 'word';
      for (const key of text) {
        const character = document.createElement('span');
        character.className = key === ' ' ? 'character space' : 'character';
        character.textContent = key;
        character.setAttribute('aria-hidden', 'true');
        word.append(character);
        characterNodes.push(character);
        if (key === ' ') {
          part.append(word);
          word = document.createElement('span');
          word.className = 'word';
        }
      }
      if (word.childElementCount) part.append(word);
      return { text, start, part };
    });
    el('prompt').replaceChildren(...promptParts.map(item => item.part));
    el('prompt').lang = language;
    el('prompt').classList.toggle('paragraph-prompt', promptParts.length > 1);
    el('sentence-step').hidden = promptParts.length === 1;
    markPrompt();
  }
  function markPrompt(demoIndex = -1) {
    const index = demoIndex >= 0 ? demoIndex : run.index;
    const active = promptParts.findLastIndex(item => item.start <= index);
    promptParts.forEach((item, position) => { item.part.hidden = position !== active; });
    if (active >= 0) el('prompt').setAttribute('aria-label', promptParts[active].text);
    if (promptParts.length > 1) el('sentence-step').textContent = `Sentence ${active + 1} of ${promptParts.length}`;
    characterNodes.forEach((character, position) => {
      character.classList.toggle('correct', position < run.index);
      character.classList.toggle('current', position === index);
      character.classList.toggle('incorrect', wrong && position === index && demoIndex < 0);
    });
  }

  function consecutiveDays() {
    const date = new Date();
    if (!data.days[localDay(date)]) date.setDate(date.getDate() - 1);
    let days = 0;
    while (data.days[localDay(date)]) {
      days++;
      date.setDate(date.getDate() - 1);
    }
    return days;
  }
  function activeMilliseconds(now) {
    if (!lastInput || run.index === lesson.text.length) return run.ms;
    return run.ms + Math.min(Math.max(0, now - lastInput), activeWindow);
  }
  function renderMetrics(now = performance.now()) {
    const displayedMs = activeMilliseconds(now);
    const speed = wpm(run.index, displayedMs);
    const ratio = percent(run.index, lesson.text.length);
    el('speed').textContent = speed ?? '—';
    el('speed').title = 'Correct characters divided by five, per minute of typing';
    el('accuracy').textContent = run.attempts ? `${percent(run.index, run.attempts)}%` : '—';
    el('combo').textContent = run.combo;
    el('active-time').textContent = time(displayedMs);
    el('percent').textContent = `${ratio}%`;
    el('lesson-progress').value = ratio;
    el('character-count').textContent = `${run.index} / ${lesson.text.length} keys`;
    const days = consecutiveDays();
    el('days').textContent = `${days} ${days === 1 ? 'day' : 'days'}`;
    el('xp').textContent = `${data.total.xp} XP`;
  }
  function renderLessons() {
    const completed = lessons.filter((_, index) => data.finished[index]).length;
    el('lesson-count').textContent = `${completed} of ${lessons.length} complete`;
    el('lesson-list').replaceChildren(...lessons.map((item, index) => {
      const button = document.createElement('button');
      const done = Boolean(data.finished[index]);
      button.type = 'button';
      button.lang = language;
      button.className = `lesson-card ${trackColors[item.track]}`;
      button.setAttribute('aria-pressed', index === data.lesson);
      button.setAttribute('aria-label', `${index + 1}. ${item.title}, ${item.hint}${done ? ', complete' : ''}`);
      button.innerHTML = `<span>${pad(index + 1)}</span><span><strong>${item.title.replaceAll('&', '&amp;')}</strong><small>${item.hint}</small></span>${done ? glyph('check') : ''}`;
      button.addEventListener('click', () => selectLesson(index, true));
      return button;
    }));
  }
  function renderReport() {
    const { total, history, keys, days } = data;
    const totals = [
      ['gauge', 'violet', 'Best speed', total.bestSpeed ? `${total.bestSpeed} WPM` : '—'],
      ['target', 'green', 'Overall accuracy', total.attempts ? `${percent(total.correct, total.attempts)}%` : '—'],
      ['timer', 'blue', 'Practice time', time(total.ms)],
      ['flame', 'amber', 'Best key streak', total.bestCombo],
      ['keyboard', 'violet', 'Correct keys', total.correct],
      ['error', 'amber', 'Missed keys', total.attempts - total.correct],
      ['calendar', 'blue', 'Practice days', Object.keys(days).length],
      ['trophy', 'green', 'Completed runs', Object.values(data.finished).reduce((sum, count) => sum + count, 0)],
    ];
    const card = ([name, color, title, value]) => `<div class="panel total ${color}"><span class="metric-line">${glyph(name)} ${title}</span><strong>${value}</strong></div>`;
    el('totals').innerHTML = totals.map(card).join('');
    const empty = (name, message) => `<div class="empty-report">${glyph(name)}<span>${message}</span></div>`;
    const visibleRuns = history.slice(-10);
    const max = Math.max(1, ...visibleRuns.map(entry => entry.speed ?? 0));
    const chart = el('speed-chart');
    if (visibleRuns.length) {
      chart.replaceChildren(...visibleRuns.map((entry, index) => {
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        const name = entry.title ?? lessons[entry.lesson]?.title ?? 'Paragraph practice';
        const speed = entry.speed;
        const label = `${name}, ${speed === null ? 'speed unavailable' : `${speed} WPM`}`;
        bar.title = label;
        bar.setAttribute('role', 'img');
        bar.setAttribute('aria-label', label);
        const value = document.createElement('strong');
        const height = document.createElement('span');
        const number = document.createElement('small');
        value.textContent = speed ?? '—';
        height.style.height = `${speed === null ? 0 : Math.max(3, Math.round(speed * 88 / max))}px`;
        number.textContent = index + 1;
        bar.append(value, height, number);
        return bar;
      }));
    } else {
      chart.innerHTML = empty('chart', 'Finish a lesson to start your speed chart.');
    }
    const observed = Object.entries(keys).filter(([key, tally]) => supported(key) && tally.attempts)
      .sort((a, b) => a[1].correct / a[1].attempts - b[1].correct / b[1].attempts || b[1].attempts - a[1].attempts);
    el('observed-keys').textContent = `${observed.length} ${observed.length === 1 ? 'key' : 'keys'}`;
    const report = el('key-detail');
    if (!observed.length) {
      report.innerHTML = empty('target', 'Start typing to see how you do on each key.');
      return;
    }
    const list = document.createElement('ul');
    list.className = 'key-report';
    for (const [key, tally] of showAll ? observed : observed.slice(0, 6)) {
      const row = document.createElement('li');
      const kbd = document.createElement('kbd');
      const bar = document.createElement('progress');
      const value = document.createElement('strong');
      const ratio = percent(tally.correct, tally.attempts);
      kbd.textContent = teaching.label(key);
      bar.value = ratio;
      bar.max = 100;
      bar.setAttribute('aria-label', `${kbd.textContent} accuracy, ${tally.correct} of ${tally.attempts} correct`);
      value.textContent = `${ratio}%`;
      row.append(kbd, bar, value);
      list.append(row);
    }
    report.replaceChildren(list);
    if (observed.length > 6) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'show-keys';
      toggle.setAttribute('aria-expanded', showAll);
      toggle.textContent = showAll ? 'Show fewer keys' : `Show all ${observed.length} keys`;
      toggle.addEventListener('click', () => {
        showAll = !showAll;
        renderReport();
        report.querySelector('.show-keys').focus({ preventScroll: true });
      });
      report.append(toggle);
    }
  }

  function displayCompletion() {
    const finished = run.index === lesson.text.length;
    el('completion').hidden = !finished;
    el('demo').disabled = finished;
    if (!finished) return;
    el('completion-detail').textContent = `${percent(run.index, run.attempts)}% accuracy · ${run.xp ?? 0} XP earned`;
    el('continue').textContent = data.lesson === paragraphId ? 'New paragraph'
      : data.lesson === lessons.length - 1 ? 'View my progress' : 'Next lesson';
  }
  function selectLesson(index, jump = false) {
    stopDemo();
    lastInput = 0;
    wrong = false;
    lesson = lessonFor(index);
    if (!lesson) {
      index = 0;
      lesson = lessons[index];
    }
    const paragraph = index === paragraphId;
    data.lesson = index;
    run = data.runs[index] ||= newRun();
    scene.clear();
    const badge = el('lesson-badge');
    if (paragraph) badge.innerHTML = icon('book');
    else badge.textContent = pad(index + 1);
    el('paragraph-tools').hidden = !paragraph;
    if (paragraph) el('topic-source').href = `https://en.wikipedia.org/wiki/${encodeURIComponent(lesson.topic)}`;
    el('lesson-track').textContent = lesson.track.toUpperCase();
    el('lesson-title').textContent = lesson.title;
    el('report-lesson').textContent = lesson.title;
    el('lesson-title').lang = language;
    drawPrompt();
    showTarget(expectedKey());
    feedback(run.index === lesson.text.length ? 'Great work!' : run.index ? 'Keep going with the highlighted key' : 'Type the highlighted key to begin');
    renderMetrics();
    renderLessons();
    displayCompletion();
    save();
    if (jump) {
      navigate('practice');
      focusPractice();
    }
  }

  function chooseParagraph(category) {
    const previous = data.paragraph;
    const lastRun = data.runs[paragraphId];
    if (lastRun) reports.restart(data, lastRun);
    data.paragraph = library.generate(language, category, previous?.topic);
    data.runs[paragraphId] = newRun();
    selectLesson(paragraphId, true);
  }

  function renderCategories() {
    el('paragraph-categories').replaceChildren(...library.categories.map(category => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `category-button ${category.color}`;
      button.dataset.category = category.id;
      const title = document.createElement('strong');
      title.textContent = category.title;
      const description = document.createElement('span');
      description.textContent = category.description;
      button.innerHTML = glyph(category.icon);
      button.append(title, description);
      button.addEventListener('click', () => chooseParagraph(category.id));
      return button;
    }));
  }

  function playTone(correct, complete = false) {
    if (!soundOn || !audio) return;
    const start = audio.currentTime;
    const frequencies = complete ? [523.25, 659.25, 783.99] : correct ? [620] : [180];
    frequencies.forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      const at = start + index * .07;
      oscillator.frequency.value = frequency;
      oscillator.type = correct ? 'sine' : 'triangle';
      envelope.gain.setValueAtTime(.001, at);
      envelope.gain.exponentialRampToValueAtTime(.085, at + .012);
      envelope.gain.exponentialRampToValueAtTime(.001, at + .13);
      oscillator.connect(envelope).connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at + .14);
    });
  }

  function enterKey(rawKey) {
    const key = rawKey?.normalize('NFC').toLowerCase();
    if (!supported(key) || run.index >= lesson.text.length) return;
    stopDemo();
    const expected = expectedKey();
    const correct = key === expected;
    const now = performance.now();
    const delta = lastInput ? Math.min(now - lastInput, activeWindow) : 0;
    lastInput = now;
    const tally = data.keys[expected] ||= { attempts: 0, correct: 0 };
    run.ms += delta;
    run.attempts++;
    tally.attempts++;
    data.total.ms += delta;
    data.total.attempts++;
    const date = new Date();
    data.days[localDay(date)] = true;
    wrong = !correct;

    if (correct) {
      run.index++;
      run.combo++;
      tally.correct++;
      data.total.correct++;
      data.total.bestCombo = Math.max(data.total.bestCombo, run.combo);
      feedback('Nice! Keep going.', 'check');
    } else {
      run.combo = 0;
      feedback(`Try ${teaching.label(expected)} with your ${teaching.fingerNames[fingerFor(expected)].toLowerCase()}.`, 'error');
    }

    const finished = run.index === lesson.text.length;
    if (finished) {
      lastInput = 0;
      const speed = wpm(run.index, run.ms);
      run.xp = 10 + Math.round(percent(run.index, run.attempts) / 5);
      data.total.xp += run.xp;
      data.total.bestSpeed = Math.max(data.total.bestSpeed, speed ?? 0);
      data.finished[data.lesson] = (data.finished[data.lesson] ?? 0) + 1;
      data.history.push({ lesson: data.lesson, title: lesson.title, speed });
      data.history = data.history.slice(-10);
      feedback('You finished the lesson!', 'trophy');
      displayCompletion();
      renderLessons();
      el('touch-input').blur();
    }
    reports.record(data, run, data.lesson, lesson.title, date, delta, wpm(run.index, run.ms), finished ? 'Completed' : 'In progress');
    markPrompt();
    scene.press(key, correct);
    showTarget(expectedKey());
    playTone(correct, finished);
    renderMetrics(now);
    save();
  }

  function stopDemo() {
    if (!demonstrating) return;
    clearTimeout(demoTimer);
    demonstrating = false;
    el('demo').setAttribute('aria-pressed', 'false');
    el('demo').innerHTML = `${glyph('play')}<span>Watch demo</span>`;
    scene.clear();
    markPrompt();
    showTarget(expectedKey());
    feedback('Type the highlighted key when you’re ready');
    if (document.activeElement === el('demo')) focusPractice();
  }
  function startDemo() {
    demonstrating = true;
    lastInput = 0;
    wrong = false;
    el('demo').setAttribute('aria-pressed', 'true');
    el('demo').innerHTML = `${glyph('stop')}<span>Stop demo</span>`;
    const end = Math.min(run.index + 8, lesson.text.length);
    let index = run.index;
    function showStep() {
      if (index >= end) {
        stopDemo();
        return;
      }
      const key = expectedKey(index);
      const finger = teaching.fingerNames[fingerFor(key)].toLowerCase();
      showTarget(key);
      markPrompt(index);
      feedback(`Watch the ${finger} reach for ${teaching.label(key)}.`, 'play');
      demoTimer = setTimeout(() => {
        scene.press(key, true, true);
        index++;
        demoTimer = setTimeout(showStep, 450);
      }, 410);
    }
    showStep();
  }

  const navLinks = [...document.querySelectorAll('.nav-link')];
  function updateNav() {
    const active = navLinks.find(link => link.hash === location.hash) ?? navLinks[0];
    const view = active.hash.slice(1);
    if (view === document.body.dataset.view) return;
    document.body.dataset.view = view;

    if (view !== 'practice') {
      if (isFocusMode()) restorePractice(false);
      lastInput = 0;
      stopDemo();
    }
    for (const link of navLinks) {
      const selected = link === active;
      el(link.hash.slice(1)).hidden = !selected;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    el('current-location').textContent = active.textContent.trim();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (view === 'progress') {
      renderReport();
      dashboard.refresh();
      renderMetrics();
    }
  }
  function navigate(view) {
    const target = '#' + view;
    if (location.hash !== target) location.hash = target;
    updateNav();
  }

  window.addEventListener('hashchange', updateNav);
  document.querySelectorAll('a[href="#practice"], a[href="#lessons"], a[href="#progress"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const view = link.hash.slice(1);
      navigate(view);
      if (view === 'practice') focusPractice();
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      lastInput = 0;
      stopDemo();
      save();
    }
  });
  window.addEventListener('keydown', event => {
    if (el('privacy').open) return;
    if (event.key === 'Escape' && isFocusMode()) {
      event.preventDefault();
      restorePractice();
      return;
    }
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (document.body.dataset.view !== 'practice') return;
    const input = event.target.closest?.('input, textarea, select, [contenteditable]');
    if (input || (event.key === ' ' && event.target.closest?.('button, a'))) return;
    if (!supported(event.key.normalize('NFC').toLowerCase()) || run.index >= lesson.text.length) return;
    event.preventDefault();
    if (event.target.closest?.('button, a')) focusPractice();
    enterKey(event.key);
  });
  const touchInput = el('touch-input');
  el('open-keyboard').addEventListener('click', () => touchInput.focus({ preventScroll: true }));
  touchInput.addEventListener('input', event => {
    if (event.isComposing) return;
    const text = touchInput.value;
    touchInput.value = '';
    for (const key of text.normalize('NFC')) enterKey(key);
  });
  touchInput.addEventListener('compositionend', () => {
    const text = touchInput.value;
    touchInput.value = '';
    for (const key of text.normalize('NFC')) enterKey(key);
  });
  el('restart').addEventListener('click', () => {
    reports.restart(data, run);
    data.runs[data.lesson] = newRun();
    selectLesson(data.lesson);
    focusPractice();
  });
  el('continue').addEventListener('click', () => {
    if (data.lesson === paragraphId) chooseParagraph(lesson.category);
    else if (data.lesson < lessons.length - 1) selectLesson(data.lesson + 1, true);
    else navigate('progress');
  });
  el('new-paragraph').addEventListener('click', () => chooseParagraph(lesson.category));
  el('demo').addEventListener('click', () => demonstrating ? stopDemo() : startDemo());
  el('sound').addEventListener('click', async event => {
    const button = el('sound');
    if (!soundOn) {
      try {
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        audio ||= new AudioEngine();
        await audio.resume();
      } catch {
        button.disabled = true;
        button.title = 'Sound unavailable';
        button.setAttribute('aria-label', button.title);
        return;
      }
    }
    soundOn = !soundOn;
    button.setAttribute('aria-pressed', soundOn);
    button.title = soundOn ? 'Mute sound' : 'Turn sound on';
    button.setAttribute('aria-label', button.title);
    button.innerHTML = icon(soundOn ? 'sound' : 'mute');
    if (soundOn) playTone(true);
    if (event.detail && document.activeElement === button && document.body.dataset.view === 'practice') focusPractice();
  });
  setInterval(() => {
    if (lastInput && performance.now() - lastInput <= activeWindow + 250) renderMetrics();
  }, 240);

  function loadCourse(newLanguage) {
    stopDemo();
    language = newLanguage;
    profile.language = language;
    lessons = courses[language];
    data = profile.courses[language] ||= cleanData();
    el('course').value = language;
    el('touch-input').lang = language;
    scene.layout(language);
    selectLesson(data.lesson);
    dashboard.show(data, lessons, language, profile.weekStart === 0 ? 0 : 1);
    if (document.body.dataset.view === 'progress') {
      renderReport();
      dashboard.refresh();
    }
  }
  el('course').addEventListener('change', event => {
    loadCourse(event.target.value);
    if (document.body.dataset.view === 'practice') focusPractice();
  });

  function useProfile(nextProfile) {
    profile = nextProfile;
    showAll = false;
    touchInput.value = '';
    loadCourse(profile.language);
  }

  function stopSaving(message) {
    savingProgress = false;
    saveFailed = false;
    useProfile(newProfile(language));
    showPrivacyState(message);
  }

  const privacy = el('privacy');
  const privacyButton = el('open-privacy');
  privacyButton.addEventListener('click', () => {
    el('delete-progress-option').hidden = false;
    privacy.showModal();
  });
  privacy.addEventListener('close', () => privacyButton.focus({ preventScroll: true }));
  el('close-privacy').addEventListener('click', () => privacy.close());
  el('decline-progress-saving').addEventListener('click', () => {
    try { localStorage.setItem(savingKey, 'off'); } catch {
      // The tab can continue with saving off even if the browser cannot remember the choice.
    }
    privacy.close();
  });
  el('enable-progress-saving').addEventListener('click', () => {
    try {
      localStorage.setItem(savingKey, 'on');
    } catch {
      showPrivacyState('Your browser blocked saving. You can keep practicing in this tab.');
      return;
    }

    savingProgress = true;
    const savedProfile = readProfile();
    showPrivacyState(savedProfile ? 'Earlier progress has been loaded.' : 'Progress saving is on.');
    if (savedProfile) useProfile(savedProfile);
    else save();
    if (saveFailed) el('close-privacy').focus();
    else privacy.close();
  });

  el('delete-progress').addEventListener('click', () => {
    let message = 'Progress deleted. Saving is off.';
    try {
      localStorage.setItem(savingKey, 'off');
      localStorage.removeItem(storageKey);
    } catch {
      message = 'Your browser blocked deletion. Clear this site’s data in your browser settings to remove any saved progress.';
    }
    stopSaving(message);
  });

  window.addEventListener('storage', event => {
    if (savingProgress && (event.key === null || (event.key === savingKey && event.newValue !== 'on'))) {
      stopSaving('Saving was turned off in another tab. Progress in this tab was cleared.');
    }
  });

  showPrivacyState();
  renderCategories();
  loadCourse(language);
  updateNav();
  if (initialSavingChoice !== 'on' && initialSavingChoice !== 'off') {
    el('delete-progress-option').hidden = true;
    privacy.showModal();
  }
})();
