/** Side-effect entry imported first by `main.ts`, so Zerix data locations precede every path read. */

import { homedir } from 'node:os'
import { app } from 'electron'
import { applyZerixPaths } from './zerix-paths.ts'

applyZerixPaths(app, process.env, homedir())
