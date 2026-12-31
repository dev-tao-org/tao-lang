import type { Value } from './runtime'

type NumberValue = Value<number>
type TextValue = Value<string>

type BooleanValue = Value<boolean>

export type { NumberValue as number, TextValue as text, BooleanValue as boolean }
