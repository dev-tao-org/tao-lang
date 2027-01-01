// Representative public API of the compiled ui.tao module; declaration-only fixture.
// The source's standalone sidecar modifiers select the separately registered implementation, not a different caller signature.
import type { τ, Editable, ObservedVersion, RenderNode, InteractiveNode, ListContext, RenderContext, Value, 𝕃, AutoLoadValue, CaseSet, caseType, DataEntity, PageQuery, WindowQuery } from 'tao/runtime'

export function Col(): RenderNode
export function Row(): RenderNode
export function Text(value: τ.text | τ.number | ObservedVersion<τ.text> | ObservedVersion<τ.number>): RenderNode
// Button.Disabled and its inverse Button.Enabled are resolved by the Tao compiler.
// The generated caller wrapper supplies no (Enabled) when the option is omitted.
export type ButtonDisabled = τ.boolean
export function Button(title: τ.text, options?: { Disabled?: ButtonDisabled }): InteractiveNode
export function TextInput(value: Editable<τ.text>): InteractiveNode
export interface ListNode<T> extends RenderNode {
   𝔹(body: (context: ListContext<T>) => void): RenderNode
}
export const AutoLoad: CaseSet<AutoLoadValue>
export type AutoLoad = caseType<typeof AutoLoad>
export function Pages<T extends Value<unknown>>(query: PageQuery<T>, options?: { PageSize?: τ.number }): ListNode<T>
export function Grid<T extends Value<unknown>>(query: WindowQuery<T>, options?: { StartAt?: T; AutoLoad?: AutoLoad }): ListNode<T>
export function List<T extends Value<unknown>>(query: WindowQuery<T>, options?: { StartAt?: T; AutoLoad?: AutoLoad }): ListNode<T>
export function List<T extends Value<unknown>>(items: 𝕃<T>): ListNode<T>
export interface GroupedListNode<Header, Item> extends RenderNode {
   𝔹(body: (context: RenderContext & { header(render: (header: Header, context: RenderContext) => void): void; item(render: (item: Item, context: RenderContext) => void): void }) => void): RenderNode
}
/** Grouped lists obtain a child query per header through a typed function. Both the header query and the returned item queries need window loading. */
export function GroupedList<Header extends DataEntity, Item extends DataEntity>(headers: WindowQuery<Header>, items: (header: Header) => WindowQuery<Item>): GroupedListNode<Header, Item>
