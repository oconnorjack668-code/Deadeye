# Rim detector: data and model credits

The rim detector is trained on these public datasets from Roboflow Universe. CC BY 4.0 requires credit
wherever the model is used, so this list ships with it and is linked from the app's credits.

| Dataset | Licence | Source | Images | What we use |
| --- | --- | --- | --- | --- |
| ballllls | CC BY 4.0 | https://universe.roboflow.com/lg-8eqkn/ballllls | 1,534 | ball, rim |
| X-Basket | CC BY 4.0 | https://universe.roboflow.com/x-qfelz/x-basket-2 (confirmed by the founder, 11 Nov 2026) | 974 | ball, rim, board |
| basketball-computer-vision | Public domain (CC0) | https://universe.roboflow.com/basketballcomputervision/basketball-computer-vision (confirmed by the founder, 11 Nov 2026) | 235 | ball, rim |
| Basketball Hoop, by rishaan-mehta (exported as "Basketball Shot Tracking") | CC BY 4.0 (checked on its page by the founder, 3 Nov 2026, and again 30 Nov 2026) | https://universe.roboflow.com/rishaan-mehta/basketball-hoop-dmd08 (matched 30 Nov 2026: 311 images, same file names IMG_3522 to IMG_3525 as the export) | 311 | ball, rim, backboard |

Exported by the founder on 3 Nov 2026 in COCO format. Players, referees, scores and ballllls'
separate "basket" boxes are not used.

All four sources are linked (the last one found 30 Nov 2026). The export's README names it
"Basketball Shot Tracking", project `basketball-shot-tracking-ctq1b`, the founder's own copy of
the public "Basketball Hoop" project; its "Basketball-Hoop" class is not used.

Model: RF-DETR (Roboflow), Nano size, Apache 2.0. https://github.com/roboflow/rf-detr
