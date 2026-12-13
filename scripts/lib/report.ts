import type { Report } from './brands.ts'

/** Prints problems; as annotations on the PR when run in GitHub Actions. */
export function printReport(report: Pick<Report, 'errors' | 'warnings'>) {
  const actions = process.env.GITHUB_ACTIONS === 'true'
  const line = (level: 'error' | 'warning', file: string, message: string) =>
    actions
      ? `::${level} file=${file}::${message.replace(/\r?\n/g, ' ')}`
      : `${level === 'error' ? 'ERROR' : 'warning'} ${file}: ${message}`
  for (const { file, message } of report.warnings) console.log(line('warning', file, message))
  for (const { file, message } of report.errors) console.log(line('error', file, message))
}
