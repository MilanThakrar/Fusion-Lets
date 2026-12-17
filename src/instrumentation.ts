export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build" || process.env.npm_lifecycle_event === "build") return;
  const { getDb } = await import("./lib/db");
  try {
    await getDb();
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String((error as { code: string }).code) : "failed";
    console.error(`Fusion Lets startup could not apply sign-in secrets (${code}).`);
  }
}
