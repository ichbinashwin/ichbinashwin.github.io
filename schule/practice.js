import { element } from './dom.js';

const decks = new Map();

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function draw(key, pool, excluded) {
  let deck = decks.get(key);
  let index = deck?.findIndex((question) => !excluded.has(question.id)) ?? -1;
  if (index < 0) {
    deck = shuffled(pool);
    decks.set(key, deck);
    index = deck.findIndex((question) => !excluded.has(question.id));
  }
  return deck.splice(Math.max(0, index), 1)[0];
}

function normalizeNumber(value) {
  const cleaned = value.trim().replace(/[\u00a0\u202f]/g, ' ');
  if (!/^(?:[0-9]+|[0-9]{1,3}(?:\.[0-9]{3})+|[0-9]{1,3}(?: [0-9]{3})+)$/.test(cleaned)) return null;
  return Number(cleaned.replace(/[. ]/g, ''));
}

export function starterQuestion(subject) {
  return {
    id: subject.id,
    label: subject.title,
    prompt: subject.question,
    choices: subject.options,
    answer: subject.options[subject.answer],
    explanation: subject.explanation,
  };
}

export function startPractice(container, pool, { key, mode = 'round', onRoundEnd }) {
  const roundSize = Math.min(10, pool.length);
  const seen = new Set();
  let position = 0;
  let firstTries = 0;
  let previous;

  function renderResult() {
    onRoundEnd?.();
    const result = element('section', 'round-result');
    const title = element('h2', '', 'Runde geschafft!');
    title.tabIndex = -1;
    const score = element('p', '', `${firstTries} von ${roundSize} Fragen beim ersten Versuch richtig.`);
    const again = element('button', 'primary-button', 'Neue Runde');
    again.type = 'button';
    again.addEventListener('click', () => {
      seen.clear();
      position = 0;
      firstTries = 0;
      renderQuestion(true);
    });
    result.append(title, score, again);
    container.replaceChildren(result);
    title.focus();
  }

  function renderQuestion(focus = false) {
    const excluded = mode === 'mixed' ? new Set([previous]) : seen;
    const question = draw(key, pool, excluded);
    previous = question.id;
    seen.add(question.id);
    position++;

    const panel = element('section', 'question-box');
    panel.setAttribute('aria-labelledby', 'question-title');
    if (mode === 'round') {
      const label = `Frage ${position} von ${roundSize}`;
      const progress = element('progress', 'quiz-progress');
      progress.max = roundSize;
      progress.value = position - 1;
      progress.setAttribute('aria-label', 'Fortschritt in dieser Runde');
      panel.append(element('p', 'question-label', label), progress);
    } else if (mode === 'mixed') {
      panel.append(element('p', 'question-label', question.label));
    }
    if (question.context) panel.append(element('p', 'question-context', question.context));
    const heading = element('h2', '', question.prompt);
    heading.id = 'question-title';
    heading.tabIndex = -1;

    const controls = element('div', 'answers');
    const feedback = element('p', 'feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const actions = element('div', 'quiz-actions');
    const reveal = element('button', 'secondary-button', 'Lösung zeigen');
    reveal.type = 'button';
    const next = element('button', 'primary-button', position === roundSize && mode === 'round' ? 'Ergebnis ansehen' : 'Nächste Frage');
    next.type = 'button';
    next.hidden = true;
    let firstTry = true;
    let settled = false;
    let input;
    let submit;
    const choices = [];

    function settle(correct) {
      if (settled) return;
      const moveFocus = document.activeElement === reveal || Boolean(input);
      settled = true;
      if (correct && firstTry) firstTries++;
      feedback.dataset.result = correct ? 'correct' : 'solution';
      feedback.textContent = correct
        ? `Richtig! ${question.explanation}`
        : `Die Lösung lautet „${question.answer}“. ${question.explanation}`;
      for (const button of choices) {
        button.setAttribute('aria-disabled', 'true');
        if (button.textContent === question.answer) button.dataset.result = 'correct';
      }
      if (input) {
        input.readOnly = true;
        submit.disabled = true;
      }
      if (mode === 'round') panel.querySelector('progress').value = position;
      reveal.hidden = true;
      next.hidden = mode === 'single';
      if (next.hidden) feedback.tabIndex = -1;
      if (moveFocus) {
        (next.hidden ? feedback : next).focus({ preventScroll: true });
      }
    }

    function check(correct) {
      if (settled) return;
      if (correct) {
        settle(true);
      } else {
        firstTry = false;
        feedback.dataset.result = 'retry';
        feedback.textContent = 'Fast! Probiere es noch einmal.';
      }
    }

    if (question.choices) {
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-labelledby', heading.id);
      for (const value of shuffled(question.choices)) {
        const button = element('button', 'answer-button', value);
        button.type = 'button';
        button.addEventListener('click', () => {
          if (settled || button.getAttribute('aria-disabled') === 'true') return;
          const correct = value === question.answer;
          if (!correct) {
            button.dataset.result = 'retry';
            button.setAttribute('aria-disabled', 'true');
          }
          check(correct);
        });
        choices.push(button);
        controls.append(button);
      }
    } else {
      const form = element('form', 'number-answer');
      form.autocomplete = 'off';
      const label = element('label', '', 'Deine Zahl');
      label.htmlFor = 'number-answer';
      input = element('input');
      input.id = label.htmlFor;
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.setAttribute('aria-describedby', 'answer-feedback');
      feedback.id = 'answer-feedback';
      submit = element('button', 'secondary-button', 'Prüfen');
      submit.type = 'submit';
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (settled) return;
        const value = normalizeNumber(input.value);
        if (value === null) {
          feedback.dataset.result = 'retry';
          feedback.textContent = 'Gib zuerst eine ganze Zahl ein.';
          input.focus();
          return;
        }
        check(value === Number(question.answer));
        if (!settled) {
          input.focus();
          input.select();
        }
      });
      form.append(label, input, submit);
      controls.append(form);
    }

    reveal.addEventListener('click', () => settle(false));
    next.addEventListener('click', () => {
      if (mode === 'round' && position === roundSize) renderResult();
      else renderQuestion(true);
    });
    actions.append(reveal, next);
    panel.append(heading, controls, feedback, actions);
    container.replaceChildren(panel);
    if (focus) heading.focus();
  }

  renderQuestion();
}
