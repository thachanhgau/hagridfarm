// «Thời tiết trong ngày» on the page: the chip and the water price (server: HPVNN garden-soil-core, garden-day-weather.test.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import {dayWeatherChip} from './garden-weather-ui.mjs?v=27.1.27';
import {setSowWater, waterPer} from './water-crop-art.mjs?v=27.1.27';
import {fillPlotPlan} from './work-trays.mjs?v=27.1.27';

test('the chip shows today first, then tomorrow, nothing on plain days', () => {
 const text = (today, tomorrow) => dayWeatherChip({today, tomorrow})?.text ?? null;
 assert.equal(dayWeatherChip(null), null);
 assert.deepEqual([text('fair', 'fair'), text('rain', 'drought'), text('drought', 'fair'), text('fair', 'rain'), text(null, 'drought')], [null, 'Hôm nay mưa', 'Hôm nay hạn', 'Mai mưa', 'Mai hạn']);
 assert.deepEqual([dayWeatherChip({today: 'rain'}).soon, dayWeatherChip({tomorrow: 'rain'}).soon], [false, true]);
});

test('«Gieo cả thửa» counts the water of the day', () => {
 const state = {level: 200, plots: [{slots: Array(9).fill(null), cooldowns: []}]};
 const cells = water => { const plan = fillPlotPlan({state, plotIndex: 0, species: 'pumpkin', supplies: {water, seeds: {pumpkin: 9}}}); return [plan.steps.reduce((n, s) => n + s.cells.length, 0), plan.water]; };
 assert.deepEqual([waterPer('pumpkin'), waterPer('gillyweed'), cells(9), cells(5)], [1, 0, [9, 0], [5, 4]]);
 setSowWater({pumpkin: 2});
 assert.deepEqual([waterPer('pumpkin'), cells(18), cells(9)], [2, [9, 0], [4, 9]]);
 setSowWater({pumpkin: 0});
 assert.deepEqual(cells(0), [9, 0]);
 setSowWater(null);
 assert.deepEqual(cells(0), [0, 9]);
});
