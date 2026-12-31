// Sidecar registration; component modules are independent Fast Refresh boundaries.
import sidecar from './.sidecar'
import { ButtonBody } from './Button'
import { PagesBody, type PagesProps } from './Pages'
import { GridBody, type GridProps } from './ListGrid'
import { GroupedListBody, type GroupedListProps } from './GroupedList'

export default sidecar({
  Button(view) {
    return view(({ Label, Disabled }) => sidecar.render(ButtonBody, { Label, Disabled, press: () => view.report.press() }))
  },
  Pages(view) {
    return view(({ Query, PageSize }) => renderPages({
      query: Query,
      pageSize: PageSize,
      renderItem: entity => view.slot.item(entity),
    }))
  },
  List(view) {
    return view(({ Query, StartAt, AutoLoad }) => renderGrid({
      query: Query,
      startAt: StartAt,
      autoLoad: AutoLoad,
      columns: 1,
      variableHeight: true,
      renderItem: entity => view.slot.item(entity),
      renderEmpty: view.slot.empty,
      keyFor: view.slot.key,
    }))
  },
  Grid(view) {
    return view(({ Query, StartAt, AutoLoad }) => renderGrid({
      query: Query,
      startAt: StartAt,
      autoLoad: AutoLoad,
      renderItem: entity => view.slot.item(entity),
    }))
  },
  GroupedList(view) {
    return view(({ Query, Items }) => renderGroupedList({
      headers: Query,
      items: Items,
      renderHeader: header => view.slot.header(header),
      renderItem: item => view.slot.item(item),
    }))
  },
})

function renderPages<entity>(props: PagesProps<entity>) {
  return sidecar.render(PagesBody<entity>, props)
}

function renderGrid<entity>(props: GridProps<entity>) {
  return sidecar.render(GridBody<entity>, props)
}

function renderGroupedList<Header, Item>(props: GroupedListProps<Header, Item>) {
  return sidecar.render(GroupedListBody<Header, Item>, props)
}
