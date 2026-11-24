import { staticFile } from "remotion";

// Premium variable fonts: Fraunces (sophisticated serif display) + Inter (clean professional sans)
if (typeof document !== "undefined" && !document.getElementById("waitlist-fonts")) {
  const style = document.createElement("style");
  style.id = "waitlist-fonts";
  style.innerHTML = `
    @font-face {
      font-family: 'FrauncesLocal';
      src: url('${staticFile("fonts/Fraunces-Black.ttf")}') format('truetype-variations');
      font-weight: 100 900;
      font-display: block;
    }
    @font-face {
      font-family: 'InterLocal';
      src: url('${staticFile("fonts/Inter-Bold.ttf")}') format('truetype-variations');
      font-weight: 100 900;
      font-display: block;
    }
  `;
  document.head.appendChild(style);
}

export const display = { fontFamily: `'FrauncesLocal', 'Times New Roman', serif` };
export const body = { fontFamily: `'InterLocal', system-ui, -apple-system, sans-serif` };
