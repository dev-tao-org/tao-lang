// Generated sidecar module for ui.tao. Do not edit.
import { registerSidecar, renderSidecar } from 'tao/runtime'
import type { RenderOutput } from 'tao/runtime'
import type { AutoLoadValue, DataEntity, Maybe, PageQuery, WindowQuery } from 'tao/runtime'

interface SidecarView<Parameters, Slots, Reports = {}> {
   (render: (parameters: Parameters) => RenderOutput): unknown
   readonly slot: Slots
   readonly report: Reports
}
type ItemSlot<entity> = { item(entity: entity): RenderOutput }
type WindowParameters<entity> = { Query: WindowQuery<entity>; StartAt: Maybe<entity>; AutoLoad: AutoLoadValue }
export interface UiImplementations {
   Button(view: SidecarView<{ Label: string; Disabled: boolean }, {}, { press(): void }>): unknown
   Pages<entity extends DataEntity>(view: SidecarView<{ Query: PageQuery<entity>; PageSize: Maybe<number> }, ItemSlot<entity>>): unknown
   List<entity extends DataEntity>(view: SidecarView<WindowParameters<entity>, ItemSlot<entity> & { empty?: () => RenderOutput; key?: (entity: entity) => string }>): unknown
   Grid<entity extends DataEntity>(view: SidecarView<WindowParameters<entity>, ItemSlot<entity>>): unknown
   /** Grouped lists obtain a child query per header through a typed function. Both the header query and the returned item queries need window loading. */
   GroupedList<Header extends DataEntity, Item extends DataEntity>(view: SidecarView<{ Query: WindowQuery<Header>; Items(header: Header): WindowQuery<Item> }, { header(header: Header): RenderOutput; item(item: Item): RenderOutput }>): unknown
}

const sidecar = Object.assign((implementations: UiImplementations) => registerSidecar(implementations), { render: renderSidecar })
export default sidecar
