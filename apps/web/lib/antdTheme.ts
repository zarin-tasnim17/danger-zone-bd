import type { ThemeConfig } from "antd";

export const dangerZoneAntdTheme: ThemeConfig = {
  token: {
    colorPrimary: "#C81E1E",
    colorPrimaryHover: "#991B1B",
    colorPrimaryActive: "#7F1D1D",
    colorInfo: "#1D4ED8",
    colorSuccess: "#047857",
    colorWarning: "#B45309",
    colorError: "#B91C1C",
    colorTextBase: "#0F172A",
    colorText: "#0F172A",
    colorTextSecondary: "#334155",
    colorTextTertiary: "#475569",
    colorBgBase: "#FFFFFF",
    colorBgLayout: "#F6F7F9",
    colorBgContainer: "#FFFFFF",
    colorBgElevated: "#FFFFFF",
    colorBorder: "#E2E8F0",
    colorBorderSecondary: "#EEF1F5",
    fontFamily:
      "var(--font-jakarta), var(--font-noto-bengali), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontFamilyCode: "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
    fontSize: 14,
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
    lineWidth: 1,
    boxShadow: "none",
    boxShadowSecondary: "0 1px 2px rgba(15, 23, 42, 0.05)",
    controlHeight: 38,
  },
  components: {
    Button: {
      fontWeight: 600,
      primaryShadow: "none",
      defaultShadow: "none",
      borderRadius: 8,
    },
    Input: {
      colorBgContainer: "#F8FAFC",
      activeBg: "#FFFFFF",
      hoverBorderColor: "#94A3B8",
      activeBorderColor: "#0F172A",
      activeShadow: "0 0 0 2px rgba(15, 23, 42, 0.08)",
    },
    Select: {
      colorBgContainer: "#FFFFFF",
      optionSelectedBg: "#F1F5F9",
      optionSelectedFontWeight: 600,
    },
    Segmented: {
      trackBg: "#EEF1F5",
      itemSelectedBg: "#FFFFFF",
      itemSelectedColor: "#0F172A",
      itemColor: "#475569",
      boxShadowTertiary: "0 1px 2px rgba(15, 23, 42, 0.06)",
    },
    Tag: {
      borderRadiusSM: 6,
      fontSizeSM: 12,
    },
    Skeleton: {
      gradientFromColor: "#E2E8F0",
      gradientToColor: "#F1F5F9",
    },
    Drawer: {
      colorBgElevated: "#FFFFFF",
    },
  },
};
