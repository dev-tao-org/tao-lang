import type { PageQuery, PageSession } from 'tao/runtime'
import { createElement, useEffect, useState, useSyncExternalStore, type RenderOutput } from 'tao/platform'
import { LoadingIndicator, Button, VirtualList, Text, Container, type LayoutEvent } from 'tao/platform'

export type PagesProps<entity> = {
  query: PageQuery<entity>
  pageSize?: number
  renderItem(entity: entity): RenderOutput
}

export function PagesBody<entity>(props: PagesProps<entity>) {
  const { query, pageSize } = props
  const [height, setHeight] = useState(0)
  const [active, setActive] = useState<{ query: PageQuery<entity>; session: PageSession<entity> }>()

  useEffect(() => {
    const session = query.openPage()
    setActive({ query, session })
    return () => session.dispose()
  }, [query])

  const onLayout = ({ nativeEvent: { layout } }: LayoutEvent) => setHeight(layout.height)
  const size = Math.max(1, Math.floor(pageSize ?? height / 44))
  const current = active?.query === query ? active : undefined

  return createElement(Container, { style: { flex: 1 } },
    // Measure the content area separately from the navigation controls.
    current
      ? createElement(PageContent<entity>, { ...props, session: current.session, size, height, onLayout })
      : createElement(Container, { style: { flex: 1 } }, createElement(LoadingIndicator))
  )
}

function PageContent<entity>({ query, pageSize, renderItem, session, size, height, onLayout }:
  PagesProps<entity> & { session: PageSession<entity>; size: number; height: number; onLayout(event: LayoutEvent): void }
) {
  const page = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot)

  useEffect(() => {
    if (height > 0) session.demand({ size })
  }, [session, size, height])

  const body = !page.loaded && !page.failure
    ? createElement(LoadingIndicator)
    : !page.entities.length
      ? createElement(Text, null, page.failure ? page.failure.message : 'No results')
      : createElement(VirtualList<entity>, {
          data: page.entities,
          scrollEnabled: pageSize !== undefined,
          keyExtractor: entity => query.key(entity),
          renderItem: ({ item: entity }) => createElement(Container, { style: { height: 44 } }, renderItem(entity)),
          getItemLayout: (_, index) => ({ length: 44, offset: index * 44, index }),
        })

  return createElement(Container, { style: { flex: 1 } },
    createElement(Container, { style: { flex: 1 }, onLayout }, body),
    createElement(Container, { style: { height: 48, flexDirection: 'row', justifyContent: 'space-between' } },
      createElement(Button, { title: 'Previous', disabled: !page.hasPrevious || page.loading, onPress: () => session.previous() }),
      createElement(Button, { title: 'Next', disabled: !page.hasNext || page.loading, onPress: () => session.next() }),
    ),
    page.failure && createElement(Button, { title: 'Retry', onPress: () => session.retry() }),
  )
}
