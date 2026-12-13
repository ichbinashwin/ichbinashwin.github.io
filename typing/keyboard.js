'use strict';

(() => {
  const fingerNames = [
    'Left pinky', 'Left ring finger', 'Left middle finger', 'Left index finger', 'Left thumb',
    'Right thumb', 'Right index finger', 'Right middle finger', 'Right ring finger', 'Right pinky',
  ];
  const fingerColors = [
    '#d7e9ff', '#d2f2e5', '#ffebbb', '#e6dcff', '#ffdbeb',
    '#ffdbeb', '#e6dcff', '#ffebbb', '#d2f2e5', '#d7e9ff',
  ];
  const fingerEdges = [
    '#5685bc', '#478b75', '#986623', '#8053c9', '#aa5f82',
    '#aa5f82', '#8053c9', '#986623', '#478b75', '#5685bc',
  ];
  const pressable = key => key.length === 1;
  const label = key => key === ' ' ? 'Space' : key === 'ß' ? key : key.toUpperCase();

  function makeLayout(number, top, middle, bottom, groups, iso = false) {
    const letters = line => Array.from(line, key => [key, 1]);
    const rows = [
      [...letters(number), ['Backspace', 2]],
      [['Tab', 1.5], ...letters(top), ...(iso ? [['Enter', 1.5]] : [['\\', 1.5]])],
      [['Caps', 1.75], ...letters(middle), ['Enter', iso ? 1.25 : 2.25]],
      [['Shift', iso ? 1.25 : 2.25], ...letters(bottom), ['Shift', 2.75]],
      [['Ctrl', 1.25], ['Fn', 1.25], ['Alt', 1.25], ['Meta', 1.25], [' ', 6.25], ['Alt', 1.25], ['Fn', 1.25], ['Ctrl', 1.25]],
    ];
    const supportedKeys = new Set(rows.flat().filter(([key]) => pressable(key)).map(([key]) => key));
    return {
      rows,
      fingerFor: key => key ? groups.findIndex(line => line.includes(key)) : -1,
      supported: key => supportedKeys.has(key),
    };
  }

  const layouts = {
    en: makeLayout("`1234567890-=", 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./', [
      "`1qaz", '2wsx', '3edc', '45rtfgvb', '', ' ', '67yuhjnm', '8ik,', '9ol.', "0-=p[]\\;'/",
    ]),
    de: makeLayout('^1234567890ß´', 'qwertzuiopü+', 'asdfghjklöä#', '<yxcvbnm,.-', [
      '^1qa<y', '2wsx', '3edc', '45rtfgvb', '', ' ', '67zuhjnm', '8ik,', '9ol.', '0ß´pü+öä#-',
    ], true),
    es: makeLayout("º1234567890'¡", 'qwertyuiop`+', 'asdfghjklñ´ç', '<zxcvbnm,.-', [
      'º1qa<z', '2wsx', '3edc', '45rtfgvb', '', ' ', '67yuhjnm', '8ik,', '9ol.', "0'¡p`+ñ´ç-",
    ], true),
  };

  const handWidth = 169;
  const fieldWidth = 360;
  const fieldHeight = 104;
  const handOffsets = [5, fieldWidth - handWidth - 5];
  const fingers = [
    { x: 26, y: 35, w: 21, length: 39, tilt: -.19 },
    { x: 50, y: 19, w: 24, length: 59, tilt: -.12 },
    { x: 78, y: 11, w: 25, length: 66, tilt: -.04 },
    { x: 106, y: 19, w: 25, length: 59, tilt: .09 },
    { x: 146, y: 45, w: 24, length: 42, tilt: .60 },
  ];

  function fingerPoint(index, extension = 0) {
    const right = index >= 5;
    const finger = fingers[right ? 9 - index : index];
    const x = finger.x + Math.sin(finger.tilt) * extension;
    return {
      x: handOffsets[Number(right)] + (right ? handWidth - x : x),
      y: finger.y - Math.cos(finger.tilt) * extension + 11,
    };
  }

  function drawHands(canvas, active, pressing, extension = 0) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, fieldWidth, fieldHeight);
    for (let side = 0; side < 2; side++) {
      ctx.save();
      ctx.translate(handOffsets[side] + side * handWidth, 0);
      if (side) ctx.scale(-1, 1);
      fingers.forEach(({ x, y, w, length, tilt }, slot) => {
        const index = side ? 9 - slot : slot;
        const selected = index === active || index === pressing;
        const reach = index === pressing ? extension : 0;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tilt);
        ctx.lineWidth = 1.5;
        ctx.fillStyle = selected ? fingerColors[index] : '#fff';
        ctx.strokeStyle = selected ? fingerEdges[index] : '#cbc0db';
        ctx.beginPath();
        ctx.roundRect(-w / 2, -reach, w, length + reach, w / 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = fingerColors[index];
        ctx.strokeStyle = fingerEdges[index];
        ctx.lineWidth = selected ? 2 : 1;
        ctx.beginPath();
        ctx.arc(0, 12 - reach, selected ? 8 : 6.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      ctx.beginPath();
      ctx.moveTo(18, 61);
      ctx.bezierCurveTo(22, 52, 109, 51, 119, 62);
      ctx.bezierCurveTo(129, 59, 132, 59, 133, 65);
      ctx.bezierCurveTo(128, 76, 112, 81, 108, 92);
      ctx.quadraticCurveTo(105, 99, 96, 99);
      ctx.lineTo(49, 99);
      ctx.quadraticCurveTo(38, 99, 33, 94);
      ctx.quadraticCurveTo(21, 81, 18, 61);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(18, 61);
      ctx.quadraticCurveTo(21, 81, 33, 94);
      ctx.quadraticCurveTo(38, 99, 49, 99);
      ctx.lineTo(96, 99);
      ctx.quadraticCurveTo(105, 99, 108, 92);
      ctx.bezierCurveTo(112, 81, 128, 76, 133, 65);
      ctx.strokeStyle = '#cbc0db';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#5d5078';
      ctx.font = '750 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(side ? 'Right hand' : 'Left hand', handOffsets[side] + (side ? handWidth - 74 : 74), 80);
    }
  }

  function createKeyboard(board, hands, flight, onKey) {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let layout;
    let targetKey = '';
    let pressed = '';
    let pressIsCorrect = false;
    let pressTimer;
    let fingerFrame;
    let flightAnimation;
    let buttons = new Map();

    function paint(extension = 0) {
      drawHands(hands, layout.fingerFor(targetKey), pressIsCorrect ? layout.fingerFor(pressed) : -1, extension);
    }

    function clear() {
      window.clearTimeout(pressTimer);
      cancelAnimationFrame(fingerFrame);
      fingerFrame = 0;
      flightAnimation?.cancel();
      if (pressed) buttons.get(pressed)?.classList.remove('pressed', 'wrong');
      pressed = '';
      paint();
    }

    function setTarget(key) {
      if (targetKey) {
        const previous = buttons.get(targetKey);
        previous?.classList.remove('target');
        if (previous) previous.tabIndex = -1;
      }
      targetKey = key;
      const button = buttons.get(key);
      if (button) {
        button.classList.add('target');
        button.tabIndex = 0;
      }
      if (!fingerFrame) paint();
    }

    function setLayout(language) {
      const next = layouts[language];
      if (layout === next) return;
      layout = next;
      buttons = new Map();
      const rows = layout.rows.map(row => {
        const line = document.createElement('div');
        line.className = 'key-row';
        line.style.gridTemplateColumns = row.map(([, width]) => `minmax(0,${width}fr)`).join(' ');
        for (const [key] of row) {
          const button = document.createElement('button');
          const finger = layout.fingerFor(key);
          const display = { Backspace: '⌫', Shift: '⇧', Tab: '⇥', Caps: '⇪', Meta: '⌘', Enter: '↵' };
          button.type = 'button';
          button.className = 'keycap';
          button.dataset.key = key;
          button.tabIndex = -1;
          button.disabled = !pressable(key);
          button.textContent = display[key] ?? label(key);
          button.setAttribute('aria-label', button.disabled ? key : `${label(key)}, ${fingerNames[finger]}`);
          if (!button.disabled) {
            button.style.setProperty('--key-fill', fingerColors[finger]);
            button.style.setProperty('--key-edge', fingerEdges[finger]);
            button.addEventListener('click', event => onKey(key, event.detail === 0));
            buttons.set(key, button);
          }
          if (key === 'f' || key === 'j') button.classList.add('home-key');
          line.append(button);
        }
        return line;
      });
      board.replaceChildren(...rows);
      setTarget(targetKey);
    }

    function animateReach(key, button) {
      const finger = layout.fingerFor(key);
      if (finger < 0 || reducedMotion.matches) return;
      const start = performance.now();
      const tick = now => {
        const phase = Math.min(1, (now - start) / 270);
        paint(Math.sin(phase * Math.PI) * 8);
        fingerFrame = phase < 1 ? requestAnimationFrame(tick) : 0;
      };
      fingerFrame = requestAnimationFrame(tick);
      if (!button) return;
      const handRect = hands.getBoundingClientRect();
      const keyRect = button.getBoundingClientRect();
      const stageRect = flight.offsetParent.getBoundingClientRect();
      const point = fingerPoint(finger);
      flight.style.left = `${handRect.left + point.x / fieldWidth * handRect.width - stageRect.left}px`;
      flight.style.top = `${handRect.top + point.y / fieldHeight * handRect.height - stageRect.top}px`;
      flight.style.backgroundColor = fingerEdges[finger];
      const dx = keyRect.left + keyRect.width / 2 - stageRect.left - parseFloat(flight.style.left);
      const dy = keyRect.top + keyRect.height / 2 - stageRect.top - parseFloat(flight.style.top);
      flightAnimation = flight.animate([
        { transform: 'translate(-50%, -50%) scale(.65)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * .45}px), calc(-50% + ${dy * .55}px)) scale(1)`, opacity: 1, offset: .51 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.65)`, opacity: 0 },
      ], { duration: 265, easing: 'ease-out' });
    }

    setLayout('en');
    return {
      layout: setLayout,
      target: setTarget,
      press(key, correct = true, demonstrate = false) {
        clear();
        pressed = key;
        pressIsCorrect = correct;
        const button = buttons.get(key);
        button?.classList.add(correct ? 'pressed' : 'wrong');
        if (correct && demonstrate) animateReach(key, button);
        else if (correct) paint(3);
        pressTimer = window.setTimeout(clear, 280);
      },
      clear,
    };
  }

  window.typingKeyboard = {
    create: createKeyboard,
    fingerNames,
    fingerColors,
    fingerEdges,
    fingerFor: (key, language) => layouts[language].fingerFor(key),
    label,
    supported: (key, language) => layouts[language].supported(key),
  };
})();
