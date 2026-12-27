import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseImagePattern = supabaseUrl
  ? new URL(supabaseUrl)
  : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseImagePattern
      ? [
          {
            protocol:
              supabaseImagePattern.protocol === "http:" ? "http" : "https",
            hostname: supabaseImagePattern.hostname,
            port: supabaseImagePattern.port,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
