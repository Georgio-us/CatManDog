import test from 'node:test';
import assert from 'node:assert/strict';
import { inventoryCapital } from '../server/inventory-capital.js';

const row = { id:'item',name:'Bag',supplier:'Supplier',cost:1001,
  quantity:3,stock:3,sold:0,pending:0,written:0 };

test('valuation consumes landed cost, not revenue or reservations', () => {
  const snapshot = inventoryCapital([{...row, stock:2, sold:1, reserved:1, revenue:50000}]);
  assert.equal(snapshot.sold,334);
  assert.equal(snapshot.left,667);
  assert.equal(snapshot.groups[0].items[0].stock,2);
  assert.equal(snapshot.bought,1001);
});

test('gift, unpaid handoff and paid sale close the batch to the cent', () => {
  const result = inventoryCapital([{ ...row,stock:0,sold:1,pending:1,written:1 }]);
  assert.equal(result.left,0);
  assert.equal(result.sold,334);
  assert.equal(result.pending,333);
  assert.equal(result.written,334);
  assert.equal(result.groups.length,1);
});

test('a later verification of remaining stock does not deduct past issues twice', () => {
  const result = inventoryCapital([{ ...row,prior:[{kind:'sold',cost:125},{kind:'written',cost:80}],
    recorded:170 },{ ...row,id:'other',stock:0,sold:3 }]);
  assert.equal(result.bought,2207);
  assert.equal(result.left,1001);
  assert.equal(result.written,80);
  assert.equal(result.sold,1126);
  assert.equal(result.differences[0].cost,125);
  assert.equal(result.groups.length,1);
});

test('unverified receipt, missing cost and unexplained stock are explicit gaps', () => {
  const result = inventoryCapital([row,{...row,unverified:true},{...row,stock:1},{...row,cost:null},
    {...row,cost:0},{...row,stock:null}]);
  assert.equal(result.gaps.length,5);
  assert.equal(result.left,1001);
});

test('suppliers ordered by remaining value even if a supplier is sold out', () => {
  const result = inventoryCapital([{...row,stock:0,sold:3},{...row,supplier:'Other'}]);
  assert.deepEqual(result.groups.map(g=>g.left),[1001,0]);
  assert.equal(result.bought,result.left+result.sold);
});

test('stored writeoff lines match expenses while the batch still balances', () => {
  const part = {...row, cost:1641, quantity:16, written:4, written_cost:412, sold:10, stock:2};
  const open = inventoryCapital([part]);
  assert.equal(open.written,412);
  assert.equal(open.left,203);
  assert.equal(open.sold,1026);
  for (const remaining of [{sold:12},{sold:10,pending:2},{sold:0,pending:12}]) {
    const closed = inventoryCapital([{...part,...remaining,stock:0}]);
    assert.equal(closed.left,0);
    assert.equal(closed.written,412);
    assert.equal(closed.written+closed.sold+closed.pending,part.cost);
  }
});
