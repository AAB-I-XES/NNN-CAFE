import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

const screenNames = [
  "noodle_landing_menu",
  "noodle_category_list_open",
  "noodle_checkout_paywall",
  "noodle_thank_you",
] as const;

export type ScreenName = (typeof screenNames)[number];

const screensDirectory = path.join(
  process.cwd(),
  "stitch_restaurant_online_ordering_system",
);

export async function getScreenMarkup(screen: ScreenName) {
  const filePath = path.join(screensDirectory, screen, "code.html");
  const html = await readFile(filePath, "utf8");
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];

  if (!body) {
    throw new Error(`Could not find a body element in ${filePath}`);
  }

  return body
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(
      /(<img\b[^>]*?\bsrc=")https:\/\/lh3\.googleusercontent\.com\/aida\/[^"]*("[^>]*>)/gi,
      (_match, prefix: string, suffix: string) => {
        const alt = suffix.match(/\balt="([^"]*)"/i)?.[1]?.toLowerCase() ?? "";
        const image = alt.includes("noodle")
          ? "noodles"
          : alt.includes("momo") || alt.includes("dumpling")
            ? "momos"
            : alt.includes("curry")
              ? "curry"
              : alt.includes("thali")
                ? "thali"
                : "biryani";
        return `${prefix}/images/${image}.jpg${suffix}`;
      },
    )
    .replaceAll("$", "₹")
    .replaceAll(
      "../noodle-checkout-paywall/NoodleCheckoutPaywall.html",
      "/checkout",
    )
    .replaceAll("../noodle-thank-you/NoodleThankYou.html", "/thank-you")
    .replaceAll("../noodle-landing-menu/NoodleLandingMenu.html", "/");
}
