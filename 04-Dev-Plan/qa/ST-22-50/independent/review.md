# Unit-K Shoot — independent review (DRAFT)

The pinned candidate `ae8a355fd9495bb5b42390d626c393159f35e2d49d04d4f27d9ad993dff2933a` passes 625 independent technical checks using the repository's existing Three.js r170. This is asset-space draft review, not art, gameplay, runtime or G1 acceptance. Four geometry-only Blender views, eight Three.js event stills, two decoded movie recoil frames and a decoded 12-frame sequence have been independently inspected. Technical/media checks pass; artistic acceptance remains pending.

## Preservation and authored coverage

- Smooth source SHA `35ec673c982c41ba3e2ecbd69d2f0ba4c25526b3710bedad55432f3ce5070bf9` is pinned. Its declared BIN prefix, original bufferViews/accessors, static nodes/hierarchy, mesh/index/weights/materials, 13 joint order/inverse binds and all eight original animation JSON blocks and accessor payloads remain exact. Original source clips are not reclassified as accepted.
- One new `Shoot` clip, duration 0.60000002384 s (Float32 0.60 s), covers all 13 joints through 39 unique TRS channels. Only `Arm.R` and `Forearm.R` rotations move. The other 37 channels are STEP values copied from source Idle t=0, with every translation and scale frozen.
- Both authored rotations are CUBICSPLINE with correct value/tangent triplet counts; only quaternion values are required to have unit norm. All tangents/scalars are finite. Shared incoming/outgoing local derivatives match exactly, and both endpoints have zero derivatives. Whole-span Bezier projection lower bounds on the raw quaternion norm are 0.94344373305 and 0.98102239054. Thus normalization remains defined and the two local curves are C1; this does not imply all game blends are C1.

## Dense motion and aim

Actual Three playback samples 120/480/1,920 Hz, plus all new keys, all span midpoints, event/aim/flash boundaries and recoil peak. The highest-rate union has 1,171 poses.

- Proposed art-preview event is 0.18 s; declared aim is [0.13, 0.38] s, and reused flash visibility is [0.18, 0.38) s. Minimum sampled Muzzle local +Y transformed to asset +Z dot is 0.99756406288 over both complete windows (required ≥0.995). At exact fire, the dot is 0.999999999999994. No shorter interval is substituted.
- Upper-arm and forearm maximum local angular deviations from Idle0 are 40.106° and 24.860°. Postfire recoil deviations from the fire pose are 1.500° upper arm and 2.500° forearm; their combined world cannon elevation is approximately 4°. These are observations, not artistic thresholds.
- Protected body/feet skinned vertices have exactly zero displacement in the clip; local translations/scales are exactly unchanged. Maximum measured arm/leg segment-length change is 0.06143 µm. Existing tiny source foot Y is −0.17251 µm, unchanged.
- Endpoint maximum skinned-vertex gaps against source Idle0 are 0.08558 µm at start and 0 at end, meeting the requested 1 µm roundoff bound. Raw exporter quaternions contain small norm noise; normalized cubic interpolation explains the start difference.

## Actual mixer diagnostic

Three's actual AnimationMixer runs a frozen 39-track source Idle0 snapshot into Shoot and Shoot at 0.38 s back into Idle0, with 0.12 s fades sampled at 480 Hz. All 39 target bindings resolve. Fade setup introduces zero vertex displacement at the same time. Maximum protected-body gap is 0.12178 µm and maximum foot frame step 0.11670 µm; both final states recover Idle0 with zero mesh gap. Moving arm frame steps are recorded without assigning a new speed threshold. This checks pose/binding/feet continuity in asset space; the moving original Idle clip, game transition policy, input and gameplay integration are not accepted.

## VFX attachment and encoded media

The existing fit GLB is pinned at `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f`. An independent 1,167-pose attachment simulation clones its actual `Fit_MuzzleMount` under candidate Muzzle, sets local position to [0, 0.002, 0], and preserves its quaternion and scale. Effect +Z follows Muzzle +Y with minimum sampled axis dot 0.9999999999999971. Visible effect vertices stay at least 2.000000416 mm outward in the socket frame. Mount scale is retained exactly; its three source Float32 components are only effectively uniform, not mathematically equal. Authored effect-root scale animation remains intentional.

For all 428 final movie frames and eight exact-time stills, an independent source GLTF/FK evaluation and direct original MuzzleBurst scale-track interpolation exactly reproduce the reported muzzle/anchor/axes/offset/scale/effect-time data (maximum numerical error 0). The source event metadata hash is `14b41ccbe2ec8b5e575cb6fcfba4c7974d4298216403369f6072c5685bba38c4`; mount local scale never changes. `verify-render-math.mjs` and its compact JSON/CSV receipt record this separate verification.

Final movie SHA is `345faee93b6c07e210016d0973eb90b29db2c8f4aa5a81a3c7e377652fc12bcd`: H.264, 960×540, 60 fps, 428 decoded frames, 7.133333 s. All four segments (three-quarter/side × 1×/0.25×), every source/video timestamp, 15-frame end hold, visibility and effect time are verified. There are 120 visible movie frames: 12 per 1× segment and 48 per 0.25× segment. Movie onset first samples the flash at 0.183333 s because 0.18 s is between output samples; separate stills check exact 0.18 s ON and 0.38 s OFF.

Decoded movie frames 229 (side 1×) and 327 (side 0.25×) independently map to 0.25 s recoil. Their scene-crop SSIM against the separate exact-time still is 0.993639/0.995472, higher than both different event-time references; lossy frames are not called pixel-exact. Reviewer viewed these two frames, all eight Three stills and a decoded 12-frame three-quarter sequence. Raise/aim/recoil/recover and the forward flash are visually coherent in these samples, with stable stance and no obvious collapsed joint or off-axis effect. This remains sampled inspection, not human continuous-video or artistic approval. `verify-media.py`, `media/media-verification.json`, media timeline CSV and the decoded sheet preserve the evidence.

## Sampled geometry views

Reviewer independently inspected the worker's four 720px Blender stills at fire time: front, right side, rear and three-quarter. The cannon points forward with the elbow connected below/outside the shoulder; no obvious weapon-through-chest or collapsed joint appears in these views. `render-check.py` selects Shoot, mutes NLA and sets frame 10.8 at 60 fps, mapping to 0.18 s. Its logged Blender Muzzle transformed as [x, z, −y] agrees with actual Three fire position within 0.13 µm. These geometry-only stills contain no flash and do not establish motion quality, absence of all self-intersection or art acceptance. Details and image hashes are in `geometry-visual-review.json`. The worker additionally reports zero cannon-vs-Spine/Helmet/Pelvis surface-triangle intersections at 75 sampled poses; reviewer read that SAT implementation and its accurate finite/surface-only limits. This is worker-authored supporting evidence, not an independent continuous collision or containment proof.

## Limits and files

Finite dense sampling is not a continuous-extrema proof. The analytic quaternion bound proves nonzero norm and local C1 only. Sampled silhouette and deformation have been inspected as described; complete self-intersection, artistic timing, continuous playback, full game blend/contact and user acceptance remain separate. Existing eight clips still lack exact Fall/Land; they retain previous source floor dips. No paid/provider job, new installation, source/canvas/Git edit, runtime change or promotion was performed.

Portable reproduction: `node review-shoot.mjs REPO CANDIDATE_GLB OUTPUT_JSON .18 .13 .38`. The script rejects output within REPO. `review-report.json` contains compact summaries/checks; dense poses are in `review-report.csv`, and actual mixer samples in `review-report-blend.csv`.
