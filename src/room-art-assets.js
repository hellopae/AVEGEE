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
        0.74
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

export function wideStationRoom(zone, key) {
  const art = WIDE_ROOM_ART[zone]?.[key];
  if (!art) return null;
  return {
    image:art.image, cover:true, crop:null, mirror:false, bright:1, light:null,
    ...(key === 'dab' ? {practice:{prop:[...art.trainingProp],approach:[...art.trainingApproach]}} : {}),
    me:[...art.entrance], crew:key === 'sala' ? [.60,.68] : [...art.crew], souls:key === 'sawan' ? GATE_PLATFORMS[zone].map(p=>[...p]) : art.displaySlots.map(p => [p[0], p[1] + (key === 'tarang' ? .06 : 0)]),
    act:key === 'krata' ? [.5,.54] : key === 'sala' ? [.50,.53] : key === 'tarang' || key === 'sawan' ? [...art.crew] : [.5,.62],
    // N1 (คุณเป้ 16 ต.ค. ภาพ 10): หอส่องกรรมไม่มี "จุดฝึก" บนพื้นแล้ว (ถอดทั้งวง+ป้าย+ทางเข้า) — กันกลับด้วย tests/n1-harbour-krajok.test.mjs
    training:!['krata','ngiw','dab','sawan','krajok'].includes(key) && art.trainingApproach && [art.trainingApproach[0], Math.min(.78,art.trainingApproach[1])],
    actions:key === 'sala' ? [[.50,.19],[.74,.51]] : [[.50,.30],[.64,.30]], exit:{x:.5,y:.96,reach:.05},
    walk:key === 'lan' && zone === 'th' ? LAN_WALK : key === 'tarang' && zone === 'th' ? TARANG_WALK : key === 'krata' && zone === 'th' ? KRATA_WALK : key === 'sala' ? SALA_WALK.map(a=>({poly:a.poly.map(p=>[...p])})) : [{poly:[[.17,.51],[.71,.51],[.71,.69],[.80,.69],[.80,.81],[.68,.81],
      [.68,.83],[.59,.83],[.59,1],[.41,1],[.41,.83],[.23,.83],[.17,.72]]}],
  };
}
