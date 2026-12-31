# Storage and provider integration

See [Photos](../Photos/Photos.tao) for the explicit upload-then-create and managed native storage-backed workflows. Both remain available as distinct nonexecuting examples while provider handoff and recovery are being designed.

The [explicit import sidecar sketch](Storage.sidecar.actions.ts) preserves picker, upload, progress and cancellation details from the older design. Its imports and API shape are historical. The current contracts and remaining work are in [Decisions](../Decisions.md#storage-optimistic-mutations-and-synchronization) and [Pre-MVP](../Pre-MVP.md).
