import { renderSocialImage } from "@/lib/socialImage";

export const alt = "Manual digital: manuais interativos, acessíveis e sustentáveis";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderSocialImage();
}
