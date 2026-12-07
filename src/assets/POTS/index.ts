const assets = import.meta.glob<string>("./*.webp", {
  eager: true,
  import: "default",
});

function image(filename: string) {
  const value = assets[`./${filename}`];
  if (!value) throw new Error(`Missing pots product image: ${filename}`);
  return value;
}

export const potImages = {
  artyRound: [
    image("Arty Round plastic pot 6” 149rs.webp"),
    image("Arty round plastic pot 6” 149rs(1).webp"),
    image("Arty round plastic pot 6” 149rs(2).webp"),
    image("Arty round plastic pot 6” 149rs(3).webp"),
  ],
  dura: [image("Dura Plastic pot 5” 99rs.webp")],
  blackEightInch: [image("Black 8” pot 159rs.webp")],
  brownEightInch: [image("8-inch-brown-pot.webp")],
  purpleEightInch: [image("purple-8-inch-pot.webp"), image("purple-pot-top-view.webp")],
  whiteEightInch: [image("white-8-inch-pot.webp"), image("white-pot-top-view.webp")],
  classicEightInch: [
    image("white-8-inch-pot.webp"),
    image("white-ribbed-pot.webp"),
    image("white-pot-top-view.webp"),
    image("purple-8-inch-pot.webp"),
    image("purple-pot-top-view.webp"),
    image("8-inch-brown-pot.webp"),
    image("Black 8” pot 159rs.webp"),
    image("black-ribbed-pot.webp"),
  ],
  ribbed: [image("black-ribbed-pot.webp"), image("white-ribbed-pot.webp")],
  greyWhite: [image("grey-white-pot.webp"), image("grey-speckled-pot-top-view.webp")],
  orangeRound: [image("orange-round-pot.webp")],
  redRound: [image("red-round-7-inch-pot.webp")],
  whiteRound: [image("white-round-5-inch-pot.webp")],
  nurseryRound: [image("IMG_2212.webp"), image("IMG_2214.webp")],
  decorativeStones: [image("colourful-decorative-stones.webp")],
} as const;
