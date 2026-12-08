import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: {
      ink: "#14241f", forest: "#145c43", leaf: "#2b8a62",
      gold: "#e4b44c", cream: "#f7f6f0", mist: "#e9eee9"
    },
    boxShadow: { soft: "0 16px 45px rgba(20,36,31,.08)" }
  }},
  plugins: []
};
export default config;
