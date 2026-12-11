import type { ThemeConfig } from "antd";

export const dangerZoneAntdTheme: ThemeConfig = {
  token: {
    colorPrimary: "#C81E1E",
    colorPrimaryHover: "#991B1B",
    colorPrimaryActive: "#7F1D1D",
    colorInfo: "#1D4ED8",
    colorSuccess: "#047857",
    colorWarning: "#B45309",
    colorError: "#C81E1E",
    colorTextBase: "#09090B",
    colorText: "#09090B",
    colorTextSecondary: "#52525B",
    colorTextTertiary: "#71717A",
    colorBgBase: "#FFFFFF",
    colorBgLayout: "#F7F5F0",
    colorBgContainer: "#FFFFFF",
    colorBgElevated: "#FFFFFF",
    colorBorder: "#E4DFD5",
    colorBorderSecondary: "#EFECE6",
    fontFamily:
      "var(--font-jakarta), var(--font-hind-siliguri), var(--font-noto-bengali), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontFamilyCode:
      "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
    fontSize: 14,
    borderRadius: 12,
    borderRadiusLG: 16,
    borderRadiusSM: 8,
    lineWidth: 1,
    boxShadow: "none",
    boxShadowSecondary: "0 8px 28px rgba(9, 9, 11, 0.10)",
    controlHeight: 38,
  },
  components: {
    Button: {
      fontWeight: 600,
      primaryShadow: "none",
      defaultShadow: "none",
      borderRadius: 9999,
    },
    Input: {
      colorBgContainer: "#EFECE6",
      activeBg: "#FFFFFF",
      hoverBorderColor: "#A1A1AA",
      activeBorderColor: "#09090B",
      activeShadow: "0 0 0 2px rgba(9, 9, 11, 0.08)",
      borderRadius: 12,
    },
    Select: {
      colorBgContainer: "#FFFFFF",
      optionSelectedBg: "#F4F4F5",
      optionSelectedFontWeight: 600,
      borderRadius: 12,
    },
    Segmented: {
      trackBg: "#EFECE6",
      itemSelectedBg: "#FFFFFF",
      itemSelectedColor: "#09090B",
      itemColor: "#52525B",
      boxShadowTertiary: "0 1px 3px rgba(9, 9, 11, 0.08)",
      borderRadius: 9999,
    },
    Tag: {
      borderRadiusSM: 9999,
      fontSizeSM: 12,
    },
    Skeleton: {
      gradientFromColor: "#EFECE6",
      gradientToColor: "#F7F5F0",
    },
    Drawer: {
      colorBgElevated: "#FFFFFF",
    },
  },
};
