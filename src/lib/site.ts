export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Absolute path that remains valid both locally and under GitHub Pages' /repo prefix. */
export function assetUrl(file: string): string {
  const cleanFile = file.replace(/^\/+/, "").replace(/^images\//, "");
  return `${BASE_PATH}/images/${cleanFile}`;
}
