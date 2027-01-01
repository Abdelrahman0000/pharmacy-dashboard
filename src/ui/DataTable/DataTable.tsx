import type { ReactNode } from 'react'
import styles from './DataTable.module.css'
export type Column<T> = { key: string; header: string; render: (row: T) => ReactNode }
type Props<T> = { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; loading?: boolean; empty?: ReactNode; error?: ReactNode }
export function DataTable<T>({ columns, rows, rowKey, loading = false, empty = 'لا توجد بيانات لعرضها', error }: Props<T>) {
  const span = Math.max(columns.length, 1)
  return <div className={styles.wrapper}><table className={styles.table}><thead><tr>{columns.map(column => <th key={column.key} scope="col">{column.header}</th>)}</tr></thead><tbody>{error ? <tr data-mobile-empty="true"><td colSpan={span} role="alert">{error}</td></tr> : loading ? <tr data-mobile-empty="true"><td colSpan={span} aria-busy="true">جارٍ تحميل البيانات…</td></tr> : rows.length ? rows.map(row => <tr key={rowKey(row)} data-mobile-row="true">{columns.map(column => <td key={column.key} data-label={column.header}>{column.render(row)}</td>)}</tr>) : <tr data-mobile-empty="true"><td colSpan={span}>{empty}</td></tr>}</tbody></table></div>
}