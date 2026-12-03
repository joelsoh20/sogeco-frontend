/** Types de tailwind.config.js, pour que src/lib/chartColors.ts puisse en lire les couleurs. */
type Shades = Record<string, string>;

declare const config: {
  theme: {
    extend: {
      colors: {
        navy: Shades;
        accent: Shades;
        surface: Shades;
        success: Shades;
        warning: Shades;
        danger: Shades;
        info: Shades;
        chart: Shades;
        status: Shades;
      };
    };
  };
};

export default config;
