import test from 'node:test';
import assert from 'node:assert/strict';
import {WEATHER_CHOICES} from './v24-visuals.mjs';
import {HOGWARTS_EVENTS} from './garden-events.mjs';
import {inSpring, springWeather, springEvent} from './spring-products.mjs';

test('spring: snow, falling leaves and the Yule dressing all show the spring garden', () => {
  assert.equal(inSpring('2027-01-02') && inSpring('2027-04-30'), true);
  assert.equal(inSpring('2027-05-01'), false);
  assert.deepEqual(WEATHER_CHOICES.map(c => springWeather(c.id)), ['clear', 'rain', 'clear', 'clear']);
  assert.deepEqual(HOGWARTS_EVENTS.filter(e => springEvent(e.id) !== e.id).map(e => e.id), ['event_yule']);
});
