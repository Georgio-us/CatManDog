import { markInternalBrowser } from '../analytics-audience.js';

let tab = location.hash === '#heatmap' ? 'heatmap' : location.hash.startsWith('#session=') ? 'sessions' : location.hash === '#reviews' ? 'orders' : 'overview';
let auditRows = [];
let auditHistoryUnavailable = false;
let suppliers = [];
let brandData = null;
let supplierCatalogSources = [];
let supplierCatalogData = null;
let selectedSupplierItems = [];
let selectedPricePreview = [];
let brandName = '';
let brandDirectorySearch = '';
let brandProductSearch = '';
let brandView = 'site';
let brandSearch = '';
let brandLine = '';
let brandSelected = '';
let brandVisibleCount = 50;
let brandMobileOpen = false;
let brandMatchEditing = false;
let googleBusy = false;
let activeRole = null;
let auditFilters = { search: '', filter: 'all', pet: 'all' };
let purchaseSupplierId = '';
let purchaseCandidates = [];
let purchaseDraftItems = [];
let productRows = [];
let productSearch = '';
let productCategory = 'all';
let productBrand = 'all';
let productPet = 'all';
let productVisibleCount = 40;
let catalogView = 'products';
let saleStatusFilter = 'all';
let openedProductId = '';
let variantRows = [];
let variantSearch = '';
let stockView = 'on_hand';
let customerSearch = '';
let customerPage = 0;
let customerLoadSerial = 0;
let customerSearchTimer;
let requestSearch = '';
let requestStatus = 'all';
let requestPage = 0;
let openedRequestId = null;
let requestSearchTimer;
let showTestOrders = false;
let deliveryDraft = null;
let deliveryVariants = [];
let manualChoices = [];
let manualPackaging = [];
let manualGiftWriteoffs = [];
let manualMode = '';
let manualLines = [];
let manualGift = null;
const $ = id => document.getElementById(id);
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[char]);
const disclosureIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const euros = cents => new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(cents / 100);
const eurosInputCents = (value, allowZero = false) => {
  const amount = String(value || '').trim();
  if (!amount) return null;
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(amount)) throw new Error('Укажите цену в евро с точностью до цента');
  const cents = Math.round(Number(amount.replace(',', '.')) * 100);
  if (!allowZero && cents === 0) throw new Error('Цена продажи должна быть больше нуля');
  return cents;
};
function purchaseQuoteHtml(quote) {
  if (!quote || !Number.isInteger(quote.priceCents)) return '';
  const units = Number.isInteger(quote.unitsPerPurchase) && quote.unitsPerPurchase > 1
    ? quote.unitsPerPurchase : 1;
  const tax = quote.taxBasis === 'excludes_iva' ? 'без IVA' :
    quote.taxBasis === 'includes_iva' ? 'с IVA' : 'ставка IVA не указана';
  const format = units > 1 ? ` за ${units} шт (≈${euros(Math.round(quote.priceCents / units))}/шт)` : '';
  const fallback = quote.fallback;
  const fallbackLink = fallback && /^https:\/\//.test(fallback.url || '')
    ? ` · Альтернатива: <a href="${escape(fallback.url)}" target="_blank" rel="noopener noreferrer">${escape(fallback.supplier)}</a> ${euros(fallback.priceCents)} с IVA, доставка отдельно`
    : '';
  return `Котировка ${escape(quote.supplier || '')}: ${euros(quote.priceCents)}${format} ${tax}, ${escape(quote.checkedAt || '')}${quote.orderable === false ? ' · Сейчас заказать у поставщика нельзя' : ''}${fallbackLink}`;
}
const countNoun = (count, one, few, many) => {
  const lastTwo = count % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  const last = count % 10;
  return last === 1 ? one : last >= 2 && last <= 4 ? few : many;
};
async function api(path, method = 'GET', body, accessKey = '') {
  const response = await fetch(path, { method, credentials: 'same-origin', headers: {
    ...(accessKey ? { Authorization: `Bearer ${accessKey}` } : {}),
    ...(body ? { 'Content-Type':'application/json' } : {})
  }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Запрос не выполнен');
  return result;
}
function message(value) { $('admin-message').textContent = value; }
function showRequestCount(count) {
  const badge = $('request-nav-count');
  if (!badge) return;
  badge.hidden = !count;
  badge.textContent = count ? String(count) : '';
  badge.parentElement?.setAttribute('aria-label', count ? `Обращения: ${count} новых` : 'Обращения');
}
async function refreshRequestCount() {
  if (!activeRole) return;
  try { showRequestCount((await api('/api/admin/service-requests/count')).count); }
  catch { /* Список обращений остаётся доступен */ }
}
function openPanel(role) {
  $('admin-analytics-status').textContent = markInternalBrowser()
    ? 'Этот браузер исключён из статистики посетителей и корзин'
    : 'Не удалось исключить этот браузер из статистики';
  activeRole = role;
  $('admin-login').hidden = true;
  $('admin-panel').hidden = false;
  $('admin-panel-title').textContent = role === 'support' ? 'Обращения покупателей' : 'Управление магазином';
  $('admin-panel-lead').textContent = role === 'support' ? 'Вопросы и возвраты от покупателей' : 'Заказы и склад';
  document.querySelectorAll('[data-full-admin]').forEach(element => { element.hidden = role !== 'admin'; });
  if (role !== 'admin') tab = 'requests';
  document.querySelectorAll('[data-tab]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
  void refreshRequestCount();
  load();
}
async function googleCredential(response) {
  if (googleBusy) return;
  googleBusy = true;
  $('login-error').textContent = '';
  try {
    const key = $('bootstrap-box').hidden ? '' : $('admin-token').value.trim();
    if (!$('bootstrap-box').hidden && !key) throw new Error('Введите ключ первичной настройки');
    const route = key ? '/api/admin/bootstrap' : '/api/admin/login';
    const access = await api(route, 'POST', { credential: response.credential }, key);
    $('admin-token').value = '';
    $('bootstrap-box').hidden = true;
    openPanel(access.role === 'owner' ? 'admin' : access.role);
  } catch (error) { $('login-error').textContent = error.message; }
  finally { googleBusy = false; }
}
async function setupLogin() {
  try {
    const access = await api('/api/admin/access');
    openPanel(access.role);
    return;
  } catch { /* Показываем форму входа */ }
  try {
    const status = await api('/api/admin/setup-status');
    $('bootstrap-box').hidden = !status.needsBootstrap;
    if (!status.googleClientId) throw new Error('Google-вход пока не настроен');
    await new Promise((resolve, reject) => {
      if (window.google?.accounts?.id) return resolve();
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Не удалось загрузить Google-вход'));
      document.head.append(script);
    });
    window.google.accounts.id.initialize({ client_id: status.googleClientId,
      callback: googleCredential, auto_select: false, cancel_on_tap_outside: true });
    $('google-login').replaceChildren();
    window.google.accounts.id.renderButton($('google-login'), { type: 'standard',
      theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with',
      locale: 'ru', width: 300 });
  } catch (error) { $('login-error').textContent = error.message; }
}
function salesMarginNote(margin) {
  if (!margin) return '';
  if (margin.missingItems.length)
    return `Закупочная цена отсутствует: ${escape(margin.missingItems.join(', '))}`;
  return margin.pendingCosts.length ? `Нет данных: ${escape(margin.pendingCosts.join(', '))}` : '';
}

const sessionLabels = {
  depth:'Прокрутка', contact:'Клик по контакту', page:'Открыта страница', select_item:'Клик по товару', view_item:'Просмотр товара',
  variant:'Выбор фасовки', favorite:'В избранное', unfavorite:'Из избранного',
  search:'Поиск', filter:'Фильтр', more:'Показать ещё', image:'Фото',
  add_to_cart:'В корзину', remove_from_cart:'Удалено из корзины', quantity:'Изменено количество',
  view_cart:'Просмотр корзины', begin_checkout:'Начало оформления', add_shipping_info:'Выбор доставки',
  add_payment_info:'Переход к оплате', coupon:'Применён купон', coupon_error:'Купон отклонён', paid:'Оплачено'
};
const sessionFilter = {q:'',source:'',action:'',offset:0};
let sessionRequest=0;
function sessionCard(row,open){
  const events=row.events||[], orders=row.orders||[];
  const stage=orders.some(o=>o.status==='paid')?'Оплачено':orders.length?'Создан заказ':
    sessionLabels[events.findLast(e=>e.kind!=='depth')?.kind]||'Вход';
  const filterLabels={pet:'Питомец',group:'Группа',brand:'Бренд',offers:'Акции',feature:'Свойства',
    price:'Цена',foodType:'Тип корма',maxPrice:'Предел цены',reset:'Сброс',category:'Категория',sort:'Сортировка'};
  const lines=events.map(e=>{
    const item=[e.name,e.label,e.sku].filter(Boolean).join(' · ');
    const count=e.qty==null?'':e.kind==='search'?'Найдено товаров - '+e.qty:
      e.kind==='depth'?e.qty+'%':e.kind==='image'?'№'+e.qty:['add_to_cart','remove_from_cart','quantity'].includes(e.kind)?e.qty+' шт':'';
    return {at:e.at,title:sessionLabels[e.kind],note:[item,filterLabels[e.detail]||e.detail,count,e.page].filter(Boolean).join(' · ')};
  });
  for (const o of orders){
    const note=o.number+' · '+euros(o.amount);
    lines.push({at:o.created,title:'Создан заказ',note});
    if(o.status==='paid') lines.push({at:o.paid,title:'Оплата подтверждена',note});
  }
  lines.sort((a,b)=>(Date.parse(a.at)||Infinity)-(Date.parse(b.at)||Infinity));
  const device={mobile:'Узкий экран',tablet:'Средний экран',desktop:'Широкий экран'}[row.device];
  const info=[device,row.browser,row.language,row.campaign_id].filter(Boolean).join(' · ');
  return `<details class="session-card" ${open?'open':''}>
    <summary><strong>Браузер №${escape(row.visitor_number)} · ${escape(visitSourceLabel[row.source]||'Неизвестно')} · ${escape(stage)}</strong>
      <span>${cartTime(row.started_at)} · ${row.actions} действий · активно около ${Math.floor(row.active_seconds/60)} мин ${row.active_seconds%60} с</span>
      <small>${escape(row.entry)} · ${escape(info)} · ${escape(row.code)}</small></summary>
    <ol>${lines.map(e=>`<li><time>${e.at?new Date(e.at).toLocaleTimeString('ru-RU',{timeZone:'Europe/Madrid'}):''}</time>
      <div><b>${escape(e.title||'Действие')}</b><small>${escape(e.note)}</small></div></li>`).join('')}</ol>
    </details>`;
}
async function loadSessions(){
  const request=++sessionRequest;
  const id=location.hash.slice('#session='.length);
  const single=location.hash.startsWith('#session=') && id;
  const query=new URLSearchParams(single?{id}:sessionFilter);
  const {sessions,summary=[]}=await api('/api/admin/sessions?'+query);
  if(tab!=='sessions'||sessionRequest!==request)return;
  const options=(list,key)=>Object.entries(list).map(([v,label])=>
    `<option value="${v}" ${sessionFilter[key]===v?'selected':''}>${escape(label)}</option>`).join('');
  const host=$('admin-content');
  host.innerHTML=`<section class="session-log"><h2>Сессии посетителей</h2>
    ${summary.length ? `<details><summary>Сводка за 90 дней · данные с ${escape(summary[0].since)} · все источники</summary>
      <p>Число визитов с каждым действием. Оплаты учитываются только при связи с визитом. Фильтры ниже относятся к подробной истории</p>
      <div style="overflow:auto"><table><thead><tr><th>Источник</th><th>Визиты</th><th>С историей</th><th>Добавили товар</th><th>Оформление</th><th>Переход к оплате</th><th>Оплатили</th></tr></thead>
      <tbody>${summary.map(r=>`<tr><td>${escape(r.source||'Всего')}</td>${['visits','detailed','carts','checkouts','payments','paid'].map(k=>`<td>${Number(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>` : ''}
    <p>Последние 30 дней · Только с согласия · Время Валенсии · Один браузер может иметь несколько сессий</p>
    <div class="session-tools">${single?'<button type="button" data-step="all">Все сессии</button>':`
    <input id="session-q" aria-label="Браузер, сессия или заказ" placeholder="№ браузера, код или заказ" value="${escape(sessionFilter.q)}">
    <select id="session-source" aria-label="Источник"><option value="">Все источники</option>${options({...visitSourceLabel,internal:'Внутренний переход'},'source')}</select>
    <select id="session-action" aria-label="Действие"><option value="">Все действия</option>${options(sessionLabels,'action')}</select>`}
    <button type="button" data-step="0">Обновить</button></div>
    ${sessions.slice(0,30).map(s=>sessionCard(s,single)).join('')||'<p>Сессий пока нет или срок хранения истёк</p>'}
    <div class="session-tools">${!single&&sessionFilter.offset?'<button type="button" data-step="-30">Назад</button>':''}
    ${sessions.length>30?'<button type="button" data-step="30">Далее</button>':''}</div></section>`;
  host.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{
    if(button.dataset.step==='all') history.replaceState(null,'',location.pathname);
    if(!single) for(const key of ['q','source','action']) sessionFilter[key]=$('session-'+key).value;
    sessionFilter.offset=Number(button.dataset.step)?Math.max(0,sessionFilter.offset+Number(button.dataset.step)):0;
    load();
  });
  const refresh=()=>host.querySelector('[data-step="0"]').click();
  if(!single){
    $('session-q').onkeydown=e=>{if(e.key==='Enter')refresh();};
    $('session-source').onchange=$('session-action').onchange=refresh;
  }
  message('История действий на сайте');
}


const visitSourceLabel = { internal:'Внутренний переход', direct:'Прямой заход', search:'Поиск', social:'Соцсети', other:'Другой сайт',
  instagram:'Instagram', facebook:'Facebook', tiktok:'TikTok', youtube:'YouTube', pinterest:'Pinterest', telegram:'Telegram' };
async function loadOrderVisitAttribution(details) {
  const result = details.querySelector('[data-order-visit-result]');
  const request = String(Number(details.dataset.request || 0) + 1);
  details.dataset.request = request;
  result.textContent = 'Загружаю данные';
  try {
    const data = await api(`/api/admin/orders/${encodeURIComponent(details.dataset.orderVisitAttribution)}/visit-attribution`);
    if (details.dataset.request !== request || !details.open) return;
    result.textContent = data.visitCount ? [
      `Визитов за 7 дней до заказа: ${data.visitCount}`,
      `Первый известный источник: ${visitSourceLabel[data.firstSource] || 'нет данных'}`,
      `Последний известный источник: ${visitSourceLabel[data.lastSource] || 'нет данных'}`,
      ...(data.campaignId ? [`Кампания: ${data.campaignId}`] : [])
    ].join(' · ') : data.timelineId ? '' : 'Нет данных о визитах, связанных с заказом';
    if(data.timelineId){
      const link=document.createElement('a');
      link.href='/admin/#session='+encodeURIComponent(data.timelineId);
      link.target='_blank';
      link.rel='noopener';
      link.textContent='Открыть сессию оформления';
      result.append(' ',link);
    }
  } catch (error) {
    if (details.dataset.request === request && details.open) result.textContent = error.message;
  }
}

function orderPackagingForm(order) {
  if (order.payment_status !== 'paid' || order.is_test || order.status === 'cancelled') return '';
  const used = order.packagingItems || [];
  const available = manualPackaging.filter(m => !used.some(i => i.code === m.code));
  const gifts = order.giftItems || [];
  const sticks = gifts.find(g => g.returnable);
  const canGift = !order.returned_sticks && !gifts.some(g => g.code === 'churu_stick');
  return `${gifts.length ? `<p>Подарки · ${euros(order.giftCostCents)} · ${gifts.map(g =>
    escape(g.name) + ' × ' + g.quantity).join(' · ')}</p>` : ''}
    ${order.returned_sticks ? `<p>Возврат в открытый короб · Churu × ${order.returned_sticks} · расход снят</p>` : ''}
    ${sticks ? `<details><summary>Возврат стиков Churu</summary>
      <form data-return-sticks="${escape(order.id)}" data-qty="${sticks.quantity}">
        <button type="submit">Вернуть в открытый короб · ${sticks.quantity} шт</button></form></details>` : ''}
    ${used.length ? `<p>Упаковка · ${euros(order.packagingCostCents)} · ${used.map(i =>
    escape(i.name) + ' × ' + i.quantity).join(' · ')}</p>` : ''}
    ${available.length || canGift ? `<details><summary>Упаковка и подарки заказа</summary>
      <form data-order-packaging="${escape(order.id)}"><div class="manual-materials">
      ${available.map(m => `<label>${escape(m.name)}<small>${(m.cost1e4/10000).toFixed(4).replace('.',',')} € за шт</small>
        <input type="number" min="0" max="999" step="1" name="${escape(m.code)}" placeholder="0"></label>`).join('')}
      ${canGift ? `<label>Стики Churu<small>Открытый короб Albet 949577 · 0,4605 € за шт</small>
        <input type="number" min="0" max="20" step="1" name="churu_stick" placeholder="0"></label>` : ''}
      </div><button type="submit">Учесть вложения</button></form></details>` : ''}`;
}

function costReviewForm(order) {
  if (order.payment_status !== 'paid' || order.is_test || order.status === 'cancelled') return '';
  const review = order.cost_review;
  const item = order.items?.length === 1 && order.items[0].qty === 1 ? order.items[0] : null;
  const amount = cents => cents == null ? '' : (cents / 100).toFixed(2);
  return `<p>Stripe - ${order.stripe_fee_cents == null ? 'нет данных' : euros(order.stripe_fee_cents)}
    · Доставка покупателю за наш счёт - ${euros(order.deliveryCostCents || 0)}
    ${review ? '<br>' + (review.estimated ? 'Оценка расходов · ' : '') + escape(review.source) : ''}</p>
    <details><summary>Сверить расходы заказа</summary>
    <form class="admin-grid" data-cost-review="${escape(order.id)}" data-version="${review?.version || 0}" data-variant="${escape(item?.variantId || '')}">
    <label>Комиссия Stripe, €<input name="fee" type="number" step="0.01" min="0" required value="${amount(order.stripe_fee_cents)}" ${order.stripe_fee_cents != null ? 'readonly' : ''}></label>
    ${!order.deliveryCostCents || review?.delivery != null ? `<label>Пересылка клиенту с IVA, €<input name="delivery" type="number" min="0" step="0.01" value="${amount(review?.delivery)}"></label>` : ''}
    ${item ? `<label>Закупка с налогами и сбором поставщика, €<input name="purchase" type="number" min="0.01" step="0.01" placeholder="Оставить текущую" value="${amount(review?.purchase)}"></label>` : ''}
    <label>Основание<input name="source" required minlength="3" maxlength="200" value="${escape(review?.source || '')}"></label>
    <label><input name="estimated" type="checkbox" ${review?.estimated ? 'checked' : ''}> Закупка или пересылка предварительная</label>
    <button type="submit">Учесть расходы</button></form></details>`;
}

function orderCard(order) {
  const address = order.delivery_address || {};
  const delivery = order.delivery_preference || {};
  const pickup = delivery.mode === 'pickup';
  const fulfillment = (pickup ? {received:'Ожидает подготовки к выдаче',packing:'Готов к выдаче',delivered:'Выдан покупателю',cancelled:'Отменён'} : { received:'Ожидает комплектации', packing:'Собираем',
    delivering:'Везём', delivered:'Доставлен', cancelled:'Отменён' })[order.status] || order.status;
  const payment = { paid:'Оплачен', pending:'Ожидает оплаты', awaiting_payment:'Ожидает оплаты',
    failed:'Оплата не прошла', refunded:'Возвращён' }[order.payment_status] || order.payment_status;
  const cost = order.purchaseTotalCents === null ? 'Не рассчитана полностью' : euros(order.purchaseTotalCents);
  const margin = order.payment_status === 'paid' && order.status !== 'cancelled' ? order.salesMargin : null;
  const marginNote = salesMarginNote(margin);
  const spread = order.merchandiseSpreadCents === null ? 'Не рассчитана полностью' : euros(order.merchandiseSpreadCents);
  const verifiedCostCount = (order.items || []).filter(item => item.purchaseCostBasis === 'verified_landed').length;
  const costBasisNote = order.items?.some(i => i.purchaseCostBasis === 'order_estimate') ? 'Закупка по заказу поставщика с налогами, ожидает окончательной сверки.' : verifiedCostCount === (order.items || []).length && verifiedCostCount
    ? 'Закупка товаров - полная известная стоимость партии по документам и подтверждённым расходам.'
    : verifiedCostCount
      ? `Фактическая стоимость подтверждена для ${verifiedCostCount} из ${(order.items || []).length} позиций; остальные рассчитаны по текущим прайсам или ожидают сверки.`
      : 'Закупка товаров рассчитана по текущим прайсам или ожидает сверки с фактической оплатой.';
  return `<article class="admin-card order-card"><div class="admin-variant-top"><div><h2>${escape(order.number)} · ${order.is_test ? 'Тестовый · ' : ''}${escape(fulfillment)}</h2>
    <p class="admin-muted">Оформлен ${escape(cartTime(order.created_at))}${order.paid_at ? ` · Оплачен ${escape(cartTime(order.paid_at))}` : ''}</p></div>
    <strong>${euros(order.total_cents)}</strong></div>
    <div class="order-figures"><div><span>Оплата</span><strong>${escape(payment)}</strong></div>
      <div><span>Товары</span><strong>${euros(order.merchandiseGrossCents)}</strong></div>
      <div><span>Закупка товаров</span><strong>${cost}</strong></div>
      <div><span>Разница по товарам</span><strong>${spread}</strong></div>
      ${margin ? `<div><span>Осталось</span><strong>${margin.resultCents === null ? 'Нет закупочной цены' : euros(margin.resultCents)}</strong></div>` : ''}
      <div><span>IVA в заказе</span><strong>${order.taxComplete ? euros(order.taxTotalCents) : 'Не рассчитана полностью'}</strong></div></div>
    ${marginNote ? `<p class="admin-muted">${marginNote}</p>` : ''}
    <p class="admin-muted">${costBasisNote} Разница по товарам не учитывает расходы на доставку покупателю, эквайринг и упаковку${order.missingCostCount ? ` · Позиций без полной себестоимости: ${order.missingCostCount}` : ''}${order.is_test ? ' · Тестовый заказ не создаёт потребность в закупке' : ''}</p>
    <div class="admin-grid"><div><strong>Покупатель</strong>${escape(order.customer_name)}<br>${escape(order.email)}<br>${escape(order.phone)}</div>
    <div><strong>${pickup ? 'Получение' : 'Адрес'}</strong>${pickup ? 'Самовывоз - адрес доставки не требуется' : `${escape(address.street)}, ${escape(address.building)}<br>${escape(address.postcode)} ${escape(address.city || '')}<br>${escape(address.apartment || '')}<br>${escape(address.note || '')}`}</div>
    <div><strong>Доставка</strong>${pickup ? 'Самовывоз - согласуйте время с покупателем' : delivery.mode === 'national' ? 'Отправка перевозчиком' :
      delivery.mode === 'preorder' ? delivery.estimateBusinessDays ? 'Под заказ, ориентир 4-6 рабочих дней' : 'Под заказ, срок после проверки поставщика' :
      delivery.mode === 'soon' ? 'Как можно скорее' :
      `${escape(delivery.date || '')} ${escape(delivery.window || delivery.time || '')}`}<br>
      <span class="admin-muted">${pickup ? 'Оплаченное не считать выданным до фактической передачи' : delivery.mode === 'slot' || delivery.mode === 'scheduled'
        ? delivery.reserved ? 'Интервал подтверждён' : 'Интервал выбран покупателем, точное время нужно подтвердить'
        : delivery.mode === 'national' ? 'Передайте отправление перевозчику' : 'Срок нужно согласовать с покупателем'}${pickup ? '' : ` · ${address.verified ? 'Адрес проверен' : 'Сверьте адрес перед отправкой'}`}</span></div>
    <div><strong>Комплектация</strong>${(order.items || []).some(item => item.sourceMode === 'on_hand')
      ? escape(({ reserved:'Товар зарезервирован',released:'Резерв снят',consumed:'Выдан со склада',legacy:'Старый учёт' })[order.stock_state] || '')
      : (order.items || []).some(item => item.sourceMode === 'open_order') ?
        'Оформлен под заказ - сверьте физическое наличие' : 'Товар под заказ'}</div>
    <div><strong>Подтверждение по email</strong>${order.confirmation_sent_at ? 'Отправлено' : order.payment_status === 'paid' ? 'Не отправлено' : 'После оплаты'}
      ${order.confirmation_error ? `<br><span class="admin-muted">${escape(order.confirmation_error)}</span>` : ''}
      ${order.payment_status === 'paid' && !order.confirmation_sent_at
        ? `<form data-email-confirmation="${escape(order.id)}"><button type="submit">Повторить отправку</button></form>` : ''}</div></div>
    <ul class="admin-items">${(order.items || []).map(item => `<li><strong>${escape(item.name)} · ${escape(item.variantLabel)}</strong> - ${item.qty} шт × ${euros(item.unitPriceCents)}
      <br><span class="admin-muted">IVA: ${item.taxRateBps === null ? 'ставка не указана' : `${item.taxRateBps / 100}% · ${euros(item.taxCents)}`}
      · Закупка: ${item.purchaseCostCents === null ? 'не подтверждена' : `${euros(item.purchaseCostCents)} за шт ${item.purchaseCostBasis === 'verified_landed' ? 'полная стоимость партии' : item.purchaseCostBasis === 'order_estimate' ? 'по заказу поставщика с налогами' : item.purchaseCostBasis === 'includes_iva' ? 'с IVA' : item.purchaseCostBasis === 'excludes_iva' ? 'без IVA' : 'налоговый статус не указан'}`}
      ${item.purchaseCostSource ? `· ${escape(item.purchaseCostSource)}` : ''}
      ${item.purchaseCostCents === null && item.purchaseQuote ? `· ${purchaseQuoteHtml(item.purchaseQuote)}` : ''}
      · ${item.sourceMode === 'on_hand' ? 'из нашего склада' : 'оформлен под заказ'}
      · Позиция покупок и оплат ${item.stockPosition > 0 ? '+' : ''}${item.stockPosition} шт${item.orderStockDelta ? `, вклад этого заказа ${item.orderStockDelta} шт` : ''}</span></li>`).join('')}</ul>
    <p class="admin-muted">Доставка для покупателя: ${euros(order.delivery_cents)} · IVA доставки: ${order.deliveryTaxRateBps === null ? 'ставка не указана' : `${order.deliveryTaxRateBps / 100}%`}</p>
    ${!order.is_test && order.payment_status === 'paid' && order.status === 'delivered'
      ? `<div class="admin-controls"><button type="button" data-review-invite="${escape(order.id)}">Скопировать ссылку на отзыв</button>
      <span class="admin-muted" data-review-order-status>${order.store_review_status || order.review_count
        ? [order.store_review_status ? 'Отзыв о магазине получен · ' + reviewStatusLabels[order.store_review_status] : '',
          order.review_count ? 'Отзывы о товарах · ' + order.review_count : '',
          order.review_pending_count ? 'На проверке · ' + order.review_pending_count : ''].filter(Boolean).join(' · ')
        : order.review_invited ? 'Ссылка создана · отзыв ещё не получен' : 'Ссылка на отзыв ещё не создана'}</span>
      <label hidden>Ссылка покупателю<input class="wide-input" data-review-link readonly aria-label="Ссылка покупателю"></label></div>` : ''}
    ${!order.is_test ? `<details data-order-visit-attribution="${escape(order.id)}"><summary>Визиты перед заказом</summary><p class="admin-muted" data-order-visit-result role="status">Загружаю данные</p></details>` : ''}
    ${order.is_test ? '' : order.customer_id ? saleMemo('account', order.customer_id) : saleMemo('guest', order.id)}
    ${order.delivery_note?`<p>Заметка о передаче - ${escape(order.delivery_note)}</p>`:''}
    ${order.items.filter(i=>i.originalItem).map(i=>`<p>Замена при сборке - ${escape(i.originalItem)} на ${escape(i.name)} · ${escape(i.variantLabel)} × ${i.qty} · сумма оплаты сохранена</p>`).join('')}
    ${orderPackagingForm(order)}
    ${costReviewForm(order)}
    <form data-order-id="${escape(order.id)}"><label>Статус<select name="status">${(pickup ? ['received','packing','delivered','cancelled'] : ['received','packing','delivering','delivered','cancelled']).map(status =>
      `<option value="${status}" ${status === order.status ? 'selected' : ''}>${(pickup ? {received:'Получен',packing:'Готов к выдаче',delivered:'Выдан',cancelled:'Отменён'} : {received:'Получен',packing:'Собираем',delivering:'Везём',delivered:'Доставлен',cancelled:'Отменён'})[status]}</option>`).join('')}</select></label>
    ${order.payment_status==='paid' && !['delivered','cancelled'].includes(order.status) ? `
    <details><summary>Замена и комиссия при передаче</summary>
      <p>Замена всей строки 1 к 1 из свободного остатка без изменения оплаты. Укажите договорённость в заметке.</p>
      <label>Позиция под заказ<select name="swapFrom"><option value="">Без замены</option>
      ${order.items.filter(i=>i.sourceMode!=='on_hand').map(i=>`<option value="${escape(i.variantId)}">${escape(i.name)} · ${escape(i.variantLabel)} × ${i.qty}</option>`).join('')}</select></label>
      <label>SKU на замену<input name="swapTo" placeholder="Артикул со склада"></label>
      ${order.stripe_fee_cents==null?'<label>Комиссия по платежу Stripe, €<input name="actualFee" type="number" min="0" step="0.01"></label>':''}
    </details>`:''}
    <label>Заметка<input name="note" maxlength="300" class="wide-input" placeholder="Необязательно"></label><button>Сохранить статус</button></form></article>`;
}
const externalPendingCostLabel = { packaging:'упаковка', delivery:'транспорт', other:'другие расходы', purchase_taxes:'налоги по закупке' };
const externalPurchaseCost = item => item.purchaseCostCents == null ? 'Себестоимость не внесена' :
  `${euros(item.purchaseCostCents)}${item.purchaseTaxesConfirmed === false ? ' · Налоги не подтверждены' : ''}`;
const externalPaymentOptions = (selected = '') => `<option value="">Не указан</option>${[
  ['cash','Наличные'],['bank_transfer','Банковский перевод'],['card_terminal','Терминал'],
  ['uah_card_transfer','Перевод гривны на карту'],['privatbank_ua','PrivatBank'],['other','Другое']
].map(([value,label]) => `<option value="${value}"${selected === value ? ' selected' : ''}>${label}</option>`).join('')}`;
function externalCostReviewForm(sale, item) {
  if (!item.canConfirmCost) return '';
  return `<details><summary>Сверить себестоимость</summary>
    <form data-external-item-cost="${escape(sale.id)}" data-variant-id="${escape(item.variantId)}" data-version="${sale.correctionVersion}">
      <label>Фактическая сумма за ${item.physicalQuantity ?? item.quantity} шт, €<input name="purchaseCost" inputmode="decimal" required></label>
      <label>Номер или ссылка на документ<input name="documentRef" maxlength="300" required></label>
      <label><input type="checkbox" name="taxesConfirmed" required> Сумма включает все начисленные налоги</label>
      <button type="submit">Подтвердить себестоимость</button>
    </form></details>`;
}
function externalCorrectionLine(item) {
  const physical = item.physicalQuantity ?? item.quantity;
  return `<fieldset class="external-correction-line" data-correction-line="${escape(item.variantId)}" ${item.isNew ? 'data-new-correction-line' : ''}>
    <legend>${escape(item.name)} · ${escape(item.variantId)}</legend>
    <span>На руках у покупателя: ${physical} шт</span>
    <div class="manual-fields">
      <label>Шт в продаже<input name="quantity" type="number" min="0" max="999" value="${item.quantity}" required></label>
      <label>Цена продажи за шт, €<input name="price" inputmode="decimal" value="${item.unitPriceCents == null ? '' : (item.unitPriceCents / 100).toFixed(2)}" required></label>
      <label>Дополнительно выдали, шт<input name="handedOver" type="number" min="0" max="999" value="0" required></label>
      <label>Фактически вернули на склад, шт<input name="returned" type="number" min="0" max="${physical}" value="0" required></label>
    </div></fieldset>`;
}
function externalCorrectionForm(sale) {
  if (!sale.canCorrect) return '';
  const pending = sale.paymentStatus === 'pending';
  return `<details class="external-correction"><summary data-correction-choices>Исправить продажу</summary>
    <form data-external-correction="${escape(sale.id)}" data-version="${sale.correctionVersion}">
      <input type="hidden" name="correctionKey" value="${crypto.randomUUID()}">
      <p class="admin-muted">Укажите новое количество в продаже. Для исключения позиции поставьте 0. Отдельно укажите только фактически выданные и возвращённые единицы</p>
      <div data-correction-lines>${sale.items.map(externalCorrectionLine).join('')}</div>
      <div class="manual-fields"><label>Добавить товар<select name="newVariant"><option value="">Выберите SKU</option></select></label>
      <button type="button" data-correction-add>Добавить позицию</button></div>
      ${sale.giftDescription || sale.giftWriteoffId ? '' : '<label>Уже списанный подарок<select name="existingGift"><option value="">Не выбран</option></select></label>'}
      <div class="manual-fields">
        <label>Оплата<select name="paymentStatus"><option value="paid"${pending ? '' : ' selected'}>Получена</option><option value="pending"${pending ? ' selected' : ''}>Ожидается</option></select></label>
        <label>Сумма оплаты, €<input name="amount" inputmode="decimal" value="${((pending ? sale.expectedCents : sale.grossCents) / 100).toFixed(2)}" required></label>
        <label>Способ оплаты<select name="payment">${externalPaymentOptions(sale.paymentChannel)}</select></label>
      </div>
      <label>Причина исправления<textarea name="reason" minlength="3" maxlength="300" required></textarea></label>
      <button type="submit">Сохранить исправление</button>
    </form></details>`;
}
function externalCorrectionHistory(corrections) {
  if (!corrections?.length) return '';
  const snapshot = record => `<p>${record.payment_status === 'paid' ? 'Получено' : 'К оплате'} ${euros(record.payment_status === 'paid' ? record.gross_cents : record.expected_cents)} · ${escape(salePaymentLabel(record.payment_channel))}${record.gift_description ? ` · Подарок: ${escape(record.gift_description)}` : ''}</p>
    <ul>${record.items.map(item => `<li>${escape(item.variant_id)} · ${item.quantity} шт по ${euros(item.unit_price_cents)} · вне склада ${item.physical_quantity} шт · закупка ${item.purchase_cost_cents == null ? 'не внесена' : euros(item.purchase_cost_cents)}</li>`).join('')}</ul>`;
  return `<details><summary>История исправлений · ${corrections.length}</summary>${corrections.map(entry => `
    <details><summary>${escape(cartTime(entry.date))} · ${escape(entry.actor || 'Сотрудник')} · ${escape(entry.reason)}</summary>
    <strong>До</strong>${snapshot(entry.before)}<strong>После</strong>${snapshot(entry.after)}
    ${entry.movements.length ? `<p>Изменения склада: ${entry.movements.map(item => `${escape(item.variantId)} ${item.delta > 0 ? '+' : ''}${item.delta} шт`).join(' · ')}</p>` : ''}</details>`).join('')}</details>`;
}
function externalSaleCard(sale) {
  const day = String(sale.saleDate || '').slice(0, 10).split('-').reverse().join('.');
  const channel = { privatbank_ua:'Украинская карта · PrivatBank',
    uah_card_transfer:'Перевод гривны на карту',
    mono_ua:'Перевод на Mono', bank_transfer:'Банковский перевод', cash:'Наличные' }[sale.paymentChannel] || salePaymentLabel(sale.paymentChannel);
  const pending = sale.paymentStatus === 'pending';
  const pendingCosts = sale.pendingCosts || [];
  return `<article class="admin-card order-card"><div class="admin-variant-top"><div>
    <h2>${escape(sale.customerNote || sale.reference)} · продажа вне сайта</h2>
    <p class="admin-muted">${escape(day)} · ${escape(channel)} · ${sale.paymentStatus === 'paid' ? 'Оплата получена' : pending ? 'Оплата ожидается' : 'Оплата возвращена'} · ${sale.fulfillmentStatus === 'paid_pending_delivery' ? 'Ожидает передачи' : 'Передано покупателю'}</p>
    </div><strong>${euros(sale.grossCents)}</strong></div>
    ${saleMemo('external', sale.id)}
    <ul class="admin-items">${sale.items.filter(item => item.quantity > 0 || item.physicalQuantity > 0).map(item => `<li><strong>${escape(item.name)}</strong> · ${item.quantity} шт × ${euros(item.unitPriceCents)}
      <br><span class="admin-muted">Закупка этой строки: ${externalPurchaseCost(item)}${item.purchaseDocumentRef ? ` · ${escape(item.purchaseDocumentRef)}` : ''}${item.variantId ? ` · SKU ${escape(item.variantId)} · вне склада ${item.physicalQuantity ?? item.quantity} шт` : ' · замена товара, каталожный склад не изменён'}</span>${externalCostReviewForm(sale, item)}</li>`).join('')}</ul>
    <p>Получено: ${euros(pending ? 0 : sale.grossCents)}${pending && sale.expectedCents !== null ? ` · К оплате: ${euros(sale.expectedCents)}` : ''}${!pending && sale.extraReceivedCents ? ` · Сверх стоимости товаров: ${euros(sale.extraReceivedCents)}` : ''} · Закупка товаров: ${sale.productCostCents == null ? 'Себестоимость не внесена' : euros(sale.productCostCents)} · Подарки: ${euros(sale.giftCostCents)}${sale.giftDescription ? ` (${escape(sale.giftDescription)})` : ''} · Упаковка: ${pendingCosts.includes('packaging') ? 'Уточняется' : euros(sale.packagingCostCents)} · Транспорт: ${pendingCosts.includes('delivery') ? 'Уточняется' : euros(sale.deliveryCostCents)}${sale.marginCents != null ? ` · Осталось: <strong>${euros(sale.marginCents)}</strong>` : ''}</p>
    ${pendingCosts.length ? `<p class="admin-muted">Уточняются: ${pendingCosts.map(cost => externalPendingCostLabel[cost]).filter(Boolean).join(', ')}</p>` : ''}
    ${pending && sale.expectedCents != null ? `<form data-external-payment="${escape(sale.id)}" data-version="${sale.correctionVersion}"><label>Фактически получено, €<input name="received" inputmode="decimal" value="${(sale.expectedCents / 100).toFixed(2)}" required></label><label>Способ оплаты<select name="payment" required>${externalPaymentOptions(sale.paymentChannel)}</select></label><button type="submit">Подтвердить оплату</button></form>` : ''}
    ${externalCorrectionForm(sale)}${externalCorrectionHistory(sale.corrections)}
    <p class="admin-muted">Документ по продаже: ${sale.documentationStatus === 'recorded' ? 'оформление отмечено' : 'вид и номер не указаны, оформление не отмечено'} · ${escape(sale.note || '')} Склад по этой продаже повторно не списывать.</p></article>`;
}
const reviewStatusLabels = { pending: 'На проверке', published: 'Опубликован', hidden: 'Скрыт' };

function reviewList(reviews, kind) {
  const pending = reviews.filter(review => review.status === 'pending').length;
  return `<section class="admin-card"><h2>${kind === 'store' ? 'Отзывы о CatManDog' : 'Отзывы о товарах'}</h2>
    ${reviews.length ? `<p class="admin-muted">На модерации: ${pending}</p><ul class="admin-items">${reviews.map(review => `<li>
      <p><strong>${kind === 'store' ? 'CatManDog' : `${escape(review.product)} · ${escape(review.label)}`}</strong> · ${escape(review.number)} · ${reviewStatusLabels[review.status]}</p>
      <p>${escape(review.name)} · ${review.rating}/5</p>
      ${review.comment ? `<p>${escape(review.comment)}</p>` : ''}
      ${review.status !== 'published' ? `<button type="button" data-review-kind="${kind}" data-review-id="${escape(review.id)}" data-review-status="published">Опубликовать</button>` : ''}
      ${review.status !== 'hidden' ? `<button type="button" data-review-kind="${kind}" data-review-id="${escape(review.id)}" data-review-status="hidden">Скрыть</button>` : ''}
    </li>`).join('')}</ul>` : '<p class="admin-muted">Полученные отзывы появятся здесь</p>'}
  </section>`;
}

function saleSummary(item, outside) {
  const name = outside ? item.customerNote || item.reference : item.customer_name || item.number;
  const payment = outside ? item.paymentStatus : item.payment_status;
  const status = outside ? item.fulfillmentStatus : item.status;
  const date = outside ? String(item.saleDate).slice(0,10).split('-').reverse().join('.') :
    shortDate(item.paid_at || item.created_at);
  const amount = outside ? payment === 'pending' ? item.expectedCents : item.grossCents : item.total_cents;
  const margin = outside ? item.marginCents : item.salesMargin?.resultCents;
  const paid = payment === 'paid' && status !== 'cancelled';
  const state = ({paid:'Оплачено', refunded:'Возврат', failed:'Платёж не прошёл'})[payment] || 'Ждём оплату';
  const result = !paid ? '' : margin == null ? 'Расходы уточняются' : 'Осталось ' + euros(margin);
  return `<details class="admin-card compact-sale"><summary><div><strong>${escape(name)}</strong>
    <small>${escape(date)}${item.dateBasis === 'confirmation' ? ' · дата сообщения' : ''} · ${state} · ${status === 'cancelled' ? 'Отменено' : fulfillmentText(status)}</small></div>
    <div><strong>${amount == null ? '—' : euros(amount)}</strong><small>${result}</small></div>${disclosureIcon}</summary>
    ${outside ? externalSaleCard(item) : orderCard(item)}</details>`;
}
function productRatingsSummary(progress) {
  if (!progress) return '';
  const exclusions = [['pending','На проверке'],['blank','Без текста'],['hidden','Скрыты'],['missingPage','Нет активной карточки']]
    .filter(([key]) => progress[key]).map(([key,title]) => `${title} · ${progress[key]}`);
  return `<section class="ratings-progress">
    <strong>${progress.ready < 50 ? 'До 50 осталось ' + (50-progress.ready) : 'Порог достигнут. Проверьте фид перед отправкой'}</strong>
    <progress aria-label="Товарные отзывы с текстом" max="50" value="${Math.min(progress.ready,50)}"></progress>
    <div>Опубликованные отзывы с текстом о купленных товарах</div>
    ${exclusions.length ? `<div class="admin-muted">${exclusions.join(' · ')}</div>` : ''}
    <div class="admin-muted">Отзывы о магазине считаются отдельно. Данные в Google не отправлены.</div>
  </section>`;
}

function renderOrders(orders, externalSales, reviews, storeReviews, journalFeedback, progress) {
  const real = orders.filter(order => !order.is_test);
  const tests = orders.filter(order => order.is_test);
  const stripeReceived = real.filter(order => order.payment_status === 'paid')
    .reduce((sum, order) => sum + Number(order.total_cents || 0), 0);
  const externalReceived = externalSales.filter(sale => sale.paymentStatus === 'paid')
    .reduce((sum, sale) => sum + Number(sale.grossCents || 0), 0);
  $('admin-content').innerHTML = `<section class="admin-section-head"><div><h2>Продажи и оплаты</h2><p class="admin-muted">Заказы сайта и продажи вне сайта показаны отдельно</p></div></section>
    <section class="admin-card"><h2>Получено по показанным продажам</h2><div class="audit-overview overview-grid">
      <div><strong>${euros(stripeReceived)}</strong><span>Сайт · Stripe</span></div>
      <div><strong>${euros(externalReceived)}</strong><span>Вне сайта · другие способы</span></div>
    </div></section>
    <section class="admin-section-head"><div><h2>Продажи вне сайта</h2><p class="admin-muted">Откройте продажу для просмотра или изменения</p></div></section>
    ${externalSales.length ? externalSales.map(item => saleSummary(item,true)).join('') : '<p class="admin-card">Продаж вне сайта пока нет</p>'}
    <section class="admin-section-head"><div><h2>Заказы сайта · Stripe</h2><p class="admin-muted">Оплаченные и ожидающие обработки заказы магазина</p></div></section>
    ${real.length ? real.map(item => saleSummary(item,false)).join('') : '<p class="admin-card">Заказов покупателей пока нет</p>'}
    <details class="admin-card" id="reviews" ${location.hash === '#reviews' ? 'open' : ''}><summary>Отзывы · На проверке ${[...reviews,...storeReviews].filter(r=>r.status==='pending').length}${progress ? ` · Google Product Ratings · ${progress.ready}/50` : ''}</summary>${productRatingsSummary(progress)}${reviewList(storeReviews, 'store')}${reviewList(reviews, 'product')}</details>
    ${journalFeedback ? `<details class="admin-card"><summary>Обратная связь по журналу</summary>
      ${journalFeedback.articles.length ? `<ul>${journalFeedback.articles.map(item =>
        `<li><strong>${escape(item.article_id)}</strong> · Помогла разобраться: ${item.yes} из ${item.total}</li>`).join('')}</ul>`
        : '<p class="admin-muted">Голосов пока нет</p>'}
      ${journalFeedback.comments.length ? `<ul>${journalFeedback.comments.map(item =>
        `<li><strong>${escape(item.article_id)} · ${escape(item.language.toUpperCase())}</strong> · ${escape(item.note)}</li>`).join('')}</ul>`
        : '<p class="admin-muted">Текстовые ответы появятся здесь</p>'}</details>` : ''}

    ${tests.length ? `<details class="admin-card admin-test-history" ${showTestOrders ? 'open' : ''}><summary>История тестовых заказов · ${tests.length}${disclosureIcon}</summary>
      <p class="admin-muted">Тестовые заказы не входят в выручку и потребность в закупке</p>${tests.map(orderCard).join('')}</details>` : ''}`;
}
function renderRecurringOrders(orders) {
  const date = value => new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Madrid',
    day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${String(value).slice(0,10)}T12:00:00`));
  $('admin-content').innerHTML = `<section class="admin-section-head"><div><h2>Регулярные заказы</h2><p class="admin-muted">Планы, которым скоро нужна ручная проверка. До согласования не создавайте новый платёж</p></div></section>
    ${orders.length ? orders.map(order => `<article class="admin-card"><div class="admin-variant-top"><div><h2>${escape(order.customerName || 'Покупатель')}</h2><p>${escape(order.email)} · ${escape(order.phone || '')}</p></div><strong>${escape(date(order.nextReviewOn))}</strong></div>
      <ul class="admin-items">${(order.items || []).map(item => `<li>${escape(item.name)}${item.label ? ` · ${escape(item.label)}` : ''} × ${Number(item.qty) || 1}</li>`).join('')}</ul>
      <p class="admin-muted">${order.isTest ? 'Тестовый платёж · ' : ''}Каждые ${Number(order.cadenceWeeks)} недели · Адрес: ${escape([order.deliveryAddress?.street,order.deliveryAddress?.building,order.deliveryAddress?.postcode,order.deliveryAddress?.city].filter(Boolean).join(', '))}</p>
      <p class="admin-muted">Проверьте доступность, текущую цену и доставку, затем свяжитесь с покупателем. Оплата только после его согласия</p>
      <button type="button" data-recurring-reviewed="${escape(order.id)}">Проверка проведена</button></article>`).join('') : '<p class="admin-card">Планов для проверки пока нет</p>'}`;
}
const cartStageLabel = { cart: 'Просмотр сайта · открытие корзины не подтверждено',
  cart_opened: 'Открыл корзину', checkout: 'Контакты и доставка',
  review: 'Проверка заказа', payment: 'Переход к оплате' };
const cartTime = value => new Date(value).toLocaleString('ru-RU', {
  timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit' });
function observedCartCard(cart) {
  const items = Array.isArray(cart.items) ? cart.items : [];
  const purchasedItems = Array.isArray(cart.purchased_items) ? cart.purchased_items : [];
  const idle = Date.now() - new Date(cart.updated_at).getTime() > 30 * 60 * 1000;
  const status = cart.has_paid_order
    ? items.length ? 'Есть оплаченный заказ, в корзине остались товары' : 'Заказ оплачен'
    : items.length ? idle ? 'Оформление не завершено, нет действий более 30 минут'
      : 'Корзина в процессе' : cart.had_items ? 'Корзина очищена' : 'Товары не добавляли';
  return `<article class="admin-card observed-cart" data-observed-cart="${escape(cart.id)}">
    <div class="admin-variant-top"><div><h2>Сеанс ${escape(cart.id.slice(0, 8))}</h2>
      <p class="admin-muted">${escape(status)}</p></div>
      <strong>${escape(cartTime(cart.updated_at))}</strong></div>
    <div class="admin-grid">${cart.has_paid_order ? `<div><strong>Результат</strong>Оплачен</div>` : `<div><strong>Последнее действие</strong>${escape(cartStageLabel[cart.current_stage] || cart.current_stage)}</div>
      <div><strong>Самый поздний этап</strong>${escape(cartStageLabel[cart.furthest_stage] || cart.furthest_stage)}</div>`}
      <div><strong>Первое наблюдение</strong>${escape(cartTime(cart.created_at))}</div>
      ${cart.order_number ? `<div><strong>Заказ</strong>${escape(cart.order_number)}</div>` : ''}</div>
    ${cart.has_paid_order ? `<h3>Купили</h3><ul class="admin-items">${purchasedItems.map(item => `<li>${escape(item.name)}${item.variant_label ? ` · ${escape(item.variant_label)}` : ''} · ${Number(item.quantity)} шт</li>`).join('') || '<li>Позиции заказа не найдены</li>'}</ul>` : ''}
    ${items.length || !cart.has_paid_order ? `<h3>${cart.has_paid_order ? 'Корзина сейчас' : 'Товары в корзине'}</h3><ul class="admin-items">${items.length ? items.map(item => `<li>${escape(item.name)}${item.label ? ` · ${escape(item.label)}` : ''} · ${Number(item.qty)} шт${item.unresolved ? ' · SKU не найден в каталоге' : ''}</li>`).join('') : '<li>Товаров нет</li>'}</ul>` : ''}
    <button type="button" data-cart-history="${escape(cart.id)}" aria-expanded="false">История изменений</button>
    <div class="observed-cart-history" hidden></div></article>`;
}
function renderObservedCarts(carts) {
  const active = carts.filter(cart => !cart.has_paid_order);
  const paid = carts.filter(cart => cart.has_paid_order);
  $('admin-content').innerHTML = `<section class="observed-carts-head"><h2>Действия до покупки</h2>
    <button type="button" data-carts-refresh>Обновить</button></section>
    <p class="admin-muted">Показаны последние 100 сеансов с согласием на аналитику. Старые записи с этапом «Просмотр сайта» не подтверждают открытие корзины. История показывает только добавление товаров и этапы оформления. До заказа имя и контакты не собираются. Данные хранятся 30 дней</p>
    ${active.length ? active.map(observedCartCard).join('') : '<p class="admin-card">Действий до покупки сейчас нет</p>'}
    ${paid.length ? `<details class="admin-card admin-paid-carts"><summary>Оплаченные корзины · ${paid.length}${disclosureIcon}</summary>${paid.map(observedCartCard).join('')}</details>` : ''}`;
}
function renderCartEvents(events) {
  return events.length ? `<ol class="admin-items">${events.map(event => {
    const changes = Array.isArray(event.changes) ? event.changes : [];
    const summary = changes.length ? changes.map(item =>
      `${item.delta > 0 ? 'Добавлено' : 'Убрано'} ${Math.abs(item.delta)} шт: ${escape(item.name)}${item.label ? ` · ${escape(item.label)}` : ''}`).join('<br>')
      : `Этап: ${escape(cartStageLabel[event.stage] || event.stage)}`;
    return `<li><time>${escape(cartTime(event.created_at))}</time><br>${summary}</li>`;
  }).join('')}</ol>` : '<p class="admin-muted">Изменений пока нет</p>';
}
function variantCard(variant) {
  const price = variant.price_override_cents ?? variant.source_price_cents;
  const verified = variant.verified_purchase_cost;
  const position = Number(variant.stock_position || 0);
  const activePaid = Number(variant.active_paid_quantity || 0);
  return `<article class="admin-card stock-card"><div class="admin-variant-top"><div><h2>${escape(variant.name)}</h2>
    <span class="admin-muted">${escape(variant.label)} · ${escape(variant.variant_id)}</span></div>
    <span>${price ? euros(price) : 'Без цены'}</span></div>
    <p class="admin-muted">${verified?.invoice_total_cents != null
      ? `По фактуре ${euros(verified.invoice_total_cents)} · после распределения бонуса `
      : 'Фактическая стоимость партии: ' } ${verified ? `${euros(verified.total_cost_cents)} за ${verified.quantity} шт · ${escape(verified.document_ref)}` : 'Не связана с SKU'}${verified?.nominal_cost_cents === 1 ? ' · бонус: условная закупочная цена 0,01 €' : ''}</p>
    <div class="stock-balance"><strong class="${position < 0 ? 'stock-shortage' : ''}">${position < 0 ? `Купить для заказов: ${-position} шт` : `Можно продать со склада: ${position} шт`}</strong>
      <span>Физически есть: ${variant.stock_quantity ?? 0} шт · Оплачено, ещё не выдано: ${activePaid} шт</span></div>
    <div class="stock-balance" aria-label="Доступность по каналам">
      <span>Доставка: ${variant.delivery_available ? 'Доступна' : 'Недоступна'}</span>
      <span>Google Merchant: ${variant.merchant_availability === 'in_stock' ? 'Допущен · in_stock' : variant.merchant_approved ? 'Не передаём: недоступен для доставки' : 'Нет ручного допуска'}</span>
      <span>Самовывоз: ${variant.pickup_available ? 'Есть свободный физический остаток' : 'Недоступен'}</span></div>
    <details data-stock-id="${escape(variant.variant_id)}"><summary>Поступление и история склада</summary><div class="stock-content">Загружаю</div></details>
    <details class="stock-settings"><summary>Настройки SKU · для агентов</summary><form data-variant-id="${escape(variant.variant_id)}"><label>Цена продажи, €<input type="number" name="priceEuros" min="0.01" step="0.01" value="${variant.price_override_cents === null || variant.price_override_cents === undefined ? '' : (variant.price_override_cents / 100).toFixed(2)}" placeholder="Исходная: ${variant.source_price_cents === null || variant.source_price_cents === undefined ? '-' : (variant.source_price_cents / 100).toFixed(2)}"></label>
    <label>Закупочная цена, €<input type="number" name="purchasePriceEuros" min="0" step="0.01" value="${variant.purchase_price_cents === null || variant.purchase_price_cents === undefined ? '' : (variant.purchase_price_cents / 100).toFixed(2)}"></label>
    <label>Способ учёта<select name="availability">${['source_on_demand','on_hand',...(['unavailable','pending'].includes(variant.availability) ? [variant.availability] : [])].map(mode =>
      `<option value="${mode}" ${mode === variant.availability ? 'selected' : ''}>${({source_on_demand:'Закупаем после заказа',on_hand:'Учитываем на своём складе',unavailable:'Без складского учёта',pending:'Учёт не настроен'})[mode]}</option>`).join('')}</select></label>
    <label>Фактически на складе<input type="number" name="stockQuantity" min="0" value="${variant.stock_quantity ?? ''}"></label>
    <label>Порог закупки, шт<input type="number" name="reorderPoint" min="0" max="99998" required value="${variant.reorder_point ?? 2}"></label>
    <label>Целевой запас, шт<input type="number" name="targetStock" min="1" max="99999" required value="${variant.target_stock ?? 6}"></label>
    <label>IVA товара, %<input type="number" name="taxRatePercent" min="0" max="100" step="0.01" value="${variant.tax_rate_bps === null || variant.tax_rate_bps === undefined ? '' : variant.tax_rate_bps / 100}" placeholder="После проверки"></label>
    <label>Причина изменения остатка<input name="stockNote" maxlength="300" class="wide-input" placeholder="Например, инвентаризация"></label>
    <label><input type="checkbox" name="priceConfirmed" ${variant.price_confirmed ? 'checked' : ''}> Цена подтверждена</label>
    <button>Сохранить настройки</button></form></details></article>`;
}
const productGroup = product => product.category === 'Корм'
  ? product.food_type === 'dry' ? 'Сухой корм' : product.food_type === 'wet' ? 'Влажный корм' : 'Корм'
  : product.category;
const productPetLabel = pet => pet === 'cat' ? 'Кошки' : pet === 'dog' ? 'Собаки' : 'Кошки и собаки';
const productImage = product => product.image_path || product.variants.find(variant => variant.imagePath)?.imagePath || '';
const productMedia = product => productImage(product)
  ? `<img src="${escape(productImage(product))}" alt="" loading="lazy">`
  : '<span class="product-no-image">Фото не добавлено</span>';
const catalogBrandCount = () => new Set(productRows.map(item => item.brand).filter(Boolean)).size;
const unbrandedProducts = () => productRows.filter(item => !item.brand);
const catalogSkuCount = () => productRows.reduce((sum, item) => sum + item.variants.length, 0);
function productCard(product) {
  return `<article class="catalog-tile">
    <button type="button" class="catalog-tile-open" data-product-open="${escape(product.id)}" aria-label="Открыть ${escape(product.name)}">
      <span class="catalog-tile-media">${productMedia(product)}</span>
      <span class="catalog-tile-body"><span class="catalog-tile-brand">${escape(product.brand || 'Бренд не указан')} · ${escape(productPetLabel(product.pet))}</span>
        <strong>${escape(product.name)}</strong><span class="catalog-tile-meta">${escape(productGroup(product))} · ${product.variants.length} SKU</span>
        <span class="catalog-tile-state ${product.brand ? '' : 'needs-brand'}">${product.brand ? product.active ? 'На сайте' : 'Скрыт' : 'Указать бренд'}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span></span>
    </button></article>`;
}
function renderProductDetail() {
  const product = productRows.find(item => item.id === openedProductId);
  if (!product) { openedProductId = ''; renderProducts(); return; }
  const variants = product.variants.map(variant => {
    const live = variantRows.find(item => item.variant_id === variant.id) || {
      source_price_cents: variant.sourcePriceCents,
      price_override_cents: variant.priceOverrideCents,
      price_confirmed: variant.priceConfirmed,
      stock_quantity: variant.stockQuantity,
      availability: variant.availability
    };
    const sale = live?.price_override_cents ?? live?.source_price_cents;
    const confirmed = live?.price_accepted === true;
    const percent = live.offer_percent || 0;
    const offer = confirmed && percent ? Math.max(1, Math.round(sale * (100 - percent) / 100)) : null;
    const saleInput = confirmed && sale ? (sale / 100).toFixed(2) :
      live?.price_override_cents ? (live.price_override_cents / 100).toFixed(2) : '';
    const stock = live?.stock_quantity === null || live?.stock_quantity === undefined
      ? 'Остаток не указан' : `На складе ${live.stock_quantity}`;
    return `<details class="catalog-sku" data-catalog-sku="${escape(variant.id)}"><summary><span><strong>${escape(variant.label)}</strong><small>${escape(variant.id)}</small></span>
      <span>${offer ? `<del>${euros(sale)}</del> ${euros(offer)} (-${percent}%)` : sale ? euros(sale) : 'Цена не указана'}<small>${confirmed ? 'Цена для продажи установлена' : 'Цена уточняется'}</small></span>
      <span>${stock}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="catalog-sku-body"><div class="catalog-sku-facts"><span>Доступность: ${escape(({on_hand:'На складе',source_on_demand:'Под заказ',pending:'Уточняется',unavailable:'Недоступен'})[live?.availability] || 'Не указана')}</span>
        <span>${stock}</span>${live?.source_price_cents ? `<span>Исходный ориентир: ${euros(live.source_price_cents)}</span>` : ''}</div>
        ${live ? `<form data-sale-price="${escape(variant.id)}" class="catalog-price-form" data-price-base="${confirmed ? sale : ''}">
          <label>Цена продажи, €<input type="number" name="priceEuros" min="0.01" step="0.01" required value="${saleInput}" placeholder="Введите цену"></label>
          <button type="submit" class="catalog-price-save">Сохранить цену</button>
          <small class="catalog-price-note">Сохранение меняет обычную цену. Процент акции сохраняется.</small></form>
          <form class="catalog-price-form sku-offer" data-offer="${escape(variant.id)}" data-base="${sale || 0}" data-percent="${percent}">
            <strong>${percent ? `Акция -${percent}%` : 'Акция'}</strong>
            <label>Свой процент<input type="number" min="1" max="99" required name="customPercent" ${confirmed ? '' : 'disabled'}></label>
            <button type="submit" ${confirmed ? '' : 'disabled'}>Применить</button>
            <div class="catalog-price-discounts">${[7,10,15].map(value =>
              `<button type="submit" formnovalidate value="${value}" ${confirmed ? '' : 'disabled'} aria-pressed="${value===percent}">-${value}%</button>`).join('')}</div>
            ${percent ? '<button type="submit" formnovalidate value="0">Убрать скидку</button>' : ''}
            <small class="catalog-price-note">Кнопки применяют скидку сразу от сохранённой обычной цены. Акция действует до снятия.</small>
          </form>` : '<p>Данные цены пока не загружены</p>'}
        <details class="catalog-product-offers" data-product-offers-id="${escape(variant.id)}"><summary>Закупочные предложения для этого SKU <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="offer-content">Загружаю</div></details></div></details>`;
  }).join('');
  $('admin-content').innerHTML = `<section class="product-workspace product-detail">
    <nav class="catalog-breadcrumb" aria-label="Путь в каталоге"><button type="button" data-product-back>Продукция</button><span>/</span>
      <button type="button" data-product-brand="${escape(product.brand || '__unbranded__')}">${escape(product.brand || 'Бренд не указан')}</button><span>/</span>
      <button type="button" data-product-category="${escape(productGroup(product))}">${escape(productGroup(product))}</button><span>/</span><span>${escape(product.name)}</span></nav>
    <div class="product-detail-head"><div class="product-detail-media">${productMedia(product)}</div><div><span class="catalog-eyebrow">${escape(productPetLabel(product.pet))} · ${escape(productGroup(product))}</span>
      <h2>${escape(product.name)}</h2><p>${escape(product.brand || 'Бренд не указан')} · ${product.variants.length} SKU · ${product.active ? 'На сайте' : 'Скрыт'}</p></div></div>
    <section class="product-detail-section product-editor"><h3>Публикация и описание</h3>
      <form data-product-content="${escape(product.id)}" class="catalog-content-form">
        <label>Название товара<input name="name" required maxlength="160" value="${escape(product.name)}"></label>
        <label>Описание<textarea name="description" maxlength="3000" rows="4">${escape(product.description || '')}</textarea></label>
        <div class="catalog-content-actions"><label class="catalog-publish"><input type="checkbox" name="active" ${product.active ? 'checked' : ''}> Показывать на сайте</label>
          <button type="submit">Сохранить изменения</button></div></form></section>
    <section class="product-detail-section"><h3>Варианты и цены</h3><p>Откройте вариант, чтобы изменить цену продажи или посмотреть предложения по нему</p>
      <div class="catalog-sku-list">${variants}</div></section></section>`;
}
function renderProductList() {
  const target = $('catalog-product-list');
  if (!target) return;
  const needle = productSearch.trim().toLocaleLowerCase('ru');
  if (catalogView === 'sale-status') {
    const matching = variantRows.filter(item =>
      (productBrand === 'all' || item.brand === productBrand) &&
      (saleStatusFilter === 'all' || item.sale_status === saleStatusFilter) &&
      (!needle || `${item.name} ${item.brand} ${item.category} ${item.label} ${item.variant_id}`.toLocaleLowerCase('ru').includes(needle)));
    const labels = { available:'Доступно к заказу', preorder:'Под заказ', unavailable:'Недоступно' };
    const counts = Object.fromEntries(Object.keys(labels).map(status =>
      [status, variantRows.filter(item => item.sale_status === status).length]));
    target.className = 'catalog-sale-workspace';
    target.innerHTML = `<div class="catalog-sale-summary">${Object.entries(labels).map(([status,label]) =>
      `<span><strong>${counts[status]}</strong> ${label}</span>`).join('')}</div>
      <div class="catalog-sale-controls"><label>Статус<select id="catalog-sale-filter"><option value="all">Все статусы</option>${Object.entries(labels).map(([status,label]) =>
      `<option value="${status}" ${saleStatusFilter === status ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      <label>Бренд<select id="catalog-sale-brand"><option value="all">Все бренды</option>${[...new Set(variantRows.map(item => item.brand).filter(Boolean))].sort((a,b) => a.localeCompare(b,'ru')).map(brand =>
      `<option value="${escape(brand)}" ${productBrand === brand ? 'selected' : ''}>${escape(brand)}</option>`).join('')}</select></label>
      <label>Изменить ${productBrand === 'all' ? 'все SKU' : `бренд ${escape(productBrand)}`}<select id="catalog-sale-bulk"><option value="">Выберите статус</option>${Object.entries(labels).map(([status,label]) =>
      `<option value="${status}">${label}</option>`).join('')}</select></label><button type="button" data-sale-bulk>Применить к ${productBrand === 'all' ? 'всему каталогу' : 'бренду'}</button></div>
      <div class="catalog-sale-table-wrap"><table class="catalog-sale-table"><thead><tr><th>Товар и SKU</th><th>Бренд</th><th>Категория</th><th>Цена продажи</th><th>Статус продажи</th></tr></thead><tbody>${matching.slice(0,productVisibleCount).map(item =>
      `<tr><td><strong>${escape(item.name)}</strong><small>${escape(item.label)} · ${escape(item.variant_id)}</small></td><td>${escape(item.brand || 'Без бренда')}</td><td>${escape(item.category || '')}</td><td>${item.price_accepted && item.sale_price_cents ? (item.offer_percent
        ? `<del>${euros(item.sale_price_cents)}</del> <strong>${euros(Math.max(1,Math.round(item.sale_price_cents*(100-item.offer_percent)/100)))}</strong> (-${item.offer_percent}%)`
        : euros(item.sale_price_cents)) : 'Цена уточняется'}</td><td><select class="catalog-sale-select" ${item.storefront_hidden ? 'disabled' : ''} data-sale-variant="${escape(item.variant_id)}" aria-label="Статус продажи ${escape(item.name)} ${escape(item.label)}">${Object.entries(labels).map(([status,label]) =>
      `<option value="${status}" ${item.sale_status === status ? 'selected' : ''}>${label}</option>`).join('')}</select>
      ${item.sale_status === 'unavailable' ? `<small>${escape(item.sale_reason || (!item.price_accepted ? 'Цена не подтверждена' : /^(Advance|Hill[’']s)$/i.test(item.brand) ? 'Фасовка вне списка открытых продаж' : 'Отключено ранее, причина не указана'))}</small>` :
        !item.orderable ? `<small>${item.price_accepted ? 'Лимит исчерпан' : 'Цена не подтверждена'}</small>` : ''}
      </td></tr>`).join('')}</tbody></table></div>`;
    $('catalog-product-count').textContent = `Показано ${Math.min(matching.length, productVisibleCount)} из ${matching.length} SKU`;
    $('catalog-product-more').hidden = matching.length <= productVisibleCount;
    $('catalog-product-all').hidden = matching.length <= productVisibleCount;
    return;
  }
  if (catalogView === 'brands') {
    const unbranded = unbrandedProducts();
    const brands = [...brandDirectoryRows(), ...(unbranded.length ? [{name:'Бренд не указан',key:'__unbranded__',products:unbranded.length,
      skus:unbranded.reduce((total,item) => total + item.variants.length,0)}] : [])]
      .filter(item => item.name.toLocaleLowerCase('ru').includes(needle));
    target.className = 'catalog-brand-grid';
    target.innerHTML = brands.map(row => `<button type="button" class="catalog-brand-tile" data-catalog-brand-open="${escape(row.key === '__unbranded__' ? row.key : row.name)}">
      <strong>${escape(row.name)}</strong><span>${row.products ? `${row.products} ${countNoun(row.products,'товар','товара','товаров')} · ${row.skus} SKU` : 'Товаров на сайте пока нет'}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`).join('') || '<p>Бренды не найдены</p>';
    $('catalog-product-count').textContent = `${brands.length} брендов`;
    $('catalog-product-more').hidden = true;
    $('catalog-product-all').hidden = true;
    return;
  }
  const matching = productRows.filter(item => (!needle || `${item.name} ${item.brand} ${item.category} ${item.id} ${item.variants.map(v => `${v.label} ${v.id}`).join(' ')}`.toLocaleLowerCase('ru').includes(needle)) &&
    (productCategory === 'all' || productGroup(item) === productCategory || productCategory === 'Корм' && item.category === 'Корм') &&
    (productBrand === 'all' || item.brand === productBrand || productBrand === '__unbranded__' && !item.brand) &&
    (productPet === 'all' || item.pet === productPet || item.pet === 'both'));
  target.className = 'catalog-product-grid';
  target.innerHTML = matching.slice(0, productVisibleCount).map(productCard).join('') || '<p>Товары не найдены</p>';
  $('catalog-product-count').textContent = `Показано ${Math.min(matching.length, productVisibleCount)} из ${matching.length}`;
  $('catalog-product-more').hidden = matching.length <= productVisibleCount;
  $('catalog-product-all').hidden = matching.length <= productVisibleCount;
}
function renderProducts() {
  if (openedProductId) { renderProductDetail(); return; }
  const categories = [...new Set([...productRows.map(productGroup), ...(productRows.some(item => item.category === 'Корм') ? ['Корм'] : [])])].sort((a,b) => a.localeCompare(b,'ru'));
  const brands = [...new Set(productRows.map(item => item.brand).filter(Boolean))].sort((a,b) => a.localeCompare(b,'ru'));
  $('admin-content').innerHTML = `<section class="product-workspace"><nav class="catalog-breadcrumb" aria-label="Путь в каталоге">Продукция${productBrand !== 'all' ? ` <span>/</span> ${escape(productBrand === '__unbranded__' ? 'Бренд не указан' : productBrand)}` : ''}</nav>
    <div class="catalog-heading"><div><h2>Продукция</h2><p>${productRows.length} товаров · ${catalogBrandCount()} брендов с товарами · ${catalogSkuCount()} SKU${unbrandedProducts().length ? ` · ${unbrandedProducts().length} без бренда` : ''}</p></div>
      <button type="button" class="catalog-sourcing-link" data-go-tab="brands">Прайсы и связи SKU</button></div>
    <div class="catalog-view-switch" role="group" aria-label="Вид каталога"><button type="button" data-catalog-view="products" aria-pressed="${catalogView === 'products'}">Товары</button>
      <button type="button" data-catalog-view="brands" aria-pressed="${catalogView === 'brands'}">Бренды</button>
      <button type="button" data-catalog-view="sale-status" aria-pressed="${catalogView === 'sale-status'}">Статусы SKU</button></div>
    <div class="catalog-filters"><label>Поиск<input id="catalog-product-search" type="search" value="${escape(productSearch)}" placeholder="Название, бренд или артикул"></label>
      ${catalogView === 'products' ? `<label>Категория<select id="catalog-category"><option value="all">Все категории</option>${categories.map(item => `<option value="${escape(item)}" ${item === productCategory ? 'selected' : ''}>${escape(item)}</option>`).join('')}</select></label>
      <label>Бренд<select id="catalog-brand"><option value="all">Все бренды</option>${brands.map(item => `<option value="${escape(item)}" ${item === productBrand ? 'selected' : ''}>${escape(item)}</option>`).join('')}${unbrandedProducts().length ? `<option value="__unbranded__" ${productBrand === '__unbranded__' ? 'selected' : ''}>Бренд не указан</option>` : ''}</select></label>
      <label>Питомец<select id="catalog-pet"><option value="all">Кошки и собаки</option><option value="cat" ${productPet === 'cat' ? 'selected' : ''}>Кошки</option><option value="dog" ${productPet === 'dog' ? 'selected' : ''}>Собаки</option><option value="both" ${productPet === 'both' ? 'selected' : ''}>Для обоих</option></select></label>` : ''}</div>
    ${catalogView === 'products' ? `<div class="catalog-category-tabs" role="group" aria-label="Категории товаров"><button type="button" data-catalog-category="all" aria-pressed="${productCategory === 'all'}">Все товары</button>${categories.map(item => `<button type="button" data-catalog-category="${escape(item)}" aria-pressed="${productCategory === item}">${escape(item)}</button>`).join('')}</div>` : ''}
    <div class="catalog-result-head"><span id="catalog-product-count"></span>${productBrand !== 'all' && productBrand !== '__unbranded__' && catalogView === 'products' ? `<button type="button" data-product-price-list="${escape(productBrand)}">Открыть прайс бренда</button>` : ''}</div>
    <div id="catalog-product-list"></div><div class="catalog-load-actions"><button type="button" id="catalog-product-more">Показать ещё 40</button><button type="button" id="catalog-product-all">Показать все</button></div></section>`;
  renderProductList();
}
function renderVariantList() {
  const target = $('admin-variant-list');
  if (!target) return;
  const needle = variantSearch.toLocaleLowerCase('ru');
  const matching = variantRows.filter(item => {
    if (!`${item.name} ${item.brand} ${item.label} ${item.variant_id}`.toLocaleLowerCase('ru').includes(needle)) return false;
    return stockView === 'all' || stockView === 'shortage' && item.stock_position < 0 ||
      stockView === 'on_hand' && (item.stock_quantity ?? 0) > 0;
  });
  target.innerHTML = matching.slice(0, 40).map(variantCard).join('') || '<p>SKU не найдены</p>';
  $('admin-variant-count').textContent = `Найдено: ${matching.length}${matching.length > 40 ? ' · показаны первые 40' : ''}`;
}
function renderVariants() {
  const physicallyListed = variantRows.filter(item => (item.stock_quantity ?? 0) > 0).length;
  const shortages = variantRows.filter(item => item.stock_position < 0).length;
  $('admin-content').innerHTML = `<section class="admin-card"><h2>Склад</h2><p class="admin-muted">Физически есть - сколько единиц у нас сейчас. Можно продать со склада - остаток после уже оплаченных заказов. Товар без остатка остаётся доступным к заказу, если его продажа разрешена</p>
    <div class="stock-filters" role="group" aria-label="Показать товары"><button type="button" data-stock-view="on_hand" aria-pressed="${stockView === 'on_hand'}">Физически есть · ${physicallyListed}</button><button type="button" data-stock-view="shortage" aria-pressed="${stockView === 'shortage'}">Купить для заказов · ${shortages}</button><button type="button" data-stock-view="all" aria-pressed="${stockView === 'all'}">Все SKU</button></div></section>
    <details class="admin-card"><summary>Загрузить подтверждённую стоимость партии</summary><p class="admin-muted">Суммы с IVA, recargo, доставкой и комиссией записываются отдельно от тарифа. Количество на складе не меняется. Перед записью проверяется точное количество каждого SKU</p><form data-verified-purchase-costs><label>Файл JSON со строками партии<input name="costFile" type="file" accept="application/json,.json"></label><label>Или вставьте JSON<textarea name="items" rows="5" placeholder='[{"variantId":"...","documentRef":"...","quantity":1,"totalCostCents":1000}]'></textarea></label><button type="submit">Сохранить стоимость</button></form></details>
    <div class="audit-toolbar"><label>Найти товар<input id="admin-variant-search" value="${escape(variantSearch)}" placeholder="Название, бренд или артикул"></label><span id="admin-variant-count"></span></div><div id="admin-variant-list"></div>`;
  renderVariantList();
}
const shortDate = value => value ? new Date(value).toLocaleDateString('ru-RU') : 'Нет';
const fulfillmentText = status => ({received:'Ожидает сборки',packing:'Собираем',delivering:'В пути',
  delivered:'Передано',handed_over:'Передано',paid_pending_delivery:'Ожидает передачи'})[status] || 'Уточнить выдачу';
function memoForm(path, {memo = '', revision = 0}) {
  return `<form class="customer-memo" data-memo="${escape(path)}" data-revision="${revision}">
    <label>Заметка о клиенте<textarea name="memo" rows="3" maxlength="2000"
      placeholder="Питомцы, предпочтения, договорённости">${escape(memo)}</textarea></label>
    <div><button type="submit">Сохранить заметку</button> <small role="status">Видно только владельцу</small></div>
  </form>`;
}
function saleMemo(kind, id) {
  return id ? `<details data-sale-memo="${kind}/${escape(id)}"><summary>Заметка о клиенте</summary>
    <div>Загружаю заметку</div></details>` : '';
}
function customerCard(customer) {
  const hasSale = Boolean(customer.last_order_at);
  const paid = customer.payment_status === 'paid';
  const date = hasSale ? new Date(customer.last_order_at).toLocaleDateString('ru-RU',{timeZone:'Europe/Madrid'}) : 'Без покупок';
  const methods = [customer.has_password && 'Почта', customer.google_linked && 'Google'].filter(Boolean).join(' + ') || 'Не указан';
  return `<article class="admin-card customer-card"><details ${customer.external ? '' : `data-customer-id="${escape(customer.id)}"`}><summary>
    <div><strong>${escape(customer.name || customer.email || 'Покупатель не указан')}</strong><small>${customer.external ? 'Вне сайта · ' + escape(customer.reference) : escape(customer.email)}</small></div>
    <div><strong>${date}</strong><small>${customer.external ? customer.date_basis === 'confirmation' ? 'Дата сообщения' : 'Продажа' : 'Последняя покупка'}</small></div>
    <div><strong>${customer.last_amount == null ? '—' : euros(customer.last_amount)}</strong><small>${hasSale ? paid ? 'Оплачено' : 'Ждём оплату' : ''}</small></div>
    <div><strong>${hasSale ? fulfillmentText(customer.status) : 'Аккаунт'}</strong></div>
    ${disclosureIcon}</summary>
    ${memoForm((customer.external ? 'external/' : 'account/') + customer.id, customer)}
    ${customer.external ? '<p class="admin-muted">Отдельная продажа без связи с аккаунтом. Состав и история доступны в разделе «Продажи».</p>' :
    `<p class="admin-muted">${escape(customer.contact_phone || '')} · Заказов ${customer.order_count} · Оплачено ${euros(customer.paid_total_cents)} · Питомцев ${customer.pet_count} · Вход ${escape(methods)} · Email ${customer.email_verified_at ? 'подтверждён' : 'не подтверждён'} · Аккаунт с ${escape(shortDate(customer.created_at))}</p>
    <div class="customer-detail" aria-live="polite"></div>`}</details></article>`;
}
async function loadCustomers() {
  const serial = ++customerLoadSerial;
  if (!$('customer-list')) $('admin-content').innerHTML = `<div class="audit-toolbar customer-toolbar">
    <label>Найти покупателя<input id="customer-search" value="${escape(customerSearch)}" placeholder="Имя, email, телефон, заметка или номер продажи" autocomplete="off"></label>
    <span id="customer-count"></span></div><div id="customer-list"></div><div id="customer-pages" class="customer-pages"></div>`;
  $('customer-count').textContent = 'Загружаю';
  const params = new URLSearchParams({ q: customerSearch, page: String(customerPage) });
  const data = await api(`/api/admin/customers?${params}`);
  if (serial !== customerLoadSerial || tab !== 'customers') return;
  $('customer-list').innerHTML = data.customers.length ? data.customers.map(customerCard).join('')
    : '<p class="admin-muted">Покупатели не найдены</p>';
  $('customer-count').textContent = `Показано: ${data.customers.length}`;
  $('customer-pages').innerHTML = `<button type="button" data-customer-page="${customerPage - 1}" ${customerPage === 0 ? 'disabled' : ''}>Назад</button>
    <span>Страница ${customerPage + 1}</span>
    <button type="button" data-customer-page="${customerPage + 1}" ${data.hasMore ? '' : 'disabled'}>Дальше</button>`;
  message('Сначала свежие покупки. Продажи вне сайта показаны отдельно от аккаунтов');
}
async function loadCustomerDetail(details) {
  const host = details.querySelector('.customer-detail');
  if (!host || host.dataset.loaded) return;
  host.textContent = 'Загружаю историю';
  try {
    const data = await api(`/api/admin/customers/${encodeURIComponent(details.dataset.customerId)}`);
    if (!details.isConnected) return;
    host.innerHTML = `<div class="customer-detail-grid"><section><h3>Питомцы</h3>
      ${data.pets.length ? `<ul>${data.pets.map(pet => `<li>${escape(pet.name)} · ${pet.species === 'dog' ? pet.sex === 'male' ? 'пёс' : pet.sex === 'female' ? 'собака' : 'собака, пол не указан' : pet.sex === 'male' ? 'кот' : pet.sex === 'female' ? 'кошка' : 'кот или кошка, пол не указан'}</li>`).join('')}</ul>` : '<p>Питомцы не добавлены</p>'}</section>
      <section><h3>Заказы аккаунта</h3>${data.orders.length ? `<ul>${data.orders.map(order => `<li><strong>${escape(order.number)}</strong> · ${escape(shortDate(order.created_at))} · ${euros(order.total_cents)}
        <small>${escape(({received:'Получен',packing:'Собираем',delivering:'Везём',delivered:'Доставлен',cancelled:'Отменён'})[order.status] || order.status)} · ${escape(order.payment_status === 'paid' ? 'Оплачен' : order.payment_status === 'refunded' ? 'Возврат' : 'Не оплачен')}</small></li>`).join('')}</ul>` : '<p>Заказов пока нет</p>'}</section></div>`;
    host.dataset.loaded = 'true';
  } catch (error) { host.textContent = error.message; }
}
function auditRow(row, index) {
  const p = row.passport;
  const issues = Object.values(p.issues);
  const supplier = p.route || p.suppliers.join(', ');
  return `<article class="audit-row passport" data-search="${escape([row.name,row.brand,row.label,row.variant_id,supplier,p.article,p.publication?.gtin,row.document_ref].join(' ').toLowerCase())}" data-pet="${escape(row.pet)}">
    <div class="audit-identity"><strong>${escape(row.name)}</strong><small>${escape(row.label)} · ${escape(row.variant_id)}</small>${row.review_note?.startsWith('Под наблюдением') ? `<small>${escape(row.review_note)}</small>` : ''}</div>
    <div><small>Розница</small><strong>${row.sale_price_cents == null ? 'Нет данных' : euros(row.sale_price_cents)}</strong>${row.price_review ? `<small>${escape(row.price_review)}</small>` : ''}</div>
    <div><small>Источники закупки</small><strong>${escape(supplier || 'Нет данных')}</strong>${p.reference ? `<small>${p.reference.example ? "Пример" : "Закупка"} · ${euros(p.reference.cents)} · ${escape(p.reference.label)}</small>` : ''}<small>${escape(p.checkedAt || '')}</small></div>
    <div><small>${issues.length ? 'Проверить' : 'Проверка полей'}</small><strong class="${issues.length ? 'audit-warning' : 'audit-ready'}">${escape(issues.join(' · ') || 'Пропусков не найдено')}</strong></div>
    <details class="audit-details"><summary>Паспорт товара</summary>
      <div data-passport="${index}"></div>
      <details><summary>Заметка и приоритет</summary>
      <form data-review-id="${escape(row.variant_id)}" class="audit-edit"><label>Приоритет SKU
        <input type="number" name="priority" min="0" max="999" value="${row.display_priority ?? 0}"></label>
        <label>Заметка по SKU<input name="note" maxlength="500" value="${escape(row.review_note || '')}" placeholder="Что нужно проверить"></label>
        <button type="submit">Сохранить ревизию</button></form></details>
      <details data-offers-id="${escape(row.variant_id)}"><summary>Предложения поставщиков</summary><div class="offer-content">Загружаю</div></details>
      <details data-stock-id="${escape(row.variant_id)}"><summary>Приёмка и история остатков</summary><div class="stock-content">Загружаю</div></details>
    </details></article>`;
}
function renderAudit() {
  const options = {all:'Все товары',watch:'Под наблюдением',any:'Есть замечания',price:'Розница',supplier:'Поставщик',cost:'Закупка',
    tax:'IVA и recargo',document:'Документ стоимости',copy:'Переводы',content:'Название и категория',
    image:'Фото',page:'Страница',feed:'Фид',gtin:'GTIN',margin:'Себестоимость выше или равна цене'};
  $('admin-content').innerHTML = `<div class="audit-intro"><h2>Проверка SKU</h2>${auditHistoryUnavailable ? '<p>История проверок недоступна</p>' : ''}
    <p>${auditRows.filter(r => Object.keys(r.passport.issues).length).length} из ${auditRows.length} вариантов требуют внимания. Статусы рассчитаны по данным магазина. Принятие в Google и качество текстов проверяются отдельно.</p></div>
    <div class="audit-toolbar"><label>Поиск<input id="audit-search" type="search" placeholder="Товар, SKU, поставщик, GTIN или документ"></label>
      <label>Показать<select id="audit-filter">${Object.entries(options).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
      <label>Питомец<select id="audit-pet"><option value="all">Кошки и собаки</option><option value="cat">Кошки</option><option value="dog">Собаки</option></select></label></div>
    <p id="audit-visible" class="admin-muted"></p><div class="audit-list">${auditRows.map(auditRow).join('')}</div>`;
  $('audit-search').value = auditFilters.search;
  $('audit-filter').value = auditFilters.filter;
  $('audit-pet').value = auditFilters.pet;
  filterAudit();
}
function filterAudit() {
  const query = $('audit-search')?.value.trim().toLowerCase() || '';
  const filter = $('audit-filter')?.value || 'all';
  const pet = $('audit-pet')?.value || 'all';
  auditFilters = { search: $('audit-search')?.value || '', filter, pet };
  let count = 0;
  document.querySelectorAll('.audit-row').forEach((element, index) => {
    const row = auditRows[index];
    const visible = (!query || element.dataset.search.includes(query)) &&
      (pet === 'all' || row.pet === pet) &&
      (filter === 'all' || (filter === 'watch' ? row.review_note?.startsWith('Под наблюдением') : filter === 'any' ? Object.keys(row.passport.issues).length > 0 : Object.hasOwn(row.passport.issues,filter)));
    element.hidden = !visible;
    if (visible) count++;
  });
  $('audit-visible').textContent = `Показано: ${count}`;
}
const supplierStages = { lead:'Контакт не установлен', contacted:'Запрос отправлен',
  onboarding:'Оформление доступа', catalog:'Каталог или прайс получен',
  ready:'Готов к закупке', paused:'На паузе' };
function supplierFields(supplier = {}) {
  const selected = (name, value) => name === (value || '') ? 'selected' : '';
  return `<label>Название<input name="name" required minlength="2" maxlength="120" value="${escape(supplier.name || '')}"></label>
    <label>Тип канала<select name="kind"><option value="distributor" ${selected('distributor',supplier.kind)}>Дистрибьютор или B2B-канал</option>
      <option value="brand" ${selected('brand',supplier.kind)}>Прямой контакт бренда</option></select></label>
    <label>Этап<select name="stage">${Object.entries(supplierStages).map(([value,label]) =>
      `<option value="${value}" ${selected(value,supplier.stage)}>${label}</option>`).join('')}</select></label>
    <label>Контакт<input name="contactName" maxlength="120" value="${escape(supplier.contact_name || '')}"></label>
    <label>Email<input type="email" name="email" value="${escape(supplier.email || '')}"></label>
    <label>Телефон<input type="tel" name="phone" maxlength="60" value="${escape(supplier.phone || '')}"></label>
    <label>Сайт<input type="url" name="website" value="${escape(supplier.website || '')}"></label>
    <label>Срок доставки, дней<input type="number" min="0" max="365" name="leadDays" value="${supplier.lead_days ?? ''}"></label>
    <label class="supplier-wide">Условия<textarea name="terms" maxlength="1000" rows="2">${escape(supplier.terms || '')}</textarea></label>
    <label class="supplier-wide">Текущий статус и следующий шаг<textarea name="notes" maxlength="1500" rows="2">${escape(supplier.notes || '')}</textarea></label>
    <label class="supplier-check supplier-wide"><input type="checkbox" name="active" ${supplier.active ? 'checked' : ''}>
      Доступен для закупки - условия и точные цены проверены</label>`;
}
function supplierCard(supplier) {
  return `<article class="admin-card supplier-card" data-supplier-search="${escape(`${supplier.name} ${supplier.contact_name} ${supplier.email} ${supplier.notes} ${supplierStages[supplier.stage] || ''}`.toLowerCase())}">
    <details><summary><span class="supplier-card-title"><strong>${escape(supplier.name)}</strong>
      <small>${supplier.kind === 'brand' ? 'Бренд' : 'Дистрибьютор'} · ${escape(supplierStages[supplier.stage] || supplierStages.lead)}</small></span>
      ${supplier.offer_count ? `<span class="supplier-card-count">${supplier.offer_count} предложений</span>` : ''}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="supplier-card-body">${supplier.contact_name ? `<p>Контакт: ${escape(supplier.contact_name)}</p>` : ''}
      ${supplier.email ? `<p>Email: <a href="mailto:${escape(supplier.email)}">${escape(supplier.email)}</a></p>` : ''}
      ${supplier.phone ? `<p>Телефон: ${escape(supplier.phone)}</p>` : ''}
      ${supplier.notes ? `<p>${escape(supplier.notes)}</p>` : ''}
      <form data-supplier-id="${escape(supplier.id)}" class="supplier-form">${supplierFields(supplier)}
        <button type="submit">Сохранить изменения</button></form></div></details></article>`;
}
function renderSuppliers() {
  $('admin-content').innerHTML = `<section class="supplier-overview"><div><h2>Поставщики и контакты брендов</h2>
    <p>${suppliers.length} контактов · ${suppliers.filter(item => item.active).length} доступны для закупки</p></div>
    <input id="supplier-search" type="search" aria-label="Поиск поставщика" placeholder="Поиск по названию, контакту или статусу"></section>
    <details class="admin-card supplier-create" ${suppliers.length ? '' : 'open'}><summary>Добавить поставщика
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <form data-new-supplier class="supplier-form">${supplierFields()}
        <button type="submit">Добавить поставщика</button></form></details>
    <div class="supplier-list">${suppliers.map(supplierCard).join('')}</div>`;
}
const brandMoney = cents => cents === null || cents === undefined ? '-' : euros(cents);
function brandRows() {
  if (!brandData) return [];
  const sources = new Map(brandData.items.map(item => [item.id, item]));
  const rows = brandView === 'site'
    ? brandData.siteVariants.map(variant => ({ key: `v:${variant.variant_id}`,
      variant, item: sources.get(variant.item_id) || null }))
    : brandData.items.filter(item => brandView !== 'unmatched' || !item.variant_id)
      .map(item => ({ key: `s:${item.id}`, item,
        variant: brandData.siteVariants.find(variant => variant.variant_id === item.variant_id) || null }));
  const needle = brandSearch.toLocaleLowerCase('ru');
  return rows.filter(({ item, variant }) =>
    (!brandLine || item?.line === brandLine) &&
    `${item?.name || ''} ${item?.article || ''} ${item?.ean || ''} ${variant?.name || ''} ${variant?.variant_id || ''}`
      .toLocaleLowerCase('ru').includes(needle));
}
function brandStock(variant) {
  if (!variant) return '-';
  if (variant.sale_status === 'unavailable') return 'Продажа отключена';
  if (!variant.orderable) return 'Заказ закрыт';
  if (variant.sale_status === 'preorder') return 'Предзаказ';
  if (!variant.pickup_available) return 'Доступен к заказу';
  return `${variant.stock_quantity - (variant.reserved_quantity || 0) - (variant.committed_quantity || 0)} для самовывоза`;
}
function brandSitePrice(variant) {
  if (!variant) return '-';
  const amount = brandMoney(variant.price_override_cents ?? variant.source_price_cents);
  return variant.price_confirmed ? amount : amount === '-' ? 'Цена не указана' : `${amount} · ориентир`;
}
function brandMatchOptions(item) {
  const words = value => new Set(String(value || '').toLocaleLowerCase('ru')
    .split(/[^\p{L}\p{N}]+/u).filter(word => word.length > 2 && word !== 'leonardo'));
  const sourceWords = words(item.name);
  const weight = value => String(value || '').toLowerCase().replace(/\s/g, '').replace('кг', 'kg').replace('гр', 'g').replace('г', 'g');
  const ranked = brandData.siteVariants.filter(site => !site.item_id || site.variant_id === item.variant_id).map(site => {
    const shared = [...words(site.name)].filter(word => sourceWords.has(word)).length;
    return { site, score: shared * 2 + (weight(site.label) === weight(item.weight) ? 6 : 0) };
  }).sort((a, b) => b.score - a.score || a.site.name.localeCompare(b.site.name));
  const likely = ranked.filter(row => row.score >= 6).slice(0, 8);
  const likelyIds = new Set(likely.map(row => row.site.variant_id));
  const option = site => `<option value="${escape(site.variant_id)}" ${site.variant_id === item.variant_id ? 'selected' : ''}>${escape(`${site.name} · ${site.label}`)}</option>`;
  return `<option value="">Не сопоставлен</option>
    ${likely.length ? `<optgroup label="Похожие по названию и фасовке">${likely.map(row => option(row.site)).join('')}</optgroup>` : ''}
    <optgroup label="Все остальные SKU">${ranked.filter(row => !likelyIds.has(row.site.variant_id)).map(row => option(row.site)).join('')}</optgroup>`;
}
function brandRow({ key, item, variant }) {
  const active = variant && variant.product_active && variant.variant_active;
  const state = variant ? active ? 'На сайте' : 'Скрыт' : 'Нет связи с сайтом';
  return `<button type="button" class="brand-row" data-brand-key="${escape(key)}"
    aria-pressed="${String(brandSelected === key)}">
    <span class="brand-identity"><strong>${escape(item?.name || variant.name)}</strong>
      <small>${escape(item ? `${item.article} · ${item.line}` : `${variant.variant_id} · Без связи с прайсом`)}</small></span>
    <span>${escape(item?.weight || variant?.label || '-')}</span>
    <span>${brandMoney(item?.shop_price_cents)}</span>
    <span>${brandMoney(item?.minimum_price_cents)}</span>
    <span>${escape(brandSitePrice(variant))}</span>
    <span>${escape(brandStock(variant))}</span>
    <span class="brand-state ${active ? 'is-live' : ''}">${escape(state)}</span>
  </button>`;
}
function renderBrandInspector() {
  const host = $('brand-inspector');
  if (!host) return;
  host.classList.toggle('is-open', brandMobileOpen);
  const selected = brandRows().find(row => row.key === brandSelected);
  if (!selected) { host.innerHTML = '<p class="admin-muted">Выберите строку, чтобы увидеть детали</p>'; return; }
  const { item, variant } = selected;
  const source = brandData.source;
  host.innerHTML = `<button type="button" class="brand-inspector-close" data-brand-close aria-label="Закрыть детали">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg></button>
    <div class="brand-inspector-head"><div><span class="admin-muted">${item ? 'Позиция прайса' : 'Товар сайта'}</span>
    <h2>${escape(item?.name || variant.name)}</h2><p>${escape(item?.weight || variant?.label || '')}</p></div></div>
    <div class="brand-facts">
      <div><span>Артикул поставщика</span><strong>${escape(item?.article || '-')}</strong></div>
      <div><span>EAN</span><strong>${escape(item?.ean || 'Не указан')}</strong></div>
      ${item && variant ? `<div><span>Сопоставление</span><strong>${item.match_method === 'ean' ? 'По EAN' : 'Предварительно по каталогу'}</strong></div>` : ''}
      <div><span>Tienda</span><strong>${brandMoney(item?.shop_price_cents)}</strong></div>
      <div><span>Рекомендованная PVP с IVA</span><strong>${brandMoney(item?.recommended_price_cents)}</strong></div>
      <div><span>Минимальная PVP с IVA</span><strong>${brandMoney(item?.minimum_price_cents)}</strong></div>
      <div><span>Цена на сайте</span><strong>${escape(brandSitePrice(variant))}</strong></div>
      <div><span>Наличие</span><strong>${escape(brandStock(variant))}</strong></div>
      <div><span>Продано, шт</span><strong>${variant ? variant.sold_quantity ?? 0 : '-'}</strong></div>
      <div><span>Заказов покупателей</span><strong>${variant ? variant.customer_order_count ?? 0 : '-'}</strong></div>
      <div><span>Заказано у поставщиков, шт</span><strong>${variant ? variant.ordered_quantity ?? 0 : '-'}</strong></div>
      <div><span>Получено по закупкам, шт</span><strong>${variant ? variant.purchased_quantity ?? 0 : '-'}</strong></div>
      <div><span>Заявок поставщикам</span><strong>${variant ? variant.purchase_order_count ?? 0 : '-'}</strong></div>
    </div>
    ${item ? `<p class="brand-source">Источник: ${escape(source.source_file)}, строка ${item.source_row}
      <br>Tienda указана в прайсе без явной пометки об IVA - это ещё не подтверждённая закупочная цена</p>` :
      '<p class="brand-source">Для этого SKU пока нет подтверждённой связи со строкой прайса</p>'}
    ${item && variant?.price_confirmed && (variant.price_override_cents ?? variant.source_price_cents) ?
      `<div class="brand-discount"><label>Проверить скидку, %<input id="brand-discount" type="number" min="0" max="70" step="1" value="0"></label>
        <p id="brand-discount-result">Цена после скидки: ${escape(brandSitePrice(variant))}</p>
        <small>Предпросмотр не меняет цену на сайте и исходный прайс</small></div>` : ''}
    ${item ? `<div class="brand-link-state"><strong>${variant ? 'Связано с товаром сайта' : 'Этой позиции пока нет на сайте'}</strong>
      <p>${variant ? escape(`${variant.name} · ${variant.label}`) : 'Позиция есть в прайсе поставщика. Для публикации нужна отдельная карточка товара'}</p>
      ${variant || brandData.siteVariants.some(site => !site.item_id)
        ? `<button type="button" data-brand-edit>${variant ? 'Исправить сопоставление' : 'Найти существующий товар'}</button>` : ''}</div>` : ''}
    ${variant ? `<div class="brand-actions"><button type="button" data-brand-product="${escape(variant.product_id)}">Открыть товар</button>
      <button type="button" data-brand-variant="${escape(variant.variant_id)}">Цена и остаток</button></div>` : ''}
    ${item && brandMatchEditing ? `<form data-brand-match="${escape(item.article)}" class="brand-match-form">
      <label>Товар и фасовка на сайте<select name="variantId">${brandMatchOptions(item)}</select></label>
      <button type="submit">${variant ? 'Сохранить исправление' : 'Связать с товаром'}</button></form>` : ''}
    ${item && !item.variant_id ? '<button type="button" class="brand-draft" data-brand-draft="' + escape(item.article) + '">Создать скрытый черновик</button>' : ''}`;
}
function renderBrandRows() {
  const rows = brandRows();
  if (!rows.some(row => row.key === brandSelected)) brandSelected = rows[0]?.key || '';
  $('brand-list').innerHTML = rows.slice(0, brandVisibleCount).map(brandRow).join('') ||
    '<p class="brand-empty">По выбранным условиям ничего не найдено</p>';
  $('brand-count').textContent = `Показано ${Math.min(rows.length, brandVisibleCount)} из ${rows.length}`;
  $('brand-more').hidden = rows.length <= brandVisibleCount;
  renderBrandInspector();
}
function brandDirectoryRows() {
  const brands = new Map();
  for (const product of productRows) {
    const name = String(product.brand || '').trim();
    if (!name) continue;
    const entry = brands.get(name) || { name, products: 0, skus: 0, published: 0 };
    entry.products++;
    entry.skus += product.variants.length;
    if (product.active) entry.published++;
    brands.set(name, entry);
  }
  for (const source of supplierCatalogSources) if (![...brands.keys()].some(name => name.toLocaleLowerCase('ru') === source.brand.toLocaleLowerCase('ru'))) brands.set(source.brand,
    { name: source.brand, products: 0, skus: 0, published: 0 });
  if (!brands.has('Edgard & Cooper')) brands.set('Edgard & Cooper',
    { name: 'Edgard & Cooper', products: 0, skus: 0, published: 0 });
  return [...brands.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
}
function selectedSupplierAudit() {
  if (!selectedSupplierItems.length) return '';
  const proposals = new Map(selectedPricePreview.map(item => [item.itemId, item]));
  const confirmed = selectedSupplierItems.filter(item => item.price_confirmed &&
    (item.price_override_cents ?? item.source_price_cents) > 0).length;
  const withCost = selectedSupplierItems.filter(item => item.shop_price_cents > 0).length;
  return `<details class="selected-sku-audit"><summary>Проверить выбранные SKU - закупка ${withCost}/${selectedSupplierItems.length}, цена продажи ${confirmed}/${selectedSupplierItems.length}</summary>
    <p>Закупочная цена относится к единице поставщика. Цена продажи и физический остаток учитываются отдельно</p>
    <p>Расчёт для корма: рекомендованный PVP Albet, если он есть; иначе закупка с IVA 10% и recargo 1,4% плюс 20%. Скидка Distrivet не учтена</p>
    ${selectedPricePreview.length === selectedSupplierItems.length ? '<button type="button" class="admin-action" data-apply-selected-prices>Применить рассчитанные цены к выбранным SKU</button>' : ''}
    <div class="selected-sku-list">${selectedSupplierItems.map(item => {
      const sale = item.price_override_cents ?? item.source_price_cents;
      const pack = item.retail_units_per_purchase_unit || 1;
      const proposal = proposals.get(item.item_id);
      return `<div class="selected-sku-row"><div><strong>${escape(item.name)}</strong><small>${escape(item.brand)} · ${escape(item.article)} · ${escape(item.weight)}</small></div>
        <div><small>Закупка</small><strong>${item.shop_price_cents > 0 ? euros(item.shop_price_cents) : 'Не указана'}</strong><small>${escape(({ includes_iva:'с IVA', excludes_iva:'без IVA', unknown:'IVA не уточнён' })[item.shop_price_tax_basis] || 'IVA не уточнён')}${pack > 1 ? ` · ${pack} розничных ед.` : ''}</small></div>
        <div><small>Продажа</small><strong>${item.price_confirmed && sale > 0 ? euros(sale) : 'Не утверждена'}</strong>${!item.price_confirmed && sale > 0 ? `<small>Старый ориентир ${euros(sale)}</small>` : ''}${proposal?.proposedPriceCents ? `<small>Расчёт ${euros(proposal.proposedPriceCents)} · ${proposal.basis === 'cost_plus_20' ? 'закупка + 20%' : 'PVP Albet'}</small>` : ''}</div>
        <div><small>Доступность</small><strong>${item.variant_id ? item.stock_quantity > 0 ? `На складе ${item.stock_quantity}` : 'Выбрано для закупки' : 'Нет связи с SKU'}</strong><small>${item.variant_id ? item.product_active && item.variant_active ? 'На витрине' : 'Скрытый черновик' : 'Нужна карточка'}</small>${item.product_id ? `<button type="button" data-selected-product="${escape(item.product_id)}">Открыть товар</button>` : ''}</div></div>`;
    }).join('')}</div></details>`;
}
function renderBrandDirectory() {
  const rows = brandDirectoryRows();
  const selectedOnSite = selectedSupplierItems.filter(item => item.variant_id).length;
  $('admin-content').innerHTML = `<section class="brand-workspace brand-directory">
    <div class="brand-heading"><div><p class="brand-path">Продукция / Бренды</p><h2>Бренды</h2>
      <p>Выберите бренд, чтобы посмотреть его товары и SKU</p></div>
      <span class="brand-total">${rows.length} брендов</span></div>
    ${selectedSupplierItems.length ? `<p class="brand-price-notice">Выбрано для закупки: ${selectedSupplierItems.length} SKU · ${selectedOnSite} связаны с карточками, включая скрытые черновики · ${selectedSupplierItems.length - selectedOnSite} ждут карточку</p>` : ''}
    ${selectedSupplierAudit()}
    <div class="brand-directory-toolbar"><label>Найти бренд<input id="brand-directory-search" type="search"
      value="${escape(brandDirectorySearch)}" placeholder="Название бренда"></label>
      <label class="brand-upload">Загрузить прайсы и выбранные SKU<input id="sourcing-bundle-upload"
        type="file"></label></div>
    <div class="brand-directory-list">${rows.map(row => `<button type="button" class="brand-directory-row"
      data-brand-open="${escape(row.name)}" data-search="${escape(row.name.toLocaleLowerCase('ru'))}">
      <span><strong>${escape(row.name)}</strong><small>${row.products ? `${row.products} ${countNoun(row.products,'товар','товара','товаров')} · ${row.skus} SKU` : 'Товаров на сайте пока нет'}</small></span>
      <span class="brand-directory-status">${supplierCatalogSources.some(source => source.brand.toLocaleLowerCase('ru') === row.name.toLocaleLowerCase('ru')) ||
        row.name === 'Leonardo' && brandData?.items.length ? 'Прайс в панели' : 'Прайс не загружен в панель'}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
    </button>`).join('')}</div></section>`;
  filterBrandDirectory();
}
function filterBrandDirectory() {
  const needle = brandDirectorySearch.trim().toLocaleLowerCase('ru');
  document.querySelectorAll('.brand-directory-row').forEach(row => {
    row.hidden = !row.dataset.search.includes(needle);
  });
}
function renderCatalogBrandRows() {
  const needle = brandProductSearch.trim().toLocaleLowerCase('ru');
  const rows = variantRows.filter(row => row.brand === brandName &&
    `${row.name} ${row.label} ${row.variant_id}`.toLocaleLowerCase('ru').includes(needle));
  $('brand-catalog-count').textContent = `${rows.length} SKU${rows.length > brandVisibleCount ? ` · показаны первые ${brandVisibleCount}` : ''}`;
  $('brand-catalog-list').innerHTML = rows.slice(0, brandVisibleCount).map(row => `<article class="brand-catalog-row">
    <div><strong>${escape(row.name)}</strong><small>${escape(row.label)} · ${escape(row.category)} · ${escape(row.pet === 'dog' ? 'Собака' : row.pet === 'cat' ? 'Кошка' : 'Кошка и собака')}</small></div>
    <div><strong>${row.sale_price_cents ? euros(row.sale_price_cents) : 'Цена не указана'}</strong>
      <small>${row.price_confirmed ? 'Цена продажи подтверждена' : 'Цена продажи - ориентир'}</small></div>
    <div><span>${escape(({on_hand:'На складе',source_on_demand:'Под заказ',unavailable:'Недоступен'})[row.availability] || row.availability)}</span>
      <button type="button" data-brand-variant="${escape(row.variant_id)}">Цена и остаток</button></div>
  </article>`).join('') || '<p class="brand-empty">Товары этого бренда пока не найдены</p>';
  $('brand-catalog-more').hidden = rows.length <= brandVisibleCount;
  renderSupplierCatalogRows();
}
function supplierPriceLabel(source, item) {
  if (item.raw_prices?.kind === 'supplier_quote_tiered_iva') return 'Котировка до 5 шт, с IVA';
  if (item.raw_prices?.kind === 'recommended_retail_spain') return 'Закупочная цена не указана';
  if (item.raw_prices?.kind === 'recommended_shop_ex_iva')
    return item.raw_prices.recommendedShopCaseCents ? 'Рекомендовано магазину за коробку без IVA' : 'Рекомендовано магазину без IVA';
  if (item.raw_prices?.kind === 'purchase_price_per_product_ex_iva') return 'Покупка за штуку без IVA';
  if (source?.shop_price_tax_basis === 'excludes_iva') return 'Тариф магазину без IVA';
  return 'Tienda, IVA не уточнён';
}
function renderSupplierCatalogRows() {
  const host = $('supplier-catalog-list');
  if (!host) return;
  const source = supplierCatalogData?.source;
  const items = supplierCatalogData?.items || [];
  const needle = brandProductSearch.trim().toLocaleLowerCase('ru');
  const filtered = items.filter(item =>
    `${item.name} ${item.article} ${item.ean} ${item.line} ${item.weight}`.toLocaleLowerCase('ru').includes(needle));
  host.innerHTML = filtered.slice(0, brandVisibleCount).map(item => `<article class="supplier-price-row">
    <div><strong>${escape(item.name)}</strong><small>${escape(item.article)} · ${escape(item.line)} · ${escape(item.weight)}</small>
      <small>EAN ${escape(item.ean || 'не указан')} · строка ${item.source_row}</small></div>
    <div><strong>${brandMoney(item.shop_price_cents ?? item.raw_prices?.recommendedShopCaseCents)}</strong>
      <small>${supplierPriceLabel(source, item)}</small></div>
    <div><strong>${brandMoney(item.recommended_price_cents)}</strong><small>Рекомендованная PVP с IVA</small></div>
    <div><strong>${item.variant_id ? item.match_method === 'ean' ? 'Совпадение по EAN' : 'Связано с SKU' : 'Нет связи с SKU'}</strong>
      <small>${escape(item.site_name ? `${item.site_name} · ${item.site_label}` : 'Цена на сайте не меняется')}</small>
      ${selectedSupplierItems.some(selected => selected.item_id === item.id)
        ? `<small>Выбрано для закупки: ${selectedSupplierItems.find(selected => selected.item_id === item.id).quantity} шт</small>` : ''}
      ${item.raw_prices?.kind === 'supplier_quote_tiered_iva' ? `<small>От 5 шт: ${brandMoney(item.raw_prices.priceAtLeast5Cents)} с IVA · срок котировки не подтверждён</small>` : ''}</div>
  </article>`).join('') || '<p class="brand-empty">Позиций по запросу нет</p>';
  $('supplier-catalog-count').textContent = `Показано ${Math.min(filtered.length, brandVisibleCount)} из ${filtered.length}`;
  $('supplier-catalog-more').hidden = filtered.length <= brandVisibleCount;
}
function renderCatalogBrand() {
  const products = productRows.filter(product => product.brand === brandName);
  const skuCount = products.reduce((sum, product) => sum + product.variants.length, 0);
  const sources = supplierCatalogSources.filter(source => source.brand.toLocaleLowerCase('ru') === brandName.toLocaleLowerCase('ru'));
  const source = supplierCatalogData?.source;
  $('admin-content').innerHTML = `<section class="brand-workspace brand-catalog">
    <div class="brand-heading"><div><nav class="brand-breadcrumb" aria-label="Путь в каталоге"><button type="button" class="brand-back" data-brand-home>Продукция</button><span>/</span><button type="button" class="brand-back" data-brand-home>Бренды</button><span>/</span><span>${escape(brandName)}</span></nav>
      <h2>${escape(brandName)}</h2><p>${products.length} ${countNoun(products.length,'товар','товара','товаров')} · ${skuCount} SKU в каталоге</p></div>
      <div class="brand-heading-actions"><label class="brand-upload">Загрузить прайс JSON<input id="supplier-catalog-upload" type="file" accept=".json,application/json"></label>
        <button type="button" id="supplier-catalog-paste-toggle">Вставить JSON</button>
        <button type="button" data-go-tab="suppliers">Поставщики и контакты</button></div></div>
    <div class="brand-paste" id="supplier-catalog-paste-panel" hidden>
      <label for="supplier-catalog-paste-json">Содержимое прайса JSON</label>
      <textarea id="supplier-catalog-paste-json" spellcheck="false" placeholder="Вставьте содержимое подготовленного файла"></textarea>
      <button type="button" id="supplier-catalog-paste-submit">Загрузить прайс</button></div>
    <p class="brand-price-notice">${sources.length ? brandName === 'Heybo Pet'
      ? `Котировка ${escape(source?.source_file || sources[0].source_file)} сохранена для сравнения. Поставщик на паузе; срок действия цен и соответствие моделей товарам сайта не подтверждены`
      : `Прайс ${escape(source?.source_file || sources[0].source_file)} сохранён отдельно от цен на сайте. Совпадения по EAN требуют проверки фасовки перед закупкой. Наличие поставщика не подтверждено`
      : 'Прайс поставщика пока не загружен в панель; закупочную цену и наличие нужно проверять отдельно'}</p>
    ${sources.length ? `<div class="supplier-catalog-heading"><div><h3>Прайс поставщика</h3><p>${sources.reduce((total, row) => total + row.item_count, 0)} позиций в ${sources.length} ${countNoun(sources.length,'файле','файлах','файлах')}</p></div>
      <label>Источник<select id="supplier-catalog-source">${sources.map(row => `<option value="${escape(row.id)}" ${source?.id === row.id ? 'selected' : ''}>${escape(row.source_file)} · ${row.item_count} позиций</option>`).join('')}</select></label></div>
      <div id="supplier-catalog-list"></div><div class="brand-footer"><span id="supplier-catalog-count"></span>
        <button type="button" id="supplier-catalog-more">Показать ещё</button></div>` : ''}
    <div class="supplier-catalog-heading"><div><h3>Товары на сайте</h3><p>Цены продажи и остатки ведутся отдельно</p></div></div>
    <div class="brand-directory-toolbar"><label>Найти товар или SKU<input id="brand-product-search" type="search"
      value="${escape(brandProductSearch)}" placeholder="Название, фасовка или артикул"></label>
      <span id="brand-catalog-count"></span></div>
    <div id="brand-catalog-list"></div><div class="brand-footer"><span></span>
      <button type="button" id="brand-catalog-more">Показать ещё</button></div></section>`;
  renderCatalogBrandRows();
}
function renderBrands() {
  if (!brandName) { renderBrandDirectory(); return; }
  if (brandName !== 'Leonardo') { renderCatalogBrand(); return; }
  const { source, items, siteVariants } = brandData;
  const linked = items.filter(item => item.variant_id).length;
  const exact = items.filter(item => item.match_method === 'ean').length;
  const lines = [...new Set(items.map(item => item.line).filter(Boolean))];
  $('admin-content').innerHTML = `<section class="brand-workspace"><div class="brand-heading">
    <div><nav class="brand-breadcrumb" aria-label="Путь в каталоге"><button type="button" class="brand-back" data-brand-home>Продукция</button><span>/</span><button type="button" class="brand-back" data-brand-home>Бренды</button><span>/</span><span>Leonardo</span></nav><h2>Leonardo</h2>
      <p>Поставщик ${escape(source.supplier_name)} · ${source.price_date ? `прайс от ${escape(shortDate(source.price_date))}` : 'прайс ещё не загружен'}</p></div>
    <div class="brand-heading-actions"><label class="brand-upload">Загрузить прайс JSON<input id="brand-upload" type="file" accept=".json,application/json"></label>
      <button type="button" id="brand-paste-toggle" aria-expanded="false">Вставить JSON</button>
      <button type="button" data-go-tab="suppliers">Поставщики</button></div></div>
    <div class="brand-paste" id="brand-paste-panel" hidden><label for="brand-paste-json">Содержимое прайса JSON</label>
      <textarea id="brand-paste-json" spellcheck="false" placeholder="Вставьте содержимое файла JSON"></textarea>
      <button type="button" id="brand-paste-submit">Загрузить прайс</button></div>
    <p class="brand-price-notice">Прайс поставщика помогает сверить позиции и рассчитать цену. Он не подтверждает цену продажи CatManDog, закупочную скидку или наличие. По EAN точно совпали ${exact} SKU; остальные ${linked - exact} ${countNoun(linked - exact,'связь','связи','связей')} требуют проверки.</p>
    <div class="brand-summary"><div><strong>${items.length}</strong><span>Строк в прайсе</span></div>
      <div><strong>${siteVariants.length}</strong><span>SKU Leonardo на сайте и в черновиках</span></div>
      <div><strong>${exact}</strong><span>Совпадения по EAN</span></div>
      <div><strong>${linked - exact}</strong><span>Предварительные связи</span></div>
      <div><strong>${items.length - linked}</strong><span>Позиций прайса без SKU на сайте</span></div></div>
    <div class="brand-main"><div class="brand-left">
      <div class="brand-tabs" role="group" aria-label="Каталог Leonardo">
        <button type="button" data-brand-view="site" aria-pressed="${brandView === 'site'}">На сайте</button>
        <button type="button" data-brand-view="catalog" aria-pressed="${brandView === 'catalog'}">Весь прайс</button>
        <button type="button" data-brand-view="unmatched" aria-pressed="${brandView === 'unmatched'}">Без связи</button></div>
      <div class="brand-filters"><label>Поиск<input id="brand-search" value="${escape(brandSearch)}" placeholder="Название, EAN или артикул"></label>
        <label>Линейка<select id="brand-line"><option value="">Все линейки</option>
          ${lines.map(line => `<option value="${escape(line)}" ${brandLine === line ? 'selected' : ''}>${escape(line)}</option>`).join('')}</select></label></div>
      <div class="brand-table"><div class="brand-table-head"><span>Товар</span><span>Фасовка</span><span>Tienda</span>
        <span>Мин. PVP</span><span>На сайте</span><span>Наличие</span><span>Статус</span></div>
        <div id="brand-list"></div></div><div class="brand-footer"><span id="brand-count"></span>
        <button type="button" id="brand-more">Показать ещё</button></div></div>
      <aside class="brand-inspector" id="brand-inspector" aria-live="polite"></aside></div></section>`;
  renderBrandRows();
}
function renderReplenishment(variants, customerDemand = []) {
  $('admin-content').innerHTML = `<section class="admin-card"><h2>Нужно для оплаченных заказов</h2>
    <p class="admin-muted">Здесь показаны только товары, которых не хватает для уже оплаченных заказов. Закупка у поставщика не оформляется автоматически</p></section>
    <section class="admin-card"><h2>Что купить для заказов</h2>
      ${customerDemand.length ? `<ul class="admin-items">${customerDemand.map(row => `<li><strong>${escape(row.name || row.variant_id)} · ${escape(row.label || '')}</strong>
        - Купить ${-row.stock_position} шт · ${escape(row.order_numbers)} · Сейчас физически ${row.physical_stock} шт</li>`).join('')}</ul>` : '<p>Ничего докупать для оплаченных заказов сейчас не нужно</p>'}</section>
    <details class="admin-card replenishment-optional"><summary>Необязательное пополнение склада · ${variants.length} SKU${disclosureIcon}</summary>
      <p class="admin-muted">Это автоматические предложения до целевого остатка, а не клиентские заказы. Решение о закупке принимаете вы</p>
    ${variants.length ? `<div class="replenishment-list">${variants.map(row => `<article class="admin-card replenishment-row">
      <div><h2>${escape(row.name)}</h2><p class="admin-muted">${escape(row.brand || '')} · ${escape(row.label)} · ${escape(row.variant_id)}</p></div>
      <div><strong>${row.available_quantity} доступно</strong><small>На складе ${row.stock_quantity ?? 0} · Резерв ${row.reserved_quantity} · Порог ${row.reorder_point}</small>
      <small>Цель ${row.target_stock} · Уже заказано ${row.incoming_quantity} · ${row.suggested_quantity ? `В заявку ${row.suggested_quantity} шт` : 'Новая заявка не нужна'}</small></div>
      <div><strong>${escape(row.supplier_name || 'Поставщик не выбран')}</strong><small>${row.cost_cents === null ? 'Закупочная цена не указана' : euros(row.cost_cents) + (row.vat_included ? ' с IVA' : ' без IVA')}${row.minimum_quantity ? ` · минимум ${row.minimum_quantity} шт` : ''}${row.lead_days !== null ? ` · ${row.lead_days} дн` : ''}</small></div>
      <div class="replenishment-actions"><button type="button" data-audit-variant="${escape(row.variant_id)}">Открыть SKU</button>
        ${row.suggested_quantity > 0 && row.supplier_id && row.cost_cents !== null ? `<button type="button" data-plan-variant="${escape(row.variant_id)}"
          data-plan-supplier="${escape(row.supplier_id)}" data-plan-quantity="${row.suggested_quantity}">В заявку</button>` : ''}</div>
    </article>`).join('')}</div>` : '<p>Предложений по пополнению сейчас нет</p>'}</details>`;
}
function purchaseStatusLabel(status) {
  return ({ draft:'Черновик',ordered:'Заказано',partially_received:'Частично получено',
    received:'Получено',cancelled:'Закрыто' })[status] || status;
}
function renderPurchaseDraft() {
  const host = $('purchase-draft-items');
  if (!host) return;
  host.innerHTML = purchaseDraftItems.length ? purchaseDraftItems.map(item => {
    const candidate = purchaseCandidates.find(row => row.variant_id === item.variantId);
    if (!candidate) return '';
    return `<div class="purchase-draft-row"><div><strong>${escape(candidate.name)}</strong>
      <small>${escape(candidate.label)} · ${escape(candidate.variant_id)} · ${euros(candidate.cost_cents)} за шт</small></div>
      <label>Количество<input type="number" min="${candidate.minimum_quantity}" max="99999" required
        value="${item.quantity}" data-purchase-qty="${escape(item.variantId)}"></label>
      <button type="button" data-purchase-remove="${escape(item.variantId)}">Убрать</button></div>`;
  }).join('') : '<p class="admin-muted">Добавьте товары из предложений выбранного поставщика</p>';
  $('purchase-create-button').disabled = purchaseDraftItems.length === 0;
}
function renderPurchaseCandidates() {
  const select = $('purchase-candidate');
  if (!select) return;
  select.innerHTML = `<option value="">Выберите SKU</option>${purchaseCandidates.map(item =>
    `<option value="${escape(item.variant_id)}">${escape(item.name)} · ${escape(item.label)} · ${euros(item.cost_cents)} · минимум ${item.minimum_quantity} шт</option>`).join('')}`;
  $('purchase-add-button').disabled = !purchaseCandidates.length;
  renderPurchaseDraft();
}
function purchaseOrderCard(order) {
  const open = ['ordered','partially_received'].includes(order.status);
  const total = order.items.reduce((sum, item) => sum + item.orderedQuantity * item.unitCostCents, 0);
  const remaining = order.items.reduce((sum, item) => sum + item.orderedQuantity - item.receivedQuantity, 0);
  return `<article class="admin-card purchase-order-card"><div class="admin-variant-top"><div><h2>${escape(order.number)}</h2>
    <p class="admin-muted">${escape(order.supplier_name)} · ${purchaseStatusLabel(order.status)} · ${escape(new Date(order.created_at).toLocaleDateString('ru-RU'))}</p></div>
    <strong>Ориентир: ${euros(total)}${order.items.some(item => !item.vatIncluded) ? ' · есть цены без IVA' : ' с IVA'}</strong></div>
    ${order.expected_date ? `<p>Ожидаемая дата: ${escape(String(order.expected_date).slice(0,10))}</p>` : ''}
    ${order.note ? `<p>${escape(order.note)}</p>` : ''}
    <div class="purchase-order-lines">${order.items.map(item => `<div class="purchase-order-line"><div>
      <strong>${escape(item.name)}</strong><small>${escape(item.label)} · ${escape(item.variantId)}</small>
      <small>${euros(item.unitCostCents)} за шт · ${item.vatIncluded ? 'с IVA' : 'без IVA'}</small></div>
      <span>${item.receivedQuantity} из ${item.orderedQuantity} получено</span>
      ${open && item.receivedQuantity < item.orderedQuantity ? `<form data-purchase-receipt="${escape(order.id)}" class="purchase-receipt-form">
        <input type="hidden" name="itemId" value="${escape(item.id)}">
        <input type="hidden" name="idempotencyKey" value="${crypto.randomUUID()}">
        <label>Пришло, шт<input type="number" name="quantity" min="1" max="${item.orderedQuantity - item.receivedQuantity}" required></label>
        <label>Примечание<input name="note" maxlength="300" placeholder="При необходимости"></label>
        <button type="submit">Принять на склад</button></form>` : ''}</div>`).join('')}</div>
    <div class="purchase-order-footer"><span>Осталось получить: ${remaining} шт</span>
      ${order.status === 'draft' ? `<button type="button" data-purchase-status="ordered" data-purchase-id="${escape(order.id)}">Отметить как заказано</button>` : ''}
      ${['draft','ordered','partially_received'].includes(order.status) ? `<button type="button" data-purchase-status="cancelled"
        data-purchase-id="${escape(order.id)}">Закрыть остаток заявки</button>` : ''}</div></article>`;
}
function renderPurchases(orders) {
  $('admin-content').innerHTML = `<section class="admin-card"><h2>Новая заявка поставщику</h2>
    <p class="admin-muted">Заявка сохраняется здесь. Отправку поставщику и подтверждение заказа отмечайте вручную</p>
    <form data-purchase-create class="purchase-create-form">
      <label>Поставщик<select name="supplierId" id="purchase-supplier" required><option value="">Выберите поставщика</option>
        ${suppliers.filter(item => item.active).map(item => `<option value="${escape(item.id)}" ${item.id === purchaseSupplierId ? 'selected' : ''}>${escape(item.name)}</option>`).join('')}</select></label>
      <div class="purchase-pick"><label>Товар<select id="purchase-candidate"><option value="">Выберите поставщика</option></select></label>
        <button type="button" id="purchase-add-button" data-purchase-add disabled>Добавить SKU</button></div>
      <div id="purchase-draft-items" class="purchase-draft-items"></div>
      <label>Ожидаемая дата<input type="date" name="expectedDate"></label>
      <label class="purchase-note">Примечание<input name="note" maxlength="500" placeholder="Условия или номер заказа у поставщика"></label>
      <input type="hidden" name="idempotencyKey" value="${crypto.randomUUID()}">
      <button type="submit" id="purchase-create-button" disabled>Сохранить черновик</button></form></section>
    <section><h2>Заявки</h2>${orders.length ? orders.map(purchaseOrderCard).join('') : '<p class="admin-card">Заявок пока нет</p>'}</section>`;
  renderPurchaseCandidates();
}
async function loadPurchaseCandidates() {
  const selectedSupplier = purchaseSupplierId;
  purchaseCandidates = [];
  renderPurchaseCandidates();
  const variants = selectedSupplier ? (await api(`/api/admin/purchase-order-candidates?supplierId=${encodeURIComponent(selectedSupplier)}`)).variants : [];
  if (selectedSupplier !== purchaseSupplierId) return;
  purchaseCandidates = variants;
  purchaseDraftItems = purchaseDraftItems.filter(item => variants.some(row => row.variant_id === item.variantId));
  renderPurchaseCandidates();
}
async function loadOffers(details) {
  const variantId = details.dataset.offersId;
  const host = details.querySelector('.offer-content');
  try {
    const { offers } = await api(`/api/admin/supplier-offers?variantId=${encodeURIComponent(variantId)}`);
    host.innerHTML = `${offers.length ? `<ul class="offer-list">${offers.map(offer => `<li>${escape(offer.supplier_name)} -
      ${offer.cost_cents === null ? 'Цена не указана' : euros(offer.cost_cents)}${offer.vat_included ? ' с IVA' : ' без IVA'}
      ${offer.preferred ? '<strong>Основной</strong>' : ''}</li>`).join('')}</ul>` : '<p>Предложений пока нет</p>'}
      <form data-offer-variant="${escape(variantId)}" class="offer-form"><label>Поставщик<select name="supplierId" required>
      <option value="">Выберите поставщика</option>${suppliers.filter(item => item.active).map(item =>
        `<option value="${escape(item.id)}">${escape(item.name)}</option>`).join('')}</select></label>
      <label>Цена закупки, €<input type="number" name="costEuros" min="0" step="0.01" placeholder="Например, 12.50"></label>
      <label>Минимум, шт<input type="number" name="minimumQuantity" min="1" max="99999" value="1"></label>
      <label>Источник<input type="url" name="sourceUrl" placeholder="https://"></label>
      <label>Основание цены<input name="note" maxlength="500" placeholder="Например, договорённость с поставщиком"></label>
      <label class="supplier-check"><input type="checkbox" name="vatIncluded" checked> Цена с IVA</label>
      <label class="supplier-check"><input type="checkbox" name="preferred"> Основной поставщик для расчёта закупки</label>
      <button type="submit">Сохранить предложение</button></form>`;
  } catch (error) { host.textContent = error.message; }
}
async function loadProductOffers(details) {
  const host = details.querySelector('.offer-content');
  try {
    const { offers, catalogPrices = [] } = await api(`/api/admin/supplier-offers?variantId=${encodeURIComponent(details.dataset.productOffersId)}`);
    host.innerHTML = `${catalogPrices.length ? `<ul class="catalog-offer-list">${catalogPrices.map(row => `<li><strong>${escape(row.supplier_name)} · прайс ${escape(String(row.price_date).slice(0,10))}</strong>
      <span>Закупка: ${row.shop_price_cents === null ? 'не указана' : euros(row.shop_price_cents)} · ${escape(({includes_iva:'с IVA',excludes_iva:'без IVA',unknown:'IVA не уточнён'})[row.shop_price_tax_basis] || 'IVA не уточнён')}${row.recommended_price_cents === null ? '' : ` · Рекоменд. розница: ${euros(row.recommended_price_cents)}`}</span></li>`).join('')}</ul>` : ''}
      ${offers.length ? `<ul class="catalog-offer-list">${offers.map(offer => `<li><strong>${escape(offer.supplier_name)}</strong>
      <span>${offer.cost_cents === null ? 'Цена закупки не указана' : euros(offer.cost_cents)}${offer.vat_included ? ' с IVA' : ' без IVA'}${offer.preferred ? ' · Основной поставщик' : ''}</span></li>`).join('')}</ul>`
      : ''}${!catalogPrices.length && !offers.length ? '<p>Для этого варианта предложений пока нет</p>' : ''}`;
  } catch (error) { host.textContent = error.message; }
}
function renderDeliveries(deliveries, writeoffs, expenses = []) {
  const stockOptions = deliveryVariants.filter(item =>
    (item.stock_quantity ?? 0) - (item.reserved_quantity || 0) > 0);
  $('admin-content').innerHTML = `<section class="admin-card delivery-import"><h2>Приёмка по накладной</h2>
    <p class="admin-muted">После приёмки выбирайте «Для себя» или «Маркетинг и призы». Подарок добавляйте к заказу</p>
    <form id="delivery-upload" class="delivery-upload">
      <label>Накладная PDF<input name="document" type="file" accept="application/pdf,.pdf" required></label>
      <label>Подтверждение оплаты PDF, PNG или JPEG<input name="proof" type="file" accept="application/pdf,image/png,image/jpeg,.pdf,.png,.jpg,.jpeg"></label>
      <button type="submit">Разобрать накладную</button></form>
    <div id="delivery-preview"></div></section>
    <section class="admin-card"><h2>Выдать товар</h2>
      <p class="admin-muted">Подарок к заказу добавьте в самой продаже. Здесь выберите товар для себя или для акции</p>
      <form id="inventory-writeoff" class="delivery-writeoff">
        <input type="hidden" name="idempotencyKey" value="${crypto.randomUUID()}">
        <label>SKU<input name="variantId" list="writeoff-variant-options" required placeholder="Выберите товар со склада"></label>
        <datalist id="writeoff-variant-options">${stockOptions.map(item =>
          `<option value="${escape(item.variant_id)}">${escape(item.name)} · ${escape(item.label)} · свободно ${(item.stock_quantity ?? 0) - (item.reserved_quantity || 0)}</option>`).join('')}</datalist>
        <label>Количество<input name="quantity" type="number" min="1" max="99999" required></label>
        <label>Причина<select name="category" required><option value="marketing">Маркетинг и призы</option>
          <option value="personal">Для себя</option></select></label>
        <label>Комментарий<input name="note" maxlength="300" placeholder="При необходимости"></label>
        <button type="submit">Записать выдачу</button></form>
      ${stockOptions.some(item => item.variant_id === 'cmd-source-sku-9c96bc24c8863222') ?
        '<p class="admin-muted">Чтобы отдельно учесть тюбики из смешанного короба Churu, сначала переведите короб в 20 тюбиков</p><button type="button" data-open-mixed-box>Разобрать 1 короб Churu на тюбики</button>' : ''}
      ${expenses.length ? `<div class="delivery-history"><h3>Для себя и подарки к заказам</h3>
        <p class="admin-muted">Стоимость по закупке с налогами. Подарки учитываются в своей продаже один раз</p>
        ${expenses.map(item => `<article><strong>${escape(item.item_name)}</strong>
          <span>${item.category === 'personal' ? 'Для себя' : 'Подарок к заказу'} · ${item.quantity} шт · ${escape(item.recipient)} · ${euros(item.total_cost_cents)}</span>
          <small>${item.stock_movement_id ? 'Со склада' : 'Изначально вне продаваемого склада'} · ${escape(item.supplier_sku || '')}</small></article>`).join('')}</div>` : ''}
      ${writeoffs.length ? `<div class="delivery-history"><h3>Выдачи вне заказов</h3>${writeoffs.map(item =>
        `<article><strong>${escape(item.name || item.variant_id)} · ${escape(item.label || '')}</strong>
          <span>${item.reason === 'marketing_expense' ? 'Маркетинг и призы' : 'Для себя'} · ${item.quantity} шт · ${escape(new Date(item.created_at).toLocaleString('ru-RU'))}</span>
          ${item.total_cost_cents == null ? '<small>Нужна стоимость партии на дату списания</small>' : `<small>По закупке с налогами · ${euros(item.total_cost_cents)}</small>`}
          ${item.note ? `<small>${escape(item.note)}</small>` : ''}</article>`).join('')}</div>` : ''}</section>
    <section class="admin-card"><h2>Фактические поставки</h2>
      ${deliveries.length ? `<div class="delivery-history">${deliveries.map(item => {
        const lines = Array.isArray(item.lines) ? item.lines : [];
        const newStock = lines.reduce((sum,line)=>sum+(line.newStockUnits||0),0);
        return `<article><strong>${escape(item.supplier_name)} · ${escape(item.document_number)}</strong>
          <span>${escape(String(item.document_date).slice(0,10))} · ${lines.length} строк · ${euros(item.totals.totalCents)}</span>
          <small>Добавлено на склад: ${newStock} уп</small>
          <div><a href="/api/admin/supplier-deliveries/${escape(item.id)}/document">Накладная</a>
          ${item.proof_filename ? `<a href="/api/admin/supplier-deliveries/${escape(item.id)}/proof">Подтверждение оплаты</a>` : ''}</div></article>`;
      }).join('')}</div>` : '<p class="admin-muted">Поставок пока нет</p>'}</section>`;
}

function renderDeliveryPreview(preview) {
  const host = $('delivery-preview');
  const { parsed } = preview;
  const proof = deliveryDraft.proof ? preview.proofAmountsCents.length
    ? preview.proofAmountMatches ? 'Сумма в приложенном файле совпадает с накладной' :
      'Сумма в приложенном файле не совпадает с накладной - проверьте документы'
    : 'Приложенный файл сохранится, но сумму автоматически прочитать не удалось' :
    'Подтверждение оплаты не приложено';
  const variants = deliveryVariants.map(row => `<option value="${escape(row.variant_id)}">${escape(row.name)} · ${escape(row.label)}</option>`).join('');
  host.innerHTML = `<div class="delivery-preview-head"><h3>${escape(preview.supplier.name)} · ${escape(parsed.documentNumber)}</h3>
    <p>${escape(parsed.documentDate)} · заказ ${escape(parsed.supplierOrder)} · итог ${euros(parsed.totals.totalCents)}</p>
    <p class="admin-muted">Товары ${euros(parsed.totals.subtotalCents)} без налогов · скидка ${euros(parsed.totals.discountCents)} · IVA ${euros(parsed.totals.ivaCents)} · recargo ${euros(parsed.totals.recargoCents)}</p>
    <p class="${deliveryDraft.proof && !preview.proofAmountMatches ? 'audit-warning' : 'admin-muted'}">${escape(proof)}. Наличие чека не меняет статус оплаты автоматически</p></div>
    ${preview.alreadyImported ? `<p class="audit-ready">Эта накладная уже импортирована. Повторного движения склада не будет</p>` :
      preview.conflictingDocument ? '<p class="audit-warning">Этот номер накладной уже сохранён с другим PDF</p>' :
      `<form id="delivery-apply"><div class="delivery-lines">${parsed.items.map(line => `
        <fieldset class="delivery-line" data-delivery-code="${escape(line.supplierCode)}">
          <legend>${escape(line.supplierCode)} · ${escape(line.description)}</legend>
          <div class="delivery-line-facts"><span>Получено ${line.purchaseQuantity} закупочных уп · ${line.retailUnits} складских уп · ${line.physicalPieces} шт внутри</span>
            <span>Строка ${euros(line.lineCostCents)} без IVA · ${euros(line.unitCostCents)} за складскую уп</span>
            ${line.packagingChanged ? '<strong class="audit-warning">Фасовка отличается от прошлого поступления - проверьте SKU и количество</strong>' : ''}
            ${line.existingReceivedUnits ? `<strong>Уже записано по этой накладной: ${line.existingReceivedUnits} уп</strong>` : ''}</div>
          <label>SKU сайта<input name="variantId" list="delivery-variant-options" value="${escape(line.variantId || '')}" required></label>
          <small>${escape(line.matchMethod ? `Сопоставлено: ${line.matchMethod}` : 'Не найдено автоматическое соответствие - выберите SKU')} · срок до ${escape(line.expirationDate)}</small>
        </fieldset>`).join('')}</div>
        <datalist id="delivery-variant-options">${variants}</datalist>
        <p class="admin-muted">Все единицы поступят на склад. Уже записанные движения по этой накладной не прибавятся повторно</p>
        <button type="submit">Записать всю накладную</button></form>`}`;
}

async function deliveryFilePayload(file) {
  if (!file) return null;
  if (file.size > 4_000_000) throw new Error('Файл больше 4 МБ');
  const base64 = await new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
  return { filename: file.name, mime: file.type, base64 };
}

function deliveryChoices(preview) {
  return preview.parsed.items.map(line => {
    const form = document.querySelector(`[data-delivery-code="${CSS.escape(line.supplierCode)}"]`);
    const choice = { supplierCode: line.supplierCode,
      variantId: form.querySelector('[name="variantId"]').value.trim() };
    if (!choice.variantId) throw new Error(`Не указан SKU для ${line.supplierCode}`);
    return choice;
  });
}
async function loadStock(details) {
  const variantId = details.dataset.stockId;
  const host = details.querySelector('.stock-content');
  const names = { receipt:'Приёмка', adjustment:'Инвентаризация', order_reserved:'Резерв заказа',
    order_released:'Снятие резерва', order_fulfilled:'Доставлен заказ',
    legacy_order_cancelled:'Отмена старого заказа', marketing_expense:'Маркетинг и призы',
    personal_expense:'Для себя', manual_sale:'Продажа вне сайта' };
  try {
    const { movements } = await api(`/api/admin/inventory-movements?variantId=${encodeURIComponent(variantId)}`);
    host.innerHTML = `<form data-receipt-variant="${escape(variantId)}" class="offer-form">
      <input type="hidden" name="idempotencyKey" value="${crypto.randomUUID()}">
      <label>Количество, шт<input type="number" name="quantity" min="1" max="99999" required></label>
      <label>Поставщик<select name="supplierId"><option value="">Без поставщика</option>
        ${suppliers.filter(item => item.active).map(item =>
          `<option value="${escape(item.id)}">${escape(item.name)}</option>`).join('')}</select></label>
      <label>Цена закупки за шт, €<input type="number" name="costEuros" min="0" step="0.01"></label>
      <label><input type="checkbox" name="costIncludesIva" checked> Закупочная цена включает IVA</label>
      <label>Чек или фактура<input type="file" name="evidence" accept="application/pdf,image/png,image/jpeg"></label>
      <label>Примечание<input name="note" maxlength="300" placeholder="Поставка или источник"></label>
      <button type="submit">Записать приёмку</button></form>
      <p class="admin-muted">Если поставщик не выбран, добавьте примечание</p>
      ${movements.length ? `<ol class="movement-list">${movements.map(item => `<li>
        <strong>${escape(purposeLabels[item.purpose] || names[item.reason] || item.reason)}</strong>
        <span>${item.delta_on_hand > 0 ? '+' : ''}${item.delta_on_hand} на складе ·
          ${item.delta_reserved > 0 ? '+' : ''}${item.delta_reserved} резерв ·
          ${escape(new Date(item.created_at).toLocaleString('ru-RU'))}</span>
        <small>${escape([item.supplier_name,item.purchase_order_number,item.order_number,item.note,
          item.unit_cost_cents === null ? '' : `Закупка ${euros(item.unit_cost_cents)}${item.unit_cost_includes_iva === null ? '' : item.unit_cost_includes_iva ? ' с IVA' : ' без IVA'}`].filter(Boolean).join(' · '))}
          ${item.evidence_filename ? `<a href="/api/admin/inventory-movements/${encodeURIComponent(item.id)}/evidence" target="_blank" rel="noopener">Чек или фактура: ${escape(item.evidence_filename)}</a>` : ''}</small>
        ${!item.evidence_filename && ['receipt','adjustment'].includes(item.reason) && item.delta_on_hand > 0
          ? `<form data-movement-evidence="${escape(item.id)}"><label>Добавить чек без изменения остатка<input type="file" name="evidence" accept="application/pdf,image/png,image/jpeg" required></label><button type="submit">Прикрепить</button></form>` : ''}
      </li>`).join('')}</ol>` : '<p>Движений пока нет</p>'}`;
  } catch (error) { host.textContent = error.message; }
}
function urgentPaymentPanel(request) {
  if (request.external_sale_id) return `<p class="admin-muted">Оплачено вне сайта · ${escape(request.external_sale_reference || '')} · ${request.external_sale_fulfillment === 'paid_pending_delivery' ? 'Ожидает передачи' : 'Передано покупателю'}</p>${request.external_sale_fulfillment === 'paid_pending_delivery' ? `<form data-urgent-handoff="${escape(request.id)}"><button type="submit">Подтвердить передачу · доставка 0 €</button></form>` : ''}`;
  if (request.payment_status === 'paid') return '<p class="admin-muted">Ссылка оплачена</p>';
  if (request.stripe_checkout_url && new Date(request.payment_expires_at) > new Date())
    return `<div class="admin-card"><strong>Персональная ссылка на оплату</strong><input readonly value="${escape(request.stripe_checkout_url)}" aria-label="Ссылка на оплату"><p>Отправьте ссылку покупателю после звонка. Она действует 1 час. Заказ ${escape(request.order_number || '')}</p></div>`;
  if (request.order_number && request.payment_status !== 'failed')
    return '<p class="admin-muted">Срок ссылки истёк. Дождитесь подтверждения Stripe</p>';
  if (request.status === 'resolved') return '<p class="admin-muted">Заявка закрыта без оплаты</p>';
  return `<form data-urgent-offer="${escape(request.id)}" data-products-cents="${Number(request.payload?.productsCents) || 0}" class="admin-reply-form"><strong>После звонка с покупателем</strong><p>Согласуйте состав заказа, дату, время и стоимость доставки до создания ссылки</p><label>Дата доставки<input type="date" name="date" required></label><label>Время доставки<input type="time" name="time" required></label><label>Доставка, €<input type="number" name="deliveryEuros" min="0" max="100" step="0.01" required></label><output class="admin-muted" data-urgent-total>Итого: ${euros(request.payload?.productsCents || 0)}</output><button type="submit">Создать ссылку на оплату</button></form>
    <form data-urgent-external="${escape(request.id)}" class="admin-reply-form"><strong>Уже оплачено вне сайта</strong><label>Получено, €<input type="number" name="receivedEuros" min="0.01" step="0.01" required></label><label>Фактическая закупка, €<input type="number" name="productCostEuros" min="0" step="0.01" required></label><label>Канал оплаты<select name="paymentChannel"><option value="mono_ua">Mono</option><option value="bank_transfer">Банковский перевод</option><option value="cash">Наличные</option><option value="other">Другой</option></select></label><label>Что передали покупателю<input name="description" maxlength="300" required></label><fieldset><legend>Упаковка</legend><label><input type="checkbox" name="green_bag"> Зелёный пакет</label><label><input type="checkbox" name="sticker"> Наклейка</label><label><input type="checkbox" name="paper_coupon"> Бумажный купон</label><label><input type="checkbox" name="welcome_card"> Приветственная открытка</label></fieldset><label><input type="checkbox" name="handedOver"> Товар уже передан</label><button type="submit">Записать продажу и закрыть обращение</button></form>`;
}
function requestCard(request) {
  const statusLabel = {new:'Новое',in_progress:'В работе',resolved:'Закрыто'}[request.status] || 'Новое';
  const date = new Date(request.created_at).toLocaleString('ru-RU', {dateStyle:'short',timeStyle:'short'});
  return `<article class="request-item"><details ${request.id === openedRequestId ? 'open' : ''}><summary><span class="request-kind">${request.kind === 'return' ? 'Возврат' : request.kind === 'availability' ? 'Запрос товара' : request.kind === 'urgent' ? 'Срочная доставка' : request.kind === 'coupon' ? 'Промокод' : 'Поддержка'}</span>
    <span class="request-identity"><strong>${escape(request.email || request.contact_phone || 'Контакт не указан')}</strong><small>${escape(request.message)}</small></span>
    <span class="request-status request-status-${escape(request.status)}">${statusLabel}</span><time>${escape(date)}</time>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
    <div class="request-detail"><div class="request-facts">${request.kind === 'availability' ? `<span>Контакт: ${escape(request.contact_name)} · ${escape(request.contact_phone)}</span>` : `<span>Заказ: ${escape(request.order_number || 'Не указан')}</span>`}<span>Язык: ${request.locale === 'es' ? 'испанский' : request.locale === 'uk' ? 'украинский' : 'русский'}</span>
      ${request.kind === 'urgent' ? `<span>Контакт: ${escape(request.contact_name)} · ${escape(request.contact_phone)}</span><span>Товары: ${euros(request.payload?.productsCents || 0)}</span>` : request.kind === 'coupon' ? `<span>Телефон: ${escape(request.contact_phone || 'Не указан')}</span><span>Код: ${escape(request.payload?.code || 'Не указан')}</span>` : ''}${request.product_id ? `<span>Товар: ${escape(request.product_id)}${request.variant_id ? ` · ${escape(request.variant_id)}` : ''}${request.quantity ? ` · ${request.quantity} шт` : ''}</span>` : ''}</div>
      <p>${escape(request.message)}</p>${request.last_reply_at ? `<div class="request-last-reply"><strong>Последний ответ · ${escape(new Date(request.last_reply_at).toLocaleString('ru-RU'))}</strong><p>${escape(request.last_reply_message || '')}</p></div>` : ''}
      ${request.kind === 'urgent' ? urgentPaymentPanel(request) : ''}
      ${request.email ? `<form data-reply-id="${escape(request.id)}" class="admin-reply-form"><label>Ответ покупателю<textarea name="message" rows="4" minlength="2" maxlength="4000" required placeholder="${request.locale === 'es' ? 'Напишите ответ покупателю на испанском' : 'Напишите ответ покупателю на русском'}"></textarea></label><button type="submit">Отправить ответ</button></form>` : `<p class="admin-muted">Ответьте покупателю по телефону</p>`}
      <form data-request-id="${escape(request.id)}" class="request-status-form"><label>Статус<select name="status">${['new','in_progress','resolved'].map(status =>
        `<option value="${status}" ${status === request.status ? 'selected' : ''}>${({new:'Новое',in_progress:'В работе',resolved:'Закрыто'})[status]}</option>`).join('')}</select></label><button>Сохранить статус</button></form></div></details></article>`;
}
async function loadRequests() {
  const params = new URLSearchParams({page:String(requestPage)});
  if (requestSearch.trim()) params.set('q', requestSearch.trim());
  if (requestStatus !== 'all') params.set('status', requestStatus);
  const result = await api(`/api/admin/service-requests?${params}`);
  $('admin-content').innerHTML = `<section class="request-workspace"><div class="request-heading"><h2>Обращения</h2><p>Вопросы покупателей и возвраты</p></div>
    <div class="request-toolbar"><label>Поиск<input id="request-search" type="search" value="${escape(requestSearch)}" placeholder="Email, заказ или текст обращения"></label>
    <label>Статус<select id="request-status"><option value="all">Все статусы</option>${[['new','Новые'],['in_progress','В работе'],['resolved','Закрытые']].map(([value,label]) => `<option value="${value}" ${requestStatus === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
    <p class="request-count">${result.requests.length ? `Показано ${requestPage * 25 + 1}-${requestPage * 25 + result.requests.length}` : 'Обращений не найдено'}</p>
    <div class="request-list">${result.requests.map(requestCard).join('')}</div>
    <div class="request-pages"><button type="button" id="request-prev" ${requestPage === 0 ? 'disabled' : ''}>Назад</button><span>Страница ${requestPage + 1}</span><button type="button" id="request-next" ${result.hasMore ? '' : 'disabled'}>Дальше</button></div></section>`;
  message('');
}
const sellerFieldLabels = { legal_name:'Имя или название', tax_id:'NIF',
  street_address:'Адрес', postal_code:'Почтовый индекс', city:'Город' };
function renderFinance(data) {
  const profile = data.profile || {};
  const totals = data.totals || {};
  const realOrders = (data.orders || []).filter(order => !order.is_test);
  const testOrders = (data.orders || []).filter(order => order.is_test);
  const missingProfile = Object.entries(sellerFieldLabels).filter(([key]) => !profile[key]).map(([, label]) => label);
  $('admin-content').innerHTML = `<section class="admin-card"><h2>Финансы</h2>
    <p class="admin-muted">Суммы по реальным заказам покупателей. Тестовые платежи исключены</p>
    <div class="finance-totals"><div><strong>${euros(totals.paid_total_cents || 0)}</strong><span>Оплачено · ${totals.paid_orders || 0} ${countNoun(totals.paid_orders || 0,'заказ','заказа','заказов')}</span></div>
    <div><strong>${totals.awaiting_orders || 0}</strong><span>Ожидают оплаты</span></div>
    <div><strong>${totals.refunded_orders || 0}</strong><span>Возвращены</span></div></div></section>
    <section><h2>Расчёты заказов покупателей</h2>
    ${realOrders.length ? `<div class="finance-orders">${realOrders.map(order => `<article class="admin-card finance-order">
      <div><strong>${escape(order.number)}</strong><small>${escape(order.customer_name)} · ${escape(shortDate(order.created_at))}</small></div>
      <div><strong>${euros(order.total_cents)}</strong><small>${escape(order.payment_status === 'paid' ? 'Оплачен' : order.payment_status === 'refunded' ? 'Возврат' : 'Не оплачен')} · ${order.lines_without_tax || order.delivery_tax_missing ? 'Ставки IVA требуют проверки' : 'Ставки IVA сохранены'}</small></div>
      <button type="button" data-finance-order="${escape(order.id)}">Проверить расчёт</button>
      <div class="finance-preview" id="finance-preview-${escape(order.id)}" hidden></div></article>`).join('')}</div>` : '<p class="admin-card">Реальных заказов пока нет</p>'}</section>
    <details class="admin-card finance-settings-panel"><summary>Реквизиты и IVA для будущих счетов${disclosureIcon}</summary>
    <p class="admin-muted">Эти поля нужны для подготовки счетов и внутреннего расчёта IVA. Сейчас форма не выпускает счета и не блокирует продажи. Контакты магазина указаны в <a href="/legal.html" target="_blank" rel="noopener noreferrer">юридической информации</a></p>
    <p class="admin-muted">${missingProfile.length ? `Не заполнено: ${escape(missingProfile.join(', '))}` : 'Основные реквизиты заполнены'} · Ставка IVA не указана у ${data.taxCoverage?.missing_sku_rates ?? 0} из ${data.taxCoverage?.active_skus ?? 0} SKU</p>
    <form data-finance-settings class="finance-settings">
      <label>Имя или юридическое название<input name="legalName" maxlength="160" value="${escape(profile.legal_name)}"></label>
      <label>NIF<input name="taxId" maxlength="40" value="${escape(profile.tax_id)}"></label>
      <label>Адрес<input name="streetAddress" maxlength="200" value="${escape(profile.street_address)}"></label>
      <label>Почтовый индекс<input name="postalCode" maxlength="20" value="${escape(profile.postal_code)}"></label>
      <label>Город<input name="city" maxlength="100" value="${escape(profile.city)}"></label>
      <label>Провинция<input name="province" maxlength="100" value="${escape(profile.province)}"></label>
      <label>Email<input name="contactEmail" type="email" maxlength="160" value="${escape(profile.contact_email)}"></label>
      <label>IVA доставки, %<input name="deliveryTaxPercent" type="number" min="0" max="100" step="0.01" value="${profile.delivery_tax_rate_bps === null || profile.delivery_tax_rate_bps === undefined ? '' : profile.delivery_tax_rate_bps / 100}" placeholder="После проверки"></label>
      <button type="submit">Сохранить данные</button></form>
    <p class="admin-muted">Новые ставки применяются к будущим заказам. Ставки товаров задаются в разделе «Цены и остатки»</p></details>
    ${testOrders.length ? `<details class="admin-card finance-test-history"><summary>История тестовых платежей · ${testOrders.length}${disclosureIcon}</summary><p class="admin-muted">${totals.test_paid_orders || 0} оплаченных тестовых заказов на ${euros(totals.test_paid_total_cents || 0)} не входят в выручку магазина</p><ul>${testOrders.map(order => `<li>${escape(order.number)} · ${euros(order.total_cents)} · ${escape(order.payment_status === 'paid' ? 'Оплачен' : order.payment_status === 'refunded' ? 'Возврат' : 'Не оплачен')}</li>`).join('')}</ul></details>` : ''}`;
}
async function loadFinancePreview(button) {
  const host = document.getElementById(`finance-preview-${button.dataset.financeOrder}`);
  if (!host) return;
  if (!host.hidden) { host.hidden = true; return; }
  host.hidden = false;
  host.textContent = 'Загружаю расчёт';
  try {
    const { preview } = await api(`/api/admin/finance/orders/${encodeURIComponent(button.dataset.financeOrder)}`);
    const missing = [
      ...preview.missingSellerFields.map(field => sellerFieldLabels[field] || field),
      ...preview.missingTaxVariants.map(id => `IVA для ${id}`),
      ...(preview.missingDeliveryTax ? ['IVA доставки'] : [])
    ];
    host.innerHTML = `<p><strong>Внутренний расчёт ${escape(preview.orderNumber)}</strong></p>
      <ul>${preview.lines.map(line => `<li>${escape(line.name)} · ${escape(line.variantLabel)} · ${line.quantity} шт
        <span>${euros(line.grossCents)}${line.taxCents === null ? ' · IVA не указана' : ` · IVA ${line.taxRateBps / 100}%: ${euros(line.taxCents)}`}</span></li>`).join('')}</ul>
      <p>Скидка: ${euros(preview.discountCents)} · Доставка: ${euros(preview.deliveryCents)} · Итого: <strong>${euros(preview.totalCents)}</strong></p>
      ${preview.taxComplete ? `<p>Основа: ${euros(preview.netTotalCents)} · IVA: ${euros(preview.taxTotalCents)}</p>` : ''}
      <p class="admin-muted">${missing.length ? `Для будущего оформления нужно заполнить: ${escape(missing.join(', '))}` : 'Расчёт заполнен, выпуск фактуры пока не подключён'}</p>`;
  } catch (error) { host.textContent = error.message; }
}
const salePaymentLabel = channel => ({ Stripe: 'Stripe', cash: 'Наличные',
  privatbank_ua: 'PrivatBank', uah_card_transfer: 'Перевод гривны на карту',
  bank_transfer: 'Банковский перевод', card_terminal: 'Терминал',
  not_recorded: 'Способ оплаты не указан', other: 'Другое' })[channel] || channel || 'Не указан';
const purchaseDate = sale => sale.day ? sale.day.split('-').reverse().join('.') : shortDate(sale.date);
const purposeLabels = { personal:'Для себя', gift:'Подарки к заказам', marketing:'Маркетинг' };

function marketingDetails(d) {
  return d.items.map(x => `<small>${escape(x.name)}${x.qty ? ' × '+x.qty : ''}${x.parts>1?' из '+x.parts:''} · ${x.cents == null ? (x.cost1e4*x.qty/10000).toFixed(4)+' €' : euros(x.cents)} · ${escape(x.source)}${x.sku?' · '+escape(x.sku)+' · целых останется '+x.after:''}</small>`).join('') +
    (d.packagingCents ? `<small>Всего упаковка · ${euros(d.packagingCents)}</small>` : '') +
    d.retained.map(x=>`<small>Отложено · ${escape(x.name)} × ${x.qty} · ${euros(x.cents)}</small>`).join('');
}

function marketingRows(book, product, preliminary) {
  const rows = book.events.map(e=>`<li><span>${escape(e.title)}<small>${escape(e.spent_on)} · ${escape(e.reference)}</small>${marketingDetails(e.details)}</span><b>${euros(e.details.total)}</b></li>`);
  rows.push(...book.standalone.map(product));
  if (book.reserves.length) {
    rows.push(`<li>Остаток для подарков · вне расходов<b>${euros(book.reserves.reduce((s,x)=>s+x.cents,0))}</b></li>`);
    rows.push(...book.reserves.map(x=>product({name:x.name,quantity:x.remaining,costCents:x.cents})));
  }
  for (const r of book.reserves.filter(x=>x.retailTarget)) {
    rows.push(`<li><form data-retail-split="${escape(r.id)}" data-target="${escape(r.retailTarget)}"
      data-qty="${r.remaining}" data-cents="${r.cents}">
      <small>${escape(r.retailTarget)} · ${r.remaining} шт · ${euros(r.cents)}</small>
      <button type="submit">Перенести на склад для продажи</button></form></li>`);
  }
  rows.push(`<li>Результат после маркетинга${preliminary?' · предварительно':''}<b>${book.business==null?'Нет данных':euros(book.business)}</b></li>`,
    '<li><button type="button" data-marketing-open>Добавить расход без продажи</button></li>');
  return rows;
}

$('admin-content').addEventListener('click', async event => {
  const button = event.target.closest('[data-marketing-open]');
  if (!button) return;
  button.disabled = true;
  try {
    const choices = await api('/api/admin/manual-operation/choices');
    const field = (name,label,max=999)=>`<label>${escape(label)}<input type="number" min="0" max="${max}" name="${name}" placeholder="0"></label>`;
    button.parentElement.innerHTML = `<form id="marketing-form">
      <label>Название расхода<input name="title" required maxlength="200"></label>
      <label>Дата расхода · ГГГГ-ММ-ДД<input name="date" required placeholder="2026-12-01"></label>
      <label>Основание · уникальный номер чека или события<input name="reference" required maxlength="200"></label>
      <label>Ранее списанный приз<select name="previous"><option value="">Не связывать</option>
      ${choices.giftWriteoffs.map(x=>`<option value="${escape(x.id)}">${escape(x.name)} × ${x.quantity} · ${escape(new Date(x.created_at).toLocaleDateString('ru-RU'))} · ${escape(x.note)}</option>`).join('')}</select></label>
      <details><summary>Посмотреть складские SKU</summary>${choices.variants.filter(x=>x.costCents).map(x=>`<small>${escape(x.name)} · ${escape(x.label)} · ${x.available} шт · ${escape(x.variantId)}</small>`).join('')}</details>
      <label>Склад · SKU | количество<textarea name="stock" rows="2"></textarea></label>
      <small>По строке на SKU. Чтобы открыть одну коробку, укажите SKU | выдано пачек | пачек в коробке</small>
      <label>По чеку · название | сумма в евро за штуку<textarea name="direct" rows="3"></textarea></label>
      <label>Из чека в остаток · название | сумма в евро за штуку<textarea name="keep" rows="2"></textarea></label>
      <small>Каждая штука в отдельной строке, цена с налогами</small>
      ${choices.reserves.length?'<strong>Использовать из остатка</strong>':''}
      ${choices.reserves.map(x=>field('use-'+x.id,x.name+' · есть '+x.remaining,x.remaining)).join('')}
      <strong>Упаковка и полиграфия</strong>
      ${choices.packaging.map(x=>field('pack-'+x.code,x.name)).join('')}
      <div data-preview></div><button type="submit">Проверить расход</button></form>`;
  } catch (e) { button.disabled=false; message(e.message); }
});

function clearPreview(form) {
  delete form.dataset.hash;
  form.querySelector('[data-preview]').textContent='';
  form.querySelector('button').textContent='Проверить расход';
}
$('admin-content').addEventListener('input', e=>{
  if (e.target.form?.id==='marketing-form') clearPreview(e.target.form);
});

async function submitMarketing(form,v) {
  const lines = k=>v.get(k).split(/\r?\n/).filter(s=>s.trim()).map(s=>s.split('|').map(t=>t.trim()));
  const counts = prefix=>Object.fromEntries([...v].filter(([key,value])=>key.startsWith(prefix)&&Number(value))
    .map(([key,value])=>[key.slice(prefix.length),Number(value)]));
  const stock = lines('stock').map(([sku,n,parts='1',extra])=>({sku,qty:extra==null?Number(n):0,parts:Number(parts)}));
  const direct = ['direct','keep'].flatMap(k=>lines(k).map(([name,value,extra])=>{
    if (extra!=null || !/^\d+([.,]\d{1,2})?$/.test(value)) throw new Error('Проверьте строки чека');
    return {name,cents:Math.round(Number(value.replace(',','.'))*100),keep:k==='keep'};
  }));
  const result = await api('/api/admin/marketing','POST',{title:v.get('title'),date:v.get('date'),
    reference:v.get('reference'),previous:v.get('previous'),stock,direct,packaging:counts('pack-'),
    reserve:counts('use-'),confirm:form.dataset.hash});
  if (result.event) {
    await load();
    const card = document.querySelector('[data-marketing-open]')?.closest('details');
    if (card) card.open=true;
    message('Расход сохранён · '+euros(result.total));
  } else {
    form.dataset.hash=result.hash;
    form.querySelector('[data-preview]').innerHTML=marketingDetails(result.details);
    form.querySelector('button').textContent='Провести расход · '+euros(result.details.total);
  }
}

function purposePanel({book, totals = {}, sales = [], personalExpenses = [], marketing = []}) {
  const product = item => `<li><span>${escape(item.name)} · ${item.quantity} шт</span>
    <b>${item.costCents == null ? 'Нет цены' : euros(item.costCents)}</b></li>`;
  const gifts = sales.filter(sale => sale.giftCostCents > 0).map(sale =>
    `<li><span>${escape(sale.customer)} · ${escape(purchaseDate(sale))}
    <small>${(sale.giftItems || []).map(g => escape(g.name)).join(', ')}</small></span><b>${euros(sale.giftCostCents)}</b></li>`);
  const card = (key, amount, hint, rows) => `<details class="purpose-card">
    <summary><span>${purposeLabels[key]}${disclosureIcon}</span>
    <strong>${amount == null ? 'Нет данных' : euros(amount)}</strong><small>${hint}</small></summary>
    <ul>${rows.join('') || '<li>Нет записей</li>'}</ul></details>`;
  return `<section class="purpose-panel" aria-label="Товары по назначению">
    ${card('personal', totals.personalExpenseCents, 'Все личные покупки и товары для своих питомцев', personalExpenses.map(product))}
    ${card('gift', totals.giftCostCents, 'Уже учтены в оплаченных заказах', gifts)}
    ${book ? card('marketing', book.total, 'Товары, покупки и упаковка вне продаж', marketingRows(book, product, totals.margin?.preliminary)) : card('marketing', totals.marketingProductCents, 'Товары для акций и призы', marketing.map(product))}
    </section>`;
}

function stockUse(items) {
  const uses = items.flatMap(item => item.uses || []);
  return Object.entries(purposeLabels).map(([key,title]) => {
    const rows = uses.filter(row => row.purpose === key);
    if (!rows.length) return '';
    const value = rows.some(row => row.cost == null) ? 'нет цены' : euros(rows.reduce((sum,row) => sum + row.cost,0));
    return `<small>${title} · ${value}</small>`;
  }).join('');
}

function batchLinks(item) {
  if (item.noReceiptAtIssue) return '<small>До выдачи поступлений не найдено</small>';
  if (!item.receipts?.length) return '';
  const lines = item.receipts.map(b => {
    const title = escape([shortDate(b.date), b.units + ' шт', b.label].filter(Boolean).join(' · '));
    if (!b.attached) return title + ' · файл не привязан';
    const url = b.deliveryId ? 'supplier-deliveries/' + encodeURIComponent(b.deliveryId) + '/document'
      : 'inventory-movements/' + encodeURIComponent(b.id) + '/evidence';
    return `<a href="/api/admin/${url}">${title}</a>`;
  });
  return `<small>Поступления SKU · ${lines.join('<br>')}</small>`;
}

function auditWarnings({ missingDocuments, expenseIssues, historyUnavailable }) {
  const advice = {
    personal:'Товар ушёл со склада без записи «Для себя». Сверьте расход без повторного списания',
    cost:'Неизвестна стоимость расхода. Уточните закупку с налогами',
    difference:'Суммы расхода и выбытия различаются. Сверьте себестоимость партии',
    gift:'Стоимость подарка не подтверждена. Сверьте расход с заказом для расчёта маржи'
  };
  const lines = [...(missingDocuments || []).map(d =>
    `${escape(d.label || d.variants[0])} · нет файла у поступлений (${d.variants.length}). Прикрепите оригинал в истории склада без повторной приёмки`),
    ...(expenseIssues || []).map(e => escape(e.label) + ' · ' + advice[e.problem])];
  if (historyUnavailable) lines.push('История проверок недоступна');
  if (missingDocuments == null) lines.push('Проверка документов недоступна');
  if (expenseIssues == null) lines.push('Проверка расходов недоступна');
  return lines.length ? `<details class="capital-warnings"><summary>Документы и расходы · проверить ${lines.length}</summary>
    <ul>${lines.map(line => `<li>${line}</li>`).join('')}</ul></details>` : '';
}

function capitalPanel(data) {
  if (!data) return '';
  const percent = row => row.bought ? Math.round(row.sold * 1000 / row.bought) / 10 : 0;
  const columns = [['bought','Закуплено'],['sold','Продано'],
    ...(data.pending ? [['pending','Ждём оплату']] : []),['left','На складе']];
  const values = row => columns.map(([key,title]) =>
    `<span><small>${title}</small>${euros(row[key])}</span>`).join('');
  const grid = data.pending ? 'capital-row has-pending' : 'capital-row';
  const groups = data.groups.map(g => `<details class="capital-group">
    <summary class="${grid}"><span>${disclosureIcon}<b>${escape(g.name)}</b>
      <small>${percent(g).toLocaleString('ru-RU')}% продано</small>
      <progress aria-label="Продано по себестоимости" value="${g.sold}" max="${g.bought}"></progress>${stockUse(g.items)}
    </span>${values(g)}</summary>
    ${g.items.map(item => `<div class="${grid} capital-item"><span>${escape(item.name)}
      <small>${escape(item.id)} · осталось ${item.stock} шт</small>${stockUse([item])}</span>${values(item)}</div>`).join('')}
    </details>`).join('');
  const issues = [...data.gaps.map(i => `${escape(i.name)} · ${escape(i.reason)}. Исключено из итогов`),
    ...data.differences.map(i => `${escape(i.name)} · в продаже закупка ${euros(i.recorded)}, по партии ${euros(i.cost)}`)];
  return `<section class="capital" aria-label="Капитал в товаре">
    <h3>Капитал в товаре</h3>
    <p>Только товар для продажи, по закупке с налогами. Резерв остаётся на складе${data.gaps.length ? '. Итоги неполные' : ''}</p>
    <div class="capital-summary">${[columns.at(-1), ...columns.slice(0,-1)].map(([key,title]) =>
      `<div><span>${title}</span><strong>${euros(data[key])}</strong></div>`).join('')}</div>
    ${issues.length ? `<details class="capital-warnings"><summary>Проверить расхождения · ${issues.length}</summary><ul>${issues.map(i=>`<li>${i}</li>`).join('')}</ul></details>` : ''}
    <div class="${grid} capital-labels"><span>Поставщик</span>${columns.map(([,title])=>`<span>${title}</span>`).join('')}</div>
    ${groups || '<p>Нет подтверждённых закупок для расчёта</p>'}
    <p>В строках поставщиков показаны только товары со склада. Личные покупки вне склада входят в общий итог «Для себя»</p>
  </section>`;
}

function neighborUsage(promo) {
  if (!promo) return '';
  const remaining = Math.max(0, promo.max_uses - promo.used_count);
  const pending = promo.pending_uses ? ` · Ждут оплаты — ${promo.pending_uses}` : '';
  return `<p class="sales-home-caveat"><strong>${escape(promo.code)}</strong> · Покупателей с оплатой — <b>${promo.paid_buyers}</b>${pending} · Осталось <b>${remaining} из ${promo.max_uses}</b>${promo.active ? '' : ' · Отключён'}</p>`;
}

function renderOverview(data, recurringDue = [], salesDashboard = { totals: {}, sales: [] }) {
  const realRecurringDue = recurringDue.filter(plan => !plan.isTest).length;
  const { totals = {}, sales = [] } = salesDashboard;
  const missingFees = sales.filter(sale => sale.kind === 'site' && sale.stripeFeeCents === null);
  const estimate = totals.margin;
  const knownResult = estimate?.resultCents ?? null;
  const margin = knownResult !== null && estimate.revenueCents > 0
    ? `${Math.round(knownResult / estimate.revenueCents * 1000) / 10}%` : 'Нет данных';
  const missingCosts = sales.filter(sale => sale.kind === 'site' ? sale.salesMargin?.resultCents === null : sale.spreadCents === null);
  const resultNotes = [
    ...(estimate && estimate.saleCount < totals.purchases ? [`В расчёте ${estimate.saleCount} из ${totals.purchases} оплаченных продаж`] : []),
    ...(missingCosts.length ? [`Нет закупочных цен по ${missingCosts.map(sale => escape(sale.reference)).join(', ')}`] : []),
    ...(missingFees.length ? [`Нет суммы комиссии Stripe по ${missingFees.map(sale => escape(sale.reference)).join(', ')}`] : [])
  ];
  $('admin-content').innerHTML = `<section class="sales-home"><div class="sales-home-heading"><div><h2>Продажи магазина</h2>
    <p class="admin-muted">Все оплаченные покупки через сайт и вне сайта, без тестов</p></div>
    <div class="sales-home-actions"><button type="button" data-manual-open="sale">${plusIcon} Продажа</button><button type="button" data-manual-open="personal">${plusIcon} Для себя</button></div></div>
    <section id="manual-operation-panel" class="admin-card manual-operation" hidden></section>
    <div class="audit-overview overview-grid sales-home-metrics">
      <div><strong>${totals.purchases ?? 0}</strong><span>Покупки всего · ${totals.sitePurchases ?? 0} на сайте, ${totals.externalPurchases ?? 0} вне сайта</span></div>
      <div><strong>${euros(totals.receivedCents || 0)}</strong><span>Получено от покупателей</span></div>
      <div><strong>${knownResult === null ? 'Нет данных' : euros(knownResult)}</strong><span>Осталось после расходов</span></div>
      <div><strong>${margin}</strong><span>Маржа</span></div>
    </div>
    ${resultNotes.length ? `<details class="capital-warnings"><summary>Расхождения по продажам · ${resultNotes.length}</summary><ul>${resultNotes.map(note => `<li>${note}</li>`).join('')}</ul></details>` : ''}
    <details class="sales-calculation"><summary>Как получился результат</summary><p class="admin-muted sales-home-caveat">В закупке проданных товаров не учитываются непроданные остатки склада. IVA отдельно сейчас не выделяем. Записаны имена ${totals.knownBuyers ?? 0} покупателей${totals.unknownBuyerPurchases ? `; у ${totals.unknownBuyerPurchases} ${countNoun(totals.unknownBuyerPurchases,'покупки','покупок','покупок')} имя не уточнено` : ''}</p>
    <section class="sales-home-breakdown"><div class="sales-home-breakdown-grid">
      <div><span>Получено от покупателей</span><strong>${euros(totals.receivedCents || 0)}</strong></div>
      <div><span>В том числе за доставку</span><strong>${euros(totals.deliveryRevenueCents || 0)}</strong></div>
      <div><span>Закупка проданных товаров</span><strong>${totals.productCostCents === null ? 'Нет данных по части продаж' : euros(totals.productCostCents)}</strong></div>
      <div><span>Фактически выданная упаковка</span><strong>${euros(totals.packagingCostCents || 0)}</strong></div>
      <div><span>Подарки к заказам</span><strong>${totals.giftCostCents == null ? 'Нет данных' : euros(totals.giftCostCents)}</strong></div>
      <div><span>Доставка клиентам с учётом оценок</span><strong>${euros(totals.deliveryCostCents || 0)}</strong></div>
      <div><span>Другие записанные расходы</span><strong>${euros(totals.otherCostCents || 0)}</strong></div>
      <div><span>Комиссия Stripe</span><strong>${totals.stripeFeeCents === null ? `Нет данных по ${missingFees.length} ${countNoun(missingFees.length,'заказу','заказам','заказам')}` : euros(totals.stripeFeeCents)}</strong></div>
      <div><span>Применённые скидки</span><strong>${euros(totals.discountCents || 0)}</strong></div>
      <div><span>До комиссии Stripe</span><strong>${totals.calculatedSpreadCents === null ? 'Нет данных по части продаж' : euros(totals.calculatedSpreadCents)}</strong></div>
    </div><p class="admin-muted">Скидки уже уменьшают полученную сумму и не вычитаются второй раз. В расходах на доставку показаны внесённые суммы</p></section>
    </details>
    ${totals.fulfillmentToConfirm ? `<div class="sales-home-alert"><strong>${totals.fulfillmentToConfirm} ${countNoun(totals.fulfillmentToConfirm,'заказ','заказа','заказов')} в системе не отмечено завершённым</strong><span>Если заказ уже передан покупателю, откройте «Продажи» и сохраните статус «Доставлен» или «Выдан»</span></div>` : ''}
    ${totals.missingPaymentChannel ? `<div class="sales-home-alert"><strong>У ${totals.missingPaymentChannel} продажи не записан способ оплаты</strong><span>Сумма получена; канал платежа ещё нужно уточнить</span></div>` : ''}
    ${totals.externalDocumentsPending ? `<p class="admin-muted">По ${totals.externalDocumentsPending} ${countNoun(totals.externalDocumentsPending,'продаже','продажам','продажам')} вне сайта вид, номер и оформление документа не записаны. Оплата и списание склада учитываются отдельно</p>` : ''}
    ${neighborUsage(data.neighborCoupon)}
    ${purposePanel(salesDashboard)}
    ${capitalPanel(salesDashboard.capital)}
    ${auditWarnings(salesDashboard)}
    <h3>Покупки</h3><div class="sales-home-list">${sales.length ? sales.map(sale => {
      const marginNote = salesMarginNote(sale.salesMargin) ||
        (sale.pendingCosts?.length ? `Уточняются: ${sale.pendingCosts.map(cost => externalPendingCostLabel[cost]).filter(Boolean).join(', ')}` : '');
      const saleResult = sale.kind === 'site' ? sale.salesMargin?.resultCents : sale.spreadCents;
      const purchaseCost = sale.productCostCents ?? sale.salesMargin?.purchaseCostCents;
      return `<details class="admin-card sales-home-sale"><summary class="sales-home-sale-head"><span><strong>${escape(sale.customer)}</strong><small>${escape(purchaseDate(sale))}${sale.dateBasis === 'confirmation' ? ' · дата сообщения' : ''} · Оплачено · ${fulfillmentText(sale.status)}</small></span><span><strong>${euros(sale.grossCents)}</strong><small>${saleResult == null ? 'Расходы уточняются' : 'Осталось ' + euros(saleResult)}</small>${disclosureIcon}</span></summary>
      <div class="sales-home-sale-body"><p class="admin-muted">${escape(sale.reference)} · ${sale.kind === 'site' ? 'Сайт' : 'Вне сайта'} · ${escape(salePaymentLabel(sale.paymentChannel))}</p><div class="sales-home-products">${sale.items.map(item => `<div class="sales-home-product">${item.imagePath ? `<img src="${escape(item.imagePath)}" alt="" loading="lazy">` : '<span class="sales-home-no-image"></span>'}<span><strong>${escape(item.name)}</strong><small>${escape(item.variant || '')} · ${item.quantity} шт × ${euros(item.unitPriceCents)}</small>${batchLinks(item)}</span></div>`).join('')}</div>
      <div class="sales-home-sale-costs"><div><span>Получено</span><strong>${euros(sale.grossCents)}</strong></div>${sale.extraReceivedCents ? `<div><span>Сверх стоимости товаров</span><strong>${euros(sale.extraReceivedCents)}</strong></div>` : ''}
      ${sale.discountCents ? `<div><span>Скидка уже учтена в оплате</span><strong>${euros(sale.discountCents)}</strong></div>` : ''}
      ${sale.deliveryRevenueCents ? `<div><span>Получено за доставку</span><strong>${euros(sale.deliveryRevenueCents)}</strong></div>` : ''}
      <div><span>Закупка товаров</span><strong>${purchaseCost == null ? 'Нет себестоимости' : euros(purchaseCost)}${purchaseCost != null && sale.productCostCents === null ? ' · предварительно' : ''}</strong></div><div><span>Упаковка</span><strong>${sale.pendingCosts?.includes('packaging') ? 'Не внесена' : euros(sale.packagingCostCents)}</strong></div><div><span>Подарки</span><strong>${euros(sale.giftCostCents)}</strong></div>
      ${sale.deliveryCostCents ? `<div><span>Расход на доставку</span><strong>${euros(sale.deliveryCostCents)}</strong></div>` : ''}${sale.otherCostCents ? `<div><span>Другие расходы</span><strong>${euros(sale.otherCostCents)}</strong></div>` : ''}
      ${sale.kind === 'site' ? `<div><span>Комиссия Stripe</span><strong>${sale.stripeFeeCents === null ? 'Нет данных' : euros(sale.stripeFeeCents)}</strong></div>` : ''}
      <div class="sales-home-sale-result"><span>Осталось</span><strong>${saleResult == null ? 'Нет закупочной цены' : euros(saleResult)}</strong></div></div>
      ${marginNote ? `<p class="admin-muted">${marginNote}</p>` : ''}
      ${sale.packagingItems.length ? `<p class="sales-home-extras"><strong>Упаковка:</strong> ${sale.packagingItems.map(item => `${escape(item.name)} × ${item.quantity}`).join(' · ')}</p>` : ''}
      ${sale.giftItems.length ? `<p class="sales-home-extras"><strong>Подарки:</strong> ${sale.giftItems.map(item => `${escape(item.name)} × ${item.quantity}`).join(' · ')}</p>` : ''}
      ${sale.cashExpenses.length ? `<p class="sales-home-extras"><strong>Дополнительные расходы:</strong> ${sale.cashExpenses.map(item => `${escape(item.name)} · ${euros(item.amountCents)}`).join(' · ')}</p>` : ''}
      <details class="sales-home-add-cost"><summary>Добавить фактически оплаченный расход</summary><form data-sale-expense="${escape(sale.kind)}" data-sale-id="${escape(sale.id)}"><label>Что оплачено<input name="description" required maxlength="140" placeholder="Например, такси до клиента"></label><label>Категория<select name="kind"><option value="delivery">Доставка</option><option value="other">Другое</option></select></label><label>Сумма, €<input name="amountEuros" type="number" min="0.01" max="10000" step="0.01" required></label><button type="submit">Записать расход</button></form></details>
      ${sale.kind === 'site' && sale.status !== 'delivered' ? '<p class="admin-muted">Передача покупателю в системе не отмечена</p>' : ''}
      </div></details>`;
    }).join('') : '<p class="admin-card">Оплаченных покупок пока нет</p>'}</div></section>
    ${realRecurringDue ? `<div class="sales-home-alert"><strong>Регулярные заказы к проверке: ${realRecurringDue}</strong><button type="button" data-go-tab="recurring">Открыть</button></div>` : ''}`;
}
const plusIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
function manualLineHtml(item, index, gift = false) {
  return `<div class="manual-line" data-manual-line="${gift ? 'gift' : index}">
    ${item.imagePath ? `<img src="${escape(item.imagePath)}" alt="">` : '<span class="sales-home-no-image"></span>'}
    <div><strong>${escape(item.name)}</strong><small>${escape(item.label)} · ${escape(item.variantId)} · на складе ${item.available} шт</small></div>
    <label>Шт<input name="quantity" type="number" min="1" max="${item.available}" value="${item.quantity || 1}" required></label>
    ${manualMode === 'sale' && !gift ? `<label>Цена продажи, €<input name="price" inputmode="decimal" value="${item.priceCents === null ? '' : (item.priceCents / 100).toFixed(2)}" placeholder="Укажите цену" required></label>` : ''}
    <label>${manualMode === 'sale' && !gift ? 'Себестоимость' : 'Закупка с налогами'}, €/шт<input name="cost" inputmode="decimal" value="${item.costCents === null ? '' : (item.costCents / 100).toFixed(2)}" placeholder="Не внесена" ${manualMode !== 'sale' || gift ? 'required' : ''}></label>
    ${manualMode === 'sale' && !gift ? `<label class="manual-tax-status"><input type="checkbox" name="taxesConfirmed" ${item.taxesConfirmed ? 'checked' : ''}> IVA и recargo учтены</label>` : ''}
    <button type="button" data-manual-remove="${gift ? 'gift' : index}" aria-label="Убрать товар"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button></div>`;
}
function renderManualResults() {
  const host = $('manual-search-results');
  if (!host) return;
  const query = $('manual-search')?.value.trim().toLocaleLowerCase() || '';
  host.innerHTML = query.length < 2 ? '<p class="admin-muted">Введите название или SKU</p>' :
    manualChoices.filter(item => `${item.name} ${item.label} ${item.variantId}`.toLocaleLowerCase().includes(query))
      .slice(0, 12).map(item => `<div class="manual-result"><span><strong>${escape(item.name)}</strong><small>${escape(item.label)} · ${escape(item.variantId)} · ${item.available} шт · ${item.priceCents === null ? 'Цена уточняется' : euros(item.priceCents)}</small></span><button type="button" data-manual-add="${escape(item.variantId)}">Добавить</button>${manualMode === 'sale' ? `<button type="button" data-manual-gift="${escape(item.variantId)}">Подарок</button>` : ''}</div>`).join('') || '<p class="admin-muted">На складе нет подходящего SKU</p>';
}
function renderManualPanel() {
  const host = $('manual-operation-panel');
  if (!host) return;
  host.hidden = false;
  host.innerHTML = `<div class="manual-head"><div><h2>${manualMode === 'sale' ? 'Продажа вне сайта' : 'Для себя'}</h2><p class="admin-muted">${manualMode === 'sale' ? 'Запишите фактически выданные товары и укажите статус оплаты' : 'Запишите товары, взятые со склада для себя'}</p></div><button type="button" data-manual-close aria-label="Закрыть">Закрыть</button></div>
    <label class="manual-search-label">Найти товар<input id="manual-search" type="search" autocomplete="off" placeholder="Название или SKU"></label><div id="manual-search-results" class="manual-results"></div>
    <form id="manual-operation-form"><input type="hidden" name="idempotencyKey" value="${crypto.randomUUID()}">
      <h3>Товары</h3><div class="manual-lines">${manualLines.map((item,index) => manualLineHtml(item,index)).join('') || '<p class="admin-muted">Пока не выбраны</p>'}</div>
      ${manualMode === 'sale' ? `<h3>Покупатель и оплата</h3><div class="manual-fields"><label>Покупатель<input name="customer" maxlength="140" placeholder="Имя или контакт" required></label><label>Оплата<select name="paymentStatus"><option value="pending">Ожидается</option><option value="paid">Получена</option></select></label><label>Сумма оплаты, €<input name="received" inputmode="decimal" value="${(manualLines.reduce((sum,item) => sum + (item.priceCents || 0) * (item.quantity || 1),0) / 100).toFixed(2)}" required></label><label>Способ оплаты<select name="payment">${externalPaymentOptions()}</select></label></div>
      <h3>Выданная упаковка</h3><label><input type="checkbox" name="unknown-packaging"> Упаковка уточняется</label><div class="manual-materials">${manualPackaging.map(item => `<label>${escape(item.name)} <small>${euros(Math.round(item.cost1e4 / 100))}/шт</small><input name="material-${escape(item.code)}" type="number" min="0" max="999" value="0"></label>`).join('')}</div>
      <h3>Подарок товаром</h3><div class="manual-lines">${manualGift ? manualLineHtml(manualGift,0,true) : '<p class="admin-muted">Если подарок был, найдите его выше и нажмите «Подарок»</p>'}</div>
      ${manualGiftWriteoffs.length ? `<label>Уже списанный подарок<select name="giftWriteoffId"><option value="">Не выбран</option>${manualGiftWriteoffs.map(item => `<option value="${escape(item.id)}">${escape([shortDate(item.created_at),item.name,item.label,`${item.quantity} шт`,item.note].filter(Boolean).join(' · '))}</option>`).join('')}</select></label>` : ''}
      <h3>Фактически оплаченные расходы</h3><label><input type="checkbox" name="unknown-delivery"> Транспорт уточняется</label><label><input type="checkbox" name="unknown-other"> Другие расходы уточняются</label><div class="manual-fields"><label>Транспорт, €<input name="deliveryCost" inputmode="decimal" placeholder="Если был"></label><label>Другой расход<input name="otherDescription" maxlength="140" placeholder="Что оплачено"></label><label>Сумма другого расхода, €<input name="otherCost" inputmode="decimal" placeholder="Если был"></label></div>` : ''}
      <p id="manual-summary" class="manual-summary"></p><button type="submit" class="manual-save">${manualMode === 'sale' ? 'Записать выдачу' : 'Записать личный расход'}</button></form>`;
  renderManualResults();
  updateManualSummary();
}
function captureManualLines(strict = false) {
  document.querySelectorAll('.manual-line').forEach(row => {
    const item = row.dataset.manualLine === 'gift' ? manualGift : manualLines[Number(row.dataset.manualLine)];
    if (!item) return;
    item.quantity = Number(row.querySelector('[name=quantity]')?.value || 1);
    const price = row.querySelector('[name=price]');
    const cost = row.querySelector('[name=cost]');
    item.taxesConfirmed = row.querySelector('[name=taxesConfirmed]')?.checked ?? item.taxesConfirmed;
    if (price) { try { item.priceCents = eurosInputCents(price.value, true); } catch { item.priceCents = null; } }
    if (cost) {
      try { item.costCents = eurosInputCents(cost.value, true); }
      catch (error) { if (strict) throw error; item.costCents = null; }
    }
  });
}
function updateManualRows() {
  const lists = document.querySelectorAll('#manual-operation-panel .manual-lines');
  if (lists[0]) lists[0].innerHTML = manualLines.map((item,index) => manualLineHtml(item,index)).join('') || '<p class="admin-muted">Пока не выбраны</p>';
  if (lists[1]) lists[1].innerHTML = manualGift ? manualLineHtml(manualGift,0,true) : '<p class="admin-muted">Если подарок был, найдите его выше и нажмите «Подарок»</p>';
  const received = document.querySelector('#manual-operation-form [name=received]');
  if (received && !received.dataset.touched) received.value =
    (manualLines.reduce((sum,item) => sum + (item.priceCents || 0) * (item.quantity || 1),0) / 100).toFixed(2);
  updateManualSummary();
}
function updateManualSummary() {
  const host = $('manual-summary');
  if (!host) return;
  if (manualMode === 'personal') {
    host.textContent = `Личный расход по закупке: ${euros(manualLines.reduce((sum,item) => sum + (item.costCents || 0) * (item.quantity || 1),0))}`;
    return;
  }
  const merchandise = manualLines.reduce((sum,item) => sum + (item.priceCents || 0) * (item.quantity || 1),0);
  const receivedInput = document.querySelector('#manual-operation-form [name=received]');
  let received = null;
  try { received = eurosInputCents(receivedInput?.value, true); } catch { /* Поле проверится при сохранении */ }
  const difference = received === null ? '' : received < merchandise
    ? ` · скидка ${euros(merchandise - received)}` : received > merchandise
      ? ` · сверх цены товаров ${euros(received - merchandise)}` : '';
  const pending = document.querySelector('#manual-operation-form [name=paymentStatus]')?.value === 'pending';
  host.textContent = `Товары ${euros(merchandise)} · ${pending ? 'к оплате' : 'получено'} ${received === null ? 'уточняется' : euros(received)}${difference}`;
}
function marketingOpen() {
  return Boolean($('marketing-form') || document.querySelector('details[open] [data-marketing-open]'));
}
async function load(background = false) {
  message('Загружаю данные');
  try {
    if (tab === 'overview') {
      const [overview, recurring, salesDashboard] = await Promise.all([
        api('/api/admin/overview'), api('/api/admin/recurring-orders'),
        api('/api/admin/sales-dashboard')]);
      if (background === true && (tab !== 'overview' || marketingOpen())) return;
      renderOverview(overview, recurring.orders, salesDashboard);
      showRequestCount(overview.requests?.new_requests || 0);
      message('Сводка магазина');
      return;
    }
    if (tab === 'heatmap') {
      const {rows}=await api('/api/admin/heatmap');
      if(tab==='heatmap') {
        renderHeatmap($('admin-content'),rows);
        message('Тепловая карта витрины');
      }
      return;
    }
    if (tab === 'sessions') return await loadSessions();
    if (tab === 'carts') {
      const carts = (await api('/api/admin/carts')).carts;
      renderObservedCarts(carts);
      message(`Сеансов с согласием: ${carts.length}`);
      return;
    }
    if (tab === 'audit') {
      const [audit, supplierData] = await Promise.all([api('/api/admin/sku-audit'), api('/api/admin/suppliers')]);
      auditRows = audit.variants;
      auditHistoryUnavailable = audit.historyUnavailable;
      suppliers = supplierData.suppliers;
      renderAudit();
      message('Ревизия каталога');
      return;
    }
    if (tab === 'products') {
      const [products, variants, catalogs, selected] = await Promise.all([
        api('/api/admin/products'), api('/api/admin/variants'), api('/api/admin/supplier-catalogs'),
        api('/api/admin/selected-supplier-items')]);
      productRows = products.products;
      variantRows = variants.variants;
      supplierCatalogSources = catalogs.sources;
      selectedSupplierItems = selected.items;
      renderProducts();
      message('');
      return;
    }
    if (tab === 'brands') {
      const [products, variants, leonardo, catalogs, selected, pricing] = await Promise.all([
        api('/api/admin/products'), api('/api/admin/variants'), api('/api/admin/brands/leonardo'),
        api('/api/admin/supplier-catalogs'), api('/api/admin/selected-supplier-items'),
        api('/api/admin/selected-supplier-items/prices')]);
      productRows = products.products;
      variantRows = variants.variants;
      brandData = leonardo;
      supplierCatalogSources = catalogs.sources;
      selectedSupplierItems = selected.items;
      selectedPricePreview = pricing.items;
      supplierCatalogData = null;
      renderBrands();
      message('');
      return;
    }
    if (tab === 'customers') {
      await loadCustomers();
      return;
    }
    if (tab === 'finance') {
      renderFinance(await api('/api/admin/finance'));
      message('Финансовая сводка');
      return;
    }
    if (tab === 'suppliers') {
      suppliers = (await api('/api/admin/suppliers')).suppliers;
      renderSuppliers();
      message(`Поставщиков: ${suppliers.length}`);
      return;
    }
    if (tab === 'replenishment') {
      const { variants, customerDemand } = await api('/api/admin/replenishment');
      renderReplenishment(variants, customerDemand);
      message(`Нужно для оплаченных заказов: ${customerDemand.length} SKU`);
      return;
    }
    if (tab === 'purchases') {
      const [purchaseData, supplierData] = await Promise.all([
        api('/api/admin/purchase-orders'), api('/api/admin/suppliers')]);
      suppliers = supplierData.suppliers;
      renderPurchases(purchaseData.orders);
      await loadPurchaseCandidates();
      message(`Заявок: ${purchaseData.orders.length}`);
      return;
    }
    if (tab === 'deliveries') {
      const [deliveryData, writeoffData, variantData] = await Promise.all([
        api('/api/admin/supplier-deliveries'), api('/api/admin/inventory-writeoffs'),
        api('/api/admin/variants')
      ]);
      deliveryVariants = variantData.variants;
      renderDeliveries(deliveryData.deliveries, writeoffData.writeoffs, writeoffData.expenses);
      deliveryDraft = null;
      message('Приёмка поставок');
      return;
    }
    if (tab === 'requests') { await loadRequests(); return; }
    if (tab === 'recurring') {
      const result = await api('/api/admin/recurring-orders');
      renderRecurringOrders(result.orders);
      message(`Планов для проверки: ${result.orders.length}`);
      return;
    }
    if (tab === 'variants') {
      const [result, supplierData] = await Promise.all([
        api('/api/admin/variants'), api('/api/admin/suppliers')]);
      variantRows = result.variants;
      suppliers = supplierData.suppliers;
      renderVariants();
      message(`Физически есть: ${variantRows.filter(item => (item.stock_quantity ?? 0) > 0).length} SKU · Купить для заказов: ${variantRows.filter(item => item.stock_position < 0).length} SKU`);
      return;
    }
    const [result, external, reviewData, journalFeedback] = await Promise.all([
      api('/api/admin/orders'), api('/api/admin/external-sales'), api('/api/admin/product-reviews'),
      api('/api/admin/journal-feedback').catch(() => null)]);
    manualPackaging = result.packaging || [];
    renderOrders(result.orders, external.sales, reviewData.reviews, reviewData.storeReviews || [], journalFeedback, reviewData.progress);
    if (location.hash === '#reviews') $('reviews')?.scrollIntoView();
    message(`Заказов сайта: ${result.orders.filter(order => !order.is_test).length} · Продаж вне сайта: ${external.sales.length}`);
  } catch (error) { message(error.message); }
}
$('admin-lock').addEventListener('click', async () => {
  if (activeRole === 'support') { window.location.href = '/'; return; }
  try { await api('/api/admin/logout', 'POST'); } catch { /* Сессия уже могла истечь */ }
  activeRole = null;
  $('admin-panel').hidden = true; $('admin-login').hidden = false;
  $('admin-content').innerHTML = '';
  setupLogin();
});
setupLogin();
setInterval(() => {
  if (activeRole && !document.hidden) void refreshRequestCount();
  if (tab === 'overview' && activeRole === 'admin' && !document.hidden && !marketingOpen()) { void load(true); return; }
  if (tab === 'carts' && activeRole === 'admin' && !document.hidden &&
      !document.querySelector('.observed-cart-history:not([hidden])')) void load();
}, 30000);
document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
  if(location.hash==='#heatmap'||location.hash.startsWith('#session=')) history.replaceState(null,'',location.pathname);
  tab = button.dataset.tab;
  if (tab === 'brands') brandName = '';
  if (tab === 'products') openedProductId = '';
  document.querySelectorAll('[data-tab]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  load();
}));
$('admin-content').addEventListener('toggle', event => {
  const details = event.target;
  if (details.open && details.matches('.passport > .audit-details')) {
    const host = details.querySelector('[data-passport]');
    if (host && !host.childElementCount) host.innerHTML = passportDetails(auditRows[Number(host.dataset.passport)]);
  }
  if (details.open && details.dataset.saleMemo && !details.querySelector('form') && !details.dataset.loading) {
    const path = details.dataset.saleMemo;
    const host = details.querySelector('div');
    details.dataset.loading = '1';
    api('/api/admin/customers/' + path + '/memo').then(data => { host.innerHTML = memoForm(path, data); })
      .catch(error => { host.textContent = error.message; }).finally(() => { delete details.dataset.loading; });
  }
  if (details.matches('details[data-order-visit-attribution]') && details.open)
    void loadOrderVisitAttribution(details);
}, true);
$('admin-content').addEventListener('input', event => {
  if (event.target.form?.dataset.memo) event.target.form.querySelector('[role="status"]').textContent = 'Есть несохранённые изменения';
  if (event.target.name === 'deliveryEuros' && event.target.form?.dataset.urgentOffer) {
    const form = event.target.form;
    const delivery = Number(event.target.value);
    const total = form.querySelector('[data-urgent-total]');
    if (total) total.textContent = Number.isFinite(delivery) && delivery >= 0
      ? `Итого: ${euros(Number(form.dataset.productsCents) + Math.round(delivery * 100))}`
      : 'Укажите стоимость доставки';
    return;
  }
  if (event.target.id === 'brand-directory-search') {
    brandDirectorySearch = event.target.value;
    filterBrandDirectory();
    return;
  }
  if (event.target.id === 'brand-product-search') {
    brandProductSearch = event.target.value;
    brandVisibleCount = 50;
    renderCatalogBrandRows();
    return;
  }
  if (event.target.id === 'supplier-search') {
    const needle = event.target.value.trim().toLowerCase();
    document.querySelectorAll('.supplier-card').forEach(card => {
      card.hidden = !card.dataset.supplierSearch.includes(needle);
    });
    return;
  }
  if (event.target.id === 'brand-discount') {
    const selected = brandRows().find(row => row.key === brandSelected);
    const price = selected?.variant?.price_override_cents ?? selected?.variant?.source_price_cents;
    const percent = Number(event.target.value);
    const output = $('brand-discount-result');
    if (!output || !Number.isInteger(percent) || percent < 0 || percent > 70 || !price) return;
    const discounted = Math.round(price * (100 - percent) / 100);
    output.textContent = `Цена после скидки: ${euros(discounted)}` +
      (selected.item.minimum_price_cents !== null && discounted < selected.item.minimum_price_cents
        ? ' · ниже минимума в прайсе' : '');
    return;
  }
  if (event.target.id === 'brand-search') {
    brandSearch = event.target.value;
    brandVisibleCount = 50;
    renderBrandRows();
  }
  if (event.target.id === 'catalog-product-search') {
    productSearch = event.target.value;
    productVisibleCount = 40;
    renderProductList();
  }
  if (event.target.id === 'catalog-sale-filter') {
    saleStatusFilter = event.target.value;
    productVisibleCount = 40;
    renderProductList();
  }
  if (event.target.id === 'catalog-sale-brand') {
    productBrand = event.target.value;
    productVisibleCount = 40;
    renderProducts();
  }
  if (event.target.id === 'admin-variant-search') {
    variantSearch = event.target.value;
    renderVariantList();
  }
  if (event.target.id === 'customer-search') {
    customerSearch = event.target.value.trim();
    customerPage = 0;
    clearTimeout(customerSearchTimer);
    customerSearchTimer = setTimeout(() => loadCustomers().catch(error => message(error.message)), 300);
  }
  if (event.target.id === 'request-search') {
    requestSearch = event.target.value;
    requestPage = 0;
    clearTimeout(requestSearchTimer);
    requestSearchTimer = setTimeout(() => loadRequests().catch(error => message(error.message)), 300);
  }
  if (['audit-search','audit-filter','audit-pet'].includes(event.target.id)) filterAudit();
  if (event.target.matches('[data-purchase-qty]')) {
    const item = purchaseDraftItems.find(row => row.variantId === event.target.dataset.purchaseQty);
    if (item) item.quantity = Number(event.target.value);
  }
});
async function importBrandSnapshot(snapshot) {
  const result = await api('/api/admin/brands/leonardo/import', 'POST', snapshot);
  brandData = await api('/api/admin/brands/leonardo');
  brandView = 'catalog';
  brandSelected = '';
  renderBrands();
  const newLinks = (result.autoMatched || 0) + (result.catalogMatched || 0);
  message(result.alreadyImported
    ? `Прайс уже загружен, сейчас сопоставлено ещё ${newLinks} позиций`
    : `Загружено ${result.imported} строк, сопоставлено ${newLinks} позиций`);
}
async function importGenericSupplierCatalog(snapshot) {
  if (snapshot.brand?.toLocaleLowerCase('ru') !== brandName.toLocaleLowerCase('ru'))
    throw new Error('Бренд в файле не совпадает с открытым брендом');
  const result = await api('/api/admin/supplier-catalogs/import', 'POST', snapshot);
  supplierCatalogSources = (await api('/api/admin/supplier-catalogs')).sources;
  supplierCatalogData = await api(`/api/admin/supplier-catalogs/${encodeURIComponent(snapshot.id)}`);
  brandVisibleCount = 50;
  renderBrands();
  message(result.alreadyImported ? 'Этот прайс уже был загружен' : `Загружено ${result.imported} позиций`);
}
$('admin-content').addEventListener('change', async event => {
  if (event.target.matches('[data-sale-variant]')) {
    const select = event.target;
    const row = variantRows.find(item => item.variant_id === select.dataset.saleVariant);
    if (!row) return;
    const previous = row.sale_status || 'available';
    const labels = { available:'Доступно к заказу', preorder:'Под заказ', unavailable:'Недоступно' };
    if (!window.confirm(`Изменить статус ${row.name} · ${row.label} на «${labels[select.value]}»?`)) {
      select.value = previous;
      return;
    }
    const reason = select.value === 'unavailable' ? window.prompt('Почему отключаем продажу?')?.trim() : null;
    if (select.value === 'unavailable' && !reason) { select.value = previous; return; }
    select.disabled = true;
    try {
      await api(`/api/admin/variants/${encodeURIComponent(row.variant_id)}/sale-status`, 'PATCH', { status: select.value, reason });
      variantRows = (await api('/api/admin/variants')).variants;
      renderProductList();
      message('Статус продажи сохранён');
    } catch (error) { select.value = previous; select.disabled = false; message(error.message); }
    return;
  }
  if (event.target.id === 'sourcing-bundle-upload') {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.disabled = true;
    try {
      if (file.size > 1500000) throw new Error('Файл слишком большой');
      const bundle = JSON.parse(await file.text());
      if (!Array.isArray(bundle.sources) || bundle.sources.length !== 5 ||
          bundle.matches?.items?.length !== 158 || bundle.drafts?.items?.length !== 23 ||
          bundle.selection?.items?.length !== 50)
        throw new Error('Проверьте комплект прайсов и выбранных SKU');
      for (const source of bundle.sources)
        await api('/api/admin/supplier-catalogs/import', 'POST', source);
      await api('/api/admin/supplier-catalogs/drafts/import', 'POST', bundle.drafts);
      await api('/api/admin/supplier-catalogs/matches', 'PUT', bundle.matches);
      await api('/api/admin/selected-supplier-items', 'PUT', bundle.selection);
      supplierCatalogSources = (await api('/api/admin/supplier-catalogs')).sources;
      selectedSupplierItems = (await api('/api/admin/selected-supplier-items')).items;
      renderBrands();
      message('Прайсы и 50 выбранных SKU связаны с каталогом. 23 новых SKU остаются скрытыми');
    } catch (error) {
      message(error.message);
      event.target.disabled = false;
      event.target.value = '';
    }
    return;
  }
  if (event.target.id === 'request-status') {
    requestStatus = event.target.value;
    requestPage = 0;
    loadRequests().catch(error => message(error.message));
    return;
  }
  if (event.target.id === 'catalog-category') {
    productCategory = event.target.value;
    productVisibleCount = 40;
    renderProducts();
    return;
  }
  if (event.target.id === 'catalog-brand') {
    productBrand = event.target.value;
    productVisibleCount = 40;
    renderProducts();
    return;
  }
  if (event.target.id === 'catalog-pet') {
    productPet = event.target.value;
    productVisibleCount = 40;
    renderProductList();
    return;
  }
  if (event.target.id === 'supplier-catalog-upload') {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1500000) throw new Error('Файл прайса слишком большой');
      const snapshot = JSON.parse(await file.text());
      await importGenericSupplierCatalog(snapshot);
    } catch (error) { message(error.message); event.target.value = ''; }
    return;
  }
  if (event.target.id === 'supplier-catalog-source') {
    try {
      supplierCatalogData = await api(`/api/admin/supplier-catalogs/${encodeURIComponent(event.target.value)}`);
      brandVisibleCount = 50;
      renderBrands();
    } catch (error) { message(error.message); }
    return;
  }
  if (event.target.id === 'brand-upload') {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1500000) throw new Error('Файл прайса слишком большой');
      const snapshot = JSON.parse(await file.text());
      await importBrandSnapshot(snapshot);
    } catch (error) { message(error.message); event.target.value = ''; }
    return;
  }
  if (event.target.id === 'brand-line') {
    brandLine = event.target.value;
    brandVisibleCount = 50;
    renderBrandRows();
  }
  if (['audit-filter','audit-pet'].includes(event.target.id)) filterAudit();
  if (event.target.id === 'purchase-supplier') {
    purchaseSupplierId = event.target.value;
    purchaseDraftItems = [];
    try { await loadPurchaseCandidates(); }
    catch (error) { message(error.message); }
  }
});
$('admin-content').addEventListener('click', async event => {
  const invite = event.target.closest('[data-review-invite]');
  if (invite) {
    const input = invite.parentElement.querySelector('[data-review-link]');
    invite.disabled = true;
    try {
      if (!input.value) {
        const result = await api(`/api/admin/orders/${encodeURIComponent(invite.dataset.reviewInvite)}/review-invitation`, 'POST');
        const url = new URL('/review.html', location.origin);
        url.searchParams.set('lang', result.locale);
        url.hash = result.token;
        input.value = url.href;
        input.parentElement.hidden = false;
        const status = invite.parentElement.querySelector('[data-review-order-status]');
        if (status?.textContent === 'Ссылка на отзыв ещё не создана')
          status.textContent = 'Ссылка создана · отзыв ещё не получен';
      }
      input.select();
      await navigator.clipboard.writeText(input.value);
      message('Ссылка на отзыв скопирована');
    } catch (error) { message(input.value ? 'Скопируйте выделенную ссылку' : error.message); }
    finally { invite.disabled = false; }
    return;
  }
  const moderate = event.target.closest('[data-review-id]');
  if (moderate) {
    moderate.disabled = true;
    try {
      await api(`/api/admin/${moderate.dataset.reviewKind}-reviews/${encodeURIComponent(moderate.dataset.reviewId)}`, 'PATCH',
        { status: moderate.dataset.reviewStatus });
      await load();
    } catch (error) { message(error.message); }
    finally { moderate.disabled = false; }
    return;
  }

  const correctionChoices = event.target.closest('[data-correction-choices]');
  if (correctionChoices) {
    const form = correctionChoices.parentElement.querySelector('form');
    if (!form.correctionChoices && !form.dataset.loadingChoices) {
      form.dataset.loadingChoices = 'true';
      try {
        const choices = await api('/api/admin/manual-operation/choices');
        form.correctionChoices = new Map(choices.variants.map(item => [item.variantId,item]));
        const existing = new Set([...form.querySelectorAll('[data-correction-line]')].map(row => row.dataset.correctionLine));
        form.elements.newVariant.insertAdjacentHTML('beforeend',choices.variants.filter(item => !existing.has(item.variantId)).map(item =>
          `<option value="${escape(item.variantId)}">${escape(item.name)} · ${escape(item.label || '')} · ${escape(item.variantId)}</option>`).join(''));
        form.elements.existingGift?.insertAdjacentHTML('beforeend',(choices.giftWriteoffs || []).map(item =>
          `<option value="${escape(item.id)}">${escape([shortDate(item.created_at),item.name,item.label,`${item.quantity} шт`,item.note].filter(Boolean).join(' · '))}</option>`).join(''));
      } catch (error) { message(error.message); }
      finally { delete form.dataset.loadingChoices; }
    }
    return;
  }
  const addCorrectionItem = event.target.closest('[data-correction-add]');
  if (addCorrectionItem) {
    const form = addCorrectionItem.form;
    const picker = form.elements.newVariant;
    const item = form.correctionChoices?.get(picker.value);
    if (!item) return;
    form.querySelector('[data-correction-lines]').insertAdjacentHTML('beforeend', externalCorrectionLine({
      ...item, quantity: 1, physicalQuantity: 0, unitPriceCents: item.priceCents, isNew: true
    }));
    picker.selectedOptions[0].remove();
    picker.selectedIndex = 0;
    return;
  }
  const manualOpen = event.target.closest('[data-manual-open]');
  if (manualOpen) {
    manualMode = manualOpen.dataset.manualOpen;
    manualLines = [];
    manualGift = null;
    try {
      const choices = await api('/api/admin/manual-operation/choices');
      manualChoices = choices.variants;
      manualPackaging = choices.packaging;
      manualGiftWriteoffs = choices.giftWriteoffs || [];
      renderManualPanel();
      $('manual-search')?.focus();
    } catch (error) { message(error.message); }
    return;
  }
  if (event.target.closest('[data-manual-close]')) {
    $('manual-operation-panel').hidden = true;
    return;
  }
  const manualAdd = event.target.closest('[data-manual-add],[data-manual-gift]');
  if (manualAdd) {
    captureManualLines();
    const variantId = manualAdd.dataset.manualAdd || manualAdd.dataset.manualGift;
    const item = manualChoices.find(choice => choice.variantId === variantId);
    if (!item) return;
    if (manualAdd.dataset.manualGift) {
      manualGift = { ...item, quantity: 1 };
    } else {
      const existing = manualLines.find(line => line.variantId === variantId);
      if (existing) existing.quantity = Math.min(item.available, existing.quantity + 1);
      else manualLines.push({ ...item, quantity: 1, taxesConfirmed: item.costCents !== null });
    }
    updateManualRows();
    return;
  }
  const manualRemove = event.target.closest('[data-manual-remove]');
  if (manualRemove) {
    captureManualLines();
    if (manualRemove.dataset.manualRemove === 'gift') manualGift = null;
    else manualLines.splice(Number(manualRemove.dataset.manualRemove), 1);
    updateManualRows();
    return;
  }
  const stockFilter = event.target.closest('[data-stock-view]');
  if (stockFilter) {
    stockView = stockFilter.dataset.stockView;
    variantSearch = '';
    renderVariants();
    return;
  }
  const reviewed = event.target.closest('[data-recurring-reviewed]');
  if (reviewed) {
    reviewed.disabled = true;
    try { await api(`/api/admin/recurring-orders/${encodeURIComponent(reviewed.dataset.recurringReviewed)}/reviewed`, 'POST');
      await load(); message('Проверка отмечена. Следующий срок обновлён'); }
    catch (error) { reviewed.disabled = false; message(error.message); }
    return;
  }
  const mixedBox = event.target.closest('[data-open-mixed-box]');
  if (mixedBox) {
    mixedBox.disabled = true;
    try {
      await api('/api/admin/churu/repack', 'POST', {
        productId: 'cmd-source-694e05cdc1b2582c', operation: 'open-mixed-box',
        quantity: 1, idempotencyKey: crypto.randomUUID()
      });
      await load();
      message('Короб переведён в 20 отдельных тюбиков');
    } catch (error) { mixedBox.disabled = false; message(error.message); }
    return;
  }
  const testSummary = event.target.closest('.admin-test-history > summary');
  if (testSummary) { showTestOrders = !testSummary.parentElement.open; return; }
  if (event.target.closest('[data-carts-refresh]')) { await load(); return; }
  const historyButton = event.target.closest('[data-cart-history]');
  if (historyButton) {
    const container = historyButton.nextElementSibling;
    const opening = container.hidden;
    container.hidden = !opening;
    historyButton.setAttribute('aria-expanded', String(opening));
    if (opening && !container.dataset.loaded) {
      container.textContent = 'Загружаю историю';
      try {
        const result = await api(`/api/admin/carts/${encodeURIComponent(historyButton.dataset.cartHistory)}/events`);
        container.innerHTML = renderCartEvents(result.events);
        container.dataset.loaded = 'true';
      } catch (error) { container.textContent = error.message; }
    }
    return;
  }
  if (event.target.closest('[data-sale-bulk]')) {
    const status = $('catalog-sale-bulk')?.value;
    const labels = { available:'Доступно к заказу', preorder:'Под заказ', unavailable:'Недоступно' };
    if (!labels[status]) { message('Выберите статус продажи'); return; }
    const brand = productBrand === 'all' ? '' : productBrand;
    const count = variantRows.filter(item => !brand || item.brand === brand).length;
    if (!window.confirm(`Изменить статус ${count} SKU ${brand ? `бренда ${brand}` : 'всего каталога'} на «${labels[status]}»?`)) return;
    const reason = status === 'unavailable' ? window.prompt('Почему отключаем продажу?')?.trim() : null;
    if (status === 'unavailable' && !reason) return;
    const button = event.target.closest('[data-sale-bulk]');
    button.disabled = true;
    try {
      const result = await api('/api/admin/variants/sale-status', 'PATCH', { status, brand, reason });
      variantRows = (await api('/api/admin/variants')).variants;
      renderProductList();
      message(`Обновлено ${result.updated} SKU`);
    } catch (error) { button.disabled = false; message(error.message); }
    return;
  }
  if (event.target.closest('[data-apply-selected-prices]')) {
    const button = event.target.closest('[data-apply-selected-prices]');
    button.disabled = true;
    try {
      const result = await api('/api/admin/selected-supplier-items/prices', 'POST', {});
      await load();
      message(`Цены рассчитаны для ${result.selected} SKU, обновлено ${result.applied}`);
    } catch (error) { button.disabled = false; message(error.message); }
    return;
  }
  const selectedProduct = event.target.closest('[data-selected-product]');
  if (selectedProduct) {
    tab = 'products';
    catalogView = 'products';
    openedProductId = selectedProduct.dataset.selectedProduct;
    document.querySelectorAll('[data-tab]').forEach(item =>
      item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    renderProducts();
    window.scrollTo(0, 0);
    return;
  }
  if (event.target.id === 'request-prev' || event.target.id === 'request-next') {
    requestPage = Math.max(0, requestPage + (event.target.id === 'request-next' ? 1 : -1));
    loadRequests().catch(error => message(error.message));
    return;
  }
  const productOpen = event.target.closest('[data-product-open]');
  if (productOpen) {
    openedProductId = productOpen.dataset.productOpen;
    renderProducts();
    window.scrollTo(0, 0);
    return;
  }
  if (event.target.closest('[data-product-back]')) {
    openedProductId = '';
    renderProducts();
    return;
  }
  const productCategoryButton = event.target.closest('[data-product-category]');
  if (productCategoryButton) {
    openedProductId = '';
    productCategory = productCategoryButton.dataset.productCategory;
    productBrand = 'all';
    renderProducts();
    return;
  }
  const productBrandButton = event.target.closest('[data-product-brand], [data-catalog-brand-open]');
  if (productBrandButton) {
    productBrand = productBrandButton.dataset.productBrand || productBrandButton.dataset.catalogBrandOpen;
    productCategory = 'all';
    productSearch = '';
    productVisibleCount = 40;
    catalogView = 'products';
    openedProductId = '';
    renderProducts();
    return;
  }
  const catalogViewButton = event.target.closest('[data-catalog-view]');
  if (catalogViewButton) {
    catalogView = catalogViewButton.dataset.catalogView;
    productSearch = '';
    productVisibleCount = 40;
    renderProducts();
    return;
  }
  const categoryButton = event.target.closest('[data-catalog-category]');
  if (categoryButton) {
    productCategory = categoryButton.dataset.catalogCategory;
    productVisibleCount = 40;
    renderProducts();
    return;
  }
  if (event.target.closest('#catalog-product-more')) {
    productVisibleCount += 40;
    renderProductList();
    return;
  }
  if (event.target.closest('#catalog-product-all')) {
    productVisibleCount = catalogView === 'sale-status' ? variantRows.length : productRows.length;
    renderProductList();
    return;
  }
  const productPriceList = event.target.closest('[data-product-price-list]');
  if (productPriceList) {
    brandName = productPriceList.dataset.productPriceList;
    tab = 'brands';
    document.querySelectorAll('[data-tab]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.tab === 'products')));
    await load();
    return;
  }
  const coverageButton = event.target.closest('[data-coverage-category]');
  if (coverageButton) {
    tab = 'products';
    catalogView = 'products';
    productCategory = coverageButton.dataset.coverageCategory;
    productPet = coverageButton.dataset.coveragePet || 'all';
    productBrand = 'all';
    openedProductId = '';
    productSearch = '';
    productVisibleCount = 40;
    document.querySelectorAll('[data-tab]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    await load();
    return;
  }
  if (event.target.id === 'supplier-catalog-paste-toggle') {
    const panel = $('supplier-catalog-paste-panel');
    panel.hidden = !panel.hidden;
    if (!panel.hidden) $('supplier-catalog-paste-json').focus();
    return;
  }
  if (event.target.id === 'supplier-catalog-paste-submit') {
    const button = event.target;
    button.disabled = true;
    try { await importGenericSupplierCatalog(JSON.parse($('supplier-catalog-paste-json').value)); }
    catch (error) { message(error.message); button.disabled = false; }
    return;
  }
  if (event.target.closest('[data-brand-home]')) {
    brandName = '';
    brandProductSearch = '';
    tab = 'products';
    catalogView = 'brands';
    openedProductId = '';
    document.querySelectorAll('[data-tab]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    renderProducts();
    return;
  }
  const brandOpen = event.target.closest('[data-brand-open]');
  if (brandOpen) {
    brandName = brandOpen.dataset.brandOpen;
    brandProductSearch = '';
    brandVisibleCount = 50;
    const firstSource = supplierCatalogSources.find(source => source.brand.toLocaleLowerCase('ru') === brandName.toLocaleLowerCase('ru'));
    supplierCatalogData = null;
    if (firstSource && brandName !== 'Leonardo') {
      try { supplierCatalogData = await api(`/api/admin/supplier-catalogs/${encodeURIComponent(firstSource.id)}`); }
      catch (error) { message(error.message); }
    }
    renderBrands();
    return;
  }
  if (event.target.id === 'supplier-catalog-more') {
    brandVisibleCount += 50;
    renderSupplierCatalogRows();
    return;
  }
  if (event.target.closest('#brand-catalog-more')) {
    brandVisibleCount += 50;
    renderCatalogBrandRows();
    return;
  }
  if (event.target.id === 'brand-paste-toggle') {
    const panel = $('brand-paste-panel');
    panel.hidden = !panel.hidden;
    event.target.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) $('brand-paste-json').focus();
    return;
  }
  if (event.target.id === 'brand-paste-submit') {
    const input = $('brand-paste-json');
    const raw = input.value.trim();
    if (!raw) { message('Вставьте содержимое файла JSON'); return; }
    if (raw.length > 1500000) { message('Прайс слишком большой'); return; }
    event.target.disabled = true;
    try { await importBrandSnapshot(JSON.parse(raw)); }
    catch (error) { message(error.message); event.target.disabled = false; }
    return;
  }
  const brandViewButton = event.target.closest('[data-brand-view]');
  if (brandViewButton) {
    brandView = brandViewButton.dataset.brandView;
    brandVisibleCount = 50;
    document.querySelectorAll('[data-brand-view]').forEach(button =>
      button.setAttribute('aria-pressed', String(button === brandViewButton)));
    renderBrandRows();
    return;
  }
  const brandRowButton = event.target.closest('[data-brand-key]');
  if (brandRowButton) {
    brandSelected = brandRowButton.dataset.brandKey;
    brandMatchEditing = false;
    brandMobileOpen = true;
    renderBrandRows();
    return;
  }
  if (event.target.closest('[data-brand-edit]')) {
    brandMatchEditing = !brandMatchEditing;
    renderBrandInspector();
    return;
  }
  if (event.target.closest('[data-brand-close]')) {
    brandMobileOpen = false;
    renderBrandInspector();
    return;
  }
  if (event.target.closest('#brand-more')) { brandVisibleCount += 50; renderBrandRows(); return; }
  const brandProduct = event.target.closest('[data-brand-product]');
  if (brandProduct) {
    productSearch = brandProduct.dataset.brandProduct;
    openedProductId = brandProduct.dataset.brandProduct;
    tab = 'products';
    document.querySelectorAll('[data-tab]').forEach(item =>
      item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    await load();
    return;
  }
  const brandVariant = event.target.closest('[data-brand-variant]');
  if (brandVariant) {
    variantSearch = brandVariant.dataset.brandVariant;
    tab = 'variants';
    document.querySelectorAll('[data-tab]').forEach(item =>
      item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    await load();
    return;
  }
  const brandDraft = event.target.closest('[data-brand-draft]');
  if (brandDraft) {
    brandDraft.disabled = true;
    try {
      const sourceId = brandData.source.id;
      const created = await api(`/api/admin/brands/leonardo/items/${brandDraft.dataset.brandDraft}/draft`, 'POST');
      brandData = await api('/api/admin/brands/leonardo');
      brandView = 'catalog';
      brandSelected = `s:${sourceId}:${brandDraft.dataset.brandDraft}`;
      renderBrands();
      message(`Скрытый черновик создан: ${created.variantId}`);
    } catch (error) { brandDraft.disabled = false; message(error.message); }
    return;
  }
  const financeButton = event.target.closest('[data-finance-order]');
  if (financeButton) { await loadFinancePreview(financeButton); return; }
  const pageButton = event.target.closest('[data-customer-page]');
  if (pageButton && !pageButton.disabled) {
    customerPage = Number(pageButton.dataset.customerPage);
    await loadCustomers().catch(error => message(error.message));
    return;
  }
  const customerSummary = event.target.closest('details[data-customer-id] > summary');
  if (customerSummary) {
    const details = customerSummary.parentElement;
    if (!details.open) loadCustomerDetail(details);
    return;
  }
  const plan = event.target.closest('[data-plan-variant]');
  if (plan) {
    purchaseSupplierId = plan.dataset.planSupplier;
    purchaseDraftItems = [{ variantId: plan.dataset.planVariant,
      quantity: Number(plan.dataset.planQuantity) }];
    tab = 'purchases';
    document.querySelectorAll('[data-tab]').forEach(item =>
      item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    await load();
    return;
  }
  if (event.target.closest('[data-purchase-add]')) {
    const variantId = $('purchase-candidate')?.value;
    const candidate = purchaseCandidates.find(row => row.variant_id === variantId);
    if (candidate && !purchaseDraftItems.some(item => item.variantId === variantId)) {
      purchaseDraftItems.push({ variantId, quantity: candidate.minimum_quantity });
      renderPurchaseDraft();
    }
    return;
  }
  const remove = event.target.closest('[data-purchase-remove]');
  if (remove) {
    purchaseDraftItems = purchaseDraftItems.filter(item => item.variantId !== remove.dataset.purchaseRemove);
    renderPurchaseDraft();
    return;
  }
  const purchaseStatus = event.target.closest('[data-purchase-status]');
  if (purchaseStatus) {
    purchaseStatus.disabled = true;
    try {
      await api(`/api/admin/purchase-orders/${encodeURIComponent(purchaseStatus.dataset.purchaseId)}/status`, 'PATCH',
        { status: purchaseStatus.dataset.purchaseStatus });
      await load();
      message('Статус заявки сохранён');
    } catch (error) { purchaseStatus.disabled = false; message(error.message); }
    return;
  }
  const selectedVariant = event.target.closest('[data-audit-variant]');
  if (selectedVariant) {
    auditFilters = { search: selectedVariant.dataset.auditVariant.toLowerCase(), filter: 'all', pet: 'all' };
    tab = 'audit';
    document.querySelectorAll('[data-tab]').forEach(item =>
      item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    load();
    return;
  }
  const editVariant = event.target.closest('[data-edit-variant]');
  if (editVariant) {
    variantSearch = editVariant.dataset.editVariant;
    tab = 'variants';
    document.querySelectorAll('[data-tab]').forEach(item =>
      item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    await load();
    return;
  }
  const shortcut = event.target.closest('[data-go-tab]');
  if (shortcut) {
    tab = shortcut.dataset.goTab;
    if (tab === 'brands') brandName = '';
    document.querySelectorAll('[data-tab]').forEach(item =>
      item.setAttribute('aria-pressed', String(item.dataset.tab === tab)));
    load();
    return;
  }
  const summary = event.target.closest('details[data-offers-id] > summary');
  if (summary) {
    const details = summary.parentElement;
    if (!details.open) loadOffers(details);
    return;
  }
  const productOffers = event.target.closest('details[data-product-offers-id] > summary');
  if (productOffers) {
    const details = productOffers.parentElement;
    if (!details.open) loadProductOffers(details);
    return;
  }
  const stockSummary = event.target.closest('details[data-stock-id] > summary');
  if (stockSummary) {
    const details = stockSummary.parentElement;
    if (!details.open) loadStock(details);
  }
});
$('admin-content').addEventListener('input', event => {
  if (event.target.id === 'manual-search') renderManualResults();
  if (event.target.name === 'received') event.target.dataset.touched = '1';
  if (event.target.closest('#manual-operation-panel') && event.target.id !== 'manual-search') {
    const row = event.target.closest('.manual-line');
    if (row) {
      const taxStatus = row.querySelector('[name=taxesConfirmed]');
      if (event.target.name === 'cost' && taxStatus) taxStatus.checked = false;
      captureManualLines();
      if (!document.querySelector('#manual-operation-form [name=received]')?.dataset.touched) {
        const received = document.querySelector('#manual-operation-form [name=received]');
        if (received) received.value = (manualLines.reduce((sum,item) =>
          sum + (item.priceCents || 0) * (item.quantity || 1),0) / 100).toFixed(2);
      }
    }
    updateManualSummary();
  }
});
$('admin-content').addEventListener('submit', async event => {
  const form = event.target.closest('form');
  if (!form) return;
  event.preventDefault();
  const values = new FormData(form);
  const submitButton = form.dataset.offer ? event.submitter : form.querySelector('button[type="submit"], button:not([type])');
  if (submitButton) submitButton.disabled = true;
  try {
    if (form.dataset.memo) {
      const status = form.querySelector('[role="status"]');
      const field = form.elements.namedItem('memo');
      field.readOnly = true;
      status.textContent = 'Сохраняю';
      try {
        const saved = await api('/api/admin/customers/' + form.dataset.memo + '/memo', 'POST',
          {memo:field.value, revision:Number(form.dataset.revision)});
        form.dataset.revision = saved.revision;
        field.value = saved.memo;
        status.textContent = 'Заметка сохранена';
      } catch (error) { status.textContent = error.message; }
      finally { field.readOnly = false; submitButton.disabled = false; }
      return;
    }
    if (form.dataset.retailSplit) {
      const {retailSplit:id,target,qty,cents}=form.dataset;
      await api('/api/admin/marketing/retail-split','POST',{id,target,qty:Number(qty),cents:Number(cents)});
      await load();
      message('Пачки перенесены на склад');
      return;
    }
    if (form.id === 'marketing-form') {
      try { await submitMarketing(form,values); }
      catch (e) { clearPreview(form); form.querySelector('[data-preview]').textContent=e.message; }
      finally { submitButton.disabled=false; }
      return;
    }
    let formResultMessage = '';
    if (form.id === 'manual-operation-form') {
      captureManualLines(true);
      if (!manualLines.length) throw new Error('Добавьте хотя бы один товар');
      const toLine = item => {
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > item.available)
          throw new Error(`Проверьте количество: ${item.name}`);
        if ((manualMode !== 'sale' || item === manualGift) && (!Number.isInteger(item.costCents) || item.costCents <= 0)) throw new Error(`Укажите фактическую закупку с налогами: ${item.name}`);
        if (manualMode === 'sale' && item !== manualGift && !Number.isInteger(item.priceCents))
          throw new Error(`Укажите цену продажи: ${item.name}`);
        return { variantId: item.variantId, quantity: item.quantity,
          ...(item.costCents === null ? {} : {unitCostCents: item.costCents, taxesConfirmed: item.taxesConfirmed === true}),
          ...(item === manualGift ? {} : manualMode === 'sale' ? { unitPriceCents: item.priceCents } : {}) };
      };
      const body = { kind: manualMode, idempotencyKey: values.get('idempotencyKey'),
        items: manualLines.map(toLine) };
      if (manualMode === 'sale') {
        body.customer = values.get('customer');
        body.paymentChannel = values.get('payment');
        body.paymentStatus = values.get('paymentStatus');
        const amount = eurosInputCents(values.get('received'));
        if (body.paymentStatus === 'pending') body.expectedCents = amount;
        else body.receivedCents = amount;
        body.unconfirmedCosts = ['packaging','delivery','other'].filter(cost => values.has(`unknown-${cost}`));
        if (values.get('giftWriteoffId')) body.giftWriteoffId = values.get('giftWriteoffId');
        body.packaging = Object.fromEntries(manualPackaging.map(item =>
          [item.code, Number(values.get(`material-${item.code}`) || 0)]));
        if (manualGift) body.gift = toLine(manualGift);
        body.expenses = [];
        if (values.get('deliveryCost')) body.expenses.push({ kind: 'delivery',
          description: 'Транспорт', amountCents: eurosInputCents(values.get('deliveryCost')) });
        if (values.get('otherCost')) {
          if (!String(values.get('otherDescription') || '').trim())
            throw new Error('Укажите, что оплачено дополнительно');
          body.expenses.push({ kind: 'other', description: values.get('otherDescription'),
            amountCents: eurosInputCents(values.get('otherCost')) });
        }
      }
      const result = await api('/api/admin/manual-operation', 'POST', body);
      await load();
      message(result.alreadyRecorded ? 'Операция уже записана, остатки не списаны повторно' :
        manualMode === 'sale' ? 'Продажа записана, остатки и расходы обновлены' : 'Личный расход записан, остатки обновлены');
      return;
    }
    if (form.dataset.externalCorrection) {
      const items = [...form.querySelectorAll('[data-correction-line]')]
        .filter(row => !row.hasAttribute('data-new-correction-line') || Number(row.querySelector('[name=quantity]').value) > 0)
        .map(row => ({
        variantId: row.dataset.correctionLine,
        quantity: Number(row.querySelector('[name=quantity]').value),
        unitPriceCents: eurosInputCents(row.querySelector('[name=price]').value, true),
        handedOverQuantity: Number(row.querySelector('[name=handedOver]').value),
        returnedQuantity: Number(row.querySelector('[name=returned]').value)
      }));
      const result = await api(`/api/admin/external-sales/${encodeURIComponent(form.dataset.externalCorrection)}/correction`, 'POST', {
        items, version: Number(form.dataset.version), idempotencyKey: values.get('correctionKey'), reason: values.get('reason'),
        amountCents: eurosInputCents(values.get('amount')), paymentStatus: values.get('paymentStatus'),
        paymentChannel: values.get('payment'), giftWriteoffId: values.get('existingGift') || null
      });
      await load();
      message(result.alreadyRecorded ? 'Исправление уже сохранено' : 'Исправление сохранено');
      return;
    }
    if (form.dataset.externalItemCost) {
      const result = await api(`/api/admin/external-sales/${encodeURIComponent(form.dataset.externalItemCost)}/item-cost`, 'POST', {
        variantId: form.dataset.variantId, version: Number(form.dataset.version),
        purchaseCostCents: eurosInputCents(String(values.get('purchaseCost')).trim(), true),
        documentRef: values.get('documentRef'), taxesConfirmed: values.has('taxesConfirmed')
      });
      await load();
      message(result.alreadyRecorded ? 'Себестоимость уже подтверждена' : 'Себестоимость подтверждена');
      return;
    }
    if (form.dataset.externalPayment) {
      await api(`/api/admin/external-sales/${encodeURIComponent(form.dataset.externalPayment)}/payment`, 'POST', {
        version: Number(form.dataset.version), paymentChannel: values.get('payment'),
        receivedCents: eurosInputCents(values.get('received'))
      });
      await load();
      message('Оплата подтверждена');
      return;
    }
    if (form.dataset.returnSticks) {
      await api('/api/admin/order-stick-return','POST',{id:form.dataset.returnSticks,quantity:Number(form.dataset.qty)});
      await load();
      message('Стики возвращены в открытый короб');
      return;
    }
    if (form.dataset.orderPackaging) {
      const materials = Object.fromEntries([...values].filter(([,v])=>Number(v)>0).map(([k,v])=>[k,Number(v)]));
      if (!Object.keys(materials).length) throw new Error('Укажите количество вложений');
      await api('/api/admin/order-packaging','POST',{id:form.dataset.orderPackaging,materials});
      await load();
      message('Вложения заказа учтены');
      return;
    }
    if (form.dataset.costReview) {
      await api('/api/admin/order-review', 'POST', {
        id:form.dataset.costReview, version:Number(form.dataset.version), variant:form.dataset.variant,
        fee:eurosInputCents(values.get('fee'),true), delivery:eurosInputCents(values.get('delivery'),true),
        purchase:eurosInputCents(values.get('purchase')), source:values.get('source'), estimated:values.has('estimated')
      });
      await load();
      message('Расходы заказа сохранены');
      return;
    }
    if (form.dataset.saleExpense) {
      await api('/api/admin/sales-expenses', 'POST', {
        saleKind: form.dataset.saleExpense, saleId: form.dataset.saleId,
        kind: values.get('kind'), description: values.get('description'),
        amountCents: eurosInputCents(values.get('amountEuros')),
        idempotencyKey: crypto.randomUUID()
      });
      await load();
      message('Фактический расход записан');
      return;
    }
    if (form.id === 'delivery-upload') {
      const documentFile = await deliveryFilePayload(values.get('document'));
      const proofFile = await deliveryFilePayload(values.get('proof')?.size ? values.get('proof') : null);
      const preview = await api('/api/admin/supplier-deliveries/preview', 'POST',
        { document: documentFile, proof: proofFile });
      deliveryDraft = { document: documentFile, proof: proofFile, preview };
      renderDeliveryPreview(preview);
      message(preview.alreadyImported ? 'Накладная уже записана' : 'Проверьте SKU и запишите поставку');
      if (submitButton) submitButton.disabled = false;
      return;
    }
    if (form.id === 'delivery-apply') {
      if (!deliveryDraft) throw new Error('Сначала загрузите накладную');
      const { document: documentFile, proof: proofFile, preview } = deliveryDraft;
      const result = await api('/api/admin/supplier-deliveries/apply', 'POST', {
        document: documentFile, proof: proofFile,
        documentSha256: preview.documentSha256, proofSha256: preview.proofSha256,
        lines: deliveryChoices(preview)
      });
      await load();
      message(result.alreadyImported ? 'Накладная уже записана, остатки не задвоены' :
        `Поставка записана: ${result.lines.reduce((sum, item) => sum + item.newStockUnits, 0)} упаковок добавлено на склад`);
      return;
    }
    if (form.id === 'inventory-writeoff') {
      const result = await api('/api/admin/inventory-writeoffs', 'POST', {
        variantId: String(values.get('variantId') || '').trim(),
        quantity: Number(values.get('quantity')), category: values.get('category'),
        note: values.get('note'), idempotencyKey: values.get('idempotencyKey')
      });
      await load();
      message(result.alreadyRecorded ? 'Списание уже записано' : `По закупке с налогами · ${euros(result.expenseCents)}`);
      return;
    }
    if (form.hasAttribute('data-brand-match')) {
      await api(`/api/admin/brands/leonardo/items/${form.dataset.brandMatch}/match`, 'PUT',
        { variantId: values.get('variantId') });
      brandData = await api('/api/admin/brands/leonardo');
      brandMatchEditing = false;
      renderBrands();
      message('Сопоставление товара обновлено');
      return;
    }
    if (form.hasAttribute('data-verified-purchase-costs')) {
      let items;
      const file = form.elements.costFile?.files?.[0];
      try { items = JSON.parse(file ? await file.text() : String(values.get('items') || '')); }
      catch { throw new Error('Проверьте формат JSON'); }
      const result = await api('/api/admin/verified-purchase-costs', 'POST', { items });
      await load();
      message(`Стоимость сохранена для ${result.saved} SKU без изменения остатков`);
      return;
    }
    if (form.hasAttribute('data-purchase-create')) {
      const items = [...form.querySelectorAll('[data-purchase-qty]')].map(input => ({
        variantId: input.dataset.purchaseQty, quantity: Number(input.value) }));
      if (!items.length) throw new Error('Добавьте товары в заявку');
      await api('/api/admin/purchase-orders', 'POST', { supplierId: values.get('supplierId'),
        expectedDate: values.get('expectedDate'), note: values.get('note'),
        idempotencyKey: values.get('idempotencyKey'), items });
      purchaseDraftItems = [];
    }
    else if (form.dataset.purchaseReceipt) await api(`/api/admin/purchase-orders/${encodeURIComponent(form.dataset.purchaseReceipt)}/receipts`, 'POST', {
      itemId: values.get('itemId'), quantity: Number(values.get('quantity')),
      note: values.get('note'), idempotencyKey: values.get('idempotencyKey') });
    else if (form.dataset.productContent) {
      await api(`/api/admin/products/${encodeURIComponent(form.dataset.productContent)}/content`, 'PATCH',
        { name: values.get('name'), description: values.get('description'), active: values.has('active') });
      openedProductId = form.dataset.productContent;
    }
    else if (form.dataset.offer) {
      if (form.dataset.saving) return;
      form.dataset.saving = '1';
      const percent = Number(event.submitter?.value || values.get('customPercent'));
      try {
        await api(`/api/admin/variants/${encodeURIComponent(form.dataset.offer)}/offer`, 'PATCH',
          { percent, expectedPriceCents: Number(form.dataset.base), previousPercent: Number(form.dataset.percent) });
        formResultMessage = percent ? `Акция -${percent}% применена` : 'Скидка снята';
      } finally { delete form.dataset.saving; }
    }
    else if (form.dataset.salePrice) {
      const eurosValue = String(values.get('priceEuros') || '').trim();
      const cents = Math.round(Number(eurosValue.replace(',', '.')) * 100);
      if (!eurosValue || !/^\d+(?:[.,]\d{1,2})?$/.test(eurosValue) || cents <= 0)
        throw new Error('Введите корректную цену в евро');
      await api(`/api/admin/variants/${encodeURIComponent(form.dataset.salePrice)}/sale-price`, 'PATCH',
        { priceCents: cents });
    }
    else if (form.dataset.reviewId) await api(`/api/admin/variants/${encodeURIComponent(form.dataset.reviewId)}/review`, 'PATCH',
      { priority: Number(values.get('priority')), note: values.get('note') });
    else if (form.hasAttribute('data-finance-settings')) await api('/api/admin/finance/settings', 'PATCH', {
      legalName: values.get('legalName'), taxId: values.get('taxId'),
      streetAddress: values.get('streetAddress'), postalCode: values.get('postalCode'),
      city: values.get('city'), province: values.get('province'), contactEmail: values.get('contactEmail'),
      deliveryTaxRateBps: values.get('deliveryTaxPercent') === '' ? null :
        Math.round(Number(values.get('deliveryTaxPercent')) * 100) });
    else if (form.hasAttribute('data-new-supplier')) await api('/api/admin/suppliers', 'POST', {
      name: values.get('name'), kind: values.get('kind'), stage: values.get('stage'),
      contactName: values.get('contactName'), email: values.get('email'), phone: values.get('phone'),
      website: values.get('website'), terms: values.get('terms'), notes: values.get('notes'),
      leadDays: values.get('leadDays'), active: values.has('active') });
    else if (form.dataset.supplierId) await api(`/api/admin/suppliers/${encodeURIComponent(form.dataset.supplierId)}`, 'PATCH', {
      name: values.get('name'), contactName: values.get('contactName'), email: values.get('email'),
      phone: values.get('phone'), kind: values.get('kind'), stage: values.get('stage'),
      website: values.get('website'), terms: values.get('terms'), notes: values.get('notes'),
      leadDays: values.get('leadDays'), active: values.has('active') });
    else if (form.dataset.offerVariant) {
      const price = String(values.get('costEuros') || '').trim();
      await api('/api/admin/supplier-offers', 'PUT', { variantId: form.dataset.offerVariant,
        supplierId: values.get('supplierId'), costCents: price === '' ? null : Math.round(Number(price) * 100),
        minimumQuantity: Number(values.get('minimumQuantity')), sourceUrl: values.get('sourceUrl'),
        note: values.get('note'), vatIncluded: values.has('vatIncluded'), preferred: values.has('preferred') });
    }
    else if (form.dataset.receiptVariant) {
      const price = String(values.get('costEuros') || '').trim();
      const evidenceFile = values.get('evidence');
      const evidence = evidenceFile?.size ? await deliveryFilePayload(evidenceFile) : null;
      await api('/api/admin/inventory-receipts', 'POST', { variantId: form.dataset.receiptVariant,
        supplierId: values.get('supplierId'), quantity: Number(values.get('quantity')),
        unitCostCents: price === '' ? null : Math.round(Number(price) * 100),
        costIncludesIva: price === '' ? null : values.has('costIncludesIva'), evidence,
        note: values.get('note'), idempotencyKey: values.get('idempotencyKey') });
    }
    else if (form.dataset.movementEvidence) {
      const evidence = await deliveryFilePayload(values.get('evidence'));
      await api(`/api/admin/inventory-movements/${encodeURIComponent(form.dataset.movementEvidence)}/evidence`,
        'POST', { evidence });
    }
    else if (form.dataset.emailConfirmation) {
      const result = await api(`/api/admin/orders/${encodeURIComponent(form.dataset.emailConfirmation)}/confirmation`, 'POST');
      message(result.sent ? 'Подтверждение отправлено' : result.error || 'Письмо не отправлено');
    }
    else if (form.dataset.orderId) {
      const from=values.get('swapFrom'), to=values.get('swapTo')?.trim();
      const fee=values.get('actualFee');
      await api(`/api/admin/orders/${encodeURIComponent(form.dataset.orderId)}/status`, 'PATCH',
        {status:values.get('status'),note:values.get('note'),
          substitution:from||to?{from,to}:undefined,stripeFeeCents:fee?eurosInputCents(fee,true):undefined});
    }
    else if (form.dataset.urgentHandoff) {
      await api(`/api/admin/service-requests/${encodeURIComponent(form.dataset.urgentHandoff)}/handoff`, 'PATCH');
      openedRequestId = form.dataset.urgentHandoff;
      formResultMessage = 'Передача подтверждена, доставка 0 €';
    }
    else if (form.dataset.urgentExternal) {
      const receivedCents = eurosInputCents(values.get('receivedEuros'));
      const productCostCents = eurosInputCents(values.get('productCostEuros'), true);
      const packaging = Object.fromEntries(['green_bag','sticker','paper_coupon','welcome_card']
        .filter(code => values.has(code)).map(code => [code, 1]));
      const result = await api(`/api/admin/service-requests/${encodeURIComponent(form.dataset.urgentExternal)}/external-sale`, 'POST',
        { receivedCents, productCostCents, paymentChannel: values.get('paymentChannel'),
          description: values.get('description'), packaging, handedOver: values.has('handedOver') });
      openedRequestId = form.dataset.urgentExternal;
      formResultMessage = `Продажа ${result.reference} записана, обращение закрыто`;
    }
    else if (form.dataset.urgentOffer) {
      const deliveryEuros = Number(values.get('deliveryEuros'));
      if (!Number.isFinite(deliveryEuros) || deliveryEuros < 0) throw new Error('Укажите стоимость доставки');
      const result = await api(`/api/admin/service-requests/${encodeURIComponent(form.dataset.urgentOffer)}/payment-link`, 'POST',
        { date: values.get('date'), time: values.get('time'), deliveryCents: Math.round(deliveryEuros * 100) });
      openedRequestId = form.dataset.urgentOffer;
      formResultMessage = `Ссылка для заказа ${result.orderNumber} создана. Скопируйте её из открытой заявки`;
    }
    else if (form.dataset.replyId) await api(`/api/admin/service-requests/${encodeURIComponent(form.dataset.replyId)}/reply`, 'POST',
      { message: values.get('message') });
    else if (form.dataset.requestId) await api(`/api/admin/service-requests/${encodeURIComponent(form.dataset.requestId)}/status`, 'PATCH',
      { status: values.get('status') });
    else await api(`/api/admin/variants/${encodeURIComponent(form.dataset.variantId)}`, 'PATCH', {
      priceCents: eurosInputCents(values.get('priceEuros')),
      purchasePriceCents: eurosInputCents(values.get('purchasePriceEuros'), true),
      availability: values.get('availability'),
      stockQuantity: values.get('stockQuantity') === '' ? null : Number(values.get('stockQuantity')),
      reorderPoint: Number(values.get('reorderPoint')),
      targetStock: Number(values.get('targetStock')),
      taxRateBps: values.get('taxRatePercent') === '' ? null :
        Math.round(Number(values.get('taxRatePercent')) * 100),
      stockNote: values.get('stockNote'),
      priceConfirmed: values.has('priceConfirmed')
    });
    await load();
    if (form.dataset.requestId || form.dataset.replyId || form.dataset.urgentOffer || form.dataset.urgentExternal || form.dataset.urgentHandoff)
      void refreshRequestCount();
    if (form.dataset.salePrice || form.dataset.offer) {
      const selected = [...document.querySelectorAll('[data-catalog-sku]')]
        .find(item => item.dataset.catalogSku === (form.dataset.salePrice || form.dataset.offer));
      if (selected) selected.open = true;
    }
    message(formResultMessage || (form.dataset.replyId ? 'Ответ отправлен' : 'Сохранено'));
  } catch (error) { message(error.message); if (submitButton) submitButton.disabled = false; }
});

function passportDetails(row) {
  const p = row.passport;
  const pub = p.publication;
  const money = n => n == null ? 'Нет данных' : euros(n);
  const percent = n => n == null ? 'Нет данных' : n.toLocaleString('ru-RU') + '%';
  const flags = pub ? [
    ['Доставка', pub.delivery ? 'Да' : 'Нет'], ['Самовывоз', pub.pickup ? 'Да' : 'Нет'],
    ['Индексация SKU', pub.path ? pub.index ? 'index' : 'noindex' : 'Нет URL'],
    ['Merchant', !pub.approved ? 'Без допуска' : pub.feed ? 'Включён в фид' : 'Вне фида'],
    ['GTIN',pub.gtin || 'Нет данных'], ['Фото',pub.image ? 'Есть ссылка' : 'Нет ссылки'],
    ['Тексты',pub.languages.join(' · ').toUpperCase() || 'Проверить']
  ] : [['Витрина','Нет в активной выдаче']];
  const fields = [
    ['Категория', row.category], ['Артикул',p.article],
    ...(p.retailDecision ? [
      ['Решение от ' + p.retailDecision.checkedAt, money(p.retailDecision.priceCents)],
      ['Почему такая цена', p.retailDecision.reason],
      ...p.retailDecision.offers.map(o => [o.shop + ' · ' + p.retailDecision.checkedAt, money(o.cents)])
    ] : []),
    ['Канал закупки',p.route || p.suppliers.join(', ')],
    ...(p.reference ? [[p.reference.example ? 'Пример комплектации' : 'Закупка за единицу',money(p.reference.cents)],['Основание',p.reference.label],
      ...(p.reference.units ? [[p.reference.netCents != null ? 'Коробка без IVA' : 'Коробка',money(p.reference.caseCents) + ' за ' + p.reference.units + ' шт']] : [])] : []),
    ...(p.baseCents != null ? [['Без IVA за единицу',money(p.baseCents)],
      ['IVA закупки',percent(p.iva)],['Recargo',percent(p.recargo)],
      ['С IVA и recargo',p.estimate == null ? 'Расчёт неполный' : money(p.estimate)]] : []),
    ...(p.reference?.netCents != null && row.sale_price_cents != null ?
      [['Розница минус базовая закупка',money(row.sale_price_cents - p.estimate)]] : []),
    ...(row.purchase_price_cents != null ? [['Закупка в карточке',money(row.purchase_price_cents)]] : []),
    ...(row.supplier_cost_cents != null ? [[row.supplier_vat_included ? 'Предложение с IVA' : 'Предложение без IVA',money(row.supplier_cost_cents)]] : []),
    ...(p.unitCost == null ? [['Себестоимость партии','Не подтверждена']] :
      [['Партия · ' + row.cost_quantity + ' шт',money(row.total_cost_cents)],['За единицу партии',money(p.unitCost)],
      ['Документ стоимости',row.document_ref]]),
    ...(row.tax_rate_bps != null ? [['IVA продажи',percent(row.tax_rate_bps / 100)]] : []),
    ['Остаток / резерв',`${row.stock_quantity ?? '—'} / ${row.reserved_quantity ?? '—'}`], ...flags];
  return `      ${pub?.path ? `<a href="${escape(pub.path)}?variant=${encodeURIComponent(row.variant_id)}" target="_blank" rel="noopener">Открыть карточку</a>` : ''}
      ${p.referenceUrl ? `<a href="${escape(p.referenceUrl)}" target="_blank" rel="noopener noreferrer">Источник данных</a>` : ''}
      <dl class="passport-fields">${fields.map(([title,value]) => `<div><dt>${title}</dt><dd>${escape(value || 'Нет данных')}</dd></div>`).join('')}</dl>
      ${row.purchase_quote ? purchaseQuoteHtml(row.purchase_quote) : ''}
`;
}

function renderHeatmap(host,rows) {
  const labels={hero:'Главный баннер',header:'Шапка',card:'Карточки товаров',filters:'Фильтры',
    footer:'Подвал',link:'Другие ссылки',button:'Другие кнопки',body:'Остальная страница'};
  const pages=new Map();
  for(const row of rows) if(row.zone==='depth') pages.set(row.page,(pages.get(row.page)||0)+row.n);
  host.innerHTML=`<section class="session-log"><h2>Тепловая карта</h2>
    <a href="https://clarity.microsoft.com/projects/view/zy63uc04ya/dashboard" target="_blank" rel="noopener noreferrer">Открыть в Microsoft Clarity</a>
    <p>Последние 30 дней · Только с согласия на аналитику</p>
    <div class="session-tools"><select aria-label="Страница">${[...pages].sort((a,b)=>b[1]-a[1]).map(([path,n])=>
      `<option value="${escape(path)}">${escape(path)} · ${n}</option>`).join('')}</select>
    <select aria-label="Устройство"><option value="">Все устройства</option><option value="mobile">Телефон</option>
    <option value="desktop">Компьютер</option><option value="tablet">Планшет</option></select>
    <button type="button">Обновить</button></div><div class="heat-result" aria-live="polite"></div></section>`;
  const [page,device]=host.querySelectorAll('select');
  host.querySelector('button').onclick=()=>load();
  function draw(){
    const cells=Array(240).fill(0), zones=new Map(), reach=[0,0,0,0,0];
    for(const row of rows){
      if(row.page!==page.value || (device.value && row.device!==device.value)) continue;
      if(row.zone==='depth'){
        reach.forEach((_,i)=>{if(row.cell>=i*25) reach[i]+=row.n;});
      } else {
        cells[row.cell]+=row.n;
        zones.set(row.zone,(zones.get(row.zone)||0)+row.n);
      }
    }
    const peak=Math.max(...cells),total=cells.reduce((a,b)=>a+b,0);
    const bar=(label,n,max)=>`<div class="heat-bar"><span>${label}</span><meter min="0" max="${max}" value="${n}"></meter><b>${n}</b></div>`;
    host.querySelector('.heat-result').innerHTML=reach[0] ? `
      <div><h3>Клики · ${total}</h3>${peak?`<div class="heat-grid">${cells.map((n,i)=>
        `<span title="Ряд ${1+Math.floor(i/12)}, столбец ${1+i%12}, кликов ${n}" style="background:${n?`hsl(${45-40*Math.sqrt(n/peak)} 94% ${88-38*Math.sqrt(n/peak)}%)`:'#eff1ed'}">${n||''}</span>`).join('')}</div>
        <p>Сверху вниз по странице · Красный - максимум (${peak})</p>`:'<p>Кликов на карте пока нет</p>'}</div>
      <div><h3>Сессии · ${reach[0]}</h3><p>До какой отметки прокрутили страницу хотя бы раз</p>
        ${reach.slice(1).map((n,i)=>bar((i+1)*25+'%',n,reach[0])).join('')}
        ${peak?`<h3>Клики по элементам</h3>${[...zones].sort((a,b)=>b[1]-a[1]).map(([key,n])=>bar(labels[key],n,total)).join('')}`:''}
        <p>Сетка показывает примерное место клика. Высота страницы меняется при загрузке товаров. Для сравнения выберите одно устройство.</p>
        <p>Данные о прокрутке доступны и за период до запуска карты. На коротких страницах прокрутки может не быть.</p></div>`:'<p>Нет сессий для этого выбора</p>';
  }
  page.onchange=device.onchange=draw;
  draw();
}
