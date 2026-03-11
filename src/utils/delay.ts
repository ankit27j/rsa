export async function delay(ms: number): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function randomDelay(minMs = 500, maxMs = 800): number {
  const span = maxMs - minMs;
  return minMs + Math.floor(Math.random() * (span + 1));
}
