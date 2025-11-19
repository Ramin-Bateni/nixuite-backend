/**
 * Formats a path template by replacing placeholders with actual values.
 * Example:
 *   const path = formatPath('/users/:id/type/:type', { id: '123', type: 'admin' });
 *   console.log(path); // Output: "/users/123/type/admin"
 *
 * @param template The path template containing placeholders (e.g., "/users/:id").
 * @param params An object mapping placeholder names to their values.
 * @returns The formatted path with placeholders replaced by actual values.
 */
export function formatPath(
  template: string,
  params: Record<string, string>,
): string {
  return template.replace(/:([^/]+)/g, (_, key) =>
    encodeURIComponent(params[key] ?? ''),
  );
}
