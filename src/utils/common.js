import { getStoredMenuList } from "@auth/utils/authStorage";
const COLORS = [
  "#FF8D4B",
  "#7C3AED",
  "#DC2626",
  "#059669",
  "#EA580C",
  "#0891B2",
  "#BE123C",
  "#4F46E5",
  "#16A34A",
  "#9333EA",
];

export const getRandomAvatarColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];
export const getAvatarColor = (value = "") => {
  const text = String(value);
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(index)) | 0;
  }
  return COLORS[Math.abs(hash) % COLORS.length];
};
export const getInitials = (name = "") => name.split(" ").map((n) => n[0]).join("").toUpperCase();

export const formatDate = (dateString, type = "full") => {
  if (!dateString) return "";

  const date = new Date(dateString);

  const day = date.getDate().toString().padStart(2, "0");
  const shortMonth = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12 || 12;

  // 18 Jan 2025, 3:21 pm
  if (type === "full") {
    return `${day} ${shortMonth} ${year}, ${hours}:${minutes} ${ampm}`;
  }

  // Jan 12, 2021
  if (type === "short") {
    return `${shortMonth} ${day}, ${year}`;
  }

  return "";
};

export const formatRelativeTime = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));

  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds}s ago`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}hr${hours > 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;

  const years = Math.floor(days / 365);
  return `${years}yr${years > 1 ? "s" : ""} ago`;
};
export const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);
export const getCurrencySymbol = (currency = "INR") => {
  const normalized = String(currency || "INR")
    .trim()
    .toUpperCase();
  const currencyMap = {
    INR: "₹",
    "₹": "₹",
    USD: "$",
    $: "$",
    EUR: "€",
    "€": "€",
    GBP: "£",
    "£": "£",
    JPY: "¥",
    "¥": "¥",
  };

  return currencyMap[normalized] || currencyMap[currency] || currency || "₹";
};
export const formatCurrency = (value, currency = "INR") =>
  `${getCurrencySymbol(currency)} ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)}`;

export const getBreadCrumbByMenu = (menu) => {
  const menuList = getStoredMenuList();
  const normalize = (value) =>
    String(value || "")
      .trim()
      .replace(/^\/+|\/+$/g, "");

  const menuName = normalize(menu);
  const breadcrumbs = [];

  if (!menuName) return breadcrumbs;

  const findMenuItem = (items) => {
    for (const item of items) {
      const label = item.menuName || item.menu_name;
      const name = normalize(label);
      const path = normalize(item.menuLink || item.menu_link || item.path);

      if (name === menuName || path === menuName) {
        breadcrumbs.push(label);
        return true;
      }

      const children = item.subMenu || item.children || item.submenu || [];

      if (findMenuItem(children)) {
        breadcrumbs.unshift(label);
        return true;
      }
    }

    return false;
  };

  findMenuItem(menuList);
  return breadcrumbs;
};
