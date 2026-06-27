/**
 * Safely reports or logs errors captured by error boundaries or app logic.
 */
export function reportLovableError(error: Error, context?: Record<string, unknown>) {
  console.error("[Lovable Error Boundary Triggered]:", error, context);
}
