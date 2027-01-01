/*     PRELUDE:     */ import { yes, not, check, type τ, type Maybe, type LinkSpec, type DataCollection, type caseType, type ActionContext as 𝐴, type ActionDefinition, monitor, versions, reset, resolve, type RenderContext as 𝑅, type PromptContext as 𝑃, type SceneContext as 𝑆, type ViewReportContext as 𝑉, type ActionReportContext as 𝑄, app, design, view, scene, prompt, func, local, draft, action, wait, 𝔸, otherwise, missing, present, oneOf, data, link, query, loading, unavailable, failed, ℕ, 𝕋, 𝑒, ᐩ, ー, х, 𝘭, 𝑠, set } from 'tao/runtime'





import { Col, Row, Text, Button, List, Grid, Pages, GroupedList, AutoLoad, TextInput } from '@tao/ui'
import { StackNavigation } from '@tao/navigation'

// # Photos compilation examples

// Photos lets the user manage photos and edit their titles.
// The examples below demonstrate how Tao compiles to a React Native runtime.
// The companion ../Decisions.md records conventions and behavior not evident from the examples.


// ## Application and data

/*public*/
let Photos = app(() => [
   StackNavigation( {
      InitialScene: Home
   } ),
   PhotosDesign
])

let PhotosDesign = design( {
   colors: {
      surface: "#fffdf8",
      ink: "#172019",
      accent: "#3f7657",
   },
   sizes: {
      small: [8, "px"],
      heading: [20, "px"],
   },
   styles: {
      Text: [𝑠( "ink", "ink" )],
      smallPadGap: [𝑠( "pad", "small" ), 𝑠( "gap", "small" )],
      photoCard: [𝑠( "background", "surface" ), 𝑠( "smallPadGap" )],
      photoTitle: [𝑠( "size", "heading" ), 𝑠( "weight", ℕ( 700 ) ), 𝑠( "ink", "accent" )],
   },
} )

let $Pictures: DataCollection<PictureSchema> = data( "Pictures", "Picture", {
   Title: { type: "text", index: true },
   Copies: { type: "number", default: ℕ( 1 ) },
   Album: link( () => $Albums, "one", "Pictures" ),
} ); type PictureSchema = { Title: { type: "text", index: true }, Copies: { type: "number", default: τ.number }, Album: LinkSpec<AlbumSchema, "one"> }; type Picture = data< typeof $Pictures >

let $Albums: DataCollection<AlbumSchema> = data( "Albums", "Album", {
   Name: { type: "text", unique: true },
   Pictures: link( () => $Pictures, "many", "Album" ),
} ); type AlbumSchema = { Name: { type: "text", unique: true }, Pictures: LinkSpec<PictureSchema, "many"> }; type Album = data< typeof $Albums >


// ## Home

/*public*/
let Home = scene(({𝑟,title}:𝑆) => {
   title( 𝕋`Photos` )

   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( Button ( 𝕋`Picture library` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PictureLibrary() )) ) }) )
      𝑟( Button ( 𝕋`Albums` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( AlbumBrowser() )) ) }) )
      𝑟( Button ( 𝕋`Select pictures` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PictureSelection() )) ) }) )
      𝑟( Button ( 𝕋`Print order` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PrintOrder() )) ) }) )
   }) )
})


// ## Picture library and local editing

// Each keyed picture row owns its view state. A conditional editor owns its draft, and the card places unnamed caller content.

let PictureLibrary = scene(function PictureLibrary({𝑟,title}:𝑆) {
   title( 𝕋`Picture library` )
   let SearchTitle = draft.use< Picture["Title"] >( 𝕋`` )
   let Pictures = query.use( $Pictures, { Title: true, Copies: true, Album: { fields: { Name: true } } } )

   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( Button ( 𝕋`Browse gallery` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PictureGallery( undefined ) )) ) }) )
      𝑟( Col().𝔹(({ 𝑟, guard }) => {
         guard( Pictures )
         𝑟( List ( Pictures ).𝔹(({ key, item, empty }) => {
            key((Picture: Picture) => Picture)
            item( PictureRow )
            empty(({ 𝑟 }) => 𝑟( 𝕋`No stored photos` ))
         }) )
      }) )
      𝑟( Text ( 𝕋`Find by exact title` ) )
      𝑟( TextInput ( SearchTitle ) )
      𝑟( PicturesMatchingTitle ( SearchTitle ) )
   }) )
})

let PictureRowMode = oneOf( "preview", "editing" ); type PictureRowMode = caseType<typeof PictureRowMode>

let PictureRow = view((Picture: Picture, {𝑟}:𝑅) => {
   let Mode = draft.use< PictureRowMode >( PictureRowMode.preview )
   let DoubleCopies = action(async ({update}:𝐴) => {
      let CopiesForTwo = Picture.Copies
      await update( Picture, { Copies: 𝑒( CopiesForTwo, х, ℕ( 2 ) ) } ) // The typed expression supplies Picture.Copies.
   })
   let AddSeveralCopies = action(async ({ask,query:read,update}:𝐴) => { let _;
      _=ask( PictureQuantityPicker( Picture.Title ) ); let Quantity
        check( Quantity = await _ )
      await read( Picture, { Copies: true } )
      await update( Picture, { Copies: 𝑒( Picture.Copies, ᐩ, Quantity ) } )
   })
   const AddSeveralCopiesEntryProjection = { Picture: { Title: true } } as const

   𝑟( Col().𝔹(({ 𝑟, when }) => {
      𝑟( Text ( Picture.Title ) )
      𝑟( Text ( 𝕋`Copies: ${ Picture.Copies }` ) )
      𝑟( Button ( 𝕋`Add copy` ).𝔹(({ on }) => { on( "press", 𝔸(async ({update}) => { await update( Picture, { Copies: 𝑒( Picture.Copies, ᐩ, ℕ( 1 ) ) } ) }) ) }) )
      𝑟( Button ( 𝕋`Double copies` ).𝔹(({ on }) => { on( "press", DoubleCopies ) }) )
      𝑟( Button ( 𝕋`Add several copies` ).𝔹(({ on }) => { on( "press", AddSeveralCopies ) }) )
      𝑟( Button ( 𝕋`Delete picture` ).𝔹(({ on }) => { on( "press", 𝔸(async ({𝕕elete}) => { await 𝕕elete( Picture ) }) ) }) )
      𝑟( Button ( 𝕋`Details` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PictureDetails( Picture.Title, Picture.Album ) )) ) }) )
      𝑟( Button ( 𝕋`Browse from here` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PictureGallery( Picture ) )) ) }) )
      when( Mode.is( PictureRowMode.preview ), ({ 𝑟 }) => {
         𝑟( Button ( 𝕋`Try editing` ).𝔹(({ on }) => { on( "press", 𝔸(() => set( Mode, PictureRowMode.editing )) ) }) )
      } )
      when( Mode.is( PictureRowMode.editing ), ({ 𝑟 }) => {
         𝑟( PictureDraftEditor ( Picture.Title ) )
         𝑟( Button ( 𝕋`Close editor` ).𝔹(({ on }) => { on( "press", 𝔸(() => set( Mode, PictureRowMode.preview )) ) }) )
      } )
   }) )
})

let PictureDraftEditor = view((Title: Picture["Title"], {𝑟}:𝑅) => {
   let EditedTitle = draft.use< Picture["Title"] >( Title )
   let Caption = 𝕋`Editing ${ EditedTitle }`

   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( TextInput ( EditedTitle ) )
      𝑟( Text ( Caption ) )
   }) )
})

let PictureDetails = scene((Title: Picture["Title"], Album: Album, {𝑟,title,toolbar}:𝑆) => {
   title( Title )
   toolbar( Button ( 𝕋`Options` ).𝔹(({ on }) => { on( "press", 𝔸(({ present }) => present( PictureOptions( Title ) )) ) }) )
   toolbar(({ 𝑟 }) => {
      𝑟( Button ( 𝕋`New photo` ).𝔹(({ on }) => { on( "press", 𝔸(async ({ 𝕕o }) => { await 𝕕o( CreatePicture( Album ) ) }) ) }) )
      𝑟( Button ( 𝕋`Back` ).𝔹(({ on }) => { on( "press", 𝔸(({ dismiss }) => dismiss()) ) }) )
   })

   𝑟( PictureCard ( Title ).𝔹(({ 𝑟 }) => {
      𝑟( Col().style( [𝑠( "square", ℕ( 100 ) )] ).𝔹(({ 𝑟 }) => 𝑟( Text ( 𝕋`Preview` ).style( [𝑠( "size", ℕ( 25 ) )] ) )) )
      𝑟( Text ( 𝕋`Album: ${ Album.Name }` ) )
   }) )
})

let PictureCard = view((Title: Picture["Title"], {𝑟}:𝑅) => {
   𝑟( Col().style( [𝑠( "photoCard" ), 𝑠( "gap", ℕ( 12 ) ), 𝑠( "fill" )] ).𝔹(({ 𝑟, content }) => {
      𝑟( Text ( Title ).style( [𝑠( "photoTitle" ), 𝑠( "align", "top" )] ) )
      content()
   }) )
})

let PictureOptions = view((Title: Picture["Title"], {𝑟}:𝑅) => {
   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( Text ( 𝕋`Options for ${ Title }` ) )
      𝑟( Button ( 𝕋`Close` ).𝔹(({ on }) => { on( "press", 𝔸(({ dismiss }) => dismiss()) ) }) )
   }) )
})

let PicturesMatchingTitle = view((Title: Picture["Title"], {list}:𝑅) => {
   let XTitle = Title
   let Matches = query.use( $Pictures, { Title: true }, { with: { Title: XTitle } } ) // Matches Title by type, not variable name.
   list( Matches, (Picture: Picture, { 𝑟 }) => 𝑟( Picture.Title ) )
})


// ## Query loading gallery

// Pages replaces its visible page; List and Grid extend their own windows. Open from the library or from an anchored picture.

let QueryMode = oneOf( "pages", "fixedPages", "list", "grid" ); type QueryMode = caseType<typeof QueryMode>

let PictureGallery = scene((Picture: Maybe<Picture>, {𝑟}:𝑆) => {
   let Mode = draft.use< QueryMode >( QueryMode.pages )
   let Pictures = query.use( $Pictures, { Title: true }, { orderBy: ["Title"] } )

   𝑟( Col().style( [𝑠( "fill" )] ).𝔹(({ 𝑟, when }) => {
      𝑟( Row().𝔹(({ 𝑟 }) => {
         𝑟( Button ( 𝕋`Pages` ).𝔹(({ on }) => { on( "press", 𝔸(() => set( Mode, QueryMode.pages )) ) }) )
         𝑟( Button ( 𝕋`Fixed pages` ).𝔹(({ on }) => { on( "press", 𝔸(() => set( Mode, QueryMode.fixedPages )) ) }) ) // <- `QueryMode.x` is implied when possible
         𝑟( Button ( 𝕋`List` ).𝔹(({ on }) => { on( "press", 𝔸(() => set( Mode, QueryMode.list )) ) }) )
         𝑟( Button ( 𝕋`Grid` ).𝔹(({ on }) => { on( "press", 𝔸(() => set( Mode, QueryMode.grid )) ) }) )
      }) )
      when( Mode, [
         QueryMode.pages, ({ 𝑟 }) => 𝑟( Pages ( Pictures ).𝔹(({ item }) => item( PictureView )) ),
         // QueryMode.x is implied when possible:
         QueryMode.fixedPages, ({ 𝑟 }) => 𝑟( Pages ( Pictures, { PageSize: ℕ( 20 ) } ).𝔹(({ item }) => item( PictureView )) ),
         QueryMode.list, ({ 𝑟 }) => 𝑟( List ( Pictures, { StartAt: Picture, AutoLoad: AutoLoad.both } ).𝔹(({ item }) => item( PictureView )) ),
         QueryMode.grid, ({ 𝑟 }) => 𝑟( Grid ( Pictures, { StartAt: Picture, AutoLoad: AutoLoad.both } ).𝔹(({ item }) => item( PictureView )) ),
      ] )
   }) )
})

let PictureView = view((Picture: Picture, {𝑟}:𝑅) => {
   𝑟( Text( Picture.Title ) )
})


// ## Albums and query cardinality

// The album preview loads at most four pictures; detail navigation requests the full relation. A unique name supports required and optional singular lookups without exposing entity IDs. AlbumDetails uses ordinary draft binding and update; the core input and runtime provide default conflict indication and resolution without additional author code.

let AlbumBrowser = scene(function AlbumBrowser({𝑟,title}:𝑆) {
   title( 𝕋`Albums` )
   let Name = draft.use< Album["Name"] >( 𝕋`` )
   let Albums = query.use( $Albums, AlbumPreviewProjection ) // Coverage inferred from AlbumPreview and other local reads.

   𝑟( Col().𝔹(({ 𝑟, list }) => {
      𝑟( Button ( 𝕋`Grouped pictures` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PicturesByAlbum() )) ) }) )
      list( Albums, (Album: Album, { 𝑟, list }) => {
         𝑟( AlbumPreview( Album ) )
         𝑟( Button ( 𝕋`Open album` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( AlbumDetails( Album ) )) ) }) )
         𝑟( Button ( 𝕋`Custom editor` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( CustomAlbumEditor( Album ) )) ) }) )
         𝑟( Button ( 𝕋`Open by name` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( AlbumByName( Album.Name ) )) ) }) )
         𝑟( Button ( 𝕋`Create pictures` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( PictureEditor( Album ) )) ) }) )
         𝑟( Button ( 𝕋`Batch creation` ).𝔹(({ on }) => { on( "press", 𝔸(({ show }) => show( BatchCreation( Album ) )) ) }) )
      } )
      𝑟( Text ( 𝕋`Find album by name` ) )
      𝑟( TextInput ( Name ) )
      𝑟( FindAlbum ( Name ) )
      𝑟( Button ( 𝕋`Create album` ).𝔹(({ on }) => { on( "press", 𝔸(async ({ create }) => { await create( $Albums, { Name } ) }) ) }) )
   }) )
})

let AlbumPreview = view((Album: Album, {𝑟,list}:𝑅) => {
   𝑟( Text( Album.Name ) )
   list( query.project( Album.Pictures, { range: { from: 1, through: 4 }, fields: { Title: true } } ), (Picture: Picture, {𝑟}) => 𝑟( Picture.Title ) )
})
const AlbumPreviewProjection = { Name: true, Pictures: { range: { from: 1, through: 4 }, fields: { Title: true } } } as const

let PicturesByAlbum = scene(({𝑟}:𝑆) => {
   let Albums = query.use( $Albums, { Name: true }, { orderBy: ["Name"] } )

   𝑟( GroupedList ( Albums, (Album: Album) => query.project( Album.Pictures, { Title: true } ) ).𝔹(({ header, item }) => {
      header((Album, { 𝑟 }) => 𝑟( Album.Name ))
      item((Picture, { 𝑟 }) => 𝑟( Picture.Title ))
   }) )
})

let AlbumDetails = scene((Album: Album, {𝑟}:𝑆) => {
   query.use( Album, { Name: true, Pictures: { fields: { Title: true } } } )
   let EditedAlbum = draft.use( Album ) // Only edited properties are stored in the draft.
   let NameMonitor = monitor.use( EditedAlbum.Name )
   let Save = action(async ({update}:𝐴) => {
      await update( Album, EditedAlbum )
   })
   let Enabled = EditedAlbum.Name.has.edits

   𝑟( Col().𝔹(({ 𝑟, guard, when, list }) => {
      𝑟( TextInput ( EditedAlbum.Name ) )
      𝑟( Button ( 𝕋`Save album name`, { Disabled: not( Enabled ) } ).𝔹(({ on }) => { on( "press", Save ) }) )
      𝑟( Button( 𝕋`Discard edits`, {Disabled: not( Enabled )} ).𝔹(({on}) => on( "press", 𝔸(() => reset( EditedAlbum )) )) )
      when( EditedAlbum.Name.has.edits, ({𝑟}) => 𝑟( Text( 𝕋`Outstanding edits` ) ) )
      when( NameMonitor.did.change, ({𝑟,list}) => {
         𝑟( Text( 𝕋`Edit history` ) )
         𝑟( Text( NameMonitor.first ) )
         list( versions( NameMonitor ), (NameVersion, {𝑟}) => 𝑟( Text( NameVersion ) ) )
         𝑟( Button( 𝕋`Reset history` ).𝔹(({on}) => on( "press", 𝔸(() => reset( NameMonitor )) )) )
      } )
      guard( Album.Pictures, [
         loading, ({ 𝑟 }) => 𝑟( 𝕋`Loading album photos…` ),
         unavailable, ({ 𝑟 }) => 𝑟( 𝕋`Album photos unavailable` ),
         failed, ({ 𝑟 }) => 𝑟( 𝕋`Could not load album photos` ),
      ] )
      𝑟( List ( Album.Pictures ).𝔹(({ item, empty }) => {
         item((Picture: Picture, { 𝑟 }) => 𝑟( Picture.Title ))
         empty(({ 𝑟 }) => 𝑟( 𝕋`No album photos` ))
      }) )
   }) )
})

let AlbumByName = scene((Name: Album["Name"], {list}:𝑆) => {
   let Album = query.one( $Albums, { Name: true, Pictures: { fields: { Title: true } } }, { with: { Name } } )

   list( Album.Pictures, (Picture: Picture, { 𝑟 }) => 𝑟( Picture.Title ) )
})

let FindAlbum = view((Name: Album["Name"], {𝑟}:𝑅) => {
   let Album = query.maybe( $Albums, { Name: true, Pictures: { fields: { Title: true } } }, { with: { Name } } )

   𝑟( Col().𝔹(({ when }) => {
      when( Album, [
         missing, ({ 𝑟 }) => 𝑟( 𝕋`Album not found` ),
         present, (Album, { list }) => {
            list( Album.Pictures, (Picture: Picture, { 𝑟 }) => 𝑟( Picture.Title ) )
         },
      ] )
   }) )
})


// ## Picture creation and prompts

// Saving captures the title at dispatch; an action can also return a created entity. Prompts request a typed title and quantity, with cancellation handled explicitly.

let PictureEditor = scene(function PictureEditor(Album: Album, {𝑟,title}:𝑆) {
   title( 𝕋`Create pictures` )
   let Title = local.use< Picture["Title"] >( 𝕋`Sample picture` )
   let LastSavedTitle = draft.use< Picture["Title"] >( 𝕋`Nothing saved` )
   let Status = draft.use( 𝕋`Ready` )
   let SaveTitle = action(async (Title: Maybe<Picture["Title"]>, {𝕕o,create}:𝐴) => { let _;
      _=𝕕o( RequireTitle( Title ) ); let RequiredTitle
        RequiredTitle = await _
      await create( $Pictures, { Title: RequiredTitle, Album } )
      set( LastSavedTitle, RequiredTitle )
   })
   let Save = action(async ({𝕕o,when}:𝐴) => {
      let Submitted = Title.version
      await 𝕕o( SaveTitle( Title ) )
      when( Submitted.is( Title.version ), () => set( Title, 𝕋`` ) ) // Preserve newer typing.
   })
   let CreateAndDisplay = action(async ({𝕕o}:𝐴) => { let _;
      _=𝕕o( CreatePicture( Album ) ); let CreatedPicture
        CreatedPicture = await _
      set( Title, CreatedPicture.Title )
   })
   let EditTitle = action(async ({ask,when}:𝐴) => { let _;
      _=ask( PictureTitleEditor( Title ) ); let EditedTitle
        check( EditedTitle = await _ )
      _=ask( PictureQuantityPicker( EditedTitle ) ); let Quantity
        Quantity = await _
      when( Quantity, () => set( Title, 𝕋`${ EditedTitle } (${ Quantity } pictures)` ) )
   })

   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( TextInput ( Title ).𝔹(({ on }) => {
         on( "change", 𝔸(() => set( Status, 𝕋`Edited` )) )
         on( "submit", 𝔸(() => set( Status, 𝕋`Submitted` )) )
      }) )
      𝑟( Text ( Status ) )
      𝑟( Button ( 𝕋`Reset` ).𝔹(({ on }) => {
         on( "press", 𝔸(() => {
            set( Title, 𝕋`` )
            set( Status, 𝕋`Reset` )
         }) )
      }) )
      𝑟( Button ( 𝕋`Save` ).𝔹(({ on }) => { on( "press", Save ) }) )
      𝑟( Text ( 𝕋`Last saved: ${ LastSavedTitle }` ) )
      𝑟( Button ( 𝕋`Create picture` ).𝔹(({ on }) => { on( "press", CreateAndDisplay ) }) )
      𝑟( Button ( 𝕋`Review and create` ).𝔹(({ on }) => { on( "press", 𝔸(async ({𝕕o}) => { await 𝕕o( CreateWithDecision( Album, ReviewCreation ) ) }) ) }) )
      𝑟( Button ( 𝕋`Edit title` ).𝔹(({ on }) => { on( "press", EditTitle ) }) )
   }) )
})

// Result and escaping failure are inferred from the body.
let RequireTitle = action((Title: Maybe<Picture["Title"]>, {fail}:𝐴) => {
   check( Title, () => fail( "MissingTitle", 𝕋`Missing title.` ) )
   return Title
})

let CreatePicture = action(async (Album: Album, {create}:𝐴) => { let _;
   /*completes with Picture*/
   _=create( $Pictures, { Title: 𝕋`New photo`, Album } ); let CreatedPicture
     CreatedPicture = await _
   return CreatedPicture
})

// A caller supplies the review policy as an ordinary typed action.
let ReviewChoice = oneOf( "approved", "rejected" ); type ReviewChoice = caseType<typeof ReviewChoice>
type ChooseReview = ActionDefinition<ReviewChoice, [Album]>

let CreateWithDecision = action(async (Album: Album, ChooseReview: ChooseReview, {𝕕o}:𝐴) => { let _;
   _=𝕕o( ChooseReview( Album ) ); let Choice
     check( (Choice = await _).is( ReviewChoice.approved ) )
   await 𝕕o( CreatePicture( Album ) )
})

let ReviewCreation = action(async (Album: Album, {ask}:𝐴): Promise<ReviewChoice> => { let _;
   /*completes with ReviewChoice*/
   _=ask( ReviewCreationPrompt( Album ) ); let Choice
     Choice = await _
   if (Choice !== undefined) return Choice
   return ReviewChoice.rejected
})

let ReviewCreationPrompt = prompt< ReviewChoice >()((Album: Album, {𝑟}:𝑃) => {
   // Response type inferred from respond.
   𝑟( Col().𝔹(({𝑟}) => {
      𝑟( Text ( 𝕋`Create a picture in ${ Album.Name }?` ) )
      𝑟( Button ( 𝕋`Create` ).𝔹(({on}) => on( "press", 𝔸(({respond}) => respond( ReviewChoice.approved )) )) )
      𝑟( Button ( 𝕋`Cancel` ).𝔹(({on}) => on( "press", 𝔸(({respond}) => respond( ReviewChoice.rejected )) )) )
   }) )
})

let PictureTitleEditor = prompt< Picture["Title"] >()(function PictureTitleEditor(Title: Picture["Title"], {𝑟}:𝑃) {
   /*responds with Picture.Title*/
   let EditedTitle = draft.use< Picture["Title"] >( Title )
   let Enabled = yes // Preserve the declared alias; invert at the canonical parameter boundary.
   let Disabled = EditedTitle.is.empty

   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( TextInput ( EditedTitle ) )
      𝑟( Button ( 𝕋`Cancel`, { Disabled: not( Enabled ) } ).𝔹(({ on }) => { on( "press", 𝔸(({ dismiss }) => dismiss()) ) }) )
      𝑟( Button ( 𝕋`Save`, { Disabled } ).𝔹(({ on }) => { on( "press", 𝔸(({ respond }) => respond( EditedTitle )) ) }) )
   }) )
})

type PictureQuantity = τ.number

let PictureQuantityPicker = prompt< PictureQuantity >()((Title: Picture["Title"], {𝑟}:𝑃) => {
   /*responds with PictureQuantity*/

   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( Text ( 𝕋`How many pictures for ${ Title }?` ) )
      𝑟( Button ( 𝕋`One` ).𝔹(({ on }) => { on( "press", 𝔸(({ respond }) => respond( ℕ( 1 ) )) ) }) )
      𝑟( Button ( 𝕋`Two` ).𝔹(({ on }) => { on( "press", 𝔸(({ respond }) => respond( ℕ( 2 ) )) ) }) )
      𝑟( Button ( 𝕋`Cancel` ).𝔹(({ on }) => { on( "press", 𝔸(({ dismiss }) => dismiss()) ) }) )
   }) )
})


// ## Picture selection and view reports

// Reports notify the presenting scene without completing the presented view. The presentation supplies free content and a named footer.

let PictureSelection = scene(function PictureSelection({𝑟,title}:𝑆) {
   title( 𝕋`Select pictures` )
   let Title = draft.use< Picture["Title"] >( 𝕋`No picture selected` )
   let Status = draft.use( 𝕋`Ready` )
   let OpenPicker = action(({present}:𝐴) => {
      set( Status, 𝕋`Open` )
      present( PictureSelectionOverlay().𝔹(({ 𝑟, slot, on }) => {
         𝑟( Text ( 𝕋`Choose a picture to report` ) )
         slot( "footer", (Count, { 𝑟 }) => 𝑟( Text ( 𝕋`Choose from ${ Count } pictures` ) ) )
         on( "select", 𝔸((SelectedTitle: Picture["Title"]) => set( Title, SelectedTitle )) )
         on( "close", 𝔸(() => set( Status, 𝕋`Closed` )) )
      }) )
   })

   𝑟( Col().𝔹(({ 𝑟 }) => {
      𝑟( Text ( Title ) )
      𝑟( Text ( Status ) )
      𝑟( Button ( 𝕋`Choose photos` ).𝔹(({ on }) => { on( "press", OpenPicker ) }) )
   }) )
})

let PictureSelectionOverlay = view(({𝑟,report,slot}:𝑉<{ select: Picture["Title"], close: void }, { footer: [τ.number] }>) => {
   /*reports select Picture.Title*/
   /*reports close*/
   /*@footer(Count number) = empty*/

   𝑟( Col().𝔹(({ 𝑟, content }) => {
      content()
      𝑟( Button ( 𝕋`Sample picture` ).𝔹(({ on }) => { on( "press", 𝔸(() => report( "select", 𝕋`Sample picture` )) ) }) )
      𝑟( Button ( 𝕋`Second picture` ).𝔹(({ on }) => { on( "press", 𝔸(() => report( "select", 𝕋`Second picture` )) ) }) )
      𝑟( Button ( 𝕋`Close` ).𝔹(({ on }) => {
         on( "press", 𝔸(({ dismiss }) => {
            report( "close" )
            dismiss()
         }) )
      }) )
      𝑟( slot( "footer", ℕ( 2 ) ) )
   }) )
})


// ## Batch creation and action activity

// Live report handlers react to new reports; did report observes the latest. A separate concurrent batch shows independent background runs and activity phases.

let BatchCreation = scene(function BatchCreation(Album: Album, {𝑟,title}:𝑆) {
   title( 𝕋`Batch creation` )
   let Title = draft.use< Picture["Title"] >( 𝕋`No live report` )
   let CreateAndWatch = action(async ({𝕕o}:𝐴) => {
      await 𝕕o( CreateReportedPictures( Album ).𝔹(({ on }) => {
         on( "save", 𝔸((SavedPicture: Picture) => set( Title, SavedPicture.Title )) )
      }) )
   })

   𝑟( Col().𝔹(({ 𝑟, when, activity }) => {
      𝑟( Button ( 𝕋`Create sequentially` ).𝔹(({ on }) => { on( "press", CreateAndWatch ) }) )
      activity( CreateReportedPictures )
      𝑟( Text ( 𝕋`Live: ${ Title }` ) )
      when( CreateReportedPictures.did.report( "save" ),
         (SavedPicture, { 𝑟 }) => 𝑟( Text ( 𝕋`Latest: ${ SavedPicture.Title }` ) )
      )
      𝑟( Button ( 𝕋`Create concurrently` ).𝔹(({ on }) => { on( "press", 𝔸(async ({ 𝕕o }) => { await 𝕕o( CreateTwoPictures( Album ) ) }) ) }) )
      activity( CreateTwoPictures, {
         active: ({ 𝑟 }) => 𝑟( 𝕋`Saving two photos…` ),
         failed: (Failure, { 𝑟 }) => 𝑟( Text ( Failure.Message ) ),
         completed: ({ 𝑟 }) => 𝑟( 𝕋`Both photos saved` ),
      } )
   }) )
})

let CreateReportedPictures = action(async (Album: Album, {𝕕o,report}:𝑄<{ save: Picture }>) => { let _;
   /*reports save Picture*/
   _=𝕕o( CreatePicture( Album ) ); let FirstPicture
     FirstPicture = await _
   report( "save", FirstPicture )
   _=𝕕o( CreatePicture( Album ) ); let SecondPicture
     SecondPicture = await _
   report( "save", SecondPicture )
})

let CreateTwoPictures = action(async (Album: Album, {background,𝕕o}:𝐴) => {
   let first = background( "first",
      𝕕o, CreatePicture( Album ) )
   let second = background( "second",
      𝕕o, CreatePicture( Album ) )
   await wait( first, second )
})


// ## Print order and arithmetic

// The price estimate demonstrates all four arithmetic operators and reactive derived values, including a file-local unit price and a typed function.

/*file*/
let PricePerPrint = ℕ( 2 )

let PrintOrder = scene(({𝑟,title}:𝑆) => {
   title( 𝕋`Print order` )
   let PictureQuantity = draft.use< PictureQuantity >( ℕ( 2 ) )
   let AddPrint = action(({when}:𝐴) => {
      set( PictureQuantity, 𝑒( PictureQuantity, ᐩ, ℕ( 1 ) ) )
      when( PictureQuantity.is['>']( ℕ( 10 ) ), () => set( PictureQuantity, ℕ( 10 ) ) )
   })
   let RemovePrint = action(({when}:𝐴) => {
      set( PictureQuantity, 𝑒( PictureQuantity, ー, ℕ( 1 ) ) )
      when( PictureQuantity.is['<']( ℕ( 1 ) ), () => set( PictureQuantity, ℕ( 1 ) ) )
   })
   let AdjustPrints = action(({when}:𝐴) => {
      when( PictureQuantity, [ // Clamp using relative matchers.
         (Quantity) => Quantity.is['<']( ℕ( 1 ) ), () => set( PictureQuantity, ℕ( 1 ) ),
         (Quantity) => Quantity.is['>']( ℕ( 10 ) ), () => set( PictureQuantity, ℕ( 10 ) ),
      ] )
   })
   let Subtotal = PrintSubtotal( PictureQuantity )
   let WithDelivery = 𝑒( Subtotal, ᐩ, ℕ( 4 ) )
   let Total = 𝑒( WithDelivery, ー, ℕ( 1 ) )
   let PerPerson = 𝑒( Total, 𝘭, ℕ( 2 ) )

   𝑟( Col().𝔹(({ 𝑟, when }) => {
      when( PictureQuantity, [
         ℕ( 1 ), ({ 𝑟 }) => 𝑟( 𝕋`One print` ),
         ℕ( 2 ), ({ 𝑟 }) => 𝑟( 𝕋`Two prints` ),
         otherwise, ({ 𝑟 }) => {
            𝑟( Text ( 𝕋`${ PictureQuantity } prints` ) )
            𝑟( Text ( 𝕋`Ready to order` ) )
         },
      ] )
      𝑟( Button ( 𝕋`Add print` ).𝔹(({ on }) => { on( "press", AddPrint ) }) )
      𝑟( Button ( 𝕋`Remove print` ).𝔹(({ on }) => { on( "press", RemovePrint ) }) )
      𝑟( Button ( 𝕋`Double prints` ).𝔹(({ on }) => {
         on( "press", 𝔸(async ({𝕕o}) => {
            set( PictureQuantity, 𝑒( PictureQuantity, х, ℕ( 2 ) ) )
            await 𝕕o( AdjustPrints() )
         }) )
      }) )
      𝑟( Button ( 𝕋`Halve prints` ).𝔹(({ on }) => {
         on( "press", 𝔸(async ({𝕕o}) => {
            set( PictureQuantity, 𝑒( PictureQuantity, 𝘭, ℕ( 2 ) ) )
            await 𝕕o( AdjustPrints() )
         }) )
      }) )
      𝑟( Text ( 𝕋`Total: $${ Total }` ) )
      𝑟( Text ( 𝕋`Split between two: $${ PerPerson } each` ) )
   }) )
})

let PrintSubtotal = func((PictureQuantity: PictureQuantity): τ.number => {
   return 𝑒( PictureQuantity, х, PricePerPrint )
})


// ## Remaining design work

// Review these small, independent questions in order. Each isolates a new syntax, lowering or behavioral contract. Each question is followed by a proposed answer; the corresponding fenced code in Photos.compiled.ts is a proposed TypeScript lowering, not yet executable or type-checked runtime code. Refer to ../Decisions.md for settled behavior and ../Pre-MVP.md for implementation and acceptance tasks. Promote approved cases into the main example and remove their review sketches.


// ## Small language and compilation questions



// ## Action execution and ownership

// ### 10. Failure recovery and resource cleanup

// Decided: reuse when for invocation recovery, named failure cases with typed payloads, and on cleanup for resource lifetime.

// First example: recover one invocation and receive its document.

// ''' Proposed TypeScript
//    // ReadDocument's declared or inferred action contract (illustrative):
//    type ReadDocumentResult = Document
//    type ReadDocumentFailures = { unavailable: FileUnavailable,
//       outOfSpace: DiskFull }
//    // Expose that contract to the caller.
//    let _ = when( ReadDocument(), {
//       failed: { unavailable: 𝔸(async ({𝕕o}) => {
//          let _ = 𝕕o( ReadLocalDocument() ); let LocalDoc
//            LocalDoc = await _
//          return LocalDoc
//       }) }
//    })
//    let Doc = await _
// '''

// Alternative example: match named failures on one invocation, with or without a typed payload binding. This is not a second read in the previous example.

// ''' Proposed TypeScript
//    await when( ReadDocument(), {
//       failed: { unavailable: 𝔸(async (FileUnavailable, {𝕕o}) => { await 𝕕o( ShowUnavailable( FileUnavailable ) ) }),
//          outOfSpace: 𝔸(async ({𝕕o}) => { await 𝕕o( ShowStorageHelp() ) }) }
//    })
// '''

// Register a cleanup handler after acquiring a resource. Cleanup is a guaranteed, awaited core action lifecycle hook, not an ordinary nonblocking report that each action must declare.

// ''' Proposed TypeScript
//    _=𝕕o( OpenScratch() ); let Scratch
//      Scratch = await _
//    on( "cleanup", 𝔸(async ({𝕕o}) => { await 𝕕o( ReleaseScratch( Scratch ) ) }) )
// '''

// Decision: the successful invocation or matching recovery branch supplies Doc. Failure case names are lowercase like reports, and optional payload bindings are independent of matching. A generic failed matcher may omit or receive the failure. On cleanup registration immediately after a successful binding is cancellation-safe. Open: exact core action declaration spelling for cleanup, failure construction/emission and propagated names, generic payload shape, unmatched/nested failure and completion diagnostics; see Pre-MVP.


// ### 11. Exact run handles and selecting a run

// Decided: named invocations reuse singular/plural declarations; execution policy and result bindings are independent.

// ''' Proposed TypeScript
//    let read = start( "read",
//       ReadDocument() )
//    let Doc = await read.wait()

//    let first = background( "first",
//       𝕕o, CreatePicture( Album ) )
//    let second = background( "second",
//       𝕕o, CreatePicture( Album ) )
//    let [ FirstPicture,
//          SecondPicture ] = await wait( first, second )
//    // Either result binding may be omitted independently.
// '''

// Decision: singular-only identifies the latest accepted invocation in its owning view/action, not the latest completion; absent before its first run. No separate colon binding or last inquiry. Several wait entries join the existing invocations; format one entry per line when receiving results and align hashes and present arrows. Open: failure/ownership behavior and whether bindings initialize only after all succeed.


// ### 12. Run collections and nested tracking

// Decided: one naming system for exact runs and their collections; nested tracking and retention details remain open.

// ''' Proposed TypeScript
//    let build = background( builds,
//       𝕕o, BuildGrid() )
//    // Within the scope that created this run:
//    cancel( build )

//    list( builds, (BuildRun, {𝑟}) => {
//       𝑟( BuildDetails( BuildRun ) )
//    } )
//    cancel( builds )
// '''

// Decision: the plural is available throughout its owner, and its singular names the exact invocation only within the creating scope. Both are cancellation targets. No separate runs accessor. Nested qualification, retained collection lifetime and the precise interaction with handoff remain to be verified against the phase model.


// ### 13. Session-success handoff

// How should we distinguish deferred session-success handoff from immediately started background work?

// ''' Proposed TypeScript
// let WarmPreviewOnce = action(async ({𝕕o}:𝐴) => {
//    await 𝕕o( WarmPreview() )
// })

// let SaveAndWarm = action(async ({handoff}:𝐴) => {
//    let warm = handoff( "warm",
//       WarmPreviewOnce() )
// })
// '''

// Recommendation: I would keep call-site background for immediate owned work and use an explicit handoff operation for after-success session work. Do not overload the background modifier on the action declaration; handoff registers one deferred invocation and launches only after successful owner cleanup, with a session owner. Reject a wait before release at compile time.


// ### 14. Shared waiters versus ownership

// How should canceling one waiter differ from canceling the shared operation?

// ''' Proposed TypeScript
//    let preview = background( "preview", 𝕕o, PreviewTransfer( TransferRun ) )

//    let announce = background( "announce", 𝕕o, AnnounceTransfer( TransferRun ) )

//    cancel( preview )
//    // cancel(TransferRun) would target the shared operation itself.


// '''

// Recommendation: I would encode ownership in the context's run registry. Canceling the preview run stops only that waiter; TransferRun itself belongs to its owning scope. Only canceling TransferRun by explicit handle stops it and affects its remaining waiters. Late settled responses cannot resume canceled work.


// ### 15. Typed phase boundaries and retained samples

// How should typed phase boundaries and retained samples compile, including interrupted phases?

// ''' Proposed TypeScript
// let BuildGrid = action(({start,end}:PhaseContext<{building:{start:BuildStart,end:BuildEnd}}>) => {
//    /* typed phase map */
//    start( "building", 𝕀<BuildStart>( { Title: 𝕋`Floor plan` } ) )
//    end( "building", 𝕀<BuildEnd>( { Cells: ℕ( 4 ) } ) )
// })

// let BuildStatus = view((BuildRun: BuildRun, {𝑟}:𝑅) => {
//    when( BuildRun, [
//       [did.start, "building", (Start, {𝑟}) => 𝑟( Text( Start.Title ) )],
//       [did.end, "building", (End, {𝑟}) => 𝑟( Text( End.Cells ) )],
//    ] )
// })
// '''

// Recommendation: I would infer a typed phase map from the declaration, expose it through the same action context, and use ordinary named start/end operations. The phase is not a separate run and its end is not action completion. Use the existing did-matcher shape for retained boundaries, with independent names and payloads; a failure or cancellation closes an unfinished phase without inventing an end.


// ### 16. Acknowledgment, scope and overlapping activity

// Should acknowledgment change an action outcome, and how should overlapping activity declarations be handled?

// ''' Proposed TypeScript
//    activity( BuildRun, {
//       failed: (Failure, {𝑟}) => {
//          𝑟( Button ( 𝕋`Dismiss` ).𝔹(({on}) => on( "press", 𝔸(({acknowledge}) => acknowledge( Failure )) )) )
//       },
//    } )
//    activity()

//    activity( CreatePicture, {
//       active: ({𝑟}) => 𝑟( 𝕋`Creating picture…` ),
//       failed: (_Failure, {𝑟}) => 𝑟( 𝕋`Could not create picture` ),
//       completed: (Picture, {𝑟}) => 𝑟( Text( Picture.Title ) ),
//    } )
// '''

// Recommendation: I would keep acknowledgment separate from failure and cancel status. It dismisses this retained presentation instance only. The compiler warns when an exact targeted activity overlaps a view's broader activity; it neither hides a match nor imposes a first-match winner. The runtime can render both if the author intends it.


// ### 17. Tracking cardinality and batch lifetime

// How should a single picker prevent concurrent starts while a batch collection retains independent child outcomes?

// ''' Proposed TypeScript
//    let pickPhotos = track.use( { cardinality: "one", concurrent: "block" } )

//    let imports = track.use( { cardinality: "many", retain: "untilAcknowledged" } )
//    // A collection member retains an exact run identity.


// '''

// Recommendation: I would specify these behaviors on typed track declarations, not on an ordinary progress phase. A singular track blocks a second admission by default for an interactive picker; a collection permits concurrent admissions. Acknowledgment retains terminal snapshots only, and acknowledging the batch releases its child snapshots together.


// ## Provider and workspace contracts

// ### 18. App provider selection and configuration

// How should one app select typed data, authentication and storage providers, including build variants?

// ''' Proposed TypeScript
//    let AppId = Firebase.AppId( 𝕋`albums-app` )

//    Firebase.Datasource( { AppId } )
//    Firebase.Authentication( { AppId } )
//    Firebase.FileStorage( { AppId } )

//    variant( "Test", {
//       datasource: PhotosMemory,
//       storage: PhotosMemoryStorage,
//    } )
// '''

// Recommendation: I would keep provider configuration as ordinary typed app entries, grouped by variant only where overrides differ. A compiler-selected configuration uses one app definition. Resolve workspace visibility statically; a test variant is not a separate app or a runtime conditional that can bypass capability checking.


// ### 19. Declared provider capabilities and generated interface

// How should declared provider capabilities generate implementation contracts and be checked against an app?

// ''' Proposed TypeScript
//    /* sidecar */
//    interface PhotosRestImplementation {
//       query(request: OrderedQueryRequest<Picture, { Album: Album }>): Promise<QueryPage<Picture>>
//       extend(cursor: Cursor, request: OrderedRangeRequest): Promise<QueryPage<Picture>>
//       create(request: CreateRequest<Picture>): Promise<MutationResult<Picture>>
//       update(request: UpdateRequest<Album>): Promise<MutationResult<Album>>
//       // Conditional update reports conflicts; local resolve is not a provider operation.
//    }

//    /* sidecar */
//    interface PhotosStorageImplementation {
//       upload(request: UploadRequest, context: UploadContext): Promise<StoredImage>
//       // UploadContext carries cancellation and a typed progress reporter.
//    }

// '''

// Recommendation: I would compile each declared capability into a required typed operation in the provider interface, not inspect arbitrary provider code. Require an ordered per-parent range contract when used, and expose a typed conflict protocol only when declared. Validate every provider alternative that can serve the app, with no automatic fallback. The output shown is the generated implementation surface, not a second runtime registry.


// ### 20. Manual demand, visibility and provider sessions

// Should views be able to request manual extension as well as automatic loading, and how should visibility be reported?

// ''' Proposed TypeScript
// let ManualPictureList = view((Pictures: DataQuery<Picture>, {𝑟}:𝑅) => {
//    let PageSize = ℕ( 24 )
//    when( session.has.more, () => {
//       𝑟( Button( 𝕋`Load more` ).𝔹(({on}) => on( "press", 𝔸(() => extend( session, PageSize )) )) )
//    } )
// })

// /* sidecar */
// interface AlbumPhotoGridReports {
//    visiblePicturesChanged: 𝕃<Picture>
// }
// '''

// Recommendation: I would use the same consumer-owned session for manual and automatic demand. Do not extend a shared query descriptor directly; a consumer forwards a load-more request to its own session, which owns opaque cursors and retry. A visibility report conveys actual entity references and can trigger lazy prefetch, not a second storage query. Keep the declared sidecar report typed.

// A late response after switching album must not change another consumer's window. Keep typed, ordered, bounded provider requirements and retry semantics independent of presentation.


// ## Native data and storage

// ### 21. Storage-backed image values

// What should the File, Image and ByteSource contracts be, and how should a storage-backed image field work?

// ''' Proposed TypeScript
// let $Pictures = data( "Pictures", "Picture", {
//    Image: { type: storage.Image, storage: true },
// } )

// let PictureThumbnail = view((Picture: Picture, {𝑟}:𝑅) => {
//    𝑟( Thumbnail( Picture.Image ) )
// })
// '''

// Recommendation: I would distinguish general readable bytes from a displayable Image and a File (named readable bytes); let a provider-backed stored image implement both file and image capabilities without exposing its internal URL or ID. Keep Thumbnail as a view/variant, not a language keyword. Prefer device for actual device APIs; storage remain a provider capability. A field descriptor declares storage handling, never starts transfer on assignment or render.


// ### 22. Quiet native read and explicit picker

// How should quiet native browsing differ from explicitly requesting a file or photo picker?

// ''' Proposed TypeScript
// let NativeLibrary = view(({𝑟}:𝑅) => {
//    let Library = Photos.Library( { AutoPrompt: false } )
//    query.use( Library.Photos, {} )
//    let Attachment = draft.use<Maybe<File>>( undefined )
//    let Choose = action(async ({ask}:𝐴) => { let _;
//       _=ask( PickFile() ); let Picked
//         check( Picked = await _ )
//       set( Attachment, Picked )
//    })
//    𝑟( Col().𝔹(({𝑟,guard}) => {
//       guard( Library.Photos, [unauthorized, ({𝑟}) => 𝑟( 𝕋`Browsing is not authorized` )] )
//       𝑟( Button( 𝕋`Pick a file` ).𝔹(({on}) => on( "press", Choose )) )
//    }) )
// })

// /* sidecar */
// declare const NativeGetPhotos: ActionDefinition<Maybe<𝕃<NativePhoto>>>
// // Explicit result contract.

// '''

// Recommendation: I would use an ordinary reactive access result for browsing, with no permission prompt unless requested. Picker actions may complete successfully with missing or an empty list; permission denial or provider failure remains a distinct outcome. Mounting a view or assigning a file never uploads it.


// ### 23. Explicit sidecar upload and commit

// How should an explicit sidecar upload carry typed failure, progress and cancellation through to data commit?

// ''' Proposed TypeScript
// /* sidecar */
// interface ImportImplementations {
//    UploadPhoto(context: SidecarActionContext<StoredImage, { storageUnavailable: StorageUnavailable }>, Photo: NativePhoto, upload: PhaseRef): Promise<StoredImage>
//    // Typed failure contract.
// }

// let ImportPhoto = action(async (Album: Album, Photo: NativePhoto, upload: PhaseRef, {𝕕o,create}:𝐴) => { let _;
//    _=𝕕o( UploadPhoto( Photo, upload ) ); let UploadedImage
//      check( UploadedImage = await _ )
//    await create( $Pictures, { Album, Image: UploadedImage } )
// })
// '''

// Recommendation: I would generate a typed sidecar contract for the stored image result and declared failure, with a managed context for progress and cancellation. The upload step must finish before the committing create begins. The data result is distinct from upload progress. A reused stored reference is not uploaded again.


// ### 24. Collection-owned uploads and sibling cancellation

// How should dynamically registered child uploads join, cancel siblings and aggregate progress?

// ''' Proposed TypeScript
// let UploadPhotos = action(async (Album: Album, Photos: 𝕃<NativePhoto>, {𝕕o}:𝐴) => {
//    let uploads = runs.collection<Picture>()
//    for (let Photo of evaluate( Photos )) {
//       let upload = uploads.next()
//       uploads.add( ImportPhoto( Album, Photo, upload ) ).onHalt(() => {
//          cancel( uploads )
//       })
//    }
//    await wait( uploads )
// })

// let ImportStatus = view((ImportRun: ImportRun, {𝑟}:𝑅) => {
//    𝑟( Col().𝔹(({𝑟,list}) => {
//       progress( ImportRun.importUploads )
//       list( ImportRun.importUploads, (upload, {𝑟}) => {
//          𝑟( ImportPhotoStatus( upload ) )
//       } )
//    }) )
// })
// '''

// Recommendation: I would use an explicit typed run collection owned by the batch. Each child starts under that collection, failure cancels outstanding siblings, and the collection join preserves the first initiating failure or cancellation. A parent progress view reads its child collection's aggregate by default when there is just one source; multiple sources require an explicit selection.


// ### 25. Managed upload-before-commit and retry

// How do managed storage-backed create and retry preserve identity, progress and correct outcomes?

// ''' Proposed TypeScript
// let ImportPicture = action(async (Album: Album, LibraryPhoto: LibraryPhoto, {create}:𝐴) => {
//    await create( $Pictures, { Album, Image: LibraryPhoto.File } )
// })

// let ImportUploadRow = view((Upload: Upload, {𝑟}:𝑅) => {
//    𝑟( Col().𝔹(({𝑟,when}) => {
//       when( Upload.did.start( "uploading" ), (SourceImage, {𝑟}) => {
//          𝑟( Thumbnail( SourceImage ) )
//       } )
//       𝑟( Button( 𝕋`Retry` ).𝔹(({on}) => on( "press", 𝔸(async ({𝕕o}) => { await 𝕕o( ResumePictureImport( Upload ) ) }) )) )
//    }) )
// })

// /* sidecar */
// declare const ResumePictureImport: ActionDefinition<Picture, [Run<Picture>]>
// // Explicit completion contract.
//
// '''

// Recommendation: I would lower managed create to the same ordinary create call; compiler/provider metadata on the field selects the coordinated upload-before-commit protocol and declares the built-in uploading phase. Retry references the original mutation identity, not an invocation of create with copied values. Reconcile an unknown commit before reissuing work and clean only attempt-owned unused storage.


// ### 26. Native contact sharing

// What should a native sharing action consider successful, and how should contact data be accessed?

// ''' Proposed TypeScript
// import { Contacts } from '@tao/device'
// /* sidecar */
// declare const SharePicture: ActionDefinition<void, [StoredImage, Contact]>

// let ShareOverlay = view((Picture: Picture, {𝑟}:𝑅) => {
//    let ContactsResult = query.use( Contacts, { Name: true, Photo: true } )
//    let Share = action(async (Contact: Contact, {𝕕o}:𝐴) => {
//       await 𝕕o( SharePicture( Picture.Image, Contact ) )
//    })
//    𝑟( List( ContactsResult ).𝔹(({item}) => {
//       item((Contact, {𝑟}) => 𝑟( Button( Contact.Name ).𝔹(({on}) => on( "press", 𝔸(async ({𝕕o}) => { await 𝕕o( Share( Contact ) ) }) )) ))
//    }) )
// })
// '''

// Recommendation: I would use typed device-provider access and an ordinary action whose success reflects an actual completed recipient share. Merely opening a system share sheet is not success. If an OS cannot establish delivery or cancellation, expose that uncertainty rather than claim delivery. The app can report the selected contact only on its intended success contract.


// ## Synchronization and conflict resolution

// ### 27. Unified draft conflicts and default handling (decided)

// Decided: AlbumDetails demonstrates the default experience. An ordinary live draft bound to a core UI input displays a small conflict indicator when the data source reports a conflict. Tapping the indicator or attempting an update with unresolved conflicts opens a standard resolution overlay, even when an app's custom input does not display that indicator. Successful custom resolution bypasses the overlay; closing it does not resolve the conflict. No custom conflict UI or explicit check is required on the happy path.

// The runtime supplies conflict metadata and preserves local edits and later typing. Unedited data stays live. Online and offline rejection use the same presentation path, including reopening after the original editor closes. The draft conflict model and custom resolution are described in #28.


// ### 28. Live draft conflict state and resolution (decided)

// A draft of a live data item is a reactive overlay: the item reference, sparse local edits, and the subset of edited properties with unresolved conflicts. No separately captured version or conflict-owned proposal is required. A property reads its edit if present, otherwise the current live value. Stable bound property values observe local edits and authoritative updates.

// When an authoritative change overlaps an outstanding edit or the data source reports a conflicting write, mark that property as conflicting without discarding its edit. Unedited fields remain live. Resolve a property or the entire draft to acknowledge the current conflicts without saving or clearing the edits. A subsequent overlapping change marks that property conflicting again. Reset discards the selected edit and its conflict; it reads the live value instead.

// The custom editor displays the current live name alongside the edited name. Keep mine resolves only that property; Keep all edits resolves all currently conflicting properties. Ordinary Save submits the sparse edits. The default UI from #27 handles any remaining conflicts.

let CustomAlbumEditor = scene((Album: Album, {𝑟,title}:𝑆) => {
   title( 𝕋`Edit album` )
   let EditedAlbum = draft.use( Album )
   𝑟( Col().𝔹(({𝑟,when}) => {
      𝑟( TextInput( EditedAlbum.Name ) )
      when( EditedAlbum.Name.has.conflicts, ({𝑟}) => {
         𝑟( Text( 𝕋`Current server name` ) )
         𝑟( Text( Album.Name ) )
         𝑟( Row().𝔹(({𝑟}) => {
            𝑟( Button( 𝕋`Use server` ).𝔹(({on}) => on( "press", 𝔸(() => reset( EditedAlbum.Name )) )) )
            𝑟( Button( 𝕋`Keep mine` ).𝔹(({on}) => on( "press", 𝔸(() => resolve( EditedAlbum.Name )) )) )
         }) )
      })
      when( EditedAlbum.has.conflicts, ({𝑟}) => {
         𝑟( Button( 𝕋`Keep all edits` ).𝔹(({on}) => on( "press", 𝔸(() => resolve( EditedAlbum )) )) )
      })
      𝑟( Button( 𝕋`Save` ).𝔹(({on}) => on( "press", 𝔸(async ({update}) => { await update( Album, EditedAlbum ) }) )) )
   }) )
})

// The runtime processes authoritative changes and local resolution in order. Resolve acknowledges only the conflicting state shown to the user; a later change cannot be silently acknowledged. The provider validates the write atomically, including changes the client has not yet received. Opaque provider preconditions and exact operation identity are implementation machinery, not a version object attached to every draft or an against clause. Provider acceptance reconciles only submitted edits; preserve later typing and pending conflicts. Reported conflicts do not disappear merely because values happen to match. Cooperative editing and explicit snapshot syntax remain separate.

// Illustrative runtime and provider interface, not a second public API.
// type DraftState<T extends object> = { item: T, edits: Partial<T>, conflicts: Set<keyof T> }
// type Write<T extends object> = { itemId: ItemId, operationId: OperationId,
//    edits: Partial<T>,
//    precondition: OpaquePrecondition }
// type WriteResult<T extends object> = { status: "accepted", authoritative: T } | { status: "conflict", authoritative: T, fields: (keyof T)[] }
//    | { status: "failed", failure: Failure }
// interface DataSource<T extends object> { update(write: Write<T>): Promise<WriteResult<T>> }
// Existing subscription delivers authoritative changes independently of write outcome.
// The exact opaque precondition representation and fallback when the source cannot identify individual conflicting fields remain implementation questions.


// ## Acceptance and later exploration

// ### 29. Persisted domain drafts

// How should a persisted domain draft differ from a live session run?

// ''' Proposed TypeScript
// let RecoverableDraft = view((DraftKey: DraftKey, {𝑟}:𝑅) => {
//    let Draft = draft.usePersisted( 𝕋`draft:${ DraftKey }`, 𝕋`` )
//    𝑟( TextInput( Draft ) )
// })
// '''

// Recommendation: Persist a domain draft and receipt by an explicit key, never a live run handle. This is pre-MBP work. Server transactions and replay safety are explored separately in ../Stockroom/Stockroom.server.tao.

// Reject a prompt within a replayable transaction, a persisted run handle, and waiting for deferred work that cannot start until the waiting scope exits.


// ### 30. Structured concurrency and read-only races

// Do we need parallel scope, first-success racing and timeout syntax beyond explicit owned runs?

// ''' Proposed TypeScript
//    await parallel.all( Photos, (Photo, scope) => scope.start( ImportPhoto( Album, Photo ) ) )

//    let Thumbnail = await timeout( 3000, () =>
//       race.firstComplete( [
//          ReadThumbnailFromCache( Picture ),
//          ReadThumbnailFromStorage( Picture ),
//       ] )
//    )
//    check( Thumbnail )





// '''

// Recommendation: I would get the explicit ownership, collection and cancellation semantics correct first. Defer parallel-all shorthand and timeout/race syntax until a real use case remains verbose; implement later as normal managed combinators, not a new scheduler. Race only equivalent reads; a missing candidate cannot cancel a viable one; timeout or first success cancels and joins remaining owned work. No speculative mutation racing.


// ### 31. Deterministic tests and injected services

// How should integration tests replace providers, control time and inject deterministic outcomes?

// ''' Proposed TypeScript
//    test( "load another page without a real server", async t => {
//       await t.run( Photos, { variant: "Test" } )
//       await t.datasource.seed( $Pictures, 25, { Album } )
//       await t.press( "Load more" )
//       t.expect( count( $Pictures ), 25 )
//    } )

//    t.clock.simulated()
//    t.storage.upload( Photo ).completesWith( StoredImage ).after( 2000 )
//    t.datasource.create( $Pictures ).confirmsAfterMutation( 4000 )
//    await t.clock.advance( 2000 )
//    t.expect( upload.is.active )
// '''

// Recommendation: I would start with the smallest test DSL wrapping the actual compiler/runtime and app provider selection. Use a simulated clock only inside the harness, deterministic storage and data schedules, and user-like interactions. The emitted TypeScript is test-harness code, not app runtime output.

// Additional acceptance scenarios: Delay upload completion until after cancellation; reject a saved offline rename after reopening; preserve newer typing; confirm an exact mutation independently of matching values. Test stale paginated results, successful and failed recovery, cleanup order and late prompt responses.


// ### 32. Generated inputs, property tests and state exploration

// How should generated inputs, shrinking, replay and finite-state exploration be expressed?

// ''' Proposed TypeScript
//    property( "pagination never skips or duplicates a picture", {
//       Count: integers( 0, 100 ),
//       PageSize: integers( 1, 24 ),
//    }, async ({Count, PageSize}) => checkPagination( Count, PageSize ) )

//    verify( "the import never reports success before the create is confirmed", model => {
//       model.explore( [
//          "storage.upload.complete",
//          "datasource.create.reject",
//          "datasource.create.confirm",
//          "upload.cancel",
//       ] )
//       model.always(state => !state.upload.completed || state.create.confirmed)
//       model.always(state => state.confirmedPictureCount <= 1)
//    } )



// '''

// Recommendation: I would start with parameterized property cases and reproducible seeds, then add finite-state exploration over pending events when deterministic scenarios are working. Reuse tested application behavior, not a parallel model of its implementation. Emit harness invocations, preserve the smallest known failing inputs and event sequence, and enforce opaque entity identity rather than exposing an ID to Tao.

// Also generate merge drafts to test unchanged fields and equal values; vary cancellation and completion ordering for uploads, and newer authoritative versions and pending edits for sync.


// ### 33. Compiler and Studio invalidation

// How should compiler and Studio tests verify invalidation when a definition, effective contract or capability changes?

// ''' Proposed TypeScript
//    test( "a label-only edit refreshes the affected view", async t => {
//       t.edit( "AlbumPictures" ).replace( "Load more", "More photos" )
//       t.expectRegenerated( "AlbumPictures" )
//       t.expectReusedTypecheck( "ImportPhoto" )
//    } )
//    test( "a changed public contract rechecks its consumers", async t => {
//       t.edit( "AlbumPhotoGrid" ).signature( "(Pictures, Title text)" )
//       t.expectRechecked( "AlbumPictures" )
//       t.expectDiagnostic( "missing argument Title", "AlbumPhotoGrid(Pictures)" )
//    } )
// '''

// Recommendation: I would use small compiler-harness tests with explicit edit and expected reuse/invalidation assertions. Cache by definition identity, normalized syntax and effective referenced contracts; a body edit can affect preview without invalidating callers' type checks, while a changed inferred contract or provider capability triggers dependent validation. The output is harness TypeScript, not application production code.


// ### 34. Scoped change history and monitoring

// Use the explicit monitor and history contract established in #06.

// ''' Proposed TypeScript
// let PictureChangeInspector = view((Picture: Picture, {𝑟}:𝑅) => {
//    let TitleMonitor = monitor.use( Picture.Title )

//    𝑟( Col().𝔹(({𝑟,list}) => {
//       𝑟( Text( 𝕋`Current: $${ Picture.Title }` ) )
//       list( versions( TitleMonitor ), (TitleVersion, {𝑟}) => {
//          𝑟( Text( TitleVersion ) )
//       } )
//    }) )
// })
// '''

// Decision: use explicit monitor values, retaining all observed changes for their owning scope, and release on scope exit. Declare a separate monitor for a draft when edit history is needed; a draft itself holds outstanding edits. History elision and implicit monitoring are not initial behavior. See #06.


/* Tao file compiler POSTLUDE: */
export {
   Photos,
   PhotosDesign,
   $Pictures as Pictures, type Picture,
   $Albums as Albums, type Album,
   Home,
   PictureLibrary,
   PictureRowMode,
   PictureRow,
   PictureDraftEditor,
   PictureDetails,
   PictureCard,
   PictureOptions,
   PicturesMatchingTitle,
   QueryMode,
   PictureGallery,
   PictureView,
   AlbumBrowser,
   PicturesByAlbum,
   AlbumDetails,
   AlbumByName,
   FindAlbum,
   PictureEditor,
   CreatePicture,
   PictureTitleEditor,
   type PictureQuantity,
   PictureQuantityPicker,
   PictureSelection,
   PictureSelectionOverlay,
   BatchCreation,
   CreateReportedPictures,
   CreateTwoPictures,
   PrintOrder,
   PrintSubtotal,
}

Photos.registerAppRootComponent()
