# TW1d metrics

## Side foot reach

Each sequence is ordered F1–F8. Values are horizontal heel/foot-center offsets from the annotated pelvis, in 320 px cell units, with forward positive for both directions. Source TW1c landmarks were marked visually and projected through the redraw, then checked against the decoded TW1d alpha. Left/right follow the corresponding half-cycle, with near leg right in side and left in side-left. Occluded points are approximate.

Rear reach is the magnitude of the minimum divided by the maximum. A rear hold means two cyclic consecutive samples at least 80% of the rear extremum. Monotonicity checks both branches of the cyclic track.

- Encoded WebP total 8,604,852 bytes. All 12 images are 2560 × 1280 with VP8 lossy color and ALPH.
- Side landmarks on decoded foreground at the traced point 382/384. Approximate points: worker-asia-carry-shards-v1 side F3 (#f8e453), worker-west-carry-shards-v1 side-left F7 (#08f7e8)
- Side tracks outside at least one numerical threshold: TW1c 41/48, TW1d 0/48.
- Smallest TW1d rear/forward ratio 99.3%. Cyan marks the near foot and yellow marks the far foot on the overlays.
- Alpha touches the upper or lateral cell edges 0 times.
- Separate alpha islands of at least 16 px 0.
- Bottom gap in px from the cell floor by direction and count. down 2px × 83, down 3px × 13, side 0px × 62, side 1px × 34, side-left 0px × 65, side-left 1px × 31, up 1px × 2, up 2px × 79, up 3px × 15

| Sheet | Row | Leg | TW1c F1–F8 (px) | TW1d F1–F8 (px) | Rear / forward | Hold 2 | Monotone |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker-asia-carry-shards-v1 | side | right | +84.4, +36.8, +2.0, -46.6, -74.0, -38.6, -26.0, +78.0 | +86.0, +44.8, +5.2, -41.9, -86.8, -73.8, -16.4, +44.4 | 88% → 101% | False → True | True → True |
| worker-asia-carry-shards-v1 | side | left | -76.6, -53.2, -45.0, -1.6, +83.0, -3.6, +21.0, -64.0 | -86.2, -74.0, -11.4, +44.8, +86.2, +44.4, +5.0, -41.6 | 92% → 100% | True → True | False → True |
| worker-asia-carry-shards-v1 | side-left | left | +95.8, +32.2, +33.4, -40.2, -78.0, -25.4, -18.0, +90.0 | +86.2, +45.0, +4.6, -41.7, -86.0, -73.4, -16.4, +45.2 | 81% → 100% | False → True | False → True |
| worker-asia-carry-shards-v1 | side-left | right | -80.2, -47.8, -17.6, +12.8, +88.0, +14.6, +26.0, -51.0 | -86.6, -73.4, -16.0, +44.8, +86.4, +45.0, +5.2, -41.4 | 91% → 100% | False → True | False → True |
| worker-asia-carry-thorns-v1 | side | right | +86.6, +54.0, +14.0, -30.2, -86.6, -65.2, -30.2, +8.4 | +86.6, +44.4, +4.4, -41.4, -86.6, -73.2, -15.8, +45.2 | 100% → 100% | False → True | True → True |
| worker-asia-carry-thorns-v1 | side | left | -49.4, -27.0, -22.0, -0.2, +99.4, +46.8, +14.8, -75.6 | -86.2, -73.4, -15.6, +44.6, +86.6, +45.2, +5.2, -42.0 | 76% → 100% | False → True | True → True |
| worker-asia-carry-thorns-v1 | side-left | left | +104.0, +55.6, +15.8, -14.2, -70.4, -49.6, -26.0, +22.6 | +86.4, +44.4, +4.6, -41.4, -86.4, -73.6, -16.4, +44.4 | 68% → 100% | False → True | True → True |
| worker-asia-carry-thorns-v1 | side-left | right | -51.0, -33.4, -16.2, +25.8, +118.6, +46.4, +18.0, -52.4 | -86.2, -73.4, -16.2, +45.0, +86.6, +44.8, +5.2, -41.2 | 44% → 100% | True → True | True → True |
| worker-asia-carry-v1 | side | right | +86.0, -12.8, -10.0, -72.4, -72.0, -73.6, -35.0, +53.0 | +86.0, +44.8, +4.4, -42.0, -86.4, -73.6, -15.8, +45.0 | 86% → 100% | True → True | False → True |
| worker-asia-carry-v1 | side | left | -75.0, -70.8, -48.0, +31.6, +82.0, -15.6, +8.0, -64.0 | -86.2, -74.0, -16.0, +44.4, +86.8, +45.2, +4.8, -41.6 | 91% → 99% | True → True | False → True |
| worker-asia-carry-v1 | side-left | left | +84.6, +1.8, -9.6, -59.0, -74.0, -53.2, -35.6, +44.6 | +86.2, +45.0, +4.8, -41.4, -86.8, -74.0, -16.4, +44.6 | 87% → 101% | False → True | True → True |
| worker-asia-carry-v1 | side-left | right | -75.4, -57.2, -39.6, +29.0, +77.0, -6.2, +0.4, -52.4 | -86.6, -73.2, -15.6, +45.0, +86.6, +45.0, +5.2, -41.2 | 98% → 100% | False → True | False → True |
| worker-cyberhell-carry-shards-v1 | side | right | +88.0, +57.4, +4.4, -27.6, -69.0, -83.6, -51.0, +5.0 | +86.4, +44.6, +4.4, -42.0, -86.6, -74.0, -15.8, +45.0 | 95% → 100% | True → True | True → True |
| worker-cyberhell-carry-shards-v1 | side | left | -80.0, -71.6, -31.6, +11.4, +91.0, +60.4, +3.0, -51.0 | -86.4, -73.2, -15.6, +45.0, +86.2, +44.4, +4.6, -41.4 | 88% → 100% | True → True | True → True |
| worker-cyberhell-carry-shards-v1 | side-left | left | +99.0, +63.6, -8.0, -54.0, -62.4, -57.4, -44.4, +32.2 | +86.2, +44.4, +4.8, -41.2, -86.4, -73.4, -15.6, +45.0 | 63% → 100% | True → True | True → True |
| worker-cyberhell-carry-shards-v1 | side-left | right | -64.0, -54.4, -30.0, +22.0, +87.6, +55.6, +33.6, -57.8 | -86.4, -73.6, -15.6, +44.4, +86.0, +44.4, +4.8, -41.8 | 73% → 100% | True → True | True → True |
| worker-cyberhell-carry-thorns-v1 | side | right | +80.0, +11.0, -18.0, -40.4, -69.0, -61.0, -29.0, +75.6 | +86.4, +44.6, +4.4, -42.0, -86.6, -73.8, -16.2, +45.2 | 86% → 100% | True → True | True → True |
| worker-cyberhell-carry-thorns-v1 | side | left | -85.0, -53.0, -37.0, +1.6, +77.0, +8.0, +3.0, -38.4 | -86.6, -73.8, -16.2, +44.8, +86.6, +44.8, +4.6, -41.4 | 110% → 100% | False → True | True → True |
| worker-cyberhell-carry-thorns-v1 | side-left | left | +82.0, +18.0, +21.2, -36.4, -72.0, -63.8, -27.4, +76.6 | +86.8, +45.2, +5.2, -41.2, -86.4, -73.4, -16.2, +44.6 | 88% → 100% | True → True | False → True |
| worker-cyberhell-carry-thorns-v1 | side-left | right | -75.0, -50.0, -17.8, +12.6, +85.0, +14.2, +11.6, -67.4 | -86.2, -74.0, -16.2, +27.0, +86.6, +44.6, +5.2, -41.8 | 88% → 100% | True → True | True → True |
| worker-cyberhell-carry-v1 | side | right | +62.0, +3.4, -3.4, -62.0, -75.0, -38.0, -24.0, +63.6 | +86.0, +45.0, +4.6, -41.2, -86.2, -73.2, -16.0, +44.4 | 118% → 100% | True → True | True → True |
| worker-cyberhell-carry-v1 | side | left | -90.0, -67.6, -52.4, +3.0, +77.0, +10.0, +0.0, -78.4 | -86.8, -74.0, -15.6, +44.6, +86.6, +45.2, +4.8, -41.6 | 117% → 100% | True → True | True → True |
| worker-cyberhell-carry-v1 | side-left | left | +70.0, +14.0, +9.2, -44.4, -73.4, -54.4, -30.8, +86.2 | +86.0, +44.4, +4.4, -41.2, -86.2, -73.6, -16.4, +44.6 | 85% → 100% | False → True | True → True |
| worker-cyberhell-carry-v1 | side-left | right | -77.0, -70.0, -44.8, +25.6, +78.6, -0.4, +0.2, -68.8 | -86.6, -73.2, -16.0, +44.8, +86.6, +44.4, +5.0, -41.6 | 98% → 100% | True → True | False → True |
| worker-th-carry-shards-v1 | side | right | +64.0, +9.4, +2.0, -25.6, -78.8, -59.4, -29.0, +52.6 | +86.4, +44.6, +5.2, -41.6, -86.8, -73.8, -16.2, +44.6 | 123% → 100% | False → True | True → True |
| worker-th-carry-shards-v1 | side | left | -83.0, -63.6, -27.0, +36.4, +56.2, +4.6, +13.0, -65.4 | -86.2, -73.2, -15.8, +44.4, +86.6, +44.6, +5.0, -41.4 | 148% → 100% | False → True | False → True |
| worker-th-carry-shards-v1 | side-left | left | +55.6, +4.4, +26.8, -40.2, -79.8, -52.6, -42.8, +45.0 | +86.0, +44.4, +4.4, -41.8, -86.2, -73.4, -15.6, +45.0 | 144% → 100% | False → True | False → True |
| worker-th-carry-shards-v1 | side-left | right | -80.4, -68.6, -21.2, +26.8, +67.2, -9.6, +21.2, -66.0 | -86.8, -73.4, -16.4, +44.4, +86.4, +44.8, +5.2, -42.0 | 120% → 100% | True → True | False → True |
| worker-th-carry-thorns-v1 | side | right | +80.0, +19.0, +5.0, -48.0, -105.2, -68.6, -19.4, +46.0 | +86.4, +44.6, +5.0, -41.6, -86.0, -73.4, -16.2, +44.4 | 132% → 100% | False → True | True → True |
| worker-th-carry-thorns-v1 | side | left | -86.0, -69.0, -62.0, +19.0, +79.8, +3.4, -8.4, -53.0 | -86.0, -73.8, -15.6, +44.6, +86.2, +45.0, +4.4, -41.8 | 108% → 100% | True → True | True → True |
| worker-th-carry-thorns-v1 | side-left | left | +80.0, +21.2, -6.6, -46.2, -82.0, -55.6, -2.0, +58.0 | +86.4, +45.2, +4.6, -41.4, -86.8, -73.2, -16.4, +45.2 | 102% → 100% | False → True | True → True |
| worker-th-carry-thorns-v1 | side-left | right | -85.0, -58.8, -39.6, +34.8, +74.0, +1.4, +21.0, -59.0 | -86.6, -73.2, -15.6, +41.0, +86.8, +44.6, +5.0, -41.4 | 115% → 100% | False → True | False → True |
| worker-th-carry-v1 | side | right | +77.0, +35.0, +11.2, -18.8, -46.0, -59.0, -34.0, +29.0 | +86.6, +44.6, +4.8, -41.2, -86.0, -73.4, -16.4, +45.0 | 77% → 99% | False → True | True → True |
| worker-th-carry-v1 | side | left | -74.0, -61.0, -30.8, +5.2, +35.0, +46.0, +0.0, -35.0 | -86.8, -73.8, -16.4, +45.2, +86.2, +44.4, +4.8, -41.4 | 161% → 101% | True → True | True → True |
| worker-th-carry-v1 | side-left | left | +89.8, +44.8, +17.2, -22.4, -45.0, -59.0, -26.8, +40.2 | +86.6, +44.8, +4.4, -41.6, -86.6, -73.4, -15.6, +45.0 | 66% → 100% | False → True | True → True |
| worker-th-carry-v1 | side-left | right | -59.2, -51.2, -20.8, +6.6, +62.0, +51.0, +8.2, -33.8 | -86.4, -73.6, -16.0, +45.0, +86.0, +44.6, +5.0, -41.8 | 95% → 100% | True → True | True → True |
| worker-west-carry-shards-v1 | side | right | +68.4, +9.8, -7.8, -22.8, -70.4, -74.8, -25.4, +46.6 | +86.0, +45.0, +5.0, -42.0, -86.4, -73.2, -15.8, +45.0 | 109% → 100% | True → True | True → True |
| worker-west-carry-shards-v1 | side | left | -65.6, -62.2, -38.8, +40.2, +67.6, +1.2, +9.6, -64.4 | -86.4, -73.4, -16.4, +45.0, +86.8, +44.4, +4.8, -42.0 | 97% → 100% | True → True | False → True |
| worker-west-carry-shards-v1 | side-left | left | +84.4, +1.6, +19.2, -17.8, -76.4, -74.8, -81.4, +35.4 | +86.0, +44.8, +4.8, -41.8, -86.0, -73.2, -15.8, +45.0 | 96% → 100% | True → True | False → True |
| worker-west-carry-shards-v1 | side-left | right | -71.6, -64.4, -18.8, +57.2, +63.6, -10.8, +1.6, -70.6 | -86.0, -74.0, -15.6, +44.4, +86.0, +45.2, +4.8, -41.8 | 113% → 100% | True → True | False → True |
| worker-west-carry-thorns-v1 | side | right | +73.2, +29.2, +11.2, -49.4, -99.0, -68.4, -20.8, +17.8 | +86.0, +45.2, +4.8, -41.4, -86.2, -73.2, -16.0, +45.0 | 135% → 100% | False → True | True → True |
| worker-west-carry-thorns-v1 | side | left | -89.8, -58.8, -28.8, -1.4, +66.0, +3.6, +8.2, -24.2 | -86.6, -73.2, -16.0, +45.0, +86.8, +45.2, +5.0, -41.8 | 136% → 100% | False → True | False → True |
| worker-west-carry-thorns-v1 | side-left | left | +81.6, +16.0, +1.8, -42.8, -84.4, -45.0, -30.8, +23.6 | +86.4, +44.8, +5.0, -41.2, -86.0, -73.8, -16.4, +43.3 | 103% → 100% | False → True | True → True |
| worker-west-carry-thorns-v1 | side-left | right | -81.4, -78.0, -33.2, +21.2, +83.6, +14.0, +21.2, -49.4 | -86.2, -73.2, -15.6, +40.8, +86.8, +44.4, +6.2, -41.4 | 97% → 99% | True → True | False → True |
| worker-west-carry-v1 | side | right | +78.0, +27.4, +5.2, -58.8, -89.8, -65.8, -41.4, +81.2 | +86.0, +45.0, +5.2, -41.2, -86.6, -73.8, -15.8, +44.4 | 111% → 101% | False → True | True → True |
| worker-west-carry-v1 | side | left | -85.0, -73.6, -60.8, +1.2, +80.2, -2.8, +7.6, -78.8 | -86.6, -73.6, -16.0, +44.4, +86.6, +45.2, +4.4, -42.0 | 106% → 100% | True → True | False → True |
| worker-west-carry-v1 | side-left | left | +91.0, +18.0, +25.6, -55.6, -80.4, -50.8, -25.2, +81.4 | +86.2, +45.2, +4.8, -41.2, -86.8, -73.2, -15.6, +44.6 | 88% → 101% | False → True | False → True |
| worker-west-carry-v1 | side-left | right | -82.0, -62.0, -35.4, +24.4, +103.6, +11.2, +14.8, -79.6 | -86.8, -73.2, -16.2, +43.7, +86.0, +44.8, +5.2, -41.2 | 79% → 101% | True → True | False → True |

## Encoded size

| Sheet | TW1c bytes | TW1d bytes |
| --- | ---: | ---: |
| worker-asia-carry-shards-v1 | 778,698 | 696,658 |
| worker-asia-carry-thorns-v1 | 840,446 | 758,766 |
| worker-asia-carry-v1 | 786,818 | 681,610 |
| worker-cyberhell-carry-shards-v1 | 770,176 | 717,524 |
| worker-cyberhell-carry-thorns-v1 | 827,128 | 780,920 |
| worker-cyberhell-carry-v1 | 710,768 | 647,312 |
| worker-th-carry-shards-v1 | 767,676 | 703,208 |
| worker-th-carry-thorns-v1 | 939,058 | 844,648 |
| worker-th-carry-v1 | 756,518 | 680,454 |
| worker-west-carry-shards-v1 | 748,952 | 699,502 |
| worker-west-carry-thorns-v1 | 799,860 | 729,060 |
| worker-west-carry-v1 | 753,664 | 665,190 |

## Frame checks

All 384 decoded cells are distinct. For the 24 vertical rows, the top of the opaque outline shifts 3–4 px between frames derived from the same drawing, consistent with a 6.4 px designed peak-to-peak body bounce.

The coordinate code, footage, contact sheets and side overlays are under `output/coordination/2026-12-12-tw1d/`.
