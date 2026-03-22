import { API_URLS } from "../config";

export function resolveMediaUrl(value) {
  if (!value) {
    return "";
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (String(value).startsWith("/")) {
    return `${String(API_URLS.AUTH).replace(/\/$/, "")}${value}`;
  }

  return value;
}
