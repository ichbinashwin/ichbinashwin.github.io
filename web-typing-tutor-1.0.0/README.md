# TypeQuest

TypeQuest is a one-page typing tutor for kids. Open **index.html** in a browser. The app runs from local HTML, CSS, and JavaScript with no build step or dependencies.

To preview TypeQuest over HTTP without building the site, run these commands from the repository root with Node.js 24.

```sh
npm ci
npm run preview -- --outDir web-typing-tutor-1.0.0 --host 127.0.0.1 --port 8000 --strictPort
```

Then open [localhost:8000](http://127.0.0.1:8000).

## Practice

- Pick English (US QWERTY), Deutsch (Germany QWERTZ), or Español (Spain QWERTY). Match the input layout in your device’s keyboard settings. Each course has 22 keyboard drills and its own saved progress.
- In **Lesson map**, choose Space, Animals, Earth, or Science for an original three-sentence passage based on linked Wikipedia articles. **New paragraph** picks another topic in that category and mixes relevant facts. Passages are generated from the bundled articles’ fact summaries and work offline. Type one sentence at a time. Uppercase and lowercase both count.
- Match a key’s color to the colored fingertip. The outline and cue name the next key and finger. **Watch demo** shows up to eight upcoming keystrokes and highlights the path from finger to key.
- Use a physical keyboard, tap the on-screen keys, or choose **Open keyboard** on a touch device. The prompt is above the keyboard.
- Select **Full screen** to enlarge the keys and show only the exercise, finger guide, and lesson progress. On narrow screens the progress strip sits above the lesson. The practice view also expands inside the browser tab when native fullscreen is unavailable. Select **Exit focus** or press **Esc** to return to the full app.

## Progress

- **Practice arena** shows the current lesson’s progress. **My progress** has the session speed, accuracy, streak, and typing time. Lesson map and My progress open as separate views on the same page.
- **My progress** shows lifetime totals, speed over the last ten completed runs, and accuracy on each practiced key.
- The practice calendar, weekly attempts, recent attempt table, time breakdown, time-of-day chart, and yearly calendar use the device’s date and time. A recorded attempt starts with the first supported key press and continues when the learner resumes that exercise. Restarting a run closes that attempt and leaves its scores in the table. The recent table keeps up to 100 attempts. Daily totals are retained separately.
- Previously saved totals and lesson progress still appear. Dated reports use practice recorded since the dashboard was added.

Speed is correct characters divided by five per minute of typing, including spaces. It appears after five correct characters and at least one second of typing. Typing time counts intervals between key presses, capped at five seconds per interval. Accuracy is the share of attempts that match the requested key. A completed run earns 10 XP plus up to 20 XP for accuracy.

Progress stays in the browser for the page’s origin. Opening the file directly and using a local HTTP server can show separate progress.

Keyboard layout references [German layout](https://learn.microsoft.com/en-us/globalization/keyboards/kbdgr) and [Spanish layout](https://learn.microsoft.com/en-us/globalization/keyboards/kbdsp).
