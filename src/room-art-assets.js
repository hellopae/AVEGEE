import { KRATA_WALK } from './krata-control.js';
// Regional room backgrounds and shared image-space geometry.
// Coordinates are normalized image-space visual suggestions; review collision per scene.
export const WIDE_ROOM_ART = {
  "th": {
    "sala": {
      "image": "img/rooms-wide/th-sala.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.78,
        0.65
      ],
      "trainingApproach": [
        0.68,
        0.77
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "document-puzzle",
        "targets": [
          "nira"
        ],
        "reward": "order-level"
      }
    },
    "krata": {
      "image": "img/rooms-wide/th-krata-v2.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.83,
        0.64
      ],
      "trainingApproach": [
        0.73,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stoke-fire",
        "targets": [
          "plerng"
        ],
        "reward": "crew-level"
      }
    },
    "dab": {
      "image": "img/rooms-wide/th-dab.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.85,
        0.58
      ],
      "trainingApproach": [
        0.75,
        0.7
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "sword-slash",
        "targets": [
          "yama"
        ],
        "reward": "attack-level"
      }
    },
    "lokan": {
      "image": "img/rooms-wide/th-lokan-ice-v2.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.83,
        0.6
      ],
      "trainingApproach": [
        0.73,
        0.72
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "ngiw": {
      "image": "img/rooms-wide/th-ngiw.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.7
      ],
      "trainingProp": [
        0.81,
        0.66
      ],
      "trainingApproach": [
        0.7100000000000001,
        0.78
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "thorn-tree-slash",
        "targets": [
          "dam"
        ],
        "reward": "crew-level"
      }
    },
    "lan": {
      "image": "img/rooms-wide/th-lan-v2.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.85,
        0.72
      ],
      "trainingApproach": [
        0.716,
        0.764
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "taan",
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "krajok": {
      "image": "img/rooms-wide/th-krajok.webp?v=20261018-n1b",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.75,
        0.68
      ],
      "trainingApproach": [
        0.65,
        0.8
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "mirror-angle",
        "targets": [
          "kan"
        ],
        "reward": "crew-level"
      }
    },
    "sawan": {
      "image": "img/rooms-wide/th-sawan.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.82,
        0.64
      ],
      "trainingApproach": [
        0.72,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "breathing-meditation",
        "targets": [
          "boon"
        ],
        "reward": "crew-level"
      }
    },
    "tarang": {
      "image": "img/rooms-wide/th-tarang-v2.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": null,
      "trainingApproach": null,
      "displaySlots": [
        [
          0.423,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.578,
          0.49
        ]
      ],
      "minigame": null
    }
  },
  "asia": {
    "sala": {
      "image": "img/rooms-wide/asia-sala.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.78,
        0.64
      ],
      "trainingApproach": [
        0.68,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "document-puzzle",
        "targets": [
          "nira"
        ],
        "reward": "order-level"
      }
    },
    "krata": {
      "image": "img/rooms-wide/asia-krata.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.8,
        0.61
      ],
      "trainingApproach": [
        0.7000000000000001,
        0.73
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stoke-fire",
        "targets": [
          "plerng"
        ],
        "reward": "crew-level"
      }
    },
    "dab": {
      "image": "img/rooms-wide/asia-dab.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.84,
        0.61
      ],
      "trainingApproach": [
        0.74,
        0.73
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "sword-slash",
        "targets": [
          "yama"
        ],
        "reward": "attack-level"
      }
    },
    "lokan": {
      "image": "img/rooms-wide/asia-lokan-ice-v2.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.83,
        0.6
      ],
      "trainingApproach": [
        0.73,
        0.72
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "ngiw": {
      "image": "img/rooms-wide/asia-ngiw.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.82,
        0.64
      ],
      "trainingApproach": [
        0.72,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "thorn-tree-slash",
        "targets": [
          "dam"
        ],
        "reward": "crew-level"
      }
    },
    "lan": {
      "image": "img/rooms-wide/asia-lan.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.84,
        0.63
      ],
      "trainingApproach": [
        0.74,
        0.75
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "taan",
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "krajok": {
      "image": "img/rooms-wide/asia-krajok.webp?v=20261018-n1b",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.76,
        0.64
      ],
      "trainingApproach": [
        0.66,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "mirror-angle",
        "targets": [
          "kan"
        ],
        "reward": "crew-level"
      }
    },
    "sawan": {
      "image": "img/rooms-wide/asia-sawan.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.83,
        0.58
      ],
      "trainingApproach": [
        0.73,
        0.7
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "breathing-meditation",
        "targets": [
          "boon"
        ],
        "reward": "crew-level"
      }
    },
    "tarang": {
      "image": "img/rooms-wide/asia-tarang.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": null,
      "trainingApproach": null,
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": null
    }
  },
  "west": {
    "sala": {
      "image": "img/rooms-wide/west-sala.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.78,
        0.65
      ],
      "trainingApproach": [
        0.68,
        0.77
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "document-puzzle",
        "targets": [
          "nira"
        ],
        "reward": "order-level"
      }
    },
    "krata": {
      "image": "img/rooms-wide/west-krata.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.83,
        0.64
      ],
      "trainingApproach": [
        0.73,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stoke-fire",
        "targets": [
          "plerng"
        ],
        "reward": "crew-level"
      }
    },
    "dab": {
      "image": "img/rooms-wide/west-dab.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.88,
        0.63
      ],
      "trainingApproach": [
        0.78,
        0.75
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "sword-slash",
        "targets": [
          "yama"
        ],
        "reward": "attack-level"
      }
    },
    "lokan": {
      "image": "img/rooms-wide/west-lokan-ice-v2.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.82,
        0.66
      ],
      "trainingApproach": [
        0.72,
        0.78
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "ngiw": {
      "image": "img/rooms-wide/west-ngiw.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.82,
        0.64
      ],
      "trainingApproach": [
        0.72,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "thorn-tree-slash",
        "targets": [
          "dam"
        ],
        "reward": "crew-level"
      }
    },
    "lan": {
      "image": "img/rooms-wide/west-lan.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.84,
        0.69
      ],
      "trainingApproach": [
        0.74,
        0.8099999999999999
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "taan",
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "krajok": {
      "image": "img/rooms-wide/west-krajok.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.84,
        0.62
      ],
      "trainingApproach": [
        0.74,
        0.74
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "mirror-angle",
        "targets": [
          "kan"
        ],
        "reward": "crew-level"
      }
    },
    "sawan": {
      "image": "img/rooms-wide/west-sawan.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.82,
        0.61
      ],
      "trainingApproach": [
        0.72,
        0.73
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "breathing-meditation",
        "targets": [
          "boon"
        ],
        "reward": "crew-level"
      }
    },
    "tarang": {
      "image": "img/rooms-wide/west-tarang.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": null,
      "trainingApproach": null,
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": null
    }
  },
  "cyberhell": {
    "sala": {
      "image": "img/rooms-wide/cyberhell-sala.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.78,
        0.65
      ],
      "trainingApproach": [
        0.68,
        0.77
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "document-puzzle",
        "targets": [
          "nira"
        ],
        "reward": "order-level"
      }
    },
    "krata": {
      "image": "img/rooms-wide/cyberhell-krata.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.82,
        0.63
      ],
      "trainingApproach": [
        0.72,
        0.75
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stoke-fire",
        "targets": [
          "plerng"
        ],
        "reward": "crew-level"
      }
    },
    "dab": {
      "image": "img/rooms-wide/cyberhell-dab.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.86,
        0.61
      ],
      "trainingApproach": [
        0.76,
        0.73
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "sword-slash",
        "targets": [
          "yama"
        ],
        "reward": "attack-level"
      }
    },
    "lokan": {
      "image": "img/rooms-wide/cyberhell-lokan-ice-v2.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.83,
        0.62
      ],
      "trainingApproach": [
        0.73,
        0.74
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "ngiw": {
      "image": "img/rooms-wide/cyberhell-ngiw.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.83,
        0.6
      ],
      "trainingApproach": [
        0.73,
        0.72
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "thorn-tree-slash",
        "targets": [
          "dam"
        ],
        "reward": "crew-level"
      }
    },
    "lan": {
      "image": "img/rooms-wide/cyberhell-lan.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.84,
        0.64
      ],
      "trainingApproach": [
        0.74,
        0.76
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "stone-lift",
        "targets": [
          "taan",
          "guard"
        ],
        "reward": "crew-level"
      }
    },
    "krajok": {
      "image": "img/rooms-wide/cyberhell-krajok.webp?v=20261018-n1b",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.78,
        0.65
      ],
      "trainingApproach": [
        0.68,
        0.77
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "mirror-angle",
        "targets": [
          "kan"
        ],
        "reward": "crew-level"
      }
    },
    "sawan": {
      "image": "img/rooms-wide/cyberhell-sawan.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": [
        0.81,
        0.65
      ],
      "trainingApproach": [
        0.7100000000000001,
        0.77
      ],
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": {
        "activity": "breathing-meditation",
        "targets": [
          "boon"
        ],
        "reward": "crew-level"
      }
    },
    "tarang": {
      "image": "img/rooms-wide/cyberhell-tarang.webp",
      "entrance": [
        0.5,
        0.88
      ],
      "crew": [
        0.28,
        0.74
      ],
      "trainingProp": null,
      "trainingApproach": null,
      "displaySlots": [
        [
          0.4,
          0.49
        ],
        [
          0.5,
          0.49
        ],
        [
          0.6,
          0.49
        ]
      ],
      "minigame": null
    }
  }
};

/** Preserve ratio and fill the viewport; transform every actor/hotspot through this box. */
export function wideRoomImageBox(width, height, imageWidth, imageHeight) {
  const scale = Math.max(width / imageWidth, height / imageHeight);
  const w = imageWidth * scale, h = imageHeight * scale;
  return { x:(width-w)/2, y:(height-h)/2, w, h };
}
export function wideRoomPoint(point, box) {
  return { x:box.x+point[0]*box.w, y:box.y+point[1]*box.h };
}

/** The painted courtyard has a central entrance and a separate training alcove. */
// Image-space floor traced from the sala reference; desk, shelves and plinths stay outside.
export const SALA_WALK = [
  {poly:[[.07,.74],[.18,.49],[.23,.39],[.34,.39],[.34,.52],[.64,.52],[.64,.72],[.94,.72],[.94,.81],[.60,.81],[.60,1],[.40,1],[.40,.81],[.07,.81]]},
  {poly:[[.23,.39],[.78,.39],[.81,.43],[.23,.43]]},
  {poly:[[.66,.43],[.81,.43],[.86,.53],[.66,.53]]},
  {poly:[[.91,.53],[.95,.74],[.90,.74],[.90,.54]]},
];
// Feet on the centres of the three painted gate platforms (image coordinates).
export const GATE_PLATFORMS = {
  th:[[.385,.46],[.50,.46],[.615,.46]],
  asia:[[.385,.455],[.50,.455],[.615,.455]],
  west:[[.39,.46],[.505,.46],[.61,.46]],
  cyberhell:[[.433,.485],[.53,.485],[.63,.485]],
};
// Thai prison only. Coordinates are registered to the uncropped 1713 × 918 painting.
export const TARANG_LAMPS = [
  // Centre X, rear Y, near Y and half-width of each stone plinth.
  [.390, .531, .551, .008], [.463, .531, .551, .008],
  [.538, .531, .551, .008], [.611, .531, .551, .008],
  [.763, .627, .647, .010], [.870, .624, .644, .010],
  [.792, .721, .744, .012], [.906, .714, .735, .012],
];
const TARANG_WALK = [{
  poly:[[.309,.512],[.691,.512],[.696,.553],[.806,.550],[.801,.483],
    [.852,.461],[.864,.524],[.974,.751],[.983,.777],[.948,.819],
    [.858,.848],[.680,.879],[.584,.886],[.581,.922],[.586,1],
    [.414,1],[.419,.922],[.416,.887],[.322,.884],[.178,.857],
    [.065,.830],[.014,.781],[.020,.752],[.047,.738],[.116,.745],
    [.153,.722],[.219,.657],[.250,.618],[.248,.601],[.230,.601],
    [.237,.553],[.306,.553]],
  holes:TARANG_LAMPS.map(([x,back,front,r]) =>
    [[x-r*.75,back],[x+r*.75,back],[x+r,front],[x-r,front]]),
}];
// SL5 tracing grid, full Thai yard. Each group shares a depth plane, but
// individual feet leave gaps between the lights and between the stones.
const lanUV = ([x,y]) => [x/858,y/459];
const lanBase = (x,y,w,h) => [[x-w,y-h],[x+w,y-h],[x+w,y],[x-w,y]];
const lanProps = [
  ['lights-back', ...[321,372,401,453,481,532].map(x=>lanBase(x,217,5,5))],
  ['lights-near', ...[315,370,399,455,484,538].map(x=>lanBase(x,239,5,6))],
  ['scaffold', [[74,260],[94,256],[112,278],[138,301],[137,309],[115,327],[68,308]]],
  ['crates', [[119,340],[147,320],[167,334],[167,345],[148,355],[119,347]]],
  ['rack', [[599,272],[748,249],[769,267],[767,275],[751,267],[719,267],[600,281]]],
  ['post', lanBase(589,287,8,11)],
  ['lamp', lanBase(640,367,10,13)],
  ['stone-a', [[625,283],[657,275],[662,290],[632,294],[625,292]]],
  ['stone-b', lanBase(739,283,15,13)],
  ['stone-c', lanBase(649,315,12,10)],
  ['stone-d', lanBase(704,309,12,11)],
  ['stone-e', [[656,324],[691,320],[697,335],[668,343],[656,334]]],
  ['stone-f', lanBase(726,343,15,10)],
  ['stone-g', [[741,321],[786,314],[799,325],[758,335]]],
];
export const LAN_LAYERS = lanProps.map(([name,base])=>({
  src:`img/rooms-wide/th-lan-${name}-v1.webp`,
  y:Math.max(...base.map(([,y])=>y))/459,
}));
const LAN_WALK = [{
  poly:[[90,222],[151,222],[173,228],[180,217],[150,184],[103,157],[131,145],
    [202,190],[233,203],[319,205],[359,202],[382,161],[419,161],[404,202],
    [545,206],[685,210],[721,231],[754,245],[809,282],[848,310],[845,330],
    [807,349],[645,378],[621,400],[491,402],[466,415],[491,430],[513,435],
    [521,459],[337,459],[344,435],[391,416],[368,401],[242,399],[186,379],
    [115,355],[59,321],[58,264],[79,242],[98,233]].map(lanUV),
  // The animated cliff tree is already a foreground sprite.
  holes:[...lanProps.flatMap(([, ...bases])=>bases),
    [[804,332],[833,312],[842,327],[805,347],[720,362],[715,351]]].map(ring=>ring.map(lanUV)),
}];

// CR2: full painting coordinates on a 1000 × 535 tracing grid. Props on the
// same depth plane share one cutout but keep their separate footprints.
const base = lanBase;
const terraceUV = ([x,y]) => [x/1000,y/535];
function terrace(key, outline, props, extraHoles = []) {
  const image = WIDE_ROOM_ART.th[key].image;
  const layer = name => `img/rooms-wide/th-${key}-${name}-v1.webp`;
  return [image, {
    front:layer('front'),
    layers:props.map(([name,...feet]) => ({src:layer(name), y:Math.max(...feet.flat().map(p=>p[1]))/535})),
    walk:[{
      poly:outline.map(terraceUV),
      holes:[...props.flatMap(([, ...feet])=>feet.map(ring=>ring.map(terraceUV))), ...extraHoles],
    }],
  }];
}

export const TH_TERRACES = Object.fromEntries([
  terrace('ngiw', [
    [37,314],[142,244],[166,244],[173,239],[223,242],[246,236],[353,236],
    [370,213],[633,213],[650,235],[785,235],[837,231],[898,267],[958,298],
    [963,325],[944,350],[935,381],[881,396],[837,403],[823,435],[761,444],
    [636,452],[559,454],[564,484],[578,484],[587,535],[413,535],[422,484],
    [436,484],[441,454],[363,452],[242,444],[205,437],[165,406],[100,385],
    [93,364],[85,329],[61,325],
  ], [
    ['fires',base(368,253,6,8),base(638,253,6,8)],
    ['lamp',[[62,300],[70,295],[84,295],[90,301],[86,305],[76,308],[62,304]]],
    ['stump',[[842,274],[851,271],[865,272],[868,281],[859,286],[843,283]]],
    ['rack',[[899,274],[905,272],[954,302],[954,314],[946,312],[935,304],[917,293]]],
    ['thorns',[[766,321],[775,315],[781,308],[801,307],[812,314],[819,323],
      [808,324],[798,328],[782,326]]],
    ['log-west',[[716,321],[721,315],[731,316],[750,328],[749,338],[737,340],[722,333]]],
    ['woodpile',[[869,295],[883,285],[914,294],[936,307],[951,320],[950,335],
      [921,342],[888,337],[884,331],[884,312],[871,304]]],
    ['log-south',[[818,355],[827,352],[881,351],[889,356],[884,363],[854,366],
      [848,370],[836,369],[833,365],[819,364]]],
  ]),

  terrace('dab', [
    [77,317],[139,265],[282,265],[293,258],[318,258],[332,232],[355,226],
    [645,226],[662,241],[686,250],[790,253],[865,278],[900,309],[905,341],
    [942,361],[936,397],[926,422],[808,432],[685,442],[576,447],[564,454],
    [561,498],[563,535],[437,535],[439,498],[436,454],[424,447],[317,443],
    [179,435],[86,425],[65,411],[102,369],[77,369],
  ], [
    ['braziers',base(442,270,11,11),base(556,270,11,11)],
    ['dummy',[[795,311],[807,305],[831,305],[846,312],[846,321],[821,327],[795,321]]],
  ], // The four exposed sword tips are drawn by drawPlantedSwords.
  [365,465,535,635].map(x=>base(x,268,5,7).map(terraceUV))),

  terrace('krajok', [
    [102,345],[164,304],[206,274],[234,225],[290,225],[303,208],[347,207],
    [365,201],[646,201],[663,211],[699,211],[711,225],[760,225],[769,217],
    [776,223],[775,248],[849,289],[891,299],[891,330],[906,347],[900,402],
    [849,434],[802,454],[557,454],[565,535],[435,535],[443,454],[197,454],
    [151,436],[101,400],
  ], [
    ['lamp-nw',base(238,238,6,7)], ['lamp-ne',base(764,235,6,7)],
    ['lamp-sw',base(119,350,6,8)], ['lamp-se',base(882,315,6,8)],
  ], // The rotating mirror and its sort depth already belong to the renderer.
  [Array.from({length:32},(_,i)=>{
    const angle = i*Math.PI/16;
    return [.735+.0375*Math.cos(angle),.615+.032*Math.sin(angle)];
  })]),

  terrace('sawan', [
    [52,397],[96,350],[117,350],[126,327],[202,266],[238,262],[255,234],
    [313,234],[322,225],[680,225],[700,234],[746,234],[760,250],[806,249],
    [893,252],[962,288],[990,320],[999,345],[997,357],[968,360],[950,383],[973,420],
    [932,432],[812,447],[647,457],[575,457],[572,535],[428,535],[425,457],
    [348,457],[201,450],[96,440],[77,424],
  ], [
    ['lamps-outer',base(330,245,10,10),base(670,245,10,10)],
    ['lamps-inner',base(443,250,10,10),base(558,250,10,10)],
    ['lamp-east',base(980,352,14,12)],
    ['pavilion',[[735,330],[735,319],[760,304],[760,282],[790,268],[876,265],
      [942,294],[967,326],[964,351],[909,351],[886,375],[862,375],[851,364]]],
  ]),

  terrace('lokan', [
    [60,320],[126,271],[196,226],[280,222],[323,237],[360,237],[373,228],
    [625,228],[646,238],[701,237],[722,236],[792,235],[870,243],[951,292],
    [976,323],[976,345],[912,392],[872,428],[781,460],[654,463],[577,454],
    [551,472],[551,535],[449,535],[449,472],[423,454],[345,463],[246,463],
    [194,446],[127,415],[75,366],[55,344],
  ], [
    ['cross-west',base(732,266,9,9)],
    ['crosses-back',base(768,260,9,9),base(783,260,6,9)],
    ['cross-front',base(711,274,9,9)],
    ['crosses-near',base(754,271,8,9),base(805,271,8,9)],
    ['fire-back',base(672,283,9,10)],
    ['ice-small',base(721,312,11,10),base(751,312,12,10)],
    ['ice-large',base(792,318,15,14),base(850,318,19,15),base(922,318,23,16)],
    ['fire-near',base(686,339,13,14)],
  ]),

  terrace('sala', [
    [40,394],[143,269],[166,267],[184,251],[208,247],[228,209],[294,209],
    [317,214],[394,214],[394,222],[605,222],[605,214],[683,214],[709,209],
    [776,209],[796,247],[820,249],[839,270],[867,271],[892,300],[894,327],
    [940,355],[961,394],[956,408],[874,434],[608,437],[581,466],[592,535],
    [408,535],[419,466],[392,437],[126,434],[44,408],
  ], [
    ['desk',[[649,327],[676,322],[863,323],[881,331],[881,350],[855,351],
      [855,362],[788,364],[784,353],[744,353],[744,362],[678,362],[673,350],[649,350]]],
  ]),
]);

export function wideStationRoom(zone, key) {
  const art = WIDE_ROOM_ART[zone]?.[key];
  if (!art) return null;
  return {
    image:art.image, cover:true, crop:null, mirror:false, bright:1, light:null,
    ...(key === 'dab' ? {practice:{prop:[...art.trainingProp],approach:[...art.trainingApproach]}} : {}),
    // Prison slots mark the portals. Both the escort and the soul walking
    // slightly behind it need their feet on the floor below the portal.
    me:[...art.entrance], crew:key === 'sala' ? [.60,.68] : [...art.crew], souls:key === 'sawan' ? GATE_PLATFORMS[zone].map(p=>[...p]) : art.displaySlots.map(p => [p[0], p[1] + (key === 'tarang' ? .06 : 0)]),
    act:key === 'krata' ? [.5,.54] : key === 'sala' ? [.50,.53] : key === 'tarang' || key === 'sawan' ? [...art.crew] : [.5,.62],
    // N1 (คุณเป้ 16 ต.ค. ภาพ 10): หอส่องกรรมไม่มี "จุดฝึก" บนพื้นแล้ว (ถอดทั้งวง+ป้าย+ทางเข้า) — กันกลับด้วย tests/n1-harbour-krajok.test.mjs
    training:!['krata','ngiw','dab','sawan','krajok'].includes(key) && art.trainingApproach && [art.trainingApproach[0], Math.min(.78,art.trainingApproach[1])],
    actions:key === 'sala' ? [[.50,.19],[.74,.51]] : [[.50,.30],[.64,.30]], exit:{x:.5,y:.96,reach:.05},
    walk:TH_TERRACES[art.image]?.walk ?? (key === 'lan' && zone === 'th' ? LAN_WALK : key === 'tarang' && zone === 'th' ? TARANG_WALK : key === 'krata' && zone === 'th' ? KRATA_WALK : key === 'sala' ? SALA_WALK.map(a=>({poly:a.poly.map(p=>[...p])})) : [{poly:[[.17,.51],[.71,.51],[.71,.69],[.80,.69],[.80,.81],[.68,.81],
      [.68,.83],[.59,.83],[.59,1],[.41,1],[.41,.83],[.23,.83],[.17,.72]]}]),
  };
}
