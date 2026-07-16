import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";
import breakpoints from "@/theme/breakpoints";

export const theme = {
  colors,
  spacing,
  typography,
  radius,
  shadows,
  breakpoints,
};

export const createStyles = (overrides = {}) => ({
  ...overrides,
});

export default theme;
