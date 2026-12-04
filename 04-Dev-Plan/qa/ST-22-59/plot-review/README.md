# ST-22-59 · independent plot review

**PASS for plotted data mapping and inspected static appearance.** This receipt is separate from the frozen14-file core review. No core/source/model/runtime file was edited.

`verify-plots.py` compares every retained chart value against the independent actual/raw GLB core: **218 values**,49 h coordinates and49 potential-boundary marker flags agree, with max residual0. The Worker audit/metric archive hashes link to the all-row verification. PNG/SVG hashes and parent plot-script hash are retained in `plot-verification.json`.

The reviewer opened all three full-resolution PNGs: default replacement, rapid requests, and finest-h grid. Titles, legends, axis labels/ticks and lower caveats are readable; no clipped chart text or data was observed. Default/rapid charts retain a zero baseline, all coarse values and separate pose jump in millimetres from world-marker m/s and parent-frame angular rad/s. The grid uses symmetric-log y axes with a linear region near zero. Black x marks are explicitly potential boundary crossings, including inactive keys. Lines connect finite measurements, not reconstructed motion or a C1 proof.

The default/rapid selections and24 grid cases are correctly mapped. Hard controls retain their position jumps; no jump/h is displayed as physical velocity. Hard controls have no bridge-end points. Static chart review does not establish continuous animation, natural movement, collision/contact, gameplay, runtime performance or G1 readiness. Reusing the unchanged ST-22-58 movie is not a new render.

```sh
python verify-plots.py /path/to/core-review /path/to/velocity-audit /path/to/plots /path/to/plot-velocity.py /path/to/external/plot-verification.json
sha256sum --check SHA256SUMS
```

Requires Python3/Pillow and the existing core/Worker/plot files; the verifier writes only its output receipt. Source images are not copied or modified by this package.

## SVG whitespace normalization

After the Git whitespace check, three exported SVGs had only trailing ASCII line whitespace removed. The reviewer independently compared the retained original SVG bytes with the normalized files, then compared SVG path tokens, attributes and visible text trees. All three are equivalent; all three PNG bytes remain exactly the previously opened images. The plot-script diff is limited to trimming SVG line endings after export. `formatNormalization` in the receipt records old/new SVG and script hashes, the normalization-record hash and the independent tree checks.

This closing check did not rerun core diagnostics, plot data or image rendering. Existing numeric and visual observations remain tied to unchanged data/PNG hashes; current plot-report/script hashes replace the prior metadata hashes. The optional reproduction below requires the parent's pre-normalization backups and record.

```sh
python verify-plots.py --svg-normalization /path/to/plots /path/to/plot-velocity.py /path/to/svg-normalization.json /path/to/pre-svg-normalization /path/to/existing/plot-verification.json
```
