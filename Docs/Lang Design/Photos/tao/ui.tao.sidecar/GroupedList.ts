import type { WindowQuery, WindowSession } from 'tao/runtime'
import { createElement, useEffect, useState, useSyncExternalStore, type RenderOutput } from 'tao/platform'
import { LoadingIndicator, Button, VirtualList, Text, Container } from 'tao/platform'

export type GroupedListProps<Header, Item> = {
  headers: WindowQuery<Header>
  items(header: Header): WindowQuery<Item>
  renderHeader(header: Header): RenderOutput
  renderItem(item: Item): RenderOutput
}

const groupBatchSize = 12

function useGroupWindow<T>(query: WindowQuery<T>) {
  const [active, setActive] = useState<{ query: WindowQuery<T>; session: WindowSession<T> }>()
  useEffect(() => {
    const session = query.openWindow()
    session.demand({ size: groupBatchSize })
    setActive({ query, session })
    return () => session.dispose()
  }, [query])
  return active?.query === query ? active.session : undefined
}

export function GroupedListBody<Header, Item>(props: GroupedListProps<Header, Item>) {
  const session = useGroupWindow(props.headers)
  return session
    ? createElement(GroupHeaders<Header, Item>, { ...props, session })
    : createElement(LoadingIndicator)
}

function GroupHeaders<Header, Item>(props: GroupedListProps<Header, Item> & { session: WindowSession<Header> }) {
  const { headers, session } = props
  const snapshot = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot)
  if (snapshot.failure && !snapshot.entities.length) return createElement(Button, { title: 'Retry', onPress: () => session.retry() })
  if (!snapshot.loaded) return createElement(LoadingIndicator)
  return createElement(VirtualList<Header>, {
    data: snapshot.entities,
    keyExtractor: header => headers.key(header),
    renderItem: ({ item: header }) => createElement(GroupBody<Header, Item>, { ...props, header }),
    onEndReached: () => {
      if (snapshot.hasAfter && !snapshot.loading && !snapshot.failure) session.extend('after', groupBatchSize)
    },
    ListEmptyComponent: createElement(Text, null, 'No groups'),
    ListFooterComponent: snapshot.failure ? createElement(Button, { title: 'Retry loading groups', onPress: () => session.retry() }) : null,
  })
}

function GroupBody<Header, Item>({ header, items, renderHeader, renderItem }: GroupedListProps<Header, Item> & { header: Header }) {
  const query = items(header)
  const session = useGroupWindow(query)
  return createElement(Container, null, renderHeader(header),
    session ? createElement(GroupItems<Item>, { query, session, renderItem }) : createElement(LoadingIndicator))
}

function GroupItems<Item>({ query, session, renderItem }: { query: WindowQuery<Item>; session: WindowSession<Item>; renderItem(item: Item): RenderOutput }) {
  const snapshot = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot)
  if (!snapshot.loaded && !snapshot.failure) return createElement(LoadingIndicator)
  return createElement(Container, null,
    ...snapshot.entities.map(item => createElement(Container, { key: query.key(item) }, renderItem(item))),
    snapshot.failure ? createElement(Button, { title: 'Retry', onPress: () => session.retry() }) :
      snapshot.hasAfter ? createElement(Button, { title: 'More', disabled: snapshot.loading, onPress: () => session.extend('after', groupBatchSize) }) :
        !snapshot.entities.length ? createElement(Text, null, 'No items') : null)
}
