'use strict';

(() => {
  const el = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const plural = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;
  const dateFormat = options => new Intl.DateTimeFormat('en', options);
  const shortDate = dateFormat({ month: 'short', day: 'numeric' });
  const calendarTitle = dateFormat({ day: 'numeric', month: 'long', year: 'numeric' });
  const weekday = dateFormat({ weekday: 'short' });
  const monthName = dateFormat({ month: 'long' });
  const clock = dateFormat({ hour: 'numeric', minute: '2-digit' });
  const dateLabel = dateFormat({ month: 'short', day: 'numeric', year: 'numeric' });
  const localDay = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const atNoon = key => {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, month - 1, day, 12);
  };
  const today = () => atNoon(localDay(new Date()));
  function addDays(date, days) {
    const day = new Date(date);
    day.setDate(day.getDate() + days);
    return day;
  }
  function startOfWeek(date, start) {
    return addDays(date, -(date.getDay() - start + 7) % 7);
  }

  function duration(ms) {
    const seconds = Math.floor(ms / 1000);
    if (!seconds) return ms > 0 ? '<1s' : '0s';
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if (hours) return `${hours}h ${minutes % 60}m`;
    if (minutes) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }

  const blocks = [
    { name: 'Night', note: '12 am–6 am' },
    { name: 'Morning', note: '6 am–12 pm' },
    { name: 'Afternoon', note: '12 pm–6 pm' },
    { name: 'Evening', note: '6 pm–12 am' },
  ];
  const emptyDay = { starts: 0, ms: 0, keys: [0, 0, 0, 0] };

  function record(course, run, lesson, title, date, milliseconds, speed, status) {
    const activity = course.activity ||= { nextId: 1, days: {}, attempts: [] };
    const day = localDay(date);
    const entry = activity.days[day] ||= { starts: 0, ms: 0, keys: [0, 0, 0, 0] };
    entry.ms += milliseconds;
    entry.keys[Math.floor(date.getHours() / 6)]++;
    const existing = activity.attempts.findIndex(attempt => attempt.id === run.reportId);
    let attempt;
    if (existing < 0) {
      run.reportId = activity.nextId++;
      entry.starts++;
      attempt = { id: run.reportId, lesson, title, day, started: date.getTime() };
    } else {
      [attempt] = activity.attempts.splice(existing, 1);
    }
    Object.assign(attempt, { ms: run.ms, correct: run.index, keys: run.attempts, speed, xp: run.xp ?? 0, status });
    activity.attempts.push(attempt);
    if (activity.attempts.length > 100) {
      const firstClosed = activity.attempts.findIndex(item => item.status !== 'In progress');
      if (firstClosed >= 0) activity.attempts.splice(firstClosed, 1);
    }
  }

  function restart(course, run) {
    const active = course.activity?.attempts.find(attempt => attempt.id === run.reportId);
    if (active?.status === 'In progress') active.status = 'Restarted';
  }

  function createDashboard(onWeekStart) {
    let data;
    let lessons;
    let language;
    let days = {};
    let dayEntries = [];
    let weekStart = 1;
    let weekOffset = 0;
    let selectedDay = localDay(today());
    let year = today().getFullYear();
    let limit = 6;

    function dayTotals(key) {
      return days[key] ?? emptyDay;
    }

    function weekDays(offset) {
      const start = addDays(startOfWeek(today(), weekStart), offset * 7);
      return Array.from({ length: 7 }, (_, index) => addDays(start, index));
    }

    function summary(entries) {
      return entries.reduce((total, entry) => ({
        ms: total.ms + entry.ms, starts: total.starts + entry.starts,
      }), { ms: 0, starts: 0 });
    }

    function renderCalendar() {
      const week = weekDays(weekOffset);
      el('week-title').textContent = `${shortDate.format(week[0])} – ${shortDate.format(week[6])}, ${week[6].getFullYear()}`;
      el('next-week').disabled = weekOffset === 0;
      el('calendar-days').replaceChildren(...week.map(date => {
        const key = localDay(date);
        const logged = dayTotals(key);
        const button = make('button', 'calendar-day');
        button.type = 'button';
        button.dataset.date = key;
        button.setAttribute('aria-pressed', key === selectedDay);
        button.setAttribute('aria-label', `${weekday.format(date)}, ${calendarTitle.format(date)}. ${duration(logged.ms)}, ${plural(logged.starts, 'attempt')}.`);
        if (key in days) button.classList.add('has-activity');
        if (key === localDay(today())) button.setAttribute('aria-current', 'date');
        button.append(make('span', '', weekday.format(date)), make('strong', '', date.getDate()), make('i'));
        button.addEventListener('click', () => {
          selectedDay = key;
          renderCalendar();
          el('calendar-days').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
        });
        return button;
      }));
      const date = atNoon(selectedDay);
      const logged = dayTotals(selectedDay);
      const stats = selectedDay in days
        ? `${duration(logged.ms)} of typing · ${plural(logged.starts, 'attempt')}`
        : 'No practice recorded.';
      el('date-summary').replaceChildren(make('strong', '', calendarTitle.format(date)), make('span', '', stats));
    }

    function renderWeekly() {
      const weeks = [-2, -1, 0].map((offset, index) => ({
        ...summary(weekDays(offset).map(date => dayTotals(localDay(date)))),
        label: ['2 weeks ago', 'Last week', 'This week'][index],
      }));
      const max = Math.max(1, ...weeks.map(week => week.starts));
      el('attempt-bars').replaceChildren(...weeks.map(({ label, ms, starts }) => {
        const group = make('div', 'attempt-column');
        const chart = make('div', 'attempt-track');
        const bar = make('span', 'attempt-bar');
        bar.style.height = `${starts * 100 / max}%`;
        chart.append(bar);
        group.setAttribute('aria-label', `${label}, ${plural(starts, 'attempt')}, ${duration(ms)} typing`);
        group.append(make('strong', '', starts), chart, make('b', '', label), make('small', '', duration(ms)));
        return group;
      }));
    }

    function renderRecent() {
      const attempts = data.activity?.attempts ?? [];
      const more = el('more-attempts');
      el('recent-count').textContent = attempts.length ? plural(attempts.length, 'recorded attempt') : '';
      more.hidden = attempts.length <= limit;
      if (!attempts.length) {
        el('recent-attempts').replaceChildren(make('p', 'empty-report activity-empty', 'Start a lesson to see your first attempt here.'));
        return;
      }
      const rows = [...attempts].reverse().slice(0, limit);
      const wrap = make('div', 'attempt-table-wrap');
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', 'Recent lesson attempts table');
      const table = make('table', 'attempt-table');
      const heading = table.createTHead().insertRow();
      for (const label of ['Lesson', 'Started', 'Typing time', 'Accuracy', 'Speed', 'XP', 'Status']) {
        const th = make('th', '', label);
        th.scope = 'col';
        heading.append(th);
      }
      const body = table.createTBody();
      for (const attempt of rows) {
        const row = body.insertRow();
        const title = attempt.title ?? lessons[attempt.lesson]?.title ?? 'Paragraph practice';
        const name = make('th', 'attempt-name', title);
        name.scope = 'row';
        name.lang = language;
        row.append(name);
        const date = new Date(attempt.started);
        const stats = [
          `${dateLabel.format(atNoon(attempt.day))} · ${clock.format(date)}`,
          duration(attempt.ms),
          `${Math.round(attempt.correct * 100 / attempt.keys)}%`,
          attempt.speed === null ? '—' : `${attempt.speed} WPM`,
          attempt.xp,
        ];
        for (const value of stats) row.insertCell().textContent = value;
        row.insertCell().append(make('span', `attempt-status ${attempt.status.toLowerCase().replace(' ', '-')}`, attempt.status));
      }
      wrap.append(table);
      el('recent-attempts').replaceChildren(wrap);
    }

    function timePeriods(grain) {
      const current = today();
      if (grain === 'month') {
        return Array.from({ length: 6 }, (_, i) => {
          const date = new Date(current.getFullYear(), current.getMonth() + i - 5, 1, 12);
          const key = localDay(date).slice(0, 7);
          const logged = dayEntries.filter(([day]) => day.startsWith(key)).map(([, item]) => item);
          return { label: monthName.format(date).slice(0, 3), detail: `${monthName.format(date)} ${date.getFullYear()}`, ms: summary(logged).ms };
        });
      }
      if (grain === 'week') {
        return Array.from({ length: 6 }, (_, i) => {
          const dates = weekDays(i - 5);
          return { label: shortDate.format(dates[0]), detail: `Week of ${calendarTitle.format(dates[0])}`, ms: summary(dates.map(date => dayTotals(localDay(date)))).ms };
        });
      }
      return Array.from({ length: 7 }, (_, i) => {
        const date = addDays(current, i - 6);
        return { label: weekday.format(date), detail: calendarTitle.format(date), ms: dayTotals(localDay(date)).ms };
      });
    }

    function renderTime() {
      const grain = el('time-grain').value;
      const periods = timePeriods(grain);
      const total = periods.reduce((sum, period) => sum + period.ms, 0);
      const max = Math.max(1, ...periods.map(period => period.ms));
      el('time-range').textContent = `${duration(total)} across the last ${periods.length} ${grain}s`;
      el('practice-detail').textContent = total ? 'Choose a bar to see the typing time.' : 'Typing time will appear after you practice.';
      el('practice-bars').replaceChildren(...periods.map(({ label, detail, ms }) => {
        const button = make('button', 'practice-bar');
        const info = `${detail} · ${duration(ms)}`;
        button.type = 'button';
        button.title = info;
        button.setAttribute('aria-label', info);
        const track = make('span', 'practice-track');
        const fill = make('span', 'practice-fill');
        fill.style.height = `${ms * 100 / max}%`;
        track.append(fill);
        button.append(track, make('span', '', label));
        button.addEventListener('click', () => { el('practice-detail').textContent = info; });
        return button;
      }));
    }

    function renderRhythm() {
      const range = Number(el('rhythm-range').value);
      const cutoff = localDay(addDays(today(), 1 - range));
      const counts = Array.from({ length: 7 }, () => [0, 0, 0, 0]);
      for (const [key, value] of dayEntries) {
        if (key < cutoff) continue;
        const row = counts[atNoon(key).getDay()];
        value.keys.forEach((count, index) => { row[index] += count; });
      }
      const max = Math.max(1, ...counts.flat());
      const children = [make('span')];
      for (const block of blocks) children.push(make('strong', '', block.name));
      for (const day of weekDays(0)) {
        children.push(make('span', 'rhythm-day', weekday.format(day)));
        const row = counts[day.getDay()];
        row.forEach((count, index) => {
          const level = Math.ceil(count / max * 3);
          const slot = make('button', `rhythm-cell heat-${level}`, count || '·');
          const info = `${weekday.format(day)} · ${blocks[index].note} · ${plural(count, 'keystroke')}`;
          slot.type = 'button';
          slot.title = info;
          slot.setAttribute('aria-label', info);
          slot.addEventListener('click', () => { el('rhythm-detail').textContent = info; });
          children.push(slot);
        });
      }
      el('rhythm-grid').replaceChildren(...children);
      el('rhythm-detail').textContent = counts.some(row => row.some(Boolean)) ? 'Choose a cell for details.' : 'Practice to see when you type most.';
    }

    function renderYear() {
      const entries = dayEntries.filter(([day]) => day.startsWith(`${year}-`));
      const info = summary(entries.map(([, entry]) => entry));
      const earliest = Math.min(today().getFullYear(), ...dayEntries.map(([day]) => Number(day.slice(0, 4))));
      el('selected-year').textContent = year;
      el('previous-year').disabled = year <= earliest;
      el('next-year').disabled = year >= today().getFullYear();
      el('year-totals').textContent = `${plural(entries.length, 'practice day')} · ${duration(info.ms)} · ${plural(info.starts, 'attempt')}`;
      el('year-detail').textContent = entries.length ? 'Choose a colored day for details.' : 'Your active days will appear here.';
      const current = localDay(today());
      const months = Array.from({ length: 12 }, (_, month) => {
        const first = new Date(year, month, 1, 12);
        const last = new Date(year, month + 1, 0, 12).getDate();
        const offset = (first.getDay() - weekStart + 7) % 7;
        const section = make('section', 'heat-month');
        const grid = make('div', 'heat-month-grid');
        for (const date of weekDays(0)) grid.append(make('span', 'heat-weekday', weekday.format(date).slice(0, 1)));
        for (let i = 0; i < offset; i++) grid.append(make('span'));
        for (let day = 1; day <= last; day++) {
          const date = new Date(year, month, day, 12);
          const key = localDay(date);
          const logged = dayTotals(key);
          const level = key in days ? logged.ms >= 120_000 ? 3 : logged.ms >= 30_000 ? 2 : 1 : 0;
          const cell = make(level ? 'button' : 'span', `heat-cell heat-${level}`, day);
          const detail = `${calendarTitle.format(date)} · ${duration(logged.ms)} · ${plural(logged.starts, 'attempt')}`;
          if (level) {
            cell.type = 'button';
            cell.setAttribute('aria-label', detail);
            cell.addEventListener('click', () => { el('year-detail').textContent = detail; });
          }
          if (key === current) cell.setAttribute('aria-current', 'date');
          cell.title = level ? detail : calendarTitle.format(date);
          grid.append(cell);
        }
        section.append(make('h4', '', monthName.format(first)), grid);
        return section;
      });
      el('year-calendar').replaceChildren(...months);
    }

    function render() {
      days = data.activity?.days ?? {};
      dayEntries = Object.entries(days);
      const datedKeys = dayEntries.reduce((sum, [, entry]) => sum + entry.keys.reduce((total, count) => total + count, 0), 0);
      el('activity-history-note').hidden = datedKeys >= data.total.attempts;
      renderCalendar();
      renderWeekly();
      renderRecent();
      renderTime();
      renderRhythm();
      renderYear();
    }

    function changeWeek(offset) {
      weekOffset = offset;
      selectedDay = localDay(offset === 0 ? today() : weekDays(offset)[0]);
      renderCalendar();
    }

    el('week-start').addEventListener('change', event => {
      weekStart = Number(event.target.value);
      onWeekStart(weekStart);
      changeWeek(weekOffset);
      renderWeekly();
      renderTime();
      renderRhythm();
      renderYear();
    });
    el('previous-week').addEventListener('click', () => changeWeek(weekOffset - 1));
    el('next-week').addEventListener('click', () => changeWeek(Math.min(0, weekOffset + 1)));
    el('this-week').addEventListener('click', () => changeWeek(0));
    el('more-attempts').addEventListener('click', () => {
      limit += 6;
      renderRecent();
    });
    el('time-grain').addEventListener('change', renderTime);
    el('rhythm-range').addEventListener('change', renderRhythm);
    el('previous-year').addEventListener('click', () => { year--; renderYear(); });
    el('next-year').addEventListener('click', () => { year++; renderYear(); });

    return {
      show(course, courseLessons, locale, firstDayOfWeek) {
        data = course;
        lessons = courseLessons;
        language = locale;
        weekStart = firstDayOfWeek;
        el('week-start').value = weekStart;
        limit = 6;
        year = today().getFullYear();
        weekOffset = 0;
        selectedDay = localDay(today());
        el('progress-course').textContent = { en: 'English', de: 'Deutsch', es: 'Español' }[locale];
      },
      refresh: render,
    };
  }

  window.typingProgress = { createDashboard, record, restart };
})();
