import { runScript } from "../conductor/loader";

type Scope = { importScripts?: (...urls: string[]) => void; marker?: string };
const scope = globalThis as Scope;

afterEach(() => {
  delete scope.importScripts;
  delete scope.marker;
});

describe("runScript", () => {
  test("in a classic worker it loads the script from a blob URL with importScripts", () => {
    const urls: string[] = [];
    scope.importScripts = (...given) => {
      urls.push(...given);
      if (given.length > 0) scope.marker = "imported";
    };
    runScript("globalThis.marker = 'ran';");
    expect(urls.length).toBe(1); // the script (the probe call has no URL)
    expect(urls[0]).toMatch(/^blob:/);
    expect(scope.marker).toBe("imported");
  });

  test("in a module worker, where importScripts throws, it evaluates the script in the global scope", () => {
    scope.importScripts = () => {
      throw new TypeError("Module scripts don't support importScripts().");
    };
    runScript("globalThis.marker = 'ran';");
    expect(scope.marker).toBe("ran");
  });
});
