import * as TabsPrimitive from '@radix-ui/react-tabs'
import styles from './Tabs.module.css'
export const Tabs = TabsPrimitive.Root
export function TabList({ children }: { children: React.ReactNode }) { return <TabsPrimitive.List className={styles.list}>{children}</TabsPrimitive.List> }
export function Tab({ value, children }: { value: string; children: React.ReactNode }) { return <TabsPrimitive.Trigger className={styles.tab} value={value}>{children}</TabsPrimitive.Trigger> }
export function TabPanel({ value, children }: { value: string; children: React.ReactNode }) { return <TabsPrimitive.Content className={styles.panel} value={value}>{children}</TabsPrimitive.Content> }