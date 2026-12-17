import type { DataTableColumn, DataTableRowClickable, DataTableRowSelectable } from '../DataTable/types'
import type { DropdownActionItem, DropdownLabelItem, DropdownSeparatorItem } from '../Dropdown/types'

export type AsyncDataTableBatchAction<T = Record<string, any>>
  = | (Omit<DropdownActionItem, 'command'> & { action?: (selectedItems: T[]) => void })
    | DropdownSeparatorItem
    | DropdownLabelItem

export interface AsyncDataTableFetchParams {
  offset: number
  limit: number
  [key: string]: any
}

export interface AsyncDataTableFetchResult<T = Record<string, any>> {
  items: T[]
  total: number
}

export interface AsyncDataTableProps<T = Record<string, any>> {
  /** Async function to fetch data */
  fetchMethod: (params: AsyncDataTableFetchParams) => Promise<AsyncDataTableFetchResult<T>>
  /** Whether to auto fetch data on mount (default: true) */
  autoFetch?: boolean
  /** Column definitions */
  columns?: DataTableColumn[]
  /**
   * Whole query state (v-model:filters): the caller's own filter fields plus the
   * component-owned `page` / `size` / `sortBy` / `sortOrder`. Incoming changes to
   * the owned keys are adopted too, so an external panel can drive sorting and
   * paging. An absent owned key keeps the current value; `sortBy: null` clears
   * the sort. Changing anything else restarts at page 1.
   */
  filters?: Record<string, any>
  /** Whether to show top toolbar (undefined = auto when page size >= `topToolbarThreshold`) */
  showTopToolbar?: boolean
  /** Page-size threshold that triggers the top toolbar when `showTopToolbar` is undefined (default: 50) */
  topToolbarThreshold?: number
  /** Whether to show bottom toolbar (default: true) */
  showBottomToolbar?: boolean
  /** Available page size options */
  pageSizeOptions?: number[]
  /** Whether to show pagination controls (default: true) */
  showPagination?: boolean
  /** Whether rows are selectable */
  selectable?: boolean
  /** Per-row selection gate; `index` is relative to the current page. Rows returning false get a disabled checkbox and are skipped by "select all". */
  rowSelectable?: DataTableRowSelectable<T>
  /** Whether clicking anywhere on a row toggles its selection. Default: false — selection toggles only from the selection cell, leaving row clicks to `@rowClick`. */
  selectOnRowClick?: boolean
  /** Highlight a row from the fetched items by reference, independently of selection. */
  active?: T | null
  /** Whether rows are clickable (shows pointer cursor and pairs with `@rowClick`) */
  clickable?: boolean
  /** Per-row click gate: rows returning false neither emit `rowClick` nor show the pointer cursor. Selection is gated separately by `rowSelectable`. */
  rowClickable?: DataTableRowClickable<T>
  /** Row hover highlight. Default: true. Turn it off where the cells hold form controls — a tinted row reads as "not editable" there. Selected and active rows keep their highlight either way. */
  hoverable?: boolean
  /** Batch action definitions for selected rows */
  batchActions?: AsyncDataTableBatchAction<T>[]
  /** Selected rows (v-model:selection). Cleared whenever a fetch replaces the rows — paging, sorting, filtering, refresh. */
  selection?: T[]
}
