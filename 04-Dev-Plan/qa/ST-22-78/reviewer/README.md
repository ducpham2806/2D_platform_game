# ST-22-78 fresh studio_qa review

PASS for technical evidence only: **9 technical groups**, 6 live views and 3 fresh PNGs. **3 visual groups remain draft observations**, 12 images actually opened (3 references, 6 frozen packet, 3 fresh reviewer captures). No product defect found within this finite review. Human feedback/art/model/profile acceptance remain false; G1 remains OPEN_NOT_ACCEPTED.

The portable runner constructs its pose oracle from original GLB JSON/BIN first keys, its own hierarchy/column-major matrix math, LBS over original positions/joints/weights/IBMs, and separate camera basis/projection math. It does not consume Worker expectedRawEndpoint or self-test assertions as its oracle. It compares local/world transforms for 13 joints plus Muzzle, deformed region bounds and all six camera/frustum reports.

```sh
node review-idle-hand.mjs REPO FROZEN_PACKET FRESH_EXTERNAL_OUT
```

Use an absent external output directory, existing installed Three0.170.0/Playwright1.65.2 and `/usr/bin/chromium`156.0.8078.79. No install, provider access or Vite build occurs. The runner emits six JSON reports plus three PNGs. Compare these nine files byte-for-byte on the pinned environment. It pins all17 frozen packet files and relevant source/core-tool/77 refs; canonical production document is read from Git `bad781e42cdb0638db3b184e72ce10e656d49937`, while the current QA78 link is checked only for existence.

The fresh browser serves the unchanged frozen probe with independently decoded source metadata and an independent GLTFLoader.parse source fingerprint hook. Presentation CSS is retained for pixel comparison. Six actual views keep one owned rendered actor, one mixer/action Idle time0 weight1; no wall-time animation advance or FX/helper load occurs. Three fresh PNGs (front and two hand obliques) equal frozen PNG bytes. All requests are local static GETs; console/page/HTTP errors and external requests are zero. DTO copy checks pass; dispose/uncache drops owned actor/mixer/cached-action counts to0, inspect becomes null, subsequent draw rejects, repeat dispose is idempotent. Browser/server closed. The loaded source/template remains in memory until page close; counts do not claim one rig total or GPU/GC/performance.

Numerical residuals: raw TRS and world matrices0, raw skin bounds0, derived camera0, independently projected NDC maximum1.3322676295501878e-15. Raw Float32 quaternion length residual reaches3.487399813373315e-8; raw quaternion is preserved at endpoint0, not normalized/repaired. This is bounded machine arithmetic evidence at one authored frame, not general float exactness, C1 curve, skin quality or art acceptance.

Files: `input-pins.json`; `independent-pose.json`; `independent-framing.json`; `fresh-browser-report.json`; `guard-and-link-report.json`; `technical-review.json`; `visual-review.json`; `captures/`3PNG; `review-notes.md`; `REVIEW-STAMP.json`; this runner/README; `SHA256SUMS`.

Portable HTTP/fresh-output boilerplate is adapted from frozen ST77 reviewer `04-Dev-Plan/qa/ST-22-77/reviewer/review-art-packet.mjs`. Independent binary/TRS/LBS/projection math and browser driver are newly authored here. Presentation HTML/CSS is from frozen ST78 capture for comparable images, with reviewer bootstrap substituting module import to instrument the unmodified loader/probe.
