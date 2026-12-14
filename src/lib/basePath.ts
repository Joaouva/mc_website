export function withBasePath(path: string): string {
  if (/^(?:[a-z]+:)?\/\//i.test(path)) return path;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  if (!basePath || path === basePath || path.startsWith(`${basePath}/`)) return path;
  return `${basePath}${path}`;
}
