import assert from 'node:assert/strict';
import test from 'node:test';

import { centerCropSquare, computeIntegerScale } from './pixel.mjs';

test('centerCropSquare crops landscape to centered square', () => {
  assert.deepEqual(centerCropSquare(400, 200), {
    sx: 100,
    sy: 0,
    sSize: 200,
  });
});

test('centerCropSquare crops portrait to centered square', () => {
  assert.deepEqual(centerCropSquare(200, 400), {
    sx: 0,
    sy: 100,
    sSize: 200,
  });
});

test('centerCropSquare keeps square unchanged', () => {
  assert.deepEqual(centerCropSquare(300, 300), {
    sx: 0,
    sy: 0,
    sSize: 300,
  });
});

test('computeIntegerScale returns exact integer scale', () => {
  assert.equal(computeIntegerScale(512, 64), 8);
});

test('computeIntegerScale throws when not divisible', () => {
  assert.throws(() => computeIntegerScale(500, 64), /divisible/i);
});
