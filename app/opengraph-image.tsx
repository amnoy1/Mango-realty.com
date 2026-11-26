import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The preview card WhatsApp / Facebook show when a link to the site is shared.
// Applies to every page that does not set its own image (home, /properties,
// /neighborhoods, /team). Property, neighborhood and agent pages keep their
// own photo. Built once at deploy time - no per-request cost.
// Deliberately no Hebrew text: the image renderer does not lay out RTL text
// reliably, and the logo already carries the brand.

export const alt = "Mango Realty - מנגו נדל\"ן";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public", "logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1C1C1E",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={430} height={430} alt="" style={{ borderRadius: 28 }} />
      </div>
    ),
    size,
  );
}
