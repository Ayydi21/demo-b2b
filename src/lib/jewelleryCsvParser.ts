export type ParsedStone = {
  lineNumber: number;

  stoneCode?: string;

  stoneSize?: string;

  pcs?: number;

  stoneWeight?: number;

  stoneCost?: number;

  stoneMrp?: number;
};

export type ParsedProduct = {
  tagNo: string;

  designNo: string;

  name: string;

  categoryName: string;

  metalType: string;

  purity: string;

  grossWeight: number;

  netWeight: number;

  imageUrl?: string;

  totalStonePcs: number;

  totalStoneWeight: number;

  totalStoneMrp: number;

  stones: ParsedStone[];
};

export function parseJewelleryCsv(
  rows: any[]
) {
  const products: ParsedProduct[] =
    [];

  let currentProduct:
    | ParsedProduct
    | null = null;

  let lineNumber = 1;

  for (const row of rows) {
    const itemNo =
      row?.[1]?.trim?.() || "";

    const designName =
      row?.[2]?.trim?.() || "";

    const metalRaw =
     row?.[6]?.trim?.() || "";

    /*
     * PRODUCT ROW
     */

    if (
      itemNo &&
      /^[A-Z]{3}[0-9]+$/i.test(
        itemNo
      )
    ) {
      let metalType = "";
      let purity = "";

      if (metalRaw) {
        const parts =
          metalRaw.split(" ");

        metalType =
          parts[0] ?? "";

        purity =
          parts.slice(1).join(
            " "
          ) ?? "";
      }


      currentProduct = {
        tagNo: itemNo,

        designNo: "",

        name:
          designName || "Unknown",

        categoryName:
          designName || "General",

        metalType,

        purity,

        grossWeight: Number(
          row?.[8] || 0
        ),

        netWeight: Number(
          row?.[9] || 0
        ),

        imageUrl:
          row?.[20]?.trim?.() || "",

        totalStonePcs: 0,

        totalStoneWeight: 0,

        totalStoneMrp: 0,

        stones: [],
      };

      products.push(
        currentProduct
      );

      lineNumber = 1;

      continue;
    }

    if (!currentProduct) {
      continue;
    }

    /*
     * DESIGN ROW
     *
     * E-17981
     * NK-6663
     */

    const possibleDesignNo =
      row?.[1]?.trim?.() || "";

    if (
      possibleDesignNo &&
      /^[A-Z]+[-][A-Z0-9 ]+$/i.test(
        possibleDesignNo
      )
    ) {
      currentProduct.designNo =
        possibleDesignNo;

      continue;
    }

    /*
     * STONE ROW
     */

    const stoneCode =
      row?.[12]?.trim?.() || "";

    const stoneSize =
      row?.[13]?.trim?.() || "";

    const pcs = Number(
      row?.[15] || 0
    );

    const stoneWeight =
      Number(
        row?.[17] || 0
      );

    const stoneCost =
      Number(
        row?.[18] || 0
      );

    const stoneMrp =
      Number(
        row?.[19] || 0
      );

    if (
      stoneCode ||
      stoneSize ||
      pcs > 0 ||
      stoneWeight > 0
    ) {
      currentProduct.stones.push(
        {
          lineNumber,
          stoneCode,
          stoneSize,
          pcs,
          stoneWeight,
          stoneCost,
          stoneMrp,
        }
      );

      lineNumber++;

      currentProduct.totalStonePcs +=
        pcs;

      currentProduct.totalStoneWeight +=
        stoneWeight;

      currentProduct.totalStoneMrp +=
        stoneMrp;

      continue;
    }
  }

  return products;
}