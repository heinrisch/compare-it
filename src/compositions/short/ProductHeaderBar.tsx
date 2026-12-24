import type { FC } from "react";
import { Img, staticFile } from "remotion";
import type { Product } from "../../data/schema.js";
import { COLORS, FONT_FAMILY, formatPrice } from "./theme.js";

export type ProductHeaderBarProps = {
  productA: Product;
  productB: Product;
};

const HeaderPill: FC<{ product: Product; align: "left" | "right" }> = ({ product, align }) => {
  const hero = product.images[0];
  const isRight = align === "right";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: isRight ? "row-reverse" : "row",
        alignItems: "center",
        gap: 12,
        flex: 1,
        textAlign: isRight ? "right" : "left",
        minWidth: 0,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 12,
          backgroundColor: COLORS.photoFrame,
          border: `2.5px solid ${product.accentColor}`,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {hero ? (
          <Img
            src={staticFile(hero.path)}
            style={{ width: "92%", height: "92%", objectFit: "contain" }}
          />
        ) : null}
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: COLORS.ink,
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {product.name}
        </div>
        <div style={{ fontSize: 17, fontWeight: 600, color: product.accentColor, marginTop: 2 }}>
          {formatPrice(product.priceUsd)}
        </div>
      </div>
    </div>
  );
};

export const ProductHeaderBar: FC<ProductHeaderBarProps> = ({ productA, productB }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 14,
      padding: "14px 18px",
      backgroundColor: COLORS.surface,
      borderRadius: 20,
      border: `1px solid ${COLORS.border}`,
      fontFamily: FONT_FAMILY,
    }}
  >
    <HeaderPill product={productA} align="left" />
    <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.12em", color: COLORS.subtle }}>
      VS
    </div>
    <HeaderPill product={productB} align="right" />
  </div>
);
