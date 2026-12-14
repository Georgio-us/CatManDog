import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSalesDashboard } from '../server/sales-dashboard.js';

test('dashboard combines four paid purchases and subtracts packaging and gifts once', () => {
  const orders = [{ id: 'anton', number: 'CMD-10004', customer_name: 'Антон',
    payment_status: 'paid', status: 'received', is_test: false,
    total_cents: 3735, merchandiseGrossCents: 3336, delivery_cents: 399,
    purchaseTotalCents: 2819,
    packagingCostCents: 198, giftCostCents: 148, stripe_fee_cents: 115,
    items: [] },
  { id: 'test', is_test: true, payment_status: 'paid', status: 'received',
    total_cents: 99999, items: [] }];
  const external = [
    { id: 'neighbor', paymentStatus: 'paid', grossCents: 2800,
      productCostCents: 2279, giftCostCents: 46,
      giftDescription: 'Отдельный тюбик Churu', packagingCostCents: 198,
      marginCents: 277, customerNote: 'Соседка', items: [] },
    { id: 'uniko', paymentStatus: 'paid', grossCents: 1100,
      productCostCents: 568, giftCostCents: 46,
      giftDescription: 'Отдельный тюбик Churu', packagingCostCents: 142,
      marginCents: 344, customerNote: 'Лолита', items: [] },
    { id: 'duvo', paymentStatus: 'paid', grossCents: 1500,
      productCostCents: 938, giftCostCents: 0, packagingCostCents: 137,
      marginCents: 425, customerNote: 'Славик', extraReceivedCents: 15,
      paymentChannel: 'uah_card_transfer', items: [] }
  ];
  const result = buildSalesDashboard(orders, external,
    { site_count: 1, external_count: 3, site_gross_cents: 3735,
      external_gross_cents: 5400 });
  assert.equal(result.totals.purchases, 4);
  assert.equal(result.totals.receivedCents, 9135);
  assert.equal(result.totals.calculatedSpreadCents, 1616);
  assert.equal(result.totals.cashResultCents, 1501);
  assert.equal(result.totals.deliveryRevenueCents, 399);
  assert.equal(result.totals.fulfillmentToConfirm, 1);
  assert.equal(result.totals.unknownBuyerPurchases, 1);
  assert.equal(result.sales.length, 4);
  assert.deepEqual(result.sales.filter(sale => ['neighbor','uniko'].includes(sale.id))
    .map(sale => sale.giftItems[0].name),
  ['Отдельный тюбик Churu','Отдельный тюбик Churu']);
});

test('dashboard does not invent an aggregate margin when costs or sales are missing', () => {
  const result = buildSalesDashboard([{
    id: 'paid', payment_status: 'paid', status: 'delivered', is_test: false,
    total_cents: 1000, merchandiseGrossCents: 1000,
    purchaseTotalCents: null, items: []
  }], [], { site_count: 1, external_count: 0,
    site_gross_cents: 1000, external_gross_cents: 0 });
  assert.equal(result.totals.calculatedSpreadCents, null);
  assert.equal(result.totals.stripeFeeCents, null);
});

test('dashboard keeps the known pre-fee difference when Stripe fee is missing', () => {
  const result = buildSalesDashboard([{
    id: 'paid', number: 'CMD-10005', payment_status: 'paid', status: 'delivered',
    is_test: false, total_cents: 3000, merchandiseGrossCents: 3000,
    purchaseTotalCents: 2400, packagingCostCents: 100, items: []
  }], [], { site_count: 1, external_count: 0,
    site_gross_cents: 3000, external_gross_cents: 0 });
  assert.equal(result.totals.calculatedSpreadCents, 500);
  assert.equal(result.totals.stripeFeeCents, null);
  assert.equal(result.totals.cashResultCents, null);
  assert.equal(result.sales[0].reference, 'CMD-10005');
});

test('dashboard reports a known Stripe fee even when purchase cost is missing', () => {
  const result = buildSalesDashboard([{
    id: 'paid', payment_status: 'paid', status: 'delivered', is_test: false,
    total_cents: 1000, merchandiseGrossCents: 1000,
    purchaseTotalCents: null, stripe_fee_cents: 42, items: []
  }], [], { site_count: 1, external_count: 0,
    site_gross_cents: 1000, external_gross_cents: 0 });
  assert.equal(result.totals.stripeFeeCents, 42);
  assert.equal(result.totals.cashResultCents, null);
});

test('preliminary dashboard margin uses recorded fees and revenue only from covered sales', () => {
  const paid = { payment_status: 'paid', status: 'received', is_test: false,
    total_cents: 3000, purchaseTotalCents: 2400, packagingCostCents: 100, items: [] };
  const result = buildSalesDashboard([
    { ...paid, id: 'known', stripe_fee_cents: 65 },
    { ...paid, id: 'awaiting-fee' },
    { ...paid, id: 'unknown-purchase', purchaseTotalCents: null }
  ], [], { site_count: 3, external_count: 0, site_gross_cents: 9000 });
  assert.deepEqual(result.totals.margin, {
    saleCount: 2, revenueCents: 6000, resultCents: 935, preliminary: true
  });
  assert.equal(result.sales[0].salesMargin.resultCents, 435);
  assert.equal(result.sales[1].salesMargin.resultCents, 500);
  assert.equal(result.sales[2].salesMargin.resultCents, null);
});


test('an offsite handoff stays outside cash totals and an unknown purchase cost does not become profit', () => {
  const result = buildSalesDashboard([], [
    { paymentStatus: 'pending', expectedCents: 12456, grossCents: 0 },
    { paymentStatus: 'paid', grossCents: 900, productCostCents: null, marginCents: null }
  ], { external_count: 1, external_gross_cents: 900 });
  assert.equal(result.totals.purchases, 1);
  assert.equal(result.totals.receivedCents, 900);
  assert.equal(result.totals.margin.resultCents, null);
  assert.equal(result.sales[0].productCostCents, null);
});

test('personal goods include direct purchases, gifts belong to paid orders, only standalone prizes are marketing', () => {
  const personal = [{item_name:'Fountain',quantity:1,total_cost_cents:2927},
    {item_name:'Food',quantity:1,total_cost_cents:3320}];
  const rows = [{name:'Fountain',uses:[{purpose:'personal',quantity:1,cost:2927}]},
    {name:'Pouch',uses:[{purpose:'gift',quantity:1,cost:103}]},
    {name:'Prize',uses:[{purpose:'marketing',quantity:1,cost:212}]}];
  const result = buildSalesDashboard([], [{paymentStatus:'paid',grossCents:1100,
    productCostCents:469,giftCostCents:103,marginCents:528}], {external_count:1},personal,rows);
  assert.equal(result.totals.personalExpenseCents,6247);
  assert.equal(result.totals.giftCostCents,103);
  assert.equal(result.totals.marketingProductCents,212);
  assert.equal(result.totals.margin.resultCents,528);
  assert.deepEqual(result.marketing,[{name:'Prize',quantity:1,costCents:212}]);
});

test('purchases mix database dates and timestamps in Madrid calendar order, newest first', () => {
  const site = (id, paid_at) => ({id, paid_at, payment_status:'paid', status:'delivering',
    created_at:new Date('2026-10-12T08:00:00Z'), items:[]});
  const manual = (id,saleDate) => ({id,saleDate,paymentStatus:'paid',items:[]});
  const orders = [site('morning',new Date('2026-12-12T08:30:00Z')),
    site('night','2026-12-11T23:15:00Z'), site('older',new Date('2026-11-12T12:00:00Z'))];
  const outside = [manual('b',new Date(2026,11,12)),manual('nov',new Date(2026,10,24)),
    manual('a','2026-12-12'),manual('unknown',null),
    {...manual('late','2026-10-15'),expectedCents:100,paidOn:'2026-12-13'}];
  for (const list of [outside,[...outside].reverse()]) {
    const {sales,totals} = buildSalesDashboard(orders,list,{site_count:3,external_count:5});
    assert.deepEqual(sales.map(s=>s.id),['late','morning','night','a','b','nov','older','unknown']);
    assert.equal(sales[2].day,'2026-12-12');
    assert.equal(totals.fulfillmentToConfirm,0);
    assert.equal(sales[1].status,'delivering');
  }
});
