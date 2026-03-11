import { delay, randomDelay } from "./delay";

describe("delay utils", () => {
  it("randomDelay returns value in range", () => {
    for (let i = 0; i < 20; i++) {
      const ms = randomDelay(500, 800);
      expect(ms).toBeGreaterThanOrEqual(500);
      expect(ms).toBeLessThanOrEqual(800);
    }
  });

  it("delay waits", async () => {
    jest.useFakeTimers();
    const spy = jest.fn();
    const p = delay(100).then(spy);
    expect(spy).not.toHaveBeenCalled();
    jest.advanceTimersByTime(99);
    await Promise.resolve();
    expect(spy).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    await p;
    expect(spy).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
