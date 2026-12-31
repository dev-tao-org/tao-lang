// # Stockroom — post-MVP server execution exploration

// Stockroom reserves limited inventory. Two clients can request the last available item, but only one may reserve it. Expiring a reservation must return the allocated stock exactly once. This is a small illustrative app, not implemented Tao syntax, an actual backend, or an approved server contract. The paired TypeScript contains proposed calls only.

// import { Col, Text, Button, List, TextInput } from '@tao/ui'
// import { StackNavigation } from '@tao/navigation'

// let Stockroom = app(() => [
//    StackNavigation({ InitialScene: Home }),
//    server.schedule("every 5 minutes", ExpireReservations),
//    server.onCreated($Reservations, Reservation => NotifyReserved(Reservation)),
// ])

// let ReservationStatus = oneOf("held", "completed", "expired"); type ReservationStatus = caseType<typeof ReservationStatus>
// type Quantity = τ.number

// let $Products = data("Products", "Product", {
//    Name: { type: "text", index: true },
//    Available: { type: "number" },
//    Price: { type: "number" },
//    Reservations: link(() => $Reservations, "many", "Product"),
// }); type Product = data<typeof $Products>

// let $Reservations = data("Reservations", "Reservation", {
//    Product: link(() => $Products, "one", "Reservations"),
//    Quantity: { type: Quantity },
//    Total: { type: "number" },
//    ExpiresAt: { type: "time" },
//    Status: { type: ReservationStatus },
// }); type Reservation = data<typeof $Reservations>


// ## Client interaction

// The client displays inventory, but never decides whether a reservation can safely commit. An ordinary rename submits a replacement from the client, while the Reserve action crosses the server boundary.

// let Home = scene(({𝑟}:𝑆) => {
//    let Products = query.use($Products, { Name: true, Available: true })
//    𝑟(List(Products).𝔹(({item}) => item(ProductRow)))
// })

// let ProductRow = view((Product: Product, {𝑟}:𝑅) => {
//    let Name = draft.use<Product["Name"]>(Product.Name)
//    let Notice = draft.use(𝕋``)
//    let RequestReservation = action(async ({𝕕o}:𝐴) => { let _
//       _=𝕕o(Reserve(Product, ℕ(1))); let Reservation
//         Reservation = await _
//       set(Notice, 𝕋`Reserved until ${ Reservation.ExpiresAt }`)
//    })
//    𝑟(Col().𝔹(({𝑟}) => {
//       𝑟(TextInput(Name))
//       𝑟(Text(𝕋`Available: ${ Product.Available }`))
//       𝑟(Button(𝕋`Reserve`).𝔹(({on}) => on("press", RequestReservation)))
//       𝑟(Button(𝕋`Save name`).𝔹(({on}) => on("press", 𝔸(async ({update}) => { await update(Product, { Name }) }))))
//       𝑟(Text(Notice))
//    }))
// })


// ## Server execution

// The server modifier selects execution location. The server validates the caller, resolves the entity reference against authorized current data, and evaluates only the declared typed expression. Client arguments are captured and serialized; server fields are not captured as client values. A client call can suspend; a server-to-server invocation does not require another network round trip.

// let Quote = server.func((Price: Product["Price"], Quantity: Quantity): τ.number => {
//    return 𝑒(Price, х, Quantity)
// })

// let Reserve = server.action(async (Product: Product, Quantity: Quantity, {𝕕o}:𝐴) => { let _
//    /*completes with Reservation*/
//    _=𝕕o(ReserveStock(Product, Quantity)); let Reservation
//      Reservation = await _
//    return Reservation
// })

// A server transaction re-reads and checks capacity in the same atomic database work as creating the reservation. A failed check aborts all writes; do not prompt, send notifications or perform external work inside a replayable transaction. Retries of the same request must not allocate a second reservation.

// let ReserveStock = server.transaction(async (Product: Product, Quantity: Quantity, tx: TransactionContext) => {
//    await tx.read(Product, { Available: true, Price: true })
//    tx.require(Quantity > 0, "InvalidQuantity")
//    tx.require(Product.Available >= Quantity, "OutOfStock")
//    await tx.update(Product, { Available: Server.Sub(Server.Field("Available"), Server.Capture(Quantity)) })
//    let Total = Quote(Product.Price, Quantity)
//    let Reservation = await tx.create($Reservations, { Product, Quantity, Total, ExpiresAt: tx.nowPlusMinutes(5), Status: ReservationStatus.held })
//    return Reservation
// })

// let ReceiveStock = server.action(async (Product: Product, Quantity: Quantity, {update}:ServerActionContext) => {
//    checkPositive(Quantity)
//    await update(Product, { Available: Server.Add(Server.Field("Available"), Server.Capture(Quantity)) })
// })


// ## Scheduled work and events

// The scheduled action selects overdue reservations. Its transaction rechecks status and time on the server before releasing stock, so two workers cannot expire the same reservation twice. The event handler is triggered from committed data, not an optimistic client change. External notifications must deduplicate retries using a stable event identity.

// let ExpireReservations = server.action(async ({𝕕o,query}:ServerActionContext) => {
//    let Reservations = await query($Reservations, { with: { Status: ReservationStatus.held }, where: atMost("ExpiresAt", server.now()) })
//    for (let Reservation of Reservations) await 𝕕o(ExpireReservation(Reservation))
// })

// let ExpireReservation = server.transaction(async (Reservation: Reservation, tx: TransactionContext) => {
//    await tx.read(Reservation, { Status: true, ExpiresAt: true, Product: true, Quantity: true })
//    if (!tx.is(Reservation.Status, ReservationStatus.held)) return
//    if (!tx.isExpired(Reservation.ExpiresAt)) return
//    await tx.update(Reservation.Product, { Available: Server.Add(Server.Field("Available"), Server.Capture(Reservation.Quantity)) })
//    await tx.update(Reservation, { Status: ReservationStatus.expired })
// })

// declare const NotifyReserved: ServerActionDefinition<void, [Reservation]>


// ## Additional transformation shapes

// These independent examples extend the sample schema conceptually: Notes text, Tags set of text, Favorite yes/no, Shelf.Products ordered entity relation, Metadata keyed text values. They are alternative server transforms to explore, not an action executing every operation. Each expression is type-checked and compiled into serializable operations, with its field argument bound on the server. Order-dependent operations are not automatically conflict-free.

// '''
// await server.update(Product, { Available: Server.Add(Server.Field("Available"), Server.Literal(1)), Name: Server.Concat(Server.Field("Name"), Server.Literal(" suffix")) })
// await server.update(Product, { Available: Server.Sub(Server.Field("Available"), Server.Literal(1)), Name: Server.Concat(Server.Literal("Prefix "), Server.Field("Name")) })
// await server.update(Product, { Name: Server.Concat(Server.Literal("Prefix "), Server.Field("Name"), Server.Literal(" suffix")) })
// await server.update(Product, { Available: Server.Mul(Server.Field("Available"), Server.Literal(2)) })
// await server.update(Product, { Available: Server.Div(Server.Field("Available"), Server.Literal(2)) })
// await server.update(Product, { Available: Server.Min(Server.Field("Available"), Server.Literal(10)) })
// await server.update(Product, { Available: Server.Max(Server.Field("Available"), Server.Literal(1)) })
// await server.update(Product, { Available: Server.Clamp(Server.Field("Available"), Server.Literal(1), Server.Literal(10)) })
// await server.update(Product, { Favorite: Server.Not(Server.Field("Favorite")) })
// await server.update(Product, { Tags: Server.Include(Server.Field("Tags"), Server.Capture(Tag)) })
// await server.update(Product, { Tags: Server.Exclude(Server.Field("Tags"), Server.Capture(Tag)) })
// await server.update(Product, { Tags: Server.IncludeAll(Server.Field("Tags"), Server.Capture(NewTags)) })
// await server.update(Product, { Tags: Server.ExcludeAll(Server.Field("Tags"), Server.Capture(RemovedTags)) })
// await server.update(Shelf, { Products: Server.Append(Server.Field("Products"), Server.Capture(Product)) })
// await server.update(Shelf, { Products: Server.Prepend(Server.Field("Products"), Server.Capture(Product)) })
// await server.update(Shelf, { Products: Server.Remove(Server.Field("Products"), Server.Capture(Product)) })
// await server.update(Shelf, { Products: Server.InsertBefore(Server.Field("Products"), Server.Capture(Product), Server.Capture(Anchor)) })
// await server.update(Shelf, { Products: Server.MoveAfter(Server.Field("Products"), Server.Capture(Product), Server.Capture(Anchor)) })
// await server.update(Product, { Notes: Server.ReplaceAll(Server.Field("Notes"), Server.Literal("old"), Server.Literal("new")) })
// await server.update(Product, { Notes: Server.Trim(Server.Field("Notes")) })
// await server.update(Product, { Metadata: Server.Put(Server.Field("Metadata"), Server.Capture(Key), Server.Capture(Value)) })
// await server.update(Product, { Metadata: Server.RemoveKey(Server.Field("Metadata"), Server.Capture(Key)) })
// '''

// Questions to settle later: Which operations each provider guarantees, which pure functions are supported in server expressions, client-to-server cancellation and offline queuing, authorization, idempotency, transaction isolation and retry, and durable scheduling and event delivery. The existing client-side compiler and runtime are unchanged.
