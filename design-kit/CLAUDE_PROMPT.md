# PatiKozmos: implement the approved mint-and-ivory design

You are a senior frontend engineer and interaction designer. Build the complete responsive PatiKozmos website using this asset kit and the existing project. Explain your progress and final results in Turkish. Customer-facing copy must be Turkish.

## The exact assignment

The owner has selected `reference/approved-design.png`. This is the approved composition, palette and visual direction. Reproduce it faithfully as a real website, then add restrained, fluid motion. Do not propose another visual identity, a different layout direction, or a new set of animals/products.

No real-time 3D modeling, Three.js animal scenes, GLB/GLTF files, orbit controls or heavy WebGL viewer. Create the dimensional appearance through supplied transparent PNG layers, CSS gradients, shadows, highlights and modest transforms. The rendering engine is the browser's normal DOM/CSS composition.

Every heading, navigation label, product label, price and button caption must be live selectable HTML text. Do not bake text into images. Never place the approved screenshot or the text-free composition over the page and add invisible click targets. The site must be a genuine responsive layout.

## Read these files first

1. Read applicable AGENTS.md files and inspect the existing source, imports, routing, product state, dialogs, cart and recommendation flow before editing.
2. Inspect `reference/approved-design.png` and `assets/text-free-composition.png` visually.
3. Read `asset-manifest.json`, including canvas dimensions, alpha flags, visible bounds, purpose and stacking guidance.
4. Read `docs/MOTION_AND_LAYOUT.md` and `README_TR.md`.
5. Inspect `starter/index.html`, `starter/site.css`, and `starter/motion.js`. This is an editable layer-and-motion demonstration; integrate useful parts into the existing framework instead of embedding a second complete document.

The PNG elements were recreated from the approved reference. They are independent assets, not mathematically exact pixel extractions. Use the approved image to align scale, overlap and color. The same product's isolated packshot and scene photograph should share the same catalog ID; they are alternate views, not separate products.

## Preserve the approved visual language

- Warm cream/ivory background with very slight peach warmth.
- Desaturated sage/mint sculptural waves behind and in front of the animals.
- Golden retriever and content tabby cat arranged together on the right.
- Large rounded dark heading on the left.
- Mint primary capsule and ivory secondary capsule below the heading.
- Four wide category capsules, followed by three photographic product cards.
- Soft upper-left light, a clean top-edge highlight and warm directional shadows.
- Comfortable rounded corners with legible high-contrast text.

Keep the depth sophisticated and gentle. Do not substitute a dark space background, neon particles, rainbow gradients, giant serif typography or an unrelated bento dashboard.

Suggested starting tokens (tune against the approved reference): cream #FBF2E8; ink #17130F; mint #A7C4AD; pale mint #DCE9D9; warm shadow rgba(113,83,53,.20). Use a single consistent shadow/elevation system.

## Build the page in real layers

Use the cream background as the bottom layer or reproduce its simple gradient in CSS. A CSS background is preferred when it matches and saves bandwidth.

Hero visual stack, bottom to top:

1. A noninteractive back mint ribbon (`ribbon-mint-back.png`).
2. The pet composition.
3. A shallow ivory foreground ribbon (`ribbon-ivory-front.png`) masking only the base, never faces.
4. The small Pati Rutini capsule and decorative accent rays.

Use `hero-pets-together.png` as the default main composition because it retains contact between the animals. It already includes a blanket: do not automatically add another blanket beneath it. `hero-dog.png`, `hero-cat.png` and `blanket-mint.png` are optional independent layers if needed for a particular responsive arrangement or very small differential movement. Never render both the combined and separate pets simultaneously.

Use `object-fit: contain` for isolated objects. Canvas dimensions include soft transparency and shadow; consult visible bounds instead of assuming every pixel is an opaque object. Do not stretch animals, collars or bowls. Adjust a wrapper's layout and crop only decorative scene margins where appropriate.

Build buttons, category containers, card shells, navigation surfaces and the cart control in HTML/CSS. Use the supplied text-free SVG marks/icons. Keep native button/link semantics. Decorative PNG/SVG layers must not intercept pointer events.

## Desktop layout and exact copy

At approximately 1440 px, use a centered content area around 1320–1400 px with fluid side gutters. Keep a horizontal header with the paw/wordmark left, navigation centered and actions right. The hero has approximately 45% text and 55% imagery. Let the background ribbons span beyond the hero without covering headings or controls.

Main copy:

- Brand: PatiKozmos
- Navigation: Keşfet / Ürünler / Pati Rutini
- Cart: Sepet
- Headline: Birlikte, daha iyi bir hayat.
- Primary action: Seçkiyi keşfet
- Secondary action: Rutinini bul
- Categories: Beslenme / Oyun / Yürüyüş / Dinlenme
- Product names: Seramik Mama Kabı / Tüylü Kedi Oyuncağı / Konforlu Evcil Hayvan Yatağı

Use the supplied bowl, wand, collar and bed packshots inside the four category capsules. Use the three `scene-*` photographs as card images. Keep descriptions short and customer-focused. Render prices only from actual project data; the kit does not establish production prices or product specifications.

The first frame should already communicate the headline, animals and primary action. At short desktop heights, avoid an oversized heading that pushes both actions entirely below the fold.

## Motion choreography: gentle, not excessive

Use nested wrappers so entry, ambient, pointer and scroll transforms do not overwrite each other. Never animate the same transform property independently from several systems on one element.

### Initial appearance

- Header settles by 6–10 px over 450–550 ms.
- Heading and actions appear in a short 60–90 ms stagger, moving 12–18 px, maximum 700 ms total for essential content.
- Hero pets settle from 10–14 px below their resting position.
- Decorative ribbons start in their completed position and may have a tiny settling movement.
- Product imagery must have reserved space and a coherent loading state. No blank hero until JavaScript initializes.

### Ambient motion

- The combined pets can drift vertically by 3–5 px over 6–8 seconds with smooth ease in/out. Keep their contact and weight believable.
- The small routine capsule can drift by 4–6 px with a different slow phase.
- Feather-wand illustrations may rotate by about 2 degrees around the wooden handle anchor on hover; do not deform the photograph.
- Pause decorative loops when their scene is offscreen and when the document is hidden.

### Pointer depth (fine pointers only)

- Hero wrapper moves up to 5–8 px horizontally and 3–5 px vertically; the back ribbon moves less.
- Product/card tilt is capped around 1.5–2.5 degrees with a 3–5 px lift.
- Keep click targets and keyboard focus stable. Animate a visual child where moving the hit area would interfere with clicking.
- Buttons compress about 1 px on press and restore smoothly. A subtle sheen may follow the pointer inside a clipped capsule; do not blur button text.

### Scroll

- Use a normalized hero progress value to shift the back ribbon by at most 16–24 px and the front ribbon by 10–16 px in the opposite direction.
- Category capsules settle into the composition with a small stagger as they enter the viewport.
- Product cards reveal over approximately 350–500 ms with modest translation, not huge rotations.
- Keep the final decorative wave moving by only a few pixels. Raster ribbons can translate/rotate slightly; do not claim to geometrically bend a PNG.
- If continuous curve deformation is desirable, add a separate simple SVG path that matches the ribbon's edge and animate that path gently. Keep the raster's ceramic shading unchanged.
- Native scroll remains available, with working anchors and browser history. Do not create a long pinned story or take over the mouse wheel.

Avoid animated animal blinking, mouth/limb deformation, bouncing products, flying text and dense particles. The owner's request is to enliven this exact design slightly.

## Functional experience

Connect category selection to the existing catalog. Give buttons clear pressed/selected states. Keep product ID, cart count, quantity and total synchronized. Use one source of truth for product data.

Product detail opens with an accessible dialog or equivalent page. Show the complete object before optional close-ups. Keep the image, title and action usable on mobile. Escape closes the dialog and focus returns to the originating button.

The cart must support empty state, quantity adjustments and removal with correct totals. Keep focus stable during updates. Only claim real orders/subscriptions when the corresponding backend accepts them; preserve the current project's honest preview behavior if integrations are local only.

The routine selector should use the actual compatibility metadata and explain matching products. Do not invent health benefits, certifications, materials, sizes or stock availability from these images.

Implement header search/favorite affordances only with meaningful local functionality and honest empty states. Do not leave decorative buttons that do nothing; simplify the header if a feature is outside the existing scope.

## Responsive behavior

Test 360, 390, 430, 768, 1024 and 1440 px widths.

On small screens, keep the headline and actions compact, show the animal faces early, and place the hero visual below or partly beside the text without overlap. Reduce decorative offsets and disable hover tilt. Put categories into a two-by-two grid or an accessible native horizontal scroller. Do not shrink four long capsules into unreadable buttons.

Use one-column product cards on phones and a balanced two/three-column grid at larger widths. Preserve the approved visual style with fewer layers where necessary. Use safe areas, readable 16 px body copy and approximately 44 px tap targets.

## Accessibility and performance

All text is HTML; meaningful imagery has useful alt text and decorative imagery is ignored by assistive technology. Respect focus visibility, semantic headings, keyboard navigation and contrast.

For `prefers-reduced-motion`, show completed static layers, remove ambient movement, scroll parallax and tilt, and preserve every interaction. Do not leave content hidden at zero opacity.

Keep the original PNGs in the source asset directory. Optimize separate delivery copies with the build pipeline if needed while retaining alpha. Do not convert transparency to a black/white backdrop. Do not preload every PNG; prioritize the actual hero and lazy-load below-fold scenes. Use dimensions/aspect ratio to reserve layout.

Use CSS and the existing animation system. Add a library only for a clear need and in a version compatible with the project. No modeling engine is necessary.

## Verification and delivery

Deliver working code, not a plan. Follow AGENTS.md, inspect failures and fix them autonomously. Run the project's build, lint and meaningful tests. If a command does not exist, report that accurately and perform an appropriate equivalent; do not invent passing checks.

Verify the rendered result against the approved reference at desktop and mobile sizes. Test the hero first frame, images, category controls, detail dialog, cart, routine selector, keyboard controls, resize, reduced motion and slow/loading cases. Capture screenshots and a short motion recording when tools allow it.

Before completion confirm: the reference palette and layout are recognizable; assets are truly separate DOM layers; no visible text is rasterized; no 3D model/viewer has been introduced; all published controls work; and no test result or production integration is fabricated.

Finish with a concise Turkish report: what changed, checks actually completed, and remaining limitations. The attached kit is an asset-and-implementation brief; it is not an assertion that the production website has already been updated.
