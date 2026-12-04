const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const landingFile = path.join(
  __dirname,
  "stitch_restaurant_online_ordering_system",
  "noodle_landing_menu",
  "code.html",
);
const landingHtml = fs.readFileSync(landingFile, "utf8");
const configScript = landingHtml.match(
  /<script id="tailwind-config">([\s\S]*?)<\/script>/i,
)?.[1];

if (!configScript) {
  throw new Error(`Tailwind config was not found in ${landingFile}`);
}

const sandbox = { module: { exports: {} } };
vm.runInNewContext(configScript, sandbox, { timeout: 1000 });

const sourceConfig = sandbox.module.exports;

module.exports = {
  ...sourceConfig,
  theme: {
    ...sourceConfig.theme,
    extend: {
      ...sourceConfig.theme.extend,
      colors: {
        ...sourceConfig.theme.extend.colors,
        "brand-orange": "#751426",
        "light-primary": "#751426",
        "light-primary-container": "#941B32",
        "light-secondary": "#8A2436",
        "light-secondary-container": "#F2D8DC",
        "light-on-secondary-container": "#3D0712",
        "dark-primary": "#FFB3BE",
        "dark-on-primary": "#4A0615",
        "dark-primary-container": "#941B32",
        "dark-secondary": "#F5B8C2",
        "dark-on-secondary": "#4A0615",
        "dark-secondary-container": "#652033",
      },
    },
  },
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./stitch_restaurant_online_ordering_system/**/*.html",
  ],
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries"),
  ],
};
