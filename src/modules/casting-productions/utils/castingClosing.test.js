import test from 'node:test';
import assert from 'node:assert/strict';
import { buildClosingPayload, buildDecisionPayload, closingAvailability } from './castingClosing.utils.js';
const valid = { produced_quantity: '1840', scrap_quantity: '36', dross_weight: '0', alloy_remaining: '', remarks: ' done ' };
test('payload keeps explicit zero and normalizes optional fields', () => {
  assert.deepEqual(buildClosingPayload(valid), { errors: {}, payload: { produced_quantity: 1840, scrap_quantity: 36, dross_weight: 0, alloy_remaining: null, remarks: 'done' } });
});
test('blank dross is not silently converted to zero', () => assert.ok(buildClosingPayload({ ...valid, dross_weight: '' }).errors.dross_weight));
test('negative or excessive precision and scrap fail', () => {
  assert.ok(buildClosingPayload({ ...valid, dross_weight: '-1' }).errors.dross_weight);
  assert.ok(buildClosingPayload({ ...valid, dross_weight: '1.0001' }).errors.dross_weight);
  assert.ok(buildClosingPayload({ ...valid, scrap_quantity: '2000' }).errors.scrap_quantity);
});
test('QC rejection needs a reason; approval does not', () => {
  assert.ok(buildDecisionPayload({ remarks: '' }, 'rejected').errors.remarks);
  assert.deepEqual(buildDecisionPayload({ remarks: '' }, 'approved').errors, {});
});
test('availability separates production close and final QC decision', () => {
  const context = { batch: { production_status: 'running' }, permissions: { can_close: true, can_decide: true }, closing: null, decisions: [] };
  assert.ok(closingAvailability(context, 'close'));
  assert.ok(!closingAvailability(context, 'qc'));
  context.batch.production_status = 'completed'; context.closing = { closing_id: 1 };
  assert.ok(!closingAvailability(context, 'close'));
  assert.ok(closingAvailability(context, 'qc'));
  context.decisions.push({ decision: 'approved' });
  assert.ok(!closingAvailability(context, 'qc'));
});
