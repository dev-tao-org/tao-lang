// Historical nonexecuting sidecar sketch; not the current .sidecar.ts contract.
// Corresponding Tao examples and current decisions: ../Photos/Photos.tao and ../Decisions.md.
// @ts-nocheck

import { tao } from './ActionTracking.design.tao'

/** Button reports a press event. */
export function Button(view) {
  const onPress = () => view.report.press({ Time: new Date() })
  return view(({ Label, Disabled }) =>
    tao.render(tao.native.views.Button, {
      title: Label,
      disabled: Disabled,
      onPress: Disabled ? undefined : onPress,
    })
  )
}

// Album grid: viewport reporting and visibility-scoped prefetch
export function AlbumPhotoGrid(view) {
  const { FlatList, Image } = tao.native.views
  let snapshot
  let items = []
  let cancelPrefetch

  view.onMount(() => {
    const unsubscribe = view.observe(current => {
      snapshot = current
      refreshViewport()
    })
    return () => {
      snapshot = undefined
      items = []
      unsubscribe()
      cancelPrefetch?.()
      cancelPrefetch = undefined
    }
  })

  return view(function RenderGrid({ Pictures }) {
    return tao.render(FlatList, {
      data: Pictures.items,
      numColumns: 3,
      keyExtractor: picture => picture.Id,
      onViewableItemsChanged,
      renderItem: ({ item: picture }) =>
        tao.render(Image, {
          source: picture.Image.source(),
          style: { flex: 1, aspectRatio: 1 },
        }),
    })
  })

  function onViewableItemsChanged({ viewableItems }) {
    items = viewableItems
    refreshViewport()
  }

  function refreshViewport() {
    if (!snapshot) {
      return
    }
    const { props: { Pictures }, visible } = snapshot
    cancelPrefetch?.()
    cancelPrefetch = undefined
    view.report.visiblePicturesChanged(visible ? items.map(({ item }) => item) : [])
    if (!visible || !items.length) {
      return
    }
    const next = Math.max(...items.map(({ index }) => index ?? -1)) + 1
    cancelPrefetch = prefetchPictures(Pictures.items.slice(next, next + 3))
  }

  function prefetchPictures(pictures) {
    const controller = new AbortController()
    for (const { Image: image } of pictures) {
      // Use the same image source as render until a thumbnail variant is defined.
      image.prefetch({ signal: controller.signal }).catch(() => {})
    }
    return () => controller.abort()
  }
}
