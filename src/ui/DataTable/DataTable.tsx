import type { ReactNode } from 'react'
import styles from './DataTable.module.css'
export type Column<T> = { key: string; header: string; render: (row: T) => ReactNode }
type Props<T> = { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; loading?: boolean; empty?: ReactNode }
export function DataTable<T>({ columns, rows, rowKey, loading = false, empty = 'لا توجد بيانات لعرضها' }: Props<T>) {
  return <div className={styles.wrapper}><table className={styles.table}><thead><tr>{columns.map(column => <th key={column.key} scope="col">{column.header}</th>)}</tr></thead><tbody>{loading ? <tr><td colSpan={columns.length}>جارٍ تحميل البيانات…</td></tr> : rows.length ? rows.map(row => <tr key={rowKey(row)}>{columns.map(column => <td key={column.key}>{column.render(row)}</td>)}</tr>) : <tr><td colSpan={columns.length}>{empty}</td></tr>}</tbody></table></div>
}