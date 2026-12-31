// Historical nonexecuting sidecar sketch; not the current .sidecar.ts contract.
// Corresponding Tao examples and current decisions: ../Photos/Photos.tao and ../Decisions.md.
// @ts-nocheck

import { sidecar, tao } from './ActionTracking.design.tao'

export default sidecar({ NativeGetPhotos, UploadPhoto })

/** NativeGetPhotos opens the photo picker and returns the user's selected photos. */
function NativeGetPhotos(action) {
  return action(
    function LaunchPicker() {
      return action.step(tao.native.ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
      }))
    },
    function MapPhotos(result) {
      // Expo's picker promise has no abort signal. Tao must suppress this
      // continuation after action cancellation, even if the picker stays open.
      if (result.canceled) {
        return action.complete()
      }
      return action.complete(result.assets.map(asset => {
        const file = tao.files.local({
          uri: asset.uri,
          body: asset.file ?? { uri: asset.uri },
          contentType: asset.mimeType || asset.file?.type || 'application/octet-stream',
        })
        return { Image: file.asImage(), File: file }
      }))
    },
  )
}

/** UploadPhoto returns a storage-backed image after the transfer succeeds. */
function UploadPhoto(action) {
  const PhotosAPI = 'https://photos.example.invalid'
  return action(
    function UploadPhoto({ Photo, upload }) {
      const file = Photo.File
      const contentType = file.contentType
      return action.step(
        { file, contentType, upload },
        mustFetch(`${PhotosAPI}/uploads`, {
          method: 'POST',
          body: JSON.stringify({ contentType }),
          headers: { 'Content-Type': 'application/json' },
          signal: action.signal,
        }),
      )
    },
    function ParseResponse({ file, contentType, upload }, response) {
      return action.step({ file, contentType, upload }, response.json())
    },
    function TransferPhoto({ file, contentType, upload }, reservation) {
      const objectKey = `uploads/${reservation.id}`
      const url = `${PhotosAPI}/${objectKey}`
      return action.complete(
        tao.storage.remoteImage({ objectKey, contentType }),
        uploadFile(url, file.requestBody(), contentType, action.signal, percent => {
          upload.updateProgress(percent)
        }),
      )
    },
  )
}

// Utils
////////

/** mustFetch validates the server's response and throws an error if it's not OK. */
function mustFetch(url: string, options: RequestInit): Promise<Response> {
  return fetch(url, options).then(response => {
    if (!response.ok) {
      throw new Error(`Upload reservation failed: HTTP ${response.status}`)
    }
    return response
  })
}

/** uploadFile uploads a file to the server and reports progress. */
function uploadFile(
  url: string,
  body: Blob | { uri: string },
  contentType: string,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const request = new XMLHttpRequest()
    const abort = () => request.abort()
    request.upload.onprogress = ({ lengthComputable, loaded, total }) => {
      // Reserve 100% for a successful server response.
      if (!signal.aborted && lengthComputable && total > 0 && loaded < total) {
        try {
          onProgress((loaded / total) * 100)
        } catch (error) {
          reject(error)
          request.abort()
        }
      }
    }
    request.open('PUT', url)
    request.setRequestHeader('Content-Type', contentType)
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(`Upload failed: HTTP ${request.status}`))
        return
      }
      try {
        signal.throwIfAborted()
        // Tao still has to create the Picture after the transfer.
        onProgress(100)
        resolve()
      } catch (error) {
        reject(error)
      }
    }
    request.onerror = () => reject(new Error('Upload failed: network error'))
    request.onabort = () => reject(signal.reason ?? new DOMException('Upload canceled', 'AbortError'))
    request.onloadend = () => signal.removeEventListener('abort', abort)
    signal.addEventListener('abort', abort, { once: true })
    try {
      // Browsers send a Blob; React Native can send a URI-backed body.
      request.send(body)
    } catch (error) {
      signal.removeEventListener('abort', abort)
      reject(error)
    }
  })
}
