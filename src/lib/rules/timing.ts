/**
 * Väntar på `work`, men tar aldrig kortare tid än `minimumMs` – även när
 * `work` kastar ett fel. Används där svarstiden annars kan avslöja något,
 * t.ex. om en e-postadress har ett konto (då görs fler databasanrop).
 */
export async function withMinimumDuration<T>(
  work: Promise<T>,
  minimumMs: number,
): Promise<T> {
  const floor = new Promise<void>((resolve) => setTimeout(resolve, minimumMs));
  try {
    return await work;
  } finally {
    await floor;
  }
}
