import { copyFileSync, mkdirSync } from 'node:fs'

const source = new URL('../web-typing-tutor-1.0.0/', import.meta.url)
const destination = new URL('../dist/typing/', import.meta.url)
const files = ['index.html', 'styles.css', 'keyboard.js', 'lessons.js', 'progress.js', 'app.js']

mkdirSync(destination, { recursive: true })
for (const file of files) {
  copyFileSync(new URL(file, source), new URL(file, destination))
}
