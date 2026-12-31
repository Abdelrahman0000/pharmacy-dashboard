import { Button } from '../Button/Button'
import styles from './Pagination.module.css'
export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  return <nav className={styles.pagination} aria-label="صفحات النتائج"><Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>السابق</Button><span className="tabular">صفحة {page} من {totalPages}</span><Button variant="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>التالي</Button></nav>
}