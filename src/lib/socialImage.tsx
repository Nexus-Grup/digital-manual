import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const SOCIAL_IMAGE_ALT = "Manual digital: manuais interativos, acessíveis e sustentáveis";
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };

/** Renders the default 1200x630 share card (logo + tagline) used for og:image and twitter:image. */
export async function renderSocialImage() {
  const logo = await readFile(join(process.cwd(), "src/_assets/image/header_logo.svg"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 48,
          padding: "0 96px",
          background: "linear-gradient(135deg, #163f6e 0%, #2a72bd 100%)",
          color: "#ffffff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/svg+xml;base64,${logo}`} width={708} height={120} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.15 }}>O manual do futuro: interativo, acessível e sustentável</div>
          <div style={{ fontSize: 30, lineHeight: 1.4, opacity: 0.9 }}>Montagem em 3D, Libras, leitura em voz alta e acesso pelo QR Code da embalagem.</div>
        </div>
      </div>
    ),
    SOCIAL_IMAGE_SIZE,
  );
}
