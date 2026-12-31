// React Native implementation of the canonical Button parameters.
import { createElement, Button, type RenderOutput } from 'tao/platform'

export function ButtonBody({ Label, Disabled, press }: { Label: string; Disabled: boolean; press(): void }): RenderOutput {
  return createElement(Button, { title: Label, disabled: Disabled, onPress: press })
}
