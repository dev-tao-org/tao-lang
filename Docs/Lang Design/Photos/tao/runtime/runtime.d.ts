// Declaration-only sketch of the proposed Tao runtime. No implementation yet.
import type * as Core from './primitives'
export * as τ from './primitives'

declare const valueType: unique symbol
declare const draftType: unique symbol
declare const monitorType: unique symbol
declare const entityVersionType: unique symbol
declare const localType: unique symbol
declare const versionType: unique symbol
declare const renderType: unique symbol
declare const responseType: unique symbol
declare const sceneType: unique symbol
declare const promptType: unique symbol
declare const viewDefinitionType: unique symbol
declare const actionType: unique symbol
declare const actionInvocationType: unique symbol
declare const actionReportsType: unique symbol
declare const entityType: unique symbol
declare const designStyleType: unique symbol
declare const designType: unique symbol
declare const navigationType: unique symbol

export interface Value<T> {
   readonly [valueType]: T
   readonly version: Version<T>
   readonly is: ValueInquiry
}
// The compiler checks operand types. The runtime preserves live predicate evaluation.
export interface ValueInquiry {
   (other: Value<unknown>): Core.boolean
   readonly empty: Core.boolean
   '<'(right: Core.number): Core.boolean
   '>'(right: Core.number): Core.boolean
}
export interface Version<T> {
   readonly [versionType]: T
   is(source: Version<T>): Core.boolean
}
export type Draft<T extends Value<unknown>> = T & { readonly [draftType]: T; readonly has: {readonly edits: Core.boolean}; readonly is: T["is"] & {readonly proposal: Core.boolean} }
export type Local<T extends Value<unknown>> = T & { readonly [localType]: T }
export type Editable<T extends Value<unknown>> = Draft<T> | Local<T>
export type EntityDraft<S extends Schema> = Draft<Entity<S>> & { [K in keyof S]: Draft<Fields<S>[K]> }
export const draft: {
   use<S extends Schema>(initial: Entity<S> | EntityVersion<S>): EntityDraft<S>
   use<T extends Value<unknown>>(initial: T): Draft<T>
}
export const local: {
   use<T extends Value<unknown>>(initial: T): Local<T>
}

// Scoped observation retains immutable resulting revisions, not mutable handles.
export type ObservedVersion<T extends Value<unknown>> = Version<T> & { readonly [valueType]: T[typeof valueType] } & Readonly<Omit<T, keyof Value<unknown> | typeof draftType | typeof localType | typeof entityType | "has">>
export interface Monitor<T extends Value<unknown>> {
   readonly [monitorType]: T
   readonly first: ObservedVersion<T>
   readonly current: ObservedVersion<T>
   readonly did: {readonly change: Core.boolean; readonly not: {readonly change: Core.boolean}}
}
export const monitor: { use<T extends Value<unknown>>(source: T): Monitor<T> } & (<T extends Value<unknown>>(source: T) => Monitor<T>)
export function versions<T extends Value<unknown>>(source: Monitor<T>): 𝕃<ObservedVersion<T>>
export function reset<T extends Value<unknown>>(target: Editable<T> | Monitor<T>): void
export type EntityVersion<S extends Schema> = Version<Entity<S>> & Readonly<Fields<S>> & {readonly [entityVersionType]: S}
export interface ConflictOf<E extends DataEntity> {
   readonly entity: E
   readonly our: EntityVersion<E[typeof entityType]>
   readonly their: EntityVersion<E[typeof entityType]>
   readonly proposal: Maybe<EntityDraft<E[typeof entityType]>>
   readonly has: {readonly proposal: Core.boolean}
}
export function propose<S extends Schema>(candidate: EntityVersion<S> | EntityDraft<S>): void

// Missing values or false Boolean predicates signal normal completion of the current managed invocation; a supplied failure branch can signal a typed failure. No mutable global action context.
export function check<T>(result: T, onMissing?: () => never): asserts result is Exclude<T, undefined>

export const yes: Core.boolean
export const no: Core.boolean
export function not(value: Core.boolean): Core.boolean
export function ℕ(value: number): Core.number
export function 𝕋(strings: TemplateStringsArray, ...values: Maybe<Value<unknown>>[]): Core.text
export type 𝕀<Fields> = Value<Fields> & Fields
export function 𝕀<T extends Value<unknown>>(fields: T extends Value<infer Fields> ? Fields : never): T
export type 𝕃<Item> = Value<readonly Item[]>
export function 𝕃<T extends Value<readonly unknown[]>>(items: T extends 𝕃<infer Item> ? readonly Item[] : never): T
export type CaseSet<Names extends string> = { readonly [Name in Names]: Value<Name> }
export type caseType<C> = C[keyof C]
export function oneOf<const Names extends string>(...names: Names[]): CaseSet<Names>
export type Maybe<T> = T | undefined

export const ᐩ: unique symbol
export const ー: unique symbol
export const х: unique symbol
export const 𝘭: unique symbol
export function 𝑒(left: Core.number, operator: typeof ᐩ | typeof ー | typeof х | typeof 𝘭, right: Core.number): Core.number
export function set<T extends Value<unknown>>(target: Editable<T>, value: NoInfer<T>): void

// Style names resolve against the mounted app's design during rendering, not at declaration time.
// Entries remain ordered, so local entries can override a named bundle.
export interface DesignStyle<Name extends string = string> { readonly [designStyleType]: Name }
type StyleEntry<ColorName extends string = never, SizeName extends string = never> =
   | DesignStyle
   | readonly ["align", "left" | "right" | "top" | "bottom" | "center"]
   | readonly ["square" | "size" | "height" | "gap" | "pad" | "radius", Core.number | SizeName]
   | readonly ["weight", Core.number]
   | readonly ["background" | "ink", ColorName | `#${string}`]
export function 𝑠<const Name extends string>(name: Name): DesignStyle<Name>
export function 𝑠<const Pair extends Extract<StyleEntry<string, string>, readonly [string, unknown]>>(...entry: Pair): Pair
type DesignSize = readonly [number, "px" | "rem"]
export interface DesignDefinition<Names extends string> {
   readonly [designType]: true
   readonly styles: { readonly [Name in Names]: DesignStyle<Name> }
}
export function design<
   const Colors extends Record<string, `#${string}`>,
   const Sizes extends Record<string, DesignSize>,
   const Styles extends Record<string, readonly StyleEntry<keyof Colors & string, keyof Sizes & string>[]>,
>(definition: { colors: Colors, sizes: Sizes, styles: Styles }): DesignDefinition<keyof Styles & string>

export interface RenderNode {
   readonly [renderType]: true
   𝔹(body: (context: RenderContext) => void): RenderNode
   style(entries: readonly StyleEntry[]): this
}
export interface InteractiveContext extends RenderContext {
   on(event: string, handler: ActionDefinition<unknown>): void
}
export interface InteractiveNode extends RenderNode {
   𝔹(body: (context: InteractiveContext) => void): this
}
export type Renderable = RenderNode | Core.text | Core.number
// A fresh collector belongs to one synchronous render body. No shared/global output buffer.
export type Render = (node: Renderable) => void
// These keywords register behavior in the current render body directly.
export interface RenderContext {
   𝑟: Render
   content(): void
   guard<T>(value: Value<T>, cases?: GuardCases): void
   list<Item>(items: 𝕃<Item>, body: (item: Item, context: RenderContext) => void): void
   when(condition: Core.boolean, body: (context: RenderContext) => void): void
   when<Args extends unknown[]>(match: RetainedReport<Args>, body: (...args: [...Args, RenderContext]) => void): void
   when<T extends Value<unknown>>(value: Value<Maybe<T>>, cases: readonly [typeof missing, (context: RenderContext) => void, typeof present, (value: T, context: RenderContext) => void]): void
   when<T extends Value<unknown>>(value: Draft<T>, cases: ValueCases<T>): void
   when<T extends Value<unknown>>(value: T, cases: ValueCases<NoInfer<T>>): void
   when<R, Args extends unknown[], Reports extends ReportMap>(target: ActionDefinition<R, Args, Reports> | Run<R, Reports>, cases: readonly RetainedReportCase<NoInfer<Reports>>[]): void
   activity(cases?: ActivityCases): void
   activity<R, Args extends unknown[], Reports extends ReportMap>(target: ActionDefinition<R, Args, Reports> | Run<R, Reports>, cases?: ActivityCases<R>): void
}
// List owns these slot registrations; the configuration body runs even with zero items.
export interface ListContext<T> extends RenderContext {
   key(renderKey: (item: T) => Core.text | Core.number | DataEntity): void
   item(renderItem: ViewDefinition<[T]>): void
   item(renderItem: (item: T, context: RenderContext) => void): void
   empty(renderEmpty: (context: RenderContext) => void): void
}
// Scene chrome belongs to its navigator; toolbar bodies collect separately from content.
export interface PromptContext extends RenderContext {}
export interface SceneContext extends RenderContext {
   title(value: Core.text): void
   toolbar(node: RenderNode): void
   toolbar(body: (context: RenderContext) => void): void
}
// Case arrays describe selection; each selected branch has its own collector.
// Tao validates the alternating match/branch structure; the flat array preserves arbitrary case counts.
type ValueCases<T> = readonly (T | typeof otherwise | ((context: RenderContext) => void))[]
// Activity dispatches by outcome for each matching occurrence; it is not an ordered first-match expression.
export interface ActivityCases<Result = void> {
   active?: (context: RenderContext) => void
   failed?: (failure: Failure, context: RenderContext) => void
   completed?: (...args: [Result] extends [void] ? [context: RenderContext] : [result: Result, context: RenderContext]) => void
}
type SlotMap = Record<string, unknown[]>
export interface SlotRenderContext<Slots extends SlotMap = {}> {
   // Lazy placement descriptors render caller-owned slot content in the receiving scope.
   slot<Name extends keyof Slots & string>(name: Name, ...args: Slots[Name]): RenderNode
}
export interface SlotFillContext<Slots extends SlotMap> {
   slot<Name extends keyof Slots & string>(name: Name, body: (...args: [...Slots[Name], RenderContext]) => void): void
}
type ReportMap = Record<string, Value<unknown> | void>
type ReportArgs<Payload> = [Payload] extends [void] ? [] : [Payload]
// The emitter belongs to a mounted view instance, not the static view definition.
export interface ReportContext<Reports extends ReportMap> {
   report<Name extends keyof Reports & string>(name: Name, ...payload: ReportArgs<Reports[Name]>): void
}
export interface ReportHandlerContext<Reports extends ReportMap> {
   on<Name extends keyof Reports & string>(name: Name, handler: ActionDefinition<unknown, ReportArgs<Reports[Name]>>): void
}
export type ViewReportContext<Reports extends ReportMap, Slots extends SlotMap = {}> = RenderContext & ReportContext<Reports> & SlotRenderContext<Slots>
export type ViewHandlerContext<Reports extends ReportMap> = RenderContext & ReportHandlerContext<Reports>
export type ActionReportContext<Reports extends ReportMap> = ActionContext & ReportContext<Reports>
export interface ViewInvocation<Response, Reports extends ReportMap = {}, Slots extends SlotMap = {}> extends RenderNode {
   readonly [responseType]: Response
   𝔹(body: (context: RenderContext & ReportHandlerContext<Reports> & SlotFillContext<Slots>) => void): this
}
export interface SceneInvocation extends ViewInvocation<never> { readonly [sceneType]: true }
export interface ViewDefinition<Args extends unknown[], Response = never, Reports extends ReportMap = {}, Slots extends SlotMap = {}> {
   readonly [viewDefinitionType]: true
   (...args: Args): ViewInvocation<Response, Reports, Slots>
}
// Prompts render only through an ask; they are not ordinary RenderNodes.
export interface PromptInvocation<Response extends Value<unknown>, Reports extends ReportMap = {}, Slots extends SlotMap = {}> {
   readonly [promptType]: true
   readonly [responseType]: Response
   𝔹(body: (context: RenderContext & ReportHandlerContext<Reports> & SlotFillContext<Slots>) => void): this
}
export interface PromptDefinition<Args extends unknown[], Response extends Value<unknown>, Reports extends ReportMap = {}, Slots extends SlotMap = {}> {
   (...args: Args): PromptInvocation<Response, Reports, Slots>
}
export function prompt<Response extends Value<unknown>>(): <Args extends unknown[] = []>(body: (...args: [...Args, PromptContext]) => void) => PromptDefinition<Args, Response>
export interface SceneDefinition<Args extends unknown[]> { (...args: Args): SceneInvocation }
export function view(body: (context: RenderContext) => void): ViewDefinition<[]>
export function view<Args extends unknown[]>(body: (...args: [...Args, RenderContext]) => void): ViewDefinition<Args>
export function view<Args extends unknown[], Reports extends ReportMap, Slots extends SlotMap>(body: (...args: [...Args, ViewReportContext<Reports, Slots>]) => void): ViewDefinition<Args, never, Reports, Slots>
export function scene<Args extends unknown[] = []>(body: (...args: [...Args, SceneContext]) => void): SceneDefinition<Args>
export interface NavigationDefinition extends RenderNode { readonly [navigationType]: true }
// App body entries are matched by their descriptor kind, not by position or a property name.
export function app(body: () => readonly (NavigationDefinition | DesignDefinition<string>)[]): { registerAppRootComponent(): void }
export function func<Args extends unknown[], Result extends Value<unknown>>(body: (...args: Args) => Result): (...args: Args) => Result

export interface ActionDefinition<Result, Args extends unknown[] = [], Reports extends ReportMap = {}> {
   readonly [actionType]: Result
   readonly [actionReportsType]: Reports
   readonly did: { report<Name extends keyof Reports & string>(name: Name): RetainedReport<ReportArgs<Reports[Name]>> }
   // Construct a deferred invocation. Read/capture arguments when the run starts, not here.
   (...args: Args): ActionInvocation<Result, Reports>
}
export interface ActionInvocation<Result, Reports extends ReportMap = {}> {
   readonly [actionInvocationType]: Result
   readonly [actionReportsType]: Reports
   𝔹(body: (context: ReportHandlerContext<Reports>) => void): this
}
export type ActionTarget<Result, Reports extends ReportMap = {}> = ActionDefinition<Result, [], Reports> | ActionInvocation<Result, Reports>
// Managed run retains its structured terminal outcome. Ordinary do/wait exposes the success value.
export type ActionOutcome<T> =
   | { status: "completed", value: T }
   | { status: "failed", failure: Failure }
   | { status: "cancelled" }

export interface Run<Result, Reports extends ReportMap = {}> {
   readonly [actionReportsType]: Reports
   readonly did: { report<Name extends keyof Reports & string>(name: Name): RetainedReport<ReportArgs<Reports[Name]>> }
   wait(): Promise<Result>
   outcome(): Promise<ActionOutcome<Result>>
}
type ActionCases<T> = readonly (T | typeof otherwise | ((value: T) => Core.boolean) | (() => void | Promise<void>))[]
export interface ActionContext {
   // Intrinsic finalization event; the invocation awaits every registered handler before settling.
   on(event: "cleanup", handler: ActionDefinition<unknown>): void
   ask<R extends Value<unknown>, Reports extends ReportMap, Slots extends SlotMap>(invocation: PromptInvocation<R, Reports, Slots>): Promise<Maybe<R>>
   show(invocation: SceneInvocation): void
   present<R, Reports extends ReportMap, Slots extends SlotMap>(invocation: ViewInvocation<R, Reports, Slots>): void
   dismiss(): void
   fail<Code extends string>(code: Code, message: Core.text): never
   respond(value: Value<unknown>): void
   when<T extends Value<unknown>>(value: Maybe<T>, body: () => void | Promise<void>): void
   when<T extends Value<unknown>>(value: Draft<T>, cases: ActionCases<T>): void
   when<T extends Value<unknown>>(value: T, cases: ActionCases<T>): void
   // Foreground execution rejects on failure or cancellation; neither is a missing success.
   𝕕o<R, Reports extends ReportMap>(definition: ActionTarget<R, Reports>): Promise<R>
   background<R, Reports extends ReportMap>(name: Maybe<string>, _do: ActionContext["𝕕o"], definition: ActionTarget<R, Reports>): Run<R, Reports>
   query<S extends Schema>(entity: Entity<S>, projection: Projection<S>): Promise<void>
   create<S extends Schema>(collection: DataCollection<S>, fields: CreateFields<S>): Promise<data<DataCollection<S>>>
   update<S extends Schema>(entity: Entity<S>, fields: Partial<Fields<NoInfer<S>>> | EntityDraft<NoInfer<S>>): Promise<void>
   𝕕elete<S extends Schema>(entity: Entity<S>): Promise<void>
   resolve<E extends DataEntity>(conflict: ConflictOf<E>): Promise<void>
}
export function action<R>(body: (context: ActionContext) => R | Promise<R>): ActionDefinition<R>
export function action<Args extends unknown[], R>(body: (...args: [...Args, ActionContext]) => R | Promise<R>): ActionDefinition<R, Args>
export function action<Args extends unknown[], R, Reports extends ReportMap>(body: (...args: [...Args, ActionReportContext<Reports>]) => R | Promise<R>): ActionDefinition<R, Args, Reports>
export function 𝔸<R>(body: (context: ActionContext) => R | Promise<R>): ActionDefinition<R>
export function 𝔸<Args extends unknown[], R>(body: (...args: Args) => R | Promise<R>): ActionDefinition<R, Args>
type WaitResult<T> = T extends Run<infer Result, infer _Reports> ? Result : Awaited<T>
export function wait<Runs extends (Run<unknown, ReportMap> | PromiseLike<unknown>)[]>(...runs: Runs): Promise<{ [Index in keyof Runs]: WaitResult<Runs[Index]> }>
export const otherwise: unique symbol
export const missing: unique symbol
export const present: unique symbol
export const loading: unique symbol
export const unavailable: unique symbol
export const failed: unique symbol
export const active: unique symbol
export const completed: unique symbol
declare const retainedReportType: unique symbol
export interface RetainedReport<Args extends unknown[]> { readonly [retainedReportType]: Args }
declare const did: { readonly report: unique symbol }
export type Failure = 𝕀<{ Message: Core.text }>
type GuardBranch = readonly [typeof loading | typeof unavailable | typeof failed, (context: RenderContext) => void]
type GuardCases = GuardBranch | readonly [...GuardBranch, ...GuardBranch] | readonly [...GuardBranch, ...GuardBranch, ...GuardBranch]
type RetainedReportCase<Reports extends ReportMap> = {
   [Name in keyof Reports & string]: readonly [typeof did.report, Name, (...args: [...ReportArgs<Reports[Name]>, RenderContext]) => void]
}[keyof Reports & string]
// An action-name selector observes the latest matching report, even after the run completes.
// A Run selector restricts the observation to that exact run.

type Primitive = 'text' | 'number'
type PrimitiveSpec = Primitive | { type: Primitive; index?: true; unique?: true; default?: Value<unknown> }
export interface LinkSpec<Related extends Schema, Cardinality extends "one" | "many"> {
   readonly target: () => DataCollection<Related>
   readonly cardinality: Cardinality
   readonly inverse: string
}
export function link<Related extends Schema, Cardinality extends "one" | "many">(target: () => DataCollection<Related>, cardinality: Cardinality, inverse: keyof Related & string): LinkSpec<Related, Cardinality>
interface Schema { [field: string]: PrimitiveSpec | { readonly target: () => unknown; readonly cardinality: "one" | "many"; readonly inverse: string } }
type FieldValue<F> = F extends { type: infer P } ? FieldValue<P> : F extends 'text' ? Core.text : F extends 'number' ? Core.number : F extends LinkSpec<infer Related, infer Cardinality> ? Cardinality extends "one" ? Entity<Related> : DataQuery<Entity<Related>> : never
type Fields<S extends Schema> = { [K in keyof S]: FieldValue<S[K]> }
type DefaultFields<S extends Schema> = { [K in keyof S]: S[K] extends { default: Value<unknown> } ? K : never }[keyof S]
type InverseFields<S extends Schema> = { [K in keyof S]: S[K] extends { cardinality: "many" } ? K : never }[keyof S]
type CreateFields<S extends Schema> = Omit<Fields<S>, DefaultFields<S> | InverseFields<S>> & Partial<Pick<Fields<S>, DefaultFields<S>>>
export type DataEntity = Value<unknown> & { readonly [entityType]: Schema }
export type Entity<S extends Schema> = 𝕀<Fields<S>> & { readonly [entityType]: S }
type Projection<S extends Schema> = { [K in keyof S]?: S[K] extends LinkSpec<infer Related, infer Cardinality> ? Cardinality extends "many" ? { range?: { readonly from: number, readonly through: number }, fields: Projection<Related> } : { fields: Projection<Related> } : true }
export interface DataCollection<S extends Schema> {
   readonly schema: S
}
export type data<C> = C extends DataCollection<infer S> ? Entity<S> : never
export function data<const S extends Schema>(plural: string, singular: string, schema: S): DataCollection<S>
type QueryOptions<S extends Schema> = { with?: Partial<Fields<S>>; orderBy?: readonly (keyof S & string)[] }
export const query: {
   use<S extends Schema>(collection: DataCollection<S>, projection: Projection<S>, options?: QueryOptions<S>): DataQuery<Entity<S>>
   one<S extends Schema>(collection: DataCollection<S>, projection: Projection<S>, options: QueryOptions<S>): Entity<S>
   maybe<S extends Schema>(collection: DataCollection<S>, projection: Projection<S>, options: QueryOptions<S>): Value<Maybe<Entity<S>>>
   // Request coverage on this exact reactive entity handle; do not create a second identity or binding.
   use<S extends Schema>(entity: Entity<S>, projection: Projection<S>): void
   // Refine a query descriptor without starting I/O or using a hook; demand comes from its consumer.
   project<S extends Schema>(source: DataQuery<Entity<S>>, projection: Projection<S> | { range: { readonly from: number, readonly through: number }, fields: Projection<S> }): DataQuery<Entity<S>>
}

// Generated consumer-facing capability contracts. Page and window sessions
// share the ordered-range engine; neither exposes provider cursors.
export type AutoLoadValue = 'before' | 'after' | 'both' | 'none'
interface QueryAccess<entity> { key(entity: entity): string }
interface QuerySnapshot<entity> {
   entities: readonly entity[]
   loaded: boolean
   loading: boolean
   failure?: Error
}
interface QuerySession<entity, Snapshot extends QuerySnapshot<entity>> {
   subscribe: (listener: () => void) => () => void
   snapshot: () => Snapshot
   retry(): void
   dispose(): void
}
export interface PageSession<entity> extends QuerySession<entity, QuerySnapshot<entity> & { hasPrevious: boolean; hasNext: boolean }> {
   demand(request: { size: number }): void
   previous(): void
   next(): void
}
export interface WindowSession<entity> extends QuerySession<entity, QuerySnapshot<entity> & { hasBefore: boolean; hasAfter: boolean }> {
   demand(request: { size: number; around?: entity }): void
   extend(direction: 'before' | 'after', size: number): void
}
export interface PageQuery<entity> extends QueryAccess<entity> { openPage(): PageSession<entity> }
export interface WindowQuery<entity> extends QueryAccess<entity> { openWindow(): WindowSession<entity> }
export interface DataQuery<entity> extends 𝕃<entity>, PageQuery<entity>, WindowQuery<entity> {}

export function registerSidecar<Implementations>(implementations: Implementations): Implementations
export type { RenderOutput } from 'tao/platform'
export function renderSidecar<Parameters>(component: (parameters: Parameters) => import('tao/platform').RenderOutput, parameters: Parameters): import('tao/platform').RenderOutput
