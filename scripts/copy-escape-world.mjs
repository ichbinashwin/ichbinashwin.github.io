import { cpSync, existsSync } from 'node:fs'

const source = new URL('../node_modules/@ichbinashwin/my-escape-world/dist/', import.meta.url)
const destination = new URL('../dist/games/my-escape-world/', import.meta.url)

if (!existsSync(new URL('index.html', source))) {
  throw new Error('My Escape World is not installed. Run npm ci with a token that can read GitHub Packages (see README.md).')
}
cpSync(source, destination, { recursive: true })
