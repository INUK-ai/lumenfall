// The colours of the garden, dark to light (v5.6: a file of their own, so that every painter can have them).
import { rampFrom } from './engine/pixelcore.js';

// ---- ramps, dark → light. Values above ~65 % are kept for walkable tops, the explorer, lights and relics.
export const STONE=rampFrom([0x09181e,0x17313a,0x30535b,0x5c7b7d,0x9ab1a3],16);
export const MOSS=rampFrom([0x0e2527,0x1f4a44,0x3f6f5a,0x6ca676,0xb7d48e],11);
export const WOOD=rampFrom([0x0f1b20,0x22363a,0x3d5450,0x5b6e5e,0x7d8c74],9);
export const GOLD=rampFrom([0x67563c,0xb7955e,0xe8c788,0xffe6ad],7);
export const WATER=rampFrom([0x0b252d,0x1d494e,0x47847c,0x8eaa8a],9);
// the air between the planes: without these a hazed far plane snaps to the wood ramp and turns olive
export const HAZE=rampFrom([0x07111a,0x0d202c,0x16323c,0x24484f,0x3b6664,0x5f8c80],12);
export const BRONZE=rampFrom([0x1d1712,0x3b3420,0x6d5b34,0xa98a4e,0xd8b373,0xffe6ad],10);
export const VERDIGRIS=rampFrom([0x12302e,0x285850,0x3d7166,0x6ea692],6);
export const RUST=rampFrom([0x6e3a28,0xb86b42,0xebad6d],6);
export const TUNIC=rampFrom([0x1c2e2c,0x2b443e,0x3e5f53,0x587d6b],4);
export const IVORY=rampFrom([0x47493f,0x6e705d,0x9c9b82,0xcbc5a7,0xeae3c5],5);
export const LEGS=rampFrom([0x1f2626,0x2f3835,0x434e48,0x5a665d],4);
export const KBRONZE=rampFrom([0x3d2b1f,0x6c4a31,0xa37249,0xd1a06c],4);
export const BLADE=rampFrom([0x47847c,0xa5d7bd,0xe6fff0],4);
export const VOID=rampFrom([0x172526,0x223636,0x314a48,0x415e5a],4);                 // inside the hood there is only shadow
export const BOOT=rampFrom([0x241d19,0x3c2f26,0x594536,0x785e49],4);
export const FROST=rampFrom([0x24484f,0x3b6664,0x5f8c80,0x829b91,0xa5d7bd,0xcbc5a7,0xeae3c5],8);   // (v3.4) the frozen sky in the rose window
export const BRIAR=rampFrom([0x1c1216,0x2c1619,0x5a2629,0x8e3b34,0xc85a44,0xe08a5c],8);   // (v3.6, the art bot) the thorns of a hole that is no way: the one red in the garden
export const TOLL=[0x1a1413,0x2e241d,0x47372b,0x65503b];                  // (v4.4) the bronze of the cracked bell and its shards: duller than the lanterns'
export const COVERS=[[0x16282a,0x2f423c,0x55604e,0x7d8464,0xa9a67e],[0x1d3f48,0x35626a,0x64918f,0x9ab8ae,0xdde9e0]],LICHEN=rampFrom(COVERS[0],11),RIME=rampFrom(COVERS[1],11);   // (v4.4) what grows where moss does not
/** (v5.6, docs/decisions/0049) Timber and earth. No new colour: the browns the palette has had for boots, planks and old bronze, in one
 *  row. What was called wood is a grey green, so whatever was made of it was one more green thing. */
/** (v6.9) The lighthouse nobody keeps: brick and old iron, and the evening in its windows. */
export const BRICK=[0x1a1413,0x241d19,0x2e241d,0x3d2b1f,0x47372b,0x594536,0x6c4a31,0x785e49,0x7f6446],IRON=[0x0f141c,0x17242a,0x1f2626,0x2f3835,0x3b4b4e,0x4c6468,0x5c6159,0x829b91],EVENING=[0x16233c,0x213a5c,0x34587e,0x5880a2];
export const TIMBER=[0x1a1413,0x241d19,0x2e241d,0x3c2f26,0x47372b,0x594536,0x65503b,0x785e49,0x7f6446,0x957752];
// the mist an echo and a memory are made of (v2.8, the art bot): never the gold of a shard
export const ECHO=[0x3b6664,0x6ea692,0xa5d7bd,0xe6fff0];
export const RAMPS={STONE,MOSS,WOOD,BRONZE,RUST,WATER,GOLD,HAZE,VERDIGRIS,BLADE,ECHO,FROST,BRIAR,TOLL,TIMBER};
