# ST-22-62 independent guided-media review

**PASS finite raw guide, frozen motion, encoded mapping and sampled-image checks. DRAFT / REVIEW ONLY.** The movies retain ST61 motion exactly while adding two diagnostic guide overlays. Constant carry is left; taper3 is right. Cyan follows the current Muzzle local +Y axis; amber follows a separate same-time incoming-native pose. The native rig is not rendered. The reference is neither old pose-only C0 nor a gameplay target.

| Case | Frames | Exact stills | Panel poses | Actor states |
| --- | ---: | ---: | ---: | ---: |
| default |548|19|1,134|3,402|
| rapid |506|22|1,056|4,224|
| Total |1,054|41|2,190|7,626|

Both H.264 movies are 1280×720 at60fps, with three-quarter/side views at1×/0.5× and15end-hold frames per segment. Durations are9.133333/8.433333s. Phase0.6/fade0.36/bridge0.12s and source aim0.13/fire0.18s stay frozen. Default requests are A0.24/B0.44; rapid A0.24/B0.28/C0.32.

## Independent guide and motion evidence

`verify-aim-render.mjs` imports the pinned independent ST61 scalar carry oracle and ST56 raw GLB/FK/overlay libraries. It imports no Worker helper, player or parent renderer. Source character hash is c036e1cf…f971; helper61 is2968e4ae…e3a7. New report hashes pin wrapper0b4863d2…6805 and recipebc874c57…431a. The raw oracle independently selects the current request, recursively reconstructs corrected raw arm quaternions, and obtains native/current Muzzle world matrices. Directions use the normalized matrix +Y column, never a quaternion-only approximation or normal matrix.

All2,190panel receipts pass current/native origin, unit direction,2m tips, socket separation, atan2(cross,dot) angle and ray-tip separation checks. All original ST61 receipt fields are exactly equal at every corresponding elapsed timestamp, including raw masked quaternions, clocks/weights/captures/ledger, actor visibility, full reported feet/body/socket data and selected FX. This is equality of retained receipt fields, not a new full-skin or continuous collision proof. It confirms the guide wrapper did not change the frozen motion represented by these receipts.

The2m length is a diagnostic visualization choice. Tip separation combines socket displacement and orientation change; it is not a target miss, hit result, weapon range or projectile trajectory. At every checked native-aim/effective-flash receipt, recorded origin/angle/tip deltas are0within1e−12. Counts include repeated times across views/rates:236bridge panels,1,954nonbridge,756native-aim and316effective-flash panels.

Raw current/native Muzzle component residual is at most1.177e−10m, normalized-forward component residual2.240e−10, masked-q component residual1.871e−10 and angle residual1.342e−13rad. These are finite independent scalar/FK precision residuals, not an aim tolerance. Recorded metric recomputation residual≤1.111e−16; recorded double tip recomputation residual0.

Every drawn guide is checked from the actual reported BufferGeometry data:8,760line endpoints equal `Math.fround` of their intended vectors, and4,380tip markers equal their intended double positions. Largest Float32 endpoint quantization distance is1.316e−7m (~0.132µm). Colors are cyan#40e5ff/amber#ffb454; `depthTest:false` and the same-time-native reference labels are checked. Exact native/current overlap draws amber over cyan. Depth-disabled guide lines may pass over character/floor pixels and do not prove geometric clearance or occlusion.

Illustrative exact stills, all measured against **same-time incoming native**:

| Case/time | Constant angle/socket/2m-tip | Taper3 angle/socket/2m-tip |
| --- | --- | --- |
| Default0.500000s |17.8304° /170.349mm /787.692mm|17.2725° /165.677mm /763.810mm|
| Rapid0.360000s |28.5923° /336.990mm /1,316.806mm|12.4722° /147.193mm /577.966mm|
| Rapid native aim0.450000s |0 /0 /0|0 /0 /0|
| Rapid burst0.533333s |0 /0 /0|0 /0 /0|

Those values do not use the oldC0 reference of ST61. Their reduction does not approve an art direction or aim policy. Dense all-profile maxima/witnesses belong to the separate core aim study, not these default/rapid movie samples.

Both mathematical JSON/CSV results reproduce byte-for-byte in fresh processes; see `reproducibility.json`.

## Encoded and actually opened images

All1,054encoded PTS/report frame mappings, segment/active/flash states,41exact still timestamps/dimensions/hashes and both video hashes pass. Maximum PTS error is0.334µs. All10sampled encoded scene-luma SSIM comparisons favor the intended exact still over a different-pose control, excluding HUD. Examples: default cutB0.5× .987293 versus .918947; rapid cutC0.5× .969368 versus .936621; rapid burst0.5× .989961 versus .946491. These checks establish sampled correspondence, not visual quality.

Reviewer actually opened both exact-still sheets (41cells), both decoded sequence sheets (32cells), four full-resolution exact images and four full-resolution decoded images. The exact default mid/rapid0.36s views show distinct cyan/amber lines. Rapid0.45s aim and0.533333s burst show overlapping guides and matching native poses; the inspected burst remains attached to the current cannon. No duplicate visible rig or detached flash was seen in those samples. Some transient downward native endpoints lie behind the translucent HUD; not every guide pixel is claimed visible. Per-case `media/media-visual-review.json` lists exactly opened paths/hashes and observations. No continuous playback is claimed.

## Reproduce

Use repository Node24/Three r170, Python with Pillow, ffmpeg and ffprobe already installed. `OUT` must be writable scratch outside the repository. Frozen oracle libraries remain in the repository and are not duplicated here.

```sh
node verify-aim-render.mjs "$REPO" "$MEDIA_ROOT/default" "$OUT/default/aim-render-verification.json" 3770a3d9e69908ff85180bef8a7c03a537996f99a943ce1824a4e1320069f093
node verify-aim-render.mjs "$REPO" "$MEDIA_ROOT/rapid" "$OUT/rapid/aim-render-verification.json" 2366fc2ddc533ab96a398512e9b72193d98df5ff8a526cf9c5eaf17e2f3425e8
python3 verify-media.py "$MEDIA_ROOT/default" "$OUT/default/media" "$REPO" 3770a3d9e69908ff85180bef8a7c03a537996f99a943ce1824a4e1320069f093
python3 verify-media.py "$MEDIA_ROOT/rapid" "$OUT/rapid/media" "$REPO" 2366fc2ddc533ab96a398512e9b72193d98df5ff8a526cf9c5eaf17e2f3425e8
```

| Input | SHA-256 |
| --- | --- |
| default report |3770a3d9e69908ff85180bef8a7c03a537996f99a943ce1824a4e1320069f093|
| rapid report |2366fc2ddc533ab96a398512e9b72193d98df5ff8a526cf9c5eaf17e2f3425e8|
| default MP4 |aa04ac4f10038857fde9ce357579bc4e12f797a667a9b13e94aced1e6570e232|
| rapid MP4 |e659cfa523686a72439513edd364f6b957ffcf85238a44b2f5361bff0c89b982|

No new model/rig/animation, provider generation, purchase, runtime/controller/weapon change or G1 decision was made by Reviewer. Finite matching native aim/fire does not establish natural motion, universalC1/C2, collision/contact, gameplay aiming/cadence, runtime allocation/performance or art acceptance. Keep only `DELIVERABLES.txt` files; `.scratch`, logs and caches are excluded.
