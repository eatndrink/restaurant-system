export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "RFC POS",
  description: "Restaurant Point of Sale System",
  navItems: [
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: "Orders",
      href: "/orders",
    },
    {
      label: "Tables",
      href: "/tables",
    },
    {
      label: "Inventory",
      href: "/inventory",
    },
    {
      label: "Reports",
      href: "/reports",
    },
    {
      label: "Settings",
      href: "/settings",
    },
  ],
  navMenuItems: [
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: "Orders",
      href: "/orders",
    },
    {
      label: "Tables",
      href: "/tables",
    },
    {
      label: "Inventory",
      href: "/inventory",
    },
    {
      label: "Reports",
      href: "/reports",
    },
    {
      label: "Settings",
      href: "/settings",
    },
    {
      label: "Logout",
      href: "/logout",
    },
  ],
  links: {
    github: "https://github.com/heroui-inc/heroui",
    docs: "https://heroui.com",
  },
};
