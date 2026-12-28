import { validateEnvironment } from "./src/lib/validateEnvironment.js";
import { cloudinaryPath, editorialPhoto } from "./src/utils/images.js";

validateEnvironment(process.env);

/** @type {import('next').NextConfig} */
const config = {
  images: {
    remotePatterns: [
      new URL(cloudinaryPath + "**"),
      new URL(editorialPhoto),
    ],
    maximumRedirects: 0,
  },
};

export default config;
