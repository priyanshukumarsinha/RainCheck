import assert from "node:assert/strict";
import { test } from "node:test";
import { polygonArea } from "./area.ts";

/** A square of the given side in metres, with one corner at this place */
function square(lat: number, lng: number, side: number) {
  const north = side / 111319.49;
  const east = north / Math.cos((lat * Math.PI) / 180);
  return [
    { lat, lng },
    { lat, lng: lng + east },
    { lat: lat + north, lng: lng + east },
    { lat: lat + north, lng },
  ];
}

test("a 10 by 10 metre roof is 100 m² anywhere in India", () => {
  for (const [place, lat, lng] of [["Kanyakumari", 8.08, 77.55], ["Bengaluru", 12.97, 77.59], ["Delhi", 28.61, 77.21], ["Srinagar", 34.08, 74.8]] as const) {
    assert.ok(Math.abs(polygonArea(square(lat, lng, 10)) - 100) < 0.1, `${place}: ${polygonArea(square(lat, lng, 10))}`);
  }
});

test("the corners can be marked in either direction", () => {
  const roof = square(28.61, 77.21, 12);
  assert.ok(Math.abs(polygonArea(roof) - polygonArea([...roof].reverse())) < 1e-6);
});

test("fewer than three corners is not a shape", () => {
  assert.equal(polygonArea([]), 0);
  assert.equal(polygonArea(square(28.61, 77.21, 10).slice(0, 2)), 0);
});
