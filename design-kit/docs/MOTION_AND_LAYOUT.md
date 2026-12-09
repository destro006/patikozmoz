# Layer and motion map

| Element | Asset / implementation | Stack | Motion limit |
|---|---|---:|---|
| Cream field | background-cream.png or matching CSS gradient | 0 | Static |
| Mint back ribbon | ribbon-mint-back.png | 5 | Scroll Y ±20 px, pointer X ±4 px |
| Pets, default | hero-pets-together.png | 10 | Slow Y ±4 px, no facial deformation |
| Optional dog | hero-dog.png | 11 | Only with separate cat composition |
| Optional cat | hero-cat.png | 12 | Only with separate dog composition |
| Optional blanket | blanket-mint.png | 9 | Static support for separate pets |
| Ivory front ribbon | ribbon-ivory-front.png | 15 | Scroll Y ±12 px, no face occlusion |
| Routine capsule | live HTML, paw.svg, CSS pill | 20 | Slow Y ±5 px |
| Heading / CTA | live HTML | 30 | Initial Y 12 px, 450–650 ms |
| Underline heart | underline-heart.svg | 21 | One short stroke/opacity reveal |
| Category product | product-*.png | Local 2 | Hover Y -3 px; wand ±2 deg |
| Category shell | CSS .category | Local 1 | Lift ≤4 px, press 1 px |
| Product scene | scene-*.png | Local 1 | Hover scale ≤1.025 |
| Card shell | CSS .product | Local 0 | Fine-pointer tilt ≤2 deg |
| Footer wave | ribbon-footer.png | 1 | Scroll Y ≤8 px |

Use nested wrappers: layout/position → scroll translation → pointer transform → ambient child. An animation must never overwrite a transform owned by a different controller. Prefer a single requestAnimationFrame scheduler for scroll/pointer measurements.

Desktop: header; two-column hero (about 45/55); four categories; three product cards; optional routine area. Hero faces are visually dominant but never overlap readable copy. The front ribbon covers only the low base of the pets. Large raster ribbons have transparent padding; use the manifest to align the visible region.

Mobile: compact header, headline/actions then pets; two-column categories; single-column products. Put the pet faces in the first meaningful screenful. Disable pointer parallax, reduce ambient offsets, and reserve all image geometry to avoid layout shifts.

The provided starter uses the combined pet layer for safe visual contact. A complete existing-site implementation should connect the category and cart actions to its existing state instead of copying demo-only behavior.

Reduced motion: final static state, no tilt/parallax/drift, functional controls unchanged. Offscreen/hidden document: pause decorative loops. Avoid simulated blinking, moving mouths/limbs, nonuniform image stretching and long scroll locks.
