import type { WindowQuery, WindowSession, AutoLoadValue } from 'tao/runtime'
import { createElement, useEffect, useRef, useState, useSyncExternalStore, type RenderOutput } from 'tao/platform'
import { LoadingIndicator, Button, VirtualList, Text, Container, type LayoutEvent } from 'tao/platform'

export type GridProps<entity> = {
  query: WindowQuery<entity>
  startAt?: entity
  autoLoad: AutoLoadValue
  renderItem(entity: entity): RenderOutput
  columns?: number
  rowHeight?: number
  variableHeight?: boolean
  renderEmpty?: () => RenderOutput
  keyFor?: (entity: entity) => string
}

export function GridBody<entity>(props: GridProps<entity>) {
  const { query, startAt } = props
  const startKey = startAt === undefined ? undefined : query.key(startAt)
  const [layout, setLayout] = useState({ width: 0, height: 0 })
  const [active, setActive] = useState<{
    query: WindowQuery<entity>; startKey?: string; session: WindowSession<entity>
  }>()

  // Open the query only after the component is committed.
  useEffect(() => {
    const session = query.openWindow()
    setActive({ query, startKey, session })
    return () => session.dispose()
  }, [query, startKey])

  const onLayout = ({ nativeEvent: { layout: { width, height } } }: LayoutEvent) => {
    setLayout(old => old.width === width && old.height === height ? old : { width, height })
  }
  const columns = props.columns ?? Math.max(1, Math.floor(layout.width / 120))
  const estimatedRowHeight = props.variableHeight ? 44 : props.rowHeight ?? 120
  const size = columns * (Math.ceil(layout.height / estimatedRowHeight) + 2)
  const current = active?.query === query && active.startKey === startKey ? active : undefined

  return createElement(Container, { style: { flex: 1 }, onLayout },
    current && layout.width > 0 && layout.height > 0
      ? createElement(WindowGrid<entity>, {
          ...props, session: current.session, columns, size, width: layout.width,
        })
      : createElement(LoadingIndicator)
  )
}

function WindowGrid<entity>({ query, startAt, autoLoad, renderItem, session, columns, size, width, rowHeight = 120, variableHeight = false, renderEmpty, keyFor }:
  GridProps<entity> & { session: WindowSession<entity>; columns: number; size: number; width: number }
) {
  const snapshot = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot)
  const list = useRef<VirtualList<entity>>(null)
  const positioned = useRef(false)
  const retries = useRef(0)
  const scrollRetry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const visibleKey = useRef<string | undefined>(undefined)
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: { item: entity }[] }) => {
    if (viewableItems.length) visibleKey.current = query.key(viewableItems[0].item)
  }).current

  useEffect(() => {
    session.demand({ size, around: startAt })
  }, [session, size, startAt])

  useEffect(() => () => clearTimeout(scrollRetry.current), [])

  const requestMore = (direction: 'before' | 'after') => {
    const allowed = autoLoad === 'both' || autoLoad === direction
    const more = direction === 'before' ? snapshot.hasBefore : snapshot.hasAfter
    if (allowed && more && !snapshot.loading && !snapshot.failure) session.extend(direction, size)
  }

  const anchor = visibleKey.current ?? (startAt === undefined ? undefined : query.key(startAt))
  const index = anchor === undefined ? 0 : Math.max(0, snapshot.entities.findIndex(entity => query.key(entity) === anchor))
  const initialScrollIndex = Math.floor(index / columns)

  const positionList = () => {
    if (!variableHeight || positioned.current || startAt === undefined) return
    const startIndex = snapshot.entities.findIndex(entity => query.key(entity) === query.key(startAt))
    if (startIndex < 0 || !list.current) return
    positioned.current = true
    list.current.scrollToIndex({ index: startIndex, animated: false })
  }

  if (!snapshot.entities.length && snapshot.failure) return createElement(Button, { title: 'Retry', onPress: () => session.retry() })
  if (!snapshot.loaded) return createElement(LoadingIndicator)
  if (!snapshot.entities.length) return renderEmpty?.() ?? createElement(Text, null, 'No results')

  return createElement(Container, { style: { flex: 1 } },
    createElement(VirtualList<entity>, {
      ref: list,
      // VirtualList requires a remount when numColumns changes. Reopen at
      // the last visible entity rather than the top.
      key: columns,
      data: snapshot.entities,
      numColumns: columns,
      initialScrollIndex: variableHeight ? undefined : initialScrollIndex,
      getItemLayout: variableHeight ? undefined : (_, row) => ({ length: rowHeight, offset: rowHeight * row, index: row }),
      onContentSizeChange: variableHeight ? positionList : undefined,
      onScrollToIndexFailed: variableHeight ? ({ index, averageItemLength }) => {
        // Variable rows are measured by React Native. Approach the anchor, then retry once measured.
        list.current?.scrollToOffset({ offset: index * averageItemLength, animated: false })
        if (retries.current++ < 3) {
          clearTimeout(scrollRetry.current)
          scrollRetry.current = setTimeout(() => list.current?.scrollToIndex({ index, animated: false }), 100)
        }
      } : undefined,
      maintainVisibleContentPosition: { minIndexForVisible: 0 },
      keyExtractor: entity => keyFor?.(entity) ?? query.key(entity),
      renderItem: ({ item: entity }) => createElement(Container, {
        style: variableHeight ? { width: '100%' } : { width: width / columns, height: rowHeight },
      }, renderItem(entity)),
      onViewableItemsChanged,
      onStartReached: () => requestMore('before'),
      onEndReached: () => requestMore('after'),
      onStartReachedThreshold: 0.5,
      onEndReachedThreshold: 0.5,
    }),
    snapshot.failure && createElement(Button, { title: 'Retry loading more', onPress: () => session.retry() })
  )
}
