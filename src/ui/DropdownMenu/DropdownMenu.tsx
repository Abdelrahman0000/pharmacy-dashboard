import * as Menu from '@radix-ui/react-dropdown-menu'
import styles from './DropdownMenu.module.css'
export const DropdownMenu = Menu.Root
export function DropdownTrigger({ children }: { children: React.ReactNode }) { return <Menu.Trigger asChild>{children}</Menu.Trigger> }
export function DropdownContent({ children }: { children: React.ReactNode }) { return <Menu.Portal><Menu.Content className={styles.content} align="end" sideOffset={6} dir="rtl">{children}</Menu.Content></Menu.Portal> }
export function DropdownItem({ children, onSelect }: { children: React.ReactNode; onSelect?: () => void }) { return <Menu.Item className={styles.item} onSelect={onSelect}>{children}</Menu.Item> }