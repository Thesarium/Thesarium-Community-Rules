import { describe, expect, it } from "vitest";
import { compareReleases } from "./compare.mjs";

const merchant = (canonical_name, overrides) => ({ canonical_name, display_name: canonical_name.toUpperCase(), status: "active", aliases: [], ...overrides });
const release = (merchants, profiles = []) => ({ merchants, profiles });

describe("compareReleases", () => {
  it("unterscheidet neu, geändert, zurückgezogen und unverändert", () => {
    const before = release([merchant("aldi"), merchant("lidl"), merchant("rewe")]);
    const after = release([merchant("aldi"), merchant("lidl", { display_name: "Lidl" }), merchant("rewe", { status: "deprecated" })], [{ name: "ING" }]);
    expect(compareReleases(before, after)).toEqual({
      added: ["Bankformat ING"],
      changed: ["Händler Lidl (lidl)"],
      retracted: ["Händler REWE (rewe)"],
      missing: [],
    });
  });

  it("meldet gelöschte Einträge, denn die App würde sie weiter benutzen", () => {
    expect(compareReleases(release([merchant("aldi")], [{ name: "ING" }]), release([])).missing).toEqual(["Händler ALDI (aldi)", "Bankformat ING"]);
  });

  it("bemerkt auch, wenn sich nur der Stand der App-Liste ändert", () => {
    const list = release([merchant("aldi")]);
    expect(compareReleases({ ...list, appList: 4 }, { ...list, appList: 5 }).changed).toEqual(["Stand der App-Liste: 4 → 5"]);
    expect(compareReleases({ ...list, appList: 5 }, { ...list, appList: 5 }).changed).toEqual([]);
  });

  it("nennt bei der ersten Freigabe alles neu", () => {
    expect(compareReleases(release([]), release([merchant("aldi")])).added).toHaveLength(1);
  });
});
