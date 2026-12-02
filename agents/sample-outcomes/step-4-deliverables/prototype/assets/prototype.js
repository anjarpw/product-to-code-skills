/* Prototype: sample data, no requests are sent. Classic script so it works from file://. */
(function () {
  'use strict';

  // ===== Formatting =====
  const TIME_ZONE = 'Asia/Jakarta';
  const WIB_OFFSET_MS = 7 * 3600 * 1000;
  const TODAY = '2026-12-02';
  const SESSION_EXPIRES_AT = '2026-12-02T15:00:00Z';
  const REQUEST_ID = 'req_7Hk2p9';
  const METHOD_LABEL = { cash: 'Cash', card: 'Card', qr_ewallet: 'QR / e-wallet' };
  const STATUS_TEXT = {
    200: 'OK', 201: 'Created', 204: 'No Content', 401: 'Unauthorized', 403: 'Forbidden',
    404: 'Not Found', 409: 'Conflict', 422: 'Unprocessable Content', 429: 'Too Many Requests'
  };

  function rupiah(amount) {
    const sign = amount < 0 ? '-' : '';
    return sign + 'Rp ' + String(Math.abs(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function shiftToWib(iso) { return new Date(Date.parse(iso) + WIB_OFFSET_MS).toISOString(); }
  function wibDate(iso) { return shiftToWib(iso).slice(0, 10); }
  function wibTime(iso) {
    if (!iso) return '';
    const shifted = shiftToWib(iso);
    return shifted.slice(0, 10) + ' ' + shifted.slice(11, 16) + ' WIB';
  }
  function addMinutes(iso, minutes) { return new Date(Date.parse(iso) + minutes * 60000).toISOString().replace('.000', ''); }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function discountLabel(discount) {
    if (!discount) return '';
    return discount.kind === 'percentage' ? discount.value + '%' : rupiah(discount.value);
  }
  function copy(value) { return JSON.parse(JSON.stringify(value)); }

  // ===== Sample data =====
  const categories = [
    { id: '3c1d9e7a-5b2f-4e8a-9c0d-1a2b3c4d5e01', name: 'Coffee' },
    { id: '0f6b2c1a-7d3e-4a59-9b8c-1e2d3f4a5b6c', name: 'Drinks' },
    { id: '7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c02', name: 'Pastries' },
    { id: '9d0e1f2a-3b4c-4d5e-8f6a-7b8c9d0e1f03', name: 'Snacks' }
  ];
  let nextCategorySuffix = 4;
  function categoryByName(name) { return categories.find(function (c) { return c.name === name; }) || null; }
  function categoryById(id) { return categories.find(function (c) { return c.id === id; }) || null; }

  const SKU_ID_PREFIX = '8a1f0c2d-3b4e-4c5f-8d6e-7f8091a2b3';
  const skus = [
    ['c1', 'COF-01', 'Espresso', 15000, null, 'Coffee', true],
    ['c2', 'COF-02', 'Cafe Latte', 22000, null, 'Coffee', true],
    ['c3', 'COF-03', 'Kopi Susu Gula Aren', 20000, null, 'Coffee', true],
    ['c4', 'DRK-01', 'Iced Tea', 12000, '8991234567890', 'Drinks', true],
    ['c5', 'DRK-02', 'Mineral Water 600 ml', 5000, '8992761111113', 'Drinks', true],
    ['c6', 'DRK-03', 'Fresh Orange Juice', 18000, null, 'Drinks', false],
    ['c7', 'PST-01', 'Butter Croissant', 16000, null, 'Pastries', true],
    ['c8', 'PST-02', 'Banana Bread', 14000, null, 'Pastries', true],
    ['c9', 'MSC-01', 'Canvas Tote Bag', 45000, '8990001234561', null, true]
  ].map(function (row) {
    const category = row[5] ? categoryByName(row[5]) : null;
    return {
      id: SKU_ID_PREFIX + row[0], code: row[1], name: row[2], sellingPrice: row[3], barcode: row[4],
      categoryId: category ? category.id : null, categoryName: category ? category.name : null,
      active: row[6], updatedAt: '2026-12-01T02:30:00Z'
    };
  });
  let nextSkuSuffix = 0xd0;
  function skuByCode(code) { return skus.find(function (s) { return s.code === code; }); }
  function skuById(id) { return skus.find(function (s) { return s.id === id; }); }
  function skusInCategory(categoryId) { return skus.filter(function (s) { return s.categoryId === categoryId; }); }
  function categoryDto(c) { return { id: c.id, name: c.name, skuCount: skusInCategory(c.id).length }; }
  function sortedByName(list) { return list.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }); }

  // ----- Sale arithmetic (display only; the server is the source of truth) -----
  function percentageOf(base, percent) {
    const basisPoints = Math.round(percent * 100);
    return Math.floor((base * basisPoints + 5000) / 10000);
  }
  function discountAmountOf(base, discount) {
    if (!discount) return 0;
    return discount.kind === 'percentage' ? percentageOf(base, discount.value) : discount.value;
  }
  function recalculate(sale) {
    sale.subtotal = 0;
    sale.lines.forEach(function (line) {
      const gross = line.unitPrice * line.quantity;
      line.discountAmount = Math.min(discountAmountOf(gross, line.discount), gross);
      line.lineTotal = gross - line.discountAmount;
      sale.subtotal += line.lineTotal;
    });
    sale.discountAmount = Math.min(discountAmountOf(sale.subtotal, sale.discount), sale.subtotal);
    sale.total = sale.subtotal - sale.discountAmount;
  }
  function fixedDiscountTooLarge(sale) {
    const lineTooLarge = sale.lines.some(function (line) {
      return line.discount && line.discount.kind === 'amount' && line.discount.value > line.unitPrice * line.quantity;
    });
    const saleTooLarge = !!(sale.discount && sale.discount.kind === 'amount' && sale.discount.value > sale.subtotal);
    return lineTooLarge || saleTooLarge;
  }

  const SALE_ID_PREFIX = '5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f';
  const LINE_ID_PREFIX = 'c3d4e5f6-0718-4293-a4b5-';
  function saleLine(saleNumber, position, sku, quantity, discount) {
    return {
      id: LINE_ID_PREFIX + String(saleNumber * 100 + position).padStart(12, '0'),
      skuId: sku.id, skuCode: sku.code, skuName: sku.name, categoryName: sku.categoryName,
      unitPrice: sku.sellingPrice, quantity: quantity, discount: discount || null, discountAmount: 0, lineTotal: 0
    };
  }
  function newSale(saleNumber, startedAt) {
    return {
      id: SALE_ID_PREFIX + String(saleNumber).padStart(4, '0'), saleNumber: saleNumber, status: 'open', lines: [],
      subtotal: 0, discount: null, discountAmount: 0, total: 0, startedAt: startedAt, paidAt: null, cancelledAt: null, payment: null
    };
  }
  function paymentFor(total, method, tendered) {
    const cash = method === 'cash';
    return { method: method, amountPaid: total, amountTendered: cash ? tendered : null, change: cash ? tendered - total : null };
  }
  function recordedSale(spec) {
    const sale = newSale(spec.number, spec.startedAt);
    sale.lines = spec.lines.map(function (l, i) { return saleLine(spec.number, i + 1, skuByCode(l[0]), l[1], l[2]); });
    sale.discount = spec.discount || null;
    recalculate(sale);
    if (spec.paidAt) {
      sale.status = 'paid';
      sale.paidAt = spec.paidAt;
      sale.payment = paymentFor(sale.total, spec.method, spec.tendered);
    }
    if (spec.cancelledAt) {
      sale.status = 'cancelled';
      sale.cancelledAt = spec.cancelledAt;
    }
    return sale;
  }
  const sales = [
    { number: 1039, startedAt: '2026-12-01T10:12:00Z', paidAt: '2026-12-01T10:15:00Z', method: 'card', lines: [['MSC-01', 1]] },
    { number: 1040, startedAt: '2026-12-02T01:05:00Z', paidAt: '2026-12-02T01:08:00Z', method: 'cash', tendered: 100000, lines: [['COF-02', 2], ['PST-01', 1]] },
    { number: 1041, startedAt: '2026-12-02T02:20:00Z', paidAt: '2026-12-02T02:24:00Z', method: 'qr_ewallet', lines: [['DRK-01', 3, { kind: 'percentage', value: 10 }], ['PST-02', 1]] },
    { number: 1042, startedAt: '2026-12-02T03:10:00Z', paidAt: '2026-12-02T03:14:00Z', method: 'cash', tendered: 50000, discount: { kind: 'percentage', value: 10 }, lines: [['DRK-01', 2], ['PST-01', 1], ['DRK-02', 2]] },
    { number: 1043, startedAt: '2026-12-02T04:00:00Z', cancelledAt: '2026-12-02T04:02:00Z', lines: [['COF-03', 1]] },
    { number: 1044, startedAt: '2026-12-02T05:30:00Z', paidAt: '2026-12-02T05:33:00Z', method: 'card', lines: [['COF-01', 1], ['PST-02', 1, { kind: 'amount', value: 2000 }]] }
  ].map(recordedSale);
  function saleByNumber(number) { return sales.find(function (s) { return s.saleNumber === number; }); }
  function saleSummary(s) {
    return {
      id: s.id, saleNumber: s.saleNumber, status: s.status, lineCount: s.lines.length, total: s.total,
      paymentMethod: s.payment ? s.payment.method : null, startedAt: s.startedAt, paidAt: s.paidAt
    };
  }
  function receiptOf(s) {
    return {
      saleId: s.id, saleNumber: s.saleNumber, paidAt: s.paidAt, timeZone: TIME_ZONE, lines: s.lines,
      subtotal: s.subtotal, discount: s.discount, discountAmount: s.discountAmount, total: s.total, payment: s.payment
    };
  }

  // Sale discount shared across lines by the largest-remainder method (ADR-017).
  function netAmounts(sale) {
    if (!sale.discountAmount || !sale.subtotal) return sale.lines.map(function (l) { return l.lineTotal; });
    const shares = sale.lines.map(function (l, i) {
      const product = sale.discountAmount * l.lineTotal;
      return { index: i, share: Math.floor(product / sale.subtotal), remainder: product % sale.subtotal };
    });
    let left = sale.discountAmount - shares.reduce(function (sum, s) { return sum + s.share; }, 0);
    shares.slice().sort(function (a, b) { return b.remainder - a.remainder || a.index - b.index; })
      .forEach(function (s) { if (left > 0) { shares[s.index].share += 1; left -= 1; } });
    return sale.lines.map(function (l, i) { return l.lineTotal - shares[i].share; });
  }
  function dailyReport(date) {
    const paid = sales.filter(function (s) { return s.status === 'paid' && wibDate(s.paidAt) === date; });
    const byMethod = ['cash', 'card', 'qr_ewallet'].map(function (m) { return { method: m, saleCount: 0, amount: 0 }; });
    const bySku = {};
    const byCategory = {};
    let totalSales = 0;
    let lineDiscountTotal = 0;
    let saleDiscountTotal = 0;
    paid.forEach(function (sale) {
      totalSales += sale.total;
      saleDiscountTotal += sale.discountAmount;
      const method = byMethod.find(function (m) { return m.method === sale.payment.method; });
      method.saleCount += 1;
      method.amount += sale.total;
      const nets = netAmounts(sale);
      sale.lines.forEach(function (line, i) {
        lineDiscountTotal += line.discountAmount;
        const sku = bySku[line.skuCode] || (bySku[line.skuCode] = { skuCode: line.skuCode, skuName: line.skuName, quantity: 0, amount: 0 });
        sku.skuName = line.skuName;
        sku.quantity += line.quantity;
        sku.amount += nets[i];
        const key = line.categoryName === null ? '' : line.categoryName;
        const category = byCategory[key] || (byCategory[key] = { categoryName: line.categoryName, quantity: 0, amount: 0 });
        category.quantity += line.quantity;
        category.amount += nets[i];
      });
    });
    return {
      date: date, timeZone: TIME_ZONE, saleCount: paid.length, totalSales: totalSales,
      lineDiscountTotal: lineDiscountTotal, saleDiscountTotal: saleDiscountTotal, totalDiscount: lineDiscountTotal + saleDiscountTotal,
      byPaymentMethod: byMethod,
      bySku: Object.values(bySku).sort(function (a, b) { return b.amount - a.amount || a.skuCode.localeCompare(b.skuCode); }),
      byCategory: Object.values(byCategory).sort(function (a, b) {
        if (a.categoryName === null) return 1;
        if (b.categoryName === null) return -1;
        return a.categoryName.localeCompare(b.categoryName);
      })
    };
  }

  // ===== Endpoints (from the architecture design) =====
  const OWNER_AUTH = 'Signed-in owner (web: session cookie, tablet: bearer session token)';
  const NO_SESSION = [401, 'unauthenticated', 'No valid session'];
  const ORIGIN = [403, 'origin_rejected', 'Cookie request from another origin (CSRF protection)'];
  const SALE_NOT_FOUND = [404, 'sale_not_found', 'No sale with this id'];
  const LINE_NOT_FOUND = [404, 'line_not_found', 'The sale has no line with this id'];
  const SALE_NOT_OPEN = [409, 'sale_not_open', 'The sale is paid or cancelled and cannot change'];
  const SKU_NOT_FOUND = [404, 'sku_not_found', 'No SKU with this id'];
  const CATEGORY_NOT_FOUND = [404, 'category_not_found', 'No category with this id'];
  const NAME_TAKEN = [409, 'category_name_taken', 'Another category has this name'];
  const CODE_TAKEN = [409, 'sku_code_taken', 'Another SKU has this code'];
  const BARCODE_TAKEN = [409, 'barcode_taken', 'Another SKU has this barcode'];
  const NO_SUCH_CATEGORY = [422, 'category_not_found', 'categoryId names no category'];
  const PASSWORD_FIELD = ['password', 'Enter the password, 1-200 characters'];
  const NAME_FIELD = ['name', 'Enter a name of 1-50 characters'];
  const PRICE_FIELD = ['sellingPrice', 'Must be a whole number of rupiah, 0 or more'];
  const QUANTITY_FIELD = ['quantity', 'Must be a whole number from 1 to 999'];
  const DISCOUNT_FIELD = ['value', 'A percentage must be more than 0 and at most 100'];
  const DATE_FIELD = ['date', 'Use a date such as 2026-12-02'];
  function invalid(text) { return [422, 'validation_failed', text]; }

  const API = {};
  function endpoint(id, method, path, useCase, success, does, errors, options) {
    const o = options || {};
    API[id] = {
      id: id, method: method, path: path, useCase: useCase, success: success, does: does, errors: errors,
      auth: o.auth || OWNER_AUTH, isPublic: !!o.auth, client: o.client || null, field: o.field || null
    };
  }
  const SIGN_IN_ERRORS = [[401, 'invalid_credentials', 'The password is wrong'], invalid('The body breaks a rule; see fieldErrors'), [429, 'too_many_attempts', 'Too many failed sign-ins; try again later']];
  endpoint('API-001', 'POST', '/api/session', 'USC-021 Sign in', 200, 'Signs the owner in to the web app; the server sets the pos_session cookie', SIGN_IN_ERRORS, { auth: 'Public: the web app signs in and receives the session cookie', client: 'web', field: PASSWORD_FIELD });
  endpoint('API-002', 'POST', '/api/session/token', 'USC-021 Sign in', 201, 'Signs the owner in to the tablet app and returns a session token for secure storage', SIGN_IN_ERRORS, { auth: 'Public: the tablet app signs in and receives the session token', client: 'tablet', field: PASSWORD_FIELD });
  endpoint('API-003', 'GET', '/api/session', 'USC-023 Check session', 200, 'Checks that the session is still valid and shows when it ends', [NO_SESSION]);
  endpoint('API-004', 'DELETE', '/api/session', 'USC-022 Sign out', 204, 'Signs out and revokes the session on every device', [NO_SESSION, ORIGIN]);
  endpoint('API-005', 'GET', '/api/categories', 'USC-009 List categories', 200, 'Loads all categories with their SKU counts, sorted by name', [NO_SESSION]);
  endpoint('API-006', 'POST', '/api/categories', 'USC-006 Create category', 201, 'Creates the category', [NO_SESSION, ORIGIN, NAME_TAKEN, invalid('The body breaks a rule; see fieldErrors')], { field: NAME_FIELD });
  endpoint('API-007', 'PATCH', '/api/categories/{categoryId}', 'USC-007 Rename category', 200, 'Renames the category; recorded sales keep the old name', [NO_SESSION, ORIGIN, CATEGORY_NOT_FOUND, NAME_TAKEN, invalid('The body or parameters break a rule; see fieldErrors')], { field: NAME_FIELD });
  endpoint('API-008', 'DELETE', '/api/categories/{categoryId}', 'USC-008 Remove category', 204, 'Removes the category; only a category without SKUs can be removed', [NO_SESSION, ORIGIN, CATEGORY_NOT_FOUND, [409, 'category_has_skus', 'The category still has SKUs']]);
  endpoint('API-009', 'GET', '/api/skus', 'USC-004 Browse SKUs', 200, 'Loads one page of SKUs matching the filters, sorted by name', [NO_SESSION, invalid('A query parameter breaks a rule; see fieldErrors')], { field: ['search', 'Use 1-100 characters'] });
  endpoint('API-010', 'POST', '/api/skus', 'USC-001 Create SKU', 201, 'Creates the SKU; it starts active', [NO_SESSION, ORIGIN, CODE_TAKEN, BARCODE_TAKEN, NO_SUCH_CATEGORY, invalid('The body breaks a rule, such as a missing name or a negative or fractional price; see fieldErrors')], { field: PRICE_FIELD });
  endpoint('API-011', 'GET', '/api/skus/{skuId}', 'USC-004 Browse SKUs', 200, 'Loads the SKU to view or change it', [NO_SESSION, SKU_NOT_FOUND]);
  endpoint('API-012', 'PATCH', '/api/skus/{skuId}', 'USC-002 Change SKU', 200, 'Saves the changed fields; a new price applies to new sale lines only, recorded sales are unchanged', [NO_SESSION, ORIGIN, SKU_NOT_FOUND, CODE_TAKEN, BARCODE_TAKEN, NO_SUCH_CATEGORY, invalid('The body or parameters break a rule; see fieldErrors')], { field: PRICE_FIELD });
  endpoint('API-013', 'PUT', '/api/skus/{skuId}/availability', 'USC-003 Change SKU availability', 200, 'Hides the SKU from sale or offers it again; its sales history is kept', [NO_SESSION, ORIGIN, SKU_NOT_FOUND, invalid('The body or parameters break a rule; see fieldErrors')], { field: ['active', 'Must be true or false'] });
  endpoint('API-014', 'GET', '/api/sellable-skus', 'USC-005 Find SKU to sell', 200, 'Finds active SKUs by name, code or exact barcode, at most 20; an empty list means nothing was found', [NO_SESSION, invalid('Neither search nor barcode was given, or one breaks a rule')], { field: ['search', 'Give a search text or a barcode'] });
  endpoint('API-015', 'POST', '/api/sales', 'USC-010 Start sale', 201, 'Starts a new open sale and gives it the next sale number', [NO_SESSION, ORIGIN]);
  endpoint('API-016', 'GET', '/api/sales', 'USC-019 Find sales', 200, 'Loads one page of sales matching the filters, newest first', [NO_SESSION, invalid('A query parameter breaks a rule; see fieldErrors')], { field: DATE_FIELD });
  endpoint('API-017', 'GET', '/api/sales/{saleId}', 'USC-019 Find sales', 200, 'Loads the sale in its current state', [NO_SESSION, SALE_NOT_FOUND]);
  endpoint('API-018', 'POST', '/api/sales/{saleId}/lines', 'USC-011 Add SKU to sale', 201, 'Adds the SKU with its current price to the open sale; returns the sale with new totals', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, SALE_NOT_OPEN, [409, 'sku_inactive', 'The SKU is inactive and cannot be sold'], [422, 'sku_not_found', 'skuId names no SKU'], invalid('The quantity is 0, negative or a fraction; the sale does not change')], { field: QUANTITY_FIELD });
  endpoint('API-019', 'PATCH', '/api/sales/{saleId}/lines/{lineId}', 'USC-012 Change line quantity', 200, 'Changes the line quantity; returns the sale with new totals', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, LINE_NOT_FOUND, SALE_NOT_OPEN, [422, 'discount_exceeds_amount', 'A fixed line or sale discount would exceed the new amount; nothing changes'], invalid('The quantity is 0, negative or a fraction')], { field: QUANTITY_FIELD });
  endpoint('API-020', 'DELETE', '/api/sales/{saleId}/lines/{lineId}', 'USC-013 Remove line', 200, 'Removes the line; returns the sale with new totals', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, LINE_NOT_FOUND, SALE_NOT_OPEN, [422, 'discount_exceeds_amount', 'A fixed sale discount would exceed the new subtotal; nothing changes']]);
  endpoint('API-021', 'PUT', '/api/sales/{saleId}/lines/{lineId}/discount', 'USC-014 Discount line', 200, 'Gives or replaces the line discount; returns the sale with new totals', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, LINE_NOT_FOUND, SALE_NOT_OPEN, [422, 'discount_exceeds_amount', 'A fixed discount above the line amount; the line does not change'], invalid('A percentage above 100 or another rule is broken; the line does not change')], { field: DISCOUNT_FIELD });
  endpoint('API-022', 'DELETE', '/api/sales/{saleId}/lines/{lineId}/discount', 'USC-014 Discount line', 200, 'Removes the line discount; returns the sale with new totals', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, LINE_NOT_FOUND, SALE_NOT_OPEN]);
  endpoint('API-023', 'PUT', '/api/sales/{saleId}/discount', 'USC-015 Discount sale', 200, 'Gives or replaces the sale discount, applied after line discounts and rounded half up to whole rupiah', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, SALE_NOT_OPEN, [422, 'discount_exceeds_amount', 'A fixed discount above the subtotal; the total does not change'], invalid('A percentage above 100 or another rule is broken')], { field: DISCOUNT_FIELD });
  endpoint('API-024', 'DELETE', '/api/sales/{saleId}/discount', 'USC-015 Discount sale', 200, 'Removes the sale discount; returns the sale with new totals', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, SALE_NOT_OPEN]);
  endpoint('API-025', 'POST', '/api/sales/{saleId}/payment', 'USC-016 Record payment', 201, 'Records the one payment for the whole sale; the sale becomes paid and final and the receipt is returned', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, [409, 'sale_not_open', 'The sale is already paid or is cancelled; a second payment is refused'], [409, 'sale_has_no_lines', 'A sale with no lines cannot be paid'], [422, 'insufficient_tendered', 'Cash tendered is below the total; the sale stays open'], invalid('Unknown method, or amountTendered missing for cash or given for card or QR / e-wallet')], { field: ['amountTendered', 'Required for cash, not allowed for card or QR / e-wallet'] });
  endpoint('API-026', 'POST', '/api/sales/{saleId}/cancellation', 'USC-017 Cancel sale', 200, 'Cancels the open sale; it is left out of the report', [NO_SESSION, ORIGIN, SALE_NOT_FOUND, [409, 'sale_not_open', 'Only an open sale can be cancelled; a paid sale is final']]);
  endpoint('API-027', 'GET', '/api/sales/{saleId}/receipt', 'USC-018 Show receipt', 200, 'Loads the receipt of a paid sale, the same as shown at payment', [NO_SESSION, SALE_NOT_FOUND, [409, 'sale_not_paid', 'Only a paid sale has a receipt']]);
  endpoint('API-028', 'GET', '/api/reports/daily-sales', 'USC-020 Report daily sales', 200, 'Loads the totals of the sales paid on one WIB day; open and cancelled sales are not counted', [NO_SESSION, invalid('date is missing or not a valid date')], { field: DATE_FIELD });

  // ===== Roles =====
  const ROLES = {
    'owner-web': { signedIn: true, client: 'web', note: 'Viewing as the owner in the web app. Requests carry the pos_session cookie, and state-changing requests an Origin header.' },
    'owner-tablet': { signedIn: true, client: 'tablet', note: 'Viewing as the owner in the tablet app (same screens, ADR-002). Requests carry "Authorization: Bearer <SESSION_TOKEN>" from secure storage.' },
    'signed-out': { signedIn: false, client: null, note: 'Signed out: only sign-in is available. Other actions are disabled; hover or focus them to see why.' }
  };
  function readRole() {
    const fromUrl = new URLSearchParams(location.search).get('role');
    if (ROLES[fromUrl]) return fromUrl;
    try {
      const stored = localStorage.getItem('prototype-role');
      if (ROLES[stored]) return stored;
    } catch (e) { /* storage can be blocked for file:// pages */ }
    return 'owner-web';
  }
  let currentRole = readRole();

  function roleReason(api) {
    const role = ROLES[currentRole];
    if (!api.isPublic && !role.signedIn) return 'this needs a signed-in owner session; the server would answer 401 unauthenticated.';
    if (api.client && role.client && api.client !== role.client) {
      return api.client === 'web'
        ? 'the tablet app signs in with POST /api/session/token (API-002) instead.'
        : 'the web app signs in with POST /api/session (API-001) instead.';
    }
    return '';
  }
  function blockedReason(el) {
    return roleReason(API[el.dataset.api]) || el.dataset.blocked || '';
  }
  function visibleErrors(api) {
    return api.errors.filter(function (e) { return !(e[1] === 'origin_rejected' && currentRole === 'owner-tablet'); });
  }

  function setRole(role) {
    currentRole = role;
    try { localStorage.setItem('prototype-role', role); } catch (e) { /* ignore */ }
    try {
      const params = new URLSearchParams(location.search);
      params.set('role', role);
      history.replaceState(null, '', location.pathname + '?' + params.toString());
    } catch (e) { /* some browsers refuse replaceState on file:// */ }
    applyRole();
  }
  function applyRole() {
    document.body.dataset.role = currentRole;
    const switcher = document.getElementById('role-switcher');
    if (switcher) switcher.value = currentRole;
    const note = document.getElementById('role-note');
    if (note) note.textContent = ROLES[currentRole].note;
    refreshInteractive(document);
  }
  function rewriteLinks(root) {
    root.querySelectorAll('a[href]').forEach(function (a) {
      const href = a.getAttribute('href');
      if (!/^[\w-]+\.html/.test(href)) return;
      const parts = href.split('?');
      const params = new URLSearchParams(parts[1] || '');
      params.set('role', currentRole);
      a.setAttribute('href', parts[0] + '?' + params.toString());
    });
  }

  // ===== Tooltips =====
  let tooltipCount = 0;
  const tooltipOwners = {};
  function tooltipHtml(el) {
    const api = API[el.dataset.api];
    const reason = blockedReason(el);
    const errors = visibleErrors(api).map(function (e) { return e[0] + ' ' + e[1]; }).join(', ');
    return '<strong>' + escapeHtml(el.dataset.does || api.does) + '</strong>'
      + '<span><code>' + api.method + ' ' + escapeHtml(api.path) + '</code></span>'
      + '<span>' + api.id + ' &middot; ' + escapeHtml(api.useCase) + '</span>'
      + '<span>Who: ' + escapeHtml(api.auth) + '</span>'
      + '<span>Success: ' + api.success + ' ' + STATUS_TEXT[api.success] + '</span>'
      + '<span>Errors: ' + escapeHtml(errors) + '</span>'
      + (reason ? '<span class="tip-blocked">Not available here: ' + escapeHtml(reason) + '</span>' : '')
      + '<em>Prototype: no request is sent</em>';
  }
  function hideTooltips() {
    document.querySelectorAll('.tooltip').forEach(function (t) { t.hidden = true; });
  }
  function showTooltip(el) {
    hideTooltips();
    const tip = document.getElementById(el.dataset.tipId);
    if (!tip) return;
    tip.hidden = false;
    const rect = el.getBoundingClientRect();
    const maxLeft = window.scrollX + document.documentElement.clientWidth - tip.offsetWidth - 8;
    tip.style.left = Math.max(8, Math.min(rect.left + window.scrollX, maxLeft)) + 'px';
    tip.style.top = (rect.bottom + window.scrollY + 6) + 'px';
  }
  function removeOrphanTooltips() {
    Object.keys(tooltipOwners).forEach(function (id) {
      if (!tooltipOwners[id].isConnected) {
        const tip = document.getElementById(id);
        if (tip) tip.remove();
        delete tooltipOwners[id];
      }
    });
  }
  function attachTooltip(el) {
    let tip = el.dataset.tipId ? document.getElementById(el.dataset.tipId) : null;
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'tooltip';
      tip.setAttribute('role', 'tooltip');
      tip.id = 'tip-' + (++tooltipCount);
      tip.hidden = true;
      document.body.appendChild(tip);
      tooltipOwners[tip.id] = el;
      el.dataset.tipId = tip.id;
      el.setAttribute('aria-describedby', tip.id);
      el.addEventListener('mouseenter', function () { showTooltip(el); });
      el.addEventListener('focus', function () { showTooltip(el); });
      el.addEventListener('mouseleave', hideTooltips);
      el.addEventListener('blur', hideTooltips);
    }
    if (blockedReason(el)) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
    tip.innerHTML = tooltipHtml(el);
  }
  function refreshInteractive(root) {
    removeOrphanTooltips();
    rewriteLinks(root);
    root.querySelectorAll('[data-api]').forEach(attachTooltip);
  }

  // ===== Request panel =====
  function statusLine(status) { return 'HTTP/1.1 ' + status + ' ' + STATUS_TEXT[status]; }
  function queryString(query) {
    if (!query) return '';
    const params = new URLSearchParams();
    Object.keys(query).forEach(function (k) {
      if (query[k] !== '' && query[k] !== null && query[k] !== undefined) params.set(k, query[k]);
    });
    const text = params.toString();
    return text ? '?' + text : '';
  }
  function requestHeaders(api, hasBody) {
    const role = ROLES[currentRole];
    const headers = ['Accept: application/json'];
    if (hasBody) headers.push('Content-Type: application/json');
    if (!api.isPublic) {
      if (role.client === 'tablet') headers.push('Authorization: Bearer <SESSION_TOKEN>');
      else headers.push('Cookie: pos_session=<SESSION>');
    }
    if (role.client !== 'tablet' && api.method !== 'GET' && !api.isPublic) headers.push('Origin: https://<APP_ORIGIN>');
    return headers;
  }
  function successHeaders(api, hasBody) {
    const headers = [];
    if (api.id === 'API-001') headers.push('Set-Cookie: pos_session=<SESSION>; HttpOnly; Secure; SameSite=Strict; Path=/api');
    if (api.id === 'API-004' && currentRole !== 'owner-tablet') headers.push('Set-Cookie: pos_session=; Max-Age=0; Path=/api');
    if (hasBody) headers.push('Content-Type: application/json');
    return headers;
  }
  function errorResponse(api, code, message) {
    const known = api.errors.find(function (e) { return e[1] === code; }) || [422, code, code];
    const body = { code: code, message: message || known[2], requestId: REQUEST_ID };
    if (code === 'validation_failed') {
      const field = api.field || ['body', 'The request breaks a rule'];
      body.fieldErrors = [{ field: field[0], message: field[1] }];
    }
    return { status: known[0], body: body };
  }
  function errorView(api, code, message) {
    const response = errorResponse(api, code, message);
    const shown = code === 'unauthenticated' ? 'Your session has ended. Sign in again.' : response.body.message;
    const fields = response.body.fieldErrors
      ? '<ul>' + response.body.fieldErrors.map(function (f) { return '<li>' + escapeHtml(f.field) + ': ' + escapeHtml(f.message) + '</li>'; }).join('') + '</ul>'
      : '';
    return '<p class="hint">The app would show:</p>'
      + '<div class="ui-error" role="alert"><strong>' + escapeHtml(shown) + '</strong>' + fields
      + '<small>' + escapeHtml(code) + ' &middot; ' + response.status + ' &middot; request ' + REQUEST_ID + '</small></div>'
      + '<pre>' + escapeHtml(statusLine(response.status) + '\nContent-Type: application/json\n\n' + JSON.stringify(response.body, null, 2)) + '</pre>';
  }

  let lastApi = null;
  function showCall(apiId, call) {
    const api = API[apiId];
    const panel = document.getElementById('call-panel');
    if (!panel) return;
    const params = call.params || {};
    const path = api.path.replace(/\{(\w+)\}/g, function (match, name) { return params[name] || match; });
    const hasBody = call.body !== undefined && call.body !== null;
    const request = api.method + ' ' + path + queryString(call.query) + ' HTTP/1.1\n'
      + requestHeaders(api, hasBody).join('\n')
      + (hasBody ? '\n\n' + JSON.stringify(call.body, null, 2) : '');
    let html = '<h2>Request that would be sent</h2>'
      + '<p class="hint">' + api.id + ' &middot; ' + escapeHtml(api.useCase) + ' &middot; nothing was sent</p>'
      + '<pre>' + escapeHtml(request) + '</pre>';
    if (call.errorCode) {
      html += '<h2>Response the server would send</h2>' + errorView(api, call.errorCode, call.errorMessage);
    } else {
      const hasResponse = call.response !== undefined && call.response !== null;
      const headers = successHeaders(api, hasResponse);
      html += '<h2>Example success response</h2><pre>' + escapeHtml(statusLine(api.success)
        + (headers.length ? '\n' + headers.join('\n') : '')
        + (hasResponse ? '\n\n' + JSON.stringify(call.response, null, 2) : '')) + '</pre>';
    }
    const options = visibleErrors(api).map(function (e) {
      return '<option value="' + e[1] + '">' + e[0] + ' ' + e[1] + '</option>';
    }).join('');
    html += '<h2>Simulate error</h2><div class="actions"><select id="simulate-code" aria-label="Error to simulate">' + options + '</select>'
      + '<button type="button" class="secondary" data-action="simulate-error">Simulate error</button></div>'
      + '<div id="simulated-error"></div>';
    panel.innerHTML = html;
    lastApi = api;
  }

  // ===== Event wiring =====
  const ACTIONS = {
    'simulate-error': function () {
      const select = document.getElementById('simulate-code');
      const target = document.getElementById('simulated-error');
      if (lastApi && select && target) target.innerHTML = errorView(lastApi, select.value);
    }
  };
  const FORMS = {};

  document.addEventListener('click', function (event) {
    const blocked = event.target.closest('[aria-disabled="true"]');
    if (blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showTooltip(blocked);
    }
  }, true);
  document.addEventListener('click', function (event) {
    const el = event.target.closest('[data-action]');
    if (el && ACTIONS[el.dataset.action]) {
      event.preventDefault();
      ACTIONS[el.dataset.action](el);
    }
  });
  document.addEventListener('submit', function (event) {
    const form = event.target;
    const handler = FORMS[form.dataset.form];
    if (!handler) return;
    event.preventDefault();
    handler(form, event.submitter || form.querySelector('[type="submit"]'));
  });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') hideTooltips(); });

  // ===== Shared views =====
  function statusBadge(status) { return '<span class="status status-' + status + '">' + status + '</span>'; }
  function linesTable(lines) {
    if (!lines.length) return '<p class="muted">No lines yet.</p>';
    return '<div class="table-wrap"><table><thead><tr><th>SKU</th><th class="num">Unit price</th><th class="num">Qty</th><th>Discount</th><th class="num">Line total</th></tr></thead><tbody>'
      + lines.map(function (l) {
        return '<tr><td><span class="code">' + escapeHtml(l.skuCode) + '</span> ' + escapeHtml(l.skuName)
          + (l.categoryName ? '<br><small class="muted">' + escapeHtml(l.categoryName) + '</small>' : '') + '</td>'
          + '<td class="num">' + rupiah(l.unitPrice) + '</td><td class="num">' + l.quantity + '</td>'
          + '<td>' + (l.discount ? discountLabel(l.discount) + ' (-' + rupiah(l.discountAmount) + ')' : '') + '</td>'
          + '<td class="num">' + rupiah(l.lineTotal) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function totalsView(s) {
    return '<dl class="totals"><dt>Subtotal</dt><dd>' + rupiah(s.subtotal) + '</dd>'
      + '<dt>Sale discount' + (s.discount ? ' (' + discountLabel(s.discount) + ')' : '') + '</dt><dd>-' + rupiah(s.discountAmount) + '</dd>'
      + '<dt class="grand">Total</dt><dd class="grand">' + rupiah(s.total) + '</dd></dl>';
  }
  function paymentView(payment) {
    if (!payment) return '';
    let html = '<dl class="totals"><dt>Paid by</dt><dd>' + METHOD_LABEL[payment.method] + '</dd><dt>Amount paid</dt><dd>' + rupiah(payment.amountPaid) + '</dd>';
    if (payment.method === 'cash') html += '<dt>Cash tendered</dt><dd>' + rupiah(payment.amountTendered) + '</dd><dt>Change</dt><dd>' + rupiah(payment.change) + '</dd>';
    return html + '</dl>';
  }
  function receiptView(receipt) {
    return '<div class="receipt"><h3>Receipt &middot; Sale ' + receipt.saleNumber + '</h3>'
      + '<p class="hint">Paid ' + wibTime(receipt.paidAt) + ' (' + receipt.timeZone + ')</p>'
      + linesTable(receipt.lines) + totalsView(receipt) + paymentView(receipt.payment) + '</div>';
  }
  function categoryOptions(selectedId, emptyLabel) {
    return '<option value="">' + escapeHtml(emptyLabel) + '</option>' + sortedByName(categories).map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === selectedId ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
    }).join('');
  }
  function pager(prefix, offset, limit, total, apiId) {
    const lastShown = Math.min(offset + limit, total);
    return '<div class="actions"><span class="hint">' + (total ? offset + 1 : 0) + '-' + lastShown + ' of ' + total + '</span>'
      + '<button type="button" class="secondary" data-api="' + apiId + '" data-action="' + prefix + '-previous" data-does="Loads the previous page"'
      + (offset === 0 ? ' data-blocked="already on the first page."' : '') + '>Previous</button>'
      + '<button type="button" class="secondary" data-api="' + apiId + '" data-action="' + prefix + '-next" data-does="Loads the next page"'
      + (lastShown >= total ? ' data-blocked="already on the last page."' : '') + '>Next</button></div>';
  }

  // ===== Sign in =====
  function initSignIn() {
    function renderSessionState() {
      const role = ROLES[currentRole];
      document.getElementById('session-state').textContent = role.signedIn
        ? 'Signed in (' + (role.client === 'tablet' ? 'tablet app, bearer token' : 'web app, session cookie') + '). The session ends at ' + wibTime(SESSION_EXPIRES_AT) + ' if unused.'
        : 'Not signed in.';
    }
    FORMS['sign-in'] = function (form, submitter) {
      const body = { password: '<OWNER_PASSWORD>' };
      if (submitter && submitter.dataset.client === 'tablet') {
        showCall('API-002', { body: body, response: { token: '<SESSION_TOKEN>', expiresAt: SESSION_EXPIRES_AT } });
        setRole('owner-tablet');
      } else {
        showCall('API-001', { body: body, response: { signedIn: true, expiresAt: SESSION_EXPIRES_AT } });
        setRole('owner-web');
      }
      form.reset();
      renderSessionState();
    };
    ACTIONS['check-session'] = function () {
      showCall('API-003', { response: { signedIn: true, expiresAt: SESSION_EXPIRES_AT } });
    };
    ACTIONS['sign-out'] = function () {
      showCall('API-004', { response: null });
      setRole('signed-out');
      renderSessionState();
    };
    renderSessionState();
  }

  // ===== Till =====
  function initTill() {
    let sale = null;
    let nextSaleNumber = 1045;
    let results = [];
    const FIRST_START = '2026-12-02T06:45:00Z';

    function lineRow(line) {
      const gross = line.unitPrice * line.quantity;
      const kind = line.discount ? line.discount.kind : 'percentage';
      const limits = kind === 'percentage' ? 'min="0.01" max="100" step="0.01"' : 'min="1" max="' + gross + '" step="1"';
      return '<tr><td><span class="code">' + escapeHtml(line.skuCode) + '</span> ' + escapeHtml(line.skuName)
        + (line.categoryName ? '<br><small class="muted">' + escapeHtml(line.categoryName) + '</small>' : '') + '</td>'
        + '<td class="num">' + rupiah(line.unitPrice) + '</td>'
        + '<td><form class="inline" data-form="line-quantity" data-line-id="' + line.id + '">'
        + '<input type="number" name="quantity" required min="1" max="999" step="1" value="' + line.quantity + '" aria-label="Quantity of ' + escapeHtml(line.skuName) + '">'
        + '<button type="submit" class="secondary" data-api="API-019">Update</button></form></td>'
        + '<td><form class="inline" data-form="line-discount" data-line-id="' + line.id + '">'
        + '<select name="kind" aria-label="Discount kind"><option value="percentage"' + (kind === 'percentage' ? ' selected' : '') + '>%</option><option value="amount"' + (kind === 'amount' ? ' selected' : '') + '>Rp</option></select>'
        + '<input type="number" name="value" required ' + limits + ' value="' + (line.discount ? line.discount.value : '') + '" data-gross="' + gross + '" aria-label="Discount of ' + escapeHtml(line.skuName) + '">'
        + '<button type="submit" class="secondary" data-api="API-021">Apply</button>'
        + '<button type="button" class="secondary" data-api="API-022" data-action="clear-line-discount" data-line-id="' + line.id + '"'
        + (line.discount ? '' : ' data-blocked="this line has no discount."') + '>Clear</button></form>'
        + (line.discountAmount ? '<small class="muted">-' + rupiah(line.discountAmount) + '</small>' : '') + '</td>'
        + '<td class="num">' + rupiah(line.lineTotal) + '</td>'
        + '<td><button type="button" class="danger" data-api="API-020" data-action="remove-line" data-line-id="' + line.id + '">Remove</button></td></tr>';
    }
    function openSaleView() {
      const kind = sale.discount ? sale.discount.kind : 'percentage';
      const limits = kind === 'percentage' ? 'min="0.01" max="100" step="0.01"' : 'min="1" max="' + sale.subtotal + '" step="1"';
      const lines = sale.lines.length
        ? '<div class="table-wrap"><table><thead><tr><th>SKU</th><th class="num">Unit price</th><th>Quantity</th><th>Line discount</th><th class="num">Line total</th><th></th></tr></thead><tbody>'
          + sale.lines.map(lineRow).join('') + '</tbody></table></div>'
        : '<p class="muted">No lines yet. Find a SKU above and add it.</p>';
      return lines
        + '<h3>Sale discount</h3><form class="inline" data-form="sale-discount">'
        + '<select name="kind" aria-label="Sale discount kind"><option value="percentage"' + (kind === 'percentage' ? ' selected' : '') + '>%</option><option value="amount"' + (kind === 'amount' ? ' selected' : '') + '>Rp</option></select>'
        + '<input type="number" name="value" required ' + limits + ' value="' + (sale.discount ? sale.discount.value : '') + '" data-gross="' + sale.subtotal + '" aria-label="Sale discount">'
        + '<button type="submit" class="secondary" data-api="API-023">Apply</button>'
        + '<button type="button" class="secondary" data-api="API-024" data-action="clear-sale-discount"' + (sale.discount ? '' : ' data-blocked="the sale has no discount."') + '>Clear</button>'
        + '<span class="hint">Applied after line discounts, rounded half up.</span></form>'
        + totalsView(sale)
        + '<h3>Payment</h3><form data-form="payment"><div class="fields">'
        + '<label>Method<select name="method" data-role="payment-method"><option value="cash">Cash</option><option value="card">Card</option><option value="qr_ewallet">QR / e-wallet</option></select></label>'
        + '<label data-role="tendered">Cash tendered (Rp)<input type="number" name="amountTendered" required min="' + sale.total + '" step="1" max="100000000000" placeholder="' + sale.total + '"></label>'
        + '</div><button type="submit" data-api="API-025">Record payment of ' + rupiah(sale.total) + '</button>'
        + '<p class="hint">One payment per sale, for the whole total. A paid sale is final.</p></form>';
    }
    function renderSale() {
      const root = document.getElementById('till-sale');
      if (!sale) {
        root.innerHTML = '<p class="muted">No sale is open.</p><button type="button" data-api="API-015" data-action="start-sale">Start sale</button>';
      } else {
        const open = sale.status === 'open';
        root.innerHTML = '<h2>Sale ' + sale.saleNumber + ' ' + statusBadge(sale.status) + '</h2>'
          + '<p class="hint">Started ' + wibTime(sale.startedAt) + (sale.cancelledAt ? ', cancelled ' + wibTime(sale.cancelledAt) : '') + '</p>'
          + '<div class="actions">'
          + '<button type="button" class="secondary" data-api="API-017" data-action="reload-sale" data-does="Reloads the sale to show its true state, for example after a lost connection">Reload sale</button>'
          + (open
            ? '<button type="button" class="danger" data-api="API-026" data-action="cancel-sale">Cancel sale</button>'
            : '<button type="button" data-api="API-015" data-action="start-sale">Start next sale</button>')
          + '</div>'
          + (open ? openSaleView() : (sale.status === 'paid' ? receiptView(receiptOf(sale)) : linesTable(sale.lines) + totalsView(sale)));
      }
      refreshInteractive(root);
      renderResults();
    }
    function addBlockReason() {
      if (!sale) return 'start a sale first.';
      if (sale.status !== 'open') return 'sale ' + sale.saleNumber + ' is ' + sale.status + '; start the next sale first.';
      return '';
    }
    function renderResults() {
      const root = document.getElementById('sku-results');
      if (!results.length) {
        root.innerHTML = '<p class="muted">No results yet. Try "tea", "COF" or barcode 8991234567890.</p>';
        return;
      }
      const blocked = addBlockReason();
      root.innerHTML = '<div class="table-wrap"><table><thead><tr><th>SKU</th><th>Category</th><th class="num">Price</th><th>Add</th></tr></thead><tbody>'
        + results.map(function (s) {
          return '<tr><td><span class="code">' + escapeHtml(s.code) + '</span> ' + escapeHtml(s.name) + '</td><td>' + escapeHtml(s.categoryName || 'No category') + '</td>'
            + '<td class="num">' + rupiah(s.sellingPrice) + '</td><td><form class="inline" data-form="add-line" data-sku-id="' + s.id + '">'
            + '<input type="number" name="quantity" required min="1" max="999" step="1" value="1" aria-label="Quantity of ' + escapeHtml(s.name) + '">'
            + '<button type="submit" data-api="API-018"' + (blocked ? ' data-blocked="' + escapeHtml(blocked) + '"' : '') + '>Add</button></form></td></tr>';
        }).join('') + '</tbody></table></div>';
      refreshInteractive(root);
    }
    function changeSale(apiId, call, change) {
      call.params = Object.assign({ saleId: sale.id }, call.params);
      if (sale.status !== 'open') {
        call.errorCode = 'sale_not_open';
        call.errorMessage = 'Sale ' + sale.saleNumber + ' is already ' + sale.status + ' and cannot be changed';
        showCall(apiId, call);
        return;
      }
      const draft = copy(sale);
      change(draft);
      recalculate(draft);
      if (fixedDiscountTooLarge(draft)) {
        call.errorCode = 'discount_exceeds_amount';
        showCall(apiId, call);
        return;
      }
      sale = draft;
      call.response = sale;
      showCall(apiId, call);
      renderSale();
    }
    function readDiscount(form) {
      const kind = form.elements.kind.value;
      const value = Number(form.elements.value.value);
      return { kind: kind, value: kind === 'amount' ? Math.round(value) : value };
    }

    ACTIONS['start-sale'] = function () {
      const startedAt = addMinutes(FIRST_START, (nextSaleNumber - 1045) * 15);
      sale = newSale(nextSaleNumber, startedAt);
      nextSaleNumber += 1;
      showCall('API-015', { response: sale });
      renderSale();
    };
    ACTIONS['reload-sale'] = function () { showCall('API-017', { params: { saleId: sale.id }, response: sale }); };
    ACTIONS['cancel-sale'] = function () {
      changeSale('API-026', {}, function (draft) {
        draft.status = 'cancelled';
        draft.cancelledAt = addMinutes(draft.startedAt, 2);
      });
    };
    ACTIONS['remove-line'] = function (el) {
      const lineId = el.dataset.lineId;
      changeSale('API-020', { params: { lineId: lineId } }, function (draft) {
        draft.lines = draft.lines.filter(function (l) { return l.id !== lineId; });
      });
    };
    ACTIONS['clear-line-discount'] = function (el) {
      const lineId = el.dataset.lineId;
      changeSale('API-022', { params: { lineId: lineId } }, function (draft) {
        draft.lines.find(function (l) { return l.id === lineId; }).discount = null;
      });
    };
    ACTIONS['clear-sale-discount'] = function () {
      changeSale('API-024', {}, function (draft) { draft.discount = null; });
    };
    FORMS['find-sku'] = function (form) {
      const search = form.elements.search.value.trim();
      const barcode = form.elements.barcode.value.trim();
      const query = { search: search, barcode: barcode };
      if (!search && !barcode) {
        showCall('API-014', { query: query, errorCode: 'validation_failed' });
        return;
      }
      const needle = search.toLowerCase();
      results = skus.filter(function (s) {
        if (!s.active) return false;
        if (barcode) return s.barcode === barcode;
        return s.name.toLowerCase().indexOf(needle) >= 0 || s.code.toLowerCase().indexOf(needle) >= 0;
      }).slice(0, 20);
      showCall('API-014', {
        query: query,
        response: { items: results.map(function (s) { return { id: s.id, code: s.code, name: s.name, sellingPrice: s.sellingPrice, barcode: s.barcode, categoryName: s.categoryName }; }) }
      });
      renderResults();
      if (!results.length) document.getElementById('sku-results').innerHTML = '<p class="muted">No active SKU matches. Inactive SKUs are never offered at the till.</p>';
    };
    FORMS['add-line'] = function (form) {
      const sku = skuById(form.dataset.skuId);
      const quantity = Number(form.elements.quantity.value);
      changeSale('API-018', { body: { skuId: sku.id, quantity: quantity } }, function (draft) {
        const position = draft.lines.reduce(function (max, l) { return Math.max(max, Number(l.id.slice(-2))); }, 0) + 1;
        draft.lines.push(saleLine(draft.saleNumber, position, sku, quantity, null));
      });
    };
    FORMS['line-quantity'] = function (form) {
      const lineId = form.dataset.lineId;
      const quantity = Number(form.elements.quantity.value);
      changeSale('API-019', { params: { lineId: lineId }, body: { quantity: quantity } }, function (draft) {
        draft.lines.find(function (l) { return l.id === lineId; }).quantity = quantity;
      });
    };
    FORMS['line-discount'] = function (form) {
      const lineId = form.dataset.lineId;
      const discount = readDiscount(form);
      changeSale('API-021', { params: { lineId: lineId }, body: discount }, function (draft) {
        draft.lines.find(function (l) { return l.id === lineId; }).discount = discount;
      });
    };
    FORMS['sale-discount'] = function (form) {
      const discount = readDiscount(form);
      changeSale('API-023', { body: discount }, function (draft) { draft.discount = discount; });
    };
    FORMS.payment = function (form) {
      const method = form.elements.method.value;
      const body = { method: method };
      if (method === 'cash') body.amountTendered = Number(form.elements.amountTendered.value);
      const call = { params: { saleId: sale.id }, body: body };
      if (sale.status !== 'open') call.errorCode = 'sale_not_open';
      else if (!sale.lines.length) call.errorCode = 'sale_has_no_lines';
      else if (method === 'cash' && body.amountTendered < sale.total) call.errorCode = 'insufficient_tendered';
      if (call.errorCode) {
        showCall('API-025', call);
        return;
      }
      sale.status = 'paid';
      sale.paidAt = addMinutes(sale.startedAt, 4);
      sale.payment = paymentFor(sale.total, method, body.amountTendered);
      call.response = receiptOf(sale);
      showCall('API-025', call);
      renderSale();
    };
    document.addEventListener('change', function (event) {
      const target = event.target;
      if (target.name === 'kind') {
        const input = target.form.elements.value;
        if (target.value === 'percentage') { input.min = '0.01'; input.max = '100'; input.step = '0.01'; }
        else { input.min = '1'; input.max = input.dataset.gross; input.step = '1'; }
      }
      if (target.dataset.role === 'payment-method') {
        const cash = target.value === 'cash';
        const label = target.form.querySelector('[data-role="tendered"]');
        label.hidden = !cash;
        label.querySelector('input').disabled = !cash;
      }
    });
    renderSale();
  }

  // ===== Sales =====
  function initSales() {
    const LIMIT = 3;
    let filters = { status: '', date: TODAY, saleNumber: '' };
    let offset = 0;
    function matching() {
      return sales.filter(function (s) {
        if (filters.status && s.status !== filters.status) return false;
        if (filters.date && wibDate(s.startedAt) !== filters.date) return false;
        if (filters.saleNumber && s.saleNumber !== Number(filters.saleNumber)) return false;
        return true;
      }).sort(function (a, b) { return b.startedAt.localeCompare(a.startedAt); });
    }
    function render() {
      const all = matching();
      const page = all.slice(offset, offset + LIMIT);
      const root = document.getElementById('sales-list');
      root.innerHTML = (page.length
        ? '<div class="table-wrap"><table><thead><tr><th>Sale</th><th>Status</th><th class="num">Lines</th><th class="num">Total</th><th>Paid by</th><th>Started</th><th>Paid</th><th></th></tr></thead><tbody>'
          + page.map(function (s) {
            return '<tr><td>' + s.saleNumber + '</td><td>' + statusBadge(s.status) + '</td><td class="num">' + s.lines.length + '</td>'
              + '<td class="num">' + rupiah(s.total) + '</td><td>' + (s.payment ? METHOD_LABEL[s.payment.method] : '') + '</td>'
              + '<td>' + wibTime(s.startedAt) + '</td><td>' + wibTime(s.paidAt) + '</td><td><div class="actions">'
              + '<button type="button" class="secondary" data-api="API-017" data-action="open-sale" data-sale="' + s.saleNumber + '">Open</button>'
              + (s.status === 'paid' ? '<a class="button secondary" href="receipt.html?sale=' + s.saleNumber + '" data-api="API-027" data-does="Opens the receipt screen, which loads the receipt of this paid sale">Receipt</a>' : '')
              + '</div></td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="muted">No sales match these filters.</p>')
        + pager('sales', offset, LIMIT, all.length, 'API-016')
        + '<p class="hint">This prototype pages 3 sales at a time to show paging; the API default is 50.</p>';
      refreshInteractive(root);
    }
    function load() {
      const all = matching();
      showCall('API-016', {
        query: { status: filters.status, date: filters.date, saleNumber: filters.saleNumber, offset: offset, limit: LIMIT },
        response: { items: all.slice(offset, offset + LIMIT).map(saleSummary), total: all.length, offset: offset, limit: LIMIT }
      });
      render();
    }
    FORMS['find-sales'] = function (form) {
      filters = { status: form.elements.status.value, date: form.elements.date.value, saleNumber: form.elements.saleNumber.value };
      offset = 0;
      load();
    };
    ACTIONS['sales-previous'] = function () { offset = Math.max(0, offset - LIMIT); load(); };
    ACTIONS['sales-next'] = function () { offset += LIMIT; load(); };
    ACTIONS['open-sale'] = function (el) {
      const s = saleByNumber(Number(el.dataset.sale));
      showCall('API-017', { params: { saleId: s.id }, response: s });
      const root = document.getElementById('sale-detail');
      root.innerHTML = '<h2>Sale ' + s.saleNumber + ' ' + statusBadge(s.status) + '</h2>'
        + '<p class="hint">Started ' + wibTime(s.startedAt) + (s.paidAt ? ', paid ' + wibTime(s.paidAt) : '') + (s.cancelledAt ? ', cancelled ' + wibTime(s.cancelledAt) : '') + '</p>'
        + linesTable(s.lines) + totalsView(s) + paymentView(s.payment)
        + (s.status === 'paid' ? '<a class="button secondary" href="receipt.html?sale=' + s.saleNumber + '" data-api="API-027" data-does="Opens the receipt screen, which loads the receipt of this paid sale">Show receipt</a>' : '');
      root.hidden = false;
      refreshInteractive(root);
    };
    render();
  }

  // ===== Receipt =====
  function initReceipt() {
    const select = document.getElementById('receipt-sale');
    select.innerHTML = sales.slice().reverse().map(function (s) {
      return '<option value="' + s.saleNumber + '">Sale ' + s.saleNumber + ' (' + s.status + ')</option>';
    }).join('');
    const requested = Number(new URLSearchParams(location.search).get('sale'));
    select.value = String(saleByNumber(requested) ? requested : 1042);
    function show(number) {
      const s = saleByNumber(number);
      const root = document.getElementById('receipt-view');
      if (s.status !== 'paid') {
        showCall('API-027', { params: { saleId: s.id }, errorCode: 'sale_not_paid', errorMessage: 'Sale ' + s.saleNumber + ' is ' + s.status + '; only a paid sale has a receipt' });
        root.innerHTML = '<div class="ui-error" role="alert"><strong>Sale ' + s.saleNumber + ' is ' + s.status + '; only a paid sale has a receipt.</strong></div>';
        return;
      }
      const receipt = receiptOf(s);
      showCall('API-027', { params: { saleId: s.id }, response: receipt });
      root.innerHTML = receiptView(receipt);
    }
    FORMS.receipt = function (form) { show(Number(form.elements.sale.value)); };
    show(Number(select.value));
  }

  // ===== SKUs =====
  function initSkus() {
    const LIMIT = 5;
    let filters = { search: '', categoryId: '', active: '' };
    let offset = 0;
    let editingId = null;
    function fillCategorySelects() {
      document.querySelectorAll('select[data-categories]').forEach(function (select) {
        const current = select.value;
        select.innerHTML = categoryOptions(current, select.dataset.categories);
      });
    }
    function matching() {
      const needle = filters.search.toLowerCase();
      return sortedByName(skus).filter(function (s) {
        if (needle && s.name.toLowerCase().indexOf(needle) < 0 && s.code.toLowerCase().indexOf(needle) < 0 && s.barcode !== filters.search) return false;
        if (filters.categoryId && s.categoryId !== filters.categoryId) return false;
        if (filters.active && String(s.active) !== filters.active) return false;
        return true;
      });
    }
    function render() {
      const all = matching();
      const root = document.getElementById('sku-list');
      root.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Code</th><th>Name</th><th>Category</th><th class="num">Price</th><th>Barcode</th><th>Status</th><th></th></tr></thead><tbody>'
        + all.slice(offset, offset + LIMIT).map(function (s) {
          return '<tr><td class="code">' + escapeHtml(s.code) + '</td><td>' + escapeHtml(s.name) + '</td><td>' + escapeHtml(s.categoryName || 'No category') + '</td>'
            + '<td class="num">' + rupiah(s.sellingPrice) + '</td><td class="code">' + escapeHtml(s.barcode || '') + '</td>'
            + '<td>' + (s.active ? '<span class="status status-paid">active</span>' : '<span class="status status-inactive">inactive</span>') + '</td>'
            + '<td><div class="actions"><button type="button" class="secondary" data-api="API-011" data-action="view-sku" data-sku-id="' + s.id + '">View / change</button>'
            + '<button type="button" class="secondary" data-api="API-013" data-action="toggle-sku" data-sku-id="' + s.id + '" data-does="'
            + (s.active ? 'Hides the SKU from sale; it stays in the catalogue and its sales history is kept' : 'Offers the SKU for sale again') + '">'
            + (s.active ? 'Hide from sale' : 'Offer for sale') + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div>'
        + pager('skus', offset, LIMIT, all.length, 'API-009')
        + '<p class="hint">This prototype pages 5 SKUs at a time to show paging; the API default is 50.</p>';
      refreshInteractive(root);
    }
    function load() {
      const all = matching();
      showCall('API-009', {
        query: { search: filters.search, categoryId: filters.categoryId, active: filters.active, offset: offset, limit: LIMIT },
        response: { items: all.slice(offset, offset + LIMIT), total: all.length, offset: offset, limit: LIMIT }
      });
      render();
    }
    function taken(field, value, exceptId) {
      return value !== null && skus.some(function (s) { return s.id !== exceptId && s[field] === value; });
    }
    function conflict(body, exceptId) {
      if (body.code !== undefined && taken('code', body.code, exceptId)) return 'sku_code_taken';
      if (body.barcode !== undefined && taken('barcode', body.barcode, exceptId)) return 'barcode_taken';
      return '';
    }
    function showEditor(sku) {
      const form = document.getElementById('sku-edit-form');
      editingId = sku.id;
      document.getElementById('sku-edit').hidden = false;
      document.getElementById('sku-edit-title').textContent = 'Change SKU ' + sku.code;
      form.elements.code.value = sku.code;
      form.elements.name.value = sku.name;
      form.elements.sellingPrice.value = sku.sellingPrice;
      form.elements.barcode.value = sku.barcode || '';
      form.elements.categoryId.innerHTML = categoryOptions(sku.categoryId, 'No category');
    }
    FORMS['find-skus'] = function (form) {
      filters = { search: form.elements.search.value.trim(), categoryId: form.elements.categoryId.value, active: form.elements.active.value };
      offset = 0;
      load();
    };
    ACTIONS['skus-previous'] = function () { offset = Math.max(0, offset - LIMIT); load(); };
    ACTIONS['skus-next'] = function () { offset += LIMIT; load(); };
    ACTIONS['view-sku'] = function (el) {
      const sku = skuById(el.dataset.skuId);
      showCall('API-011', { params: { skuId: sku.id }, response: sku });
      showEditor(sku);
    };
    ACTIONS['toggle-sku'] = function (el) {
      const sku = skuById(el.dataset.skuId);
      sku.active = !sku.active;
      sku.updatedAt = '2026-12-02T07:00:00Z';
      showCall('API-013', { params: { skuId: sku.id }, body: { active: sku.active }, response: sku });
      render();
    };
    FORMS['edit-sku'] = function (form) {
      const sku = skuById(editingId);
      const next = {
        code: form.elements.code.value.trim(), name: form.elements.name.value.trim(), sellingPrice: Number(form.elements.sellingPrice.value),
        barcode: form.elements.barcode.value.trim() || null, categoryId: form.elements.categoryId.value || null
      };
      const body = {};
      Object.keys(next).forEach(function (k) { if (next[k] !== sku[k]) body[k] = next[k]; });
      const code = conflict(body, sku.id);
      if (code) {
        showCall('API-012', { params: { skuId: sku.id }, body: body, errorCode: code });
        return;
      }
      Object.assign(sku, body, { updatedAt: '2026-12-02T07:00:00Z' });
      const category = categoryById(sku.categoryId);
      sku.categoryName = category ? category.name : null;
      showCall('API-012', { params: { skuId: sku.id }, body: body, response: sku });
      showEditor(sku);
      render();
    };
    FORMS['new-sku'] = function (form) {
      const body = { code: form.elements.code.value.trim(), name: form.elements.name.value.trim(), sellingPrice: Number(form.elements.sellingPrice.value) };
      const barcode = form.elements.barcode.value.trim();
      if (barcode) body.barcode = barcode;
      if (form.elements.categoryId.value) body.categoryId = form.elements.categoryId.value;
      const code = conflict(body, null);
      if (code) {
        showCall('API-010', { body: body, errorCode: code });
        return;
      }
      const category = categoryById(body.categoryId || null);
      const sku = {
        id: SKU_ID_PREFIX + (nextSkuSuffix++).toString(16), code: body.code, name: body.name, sellingPrice: body.sellingPrice,
        barcode: body.barcode || null, categoryId: category ? category.id : null, categoryName: category ? category.name : null,
        active: true, updatedAt: '2026-12-02T07:00:00Z'
      };
      skus.push(sku);
      showCall('API-010', { body: body, response: sku });
      form.reset();
      render();
    };
    fillCategorySelects();
    render();
  }

  // ===== Categories =====
  function initCategories() {
    function render() {
      const root = document.getElementById('category-list');
      root.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Name</th><th class="num">SKUs</th><th>Rename</th><th></th></tr></thead><tbody>'
        + sortedByName(categories).map(function (c) {
          const count = skusInCategory(c.id).length;
          return '<tr><td>' + escapeHtml(c.name) + '</td><td class="num">' + count + '</td>'
            + '<td><form class="inline" data-form="rename-category" data-category-id="' + c.id + '">'
            + '<input type="text" name="name" required maxlength="50" value="' + escapeHtml(c.name) + '" aria-label="New name for ' + escapeHtml(c.name) + '" style="width:160px">'
            + '<button type="submit" class="secondary" data-api="API-007">Rename</button></form></td>'
            + '<td><button type="button" class="danger" data-api="API-008" data-action="remove-category" data-category-id="' + c.id + '"'
            + (count ? ' data-does="Asks to remove the category; it still has ' + count + ' SKU(s), so the server refuses with category_has_skus"' : '') + '>Remove</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      refreshInteractive(root);
    }
    function nameTaken(name, exceptId) {
      return categories.some(function (c) { return c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase(); });
    }
    ACTIONS['load-categories'] = function () {
      showCall('API-005', { response: { items: sortedByName(categories).map(categoryDto) } });
      render();
    };
    FORMS['new-category'] = function (form) {
      const name = form.elements.name.value.trim();
      if (!name) { showCall('API-006', { body: { name: name }, errorCode: 'validation_failed' }); return; }
      if (nameTaken(name, null)) { showCall('API-006', { body: { name: name }, errorCode: 'category_name_taken', errorMessage: 'A category named "' + name + '" already exists' }); return; }
      const category = { id: '9d0e1f2a-3b4c-4d5e-8f6a-7b8c9d0e1f' + String(nextCategorySuffix++).padStart(2, '0'), name: name };
      categories.push(category);
      showCall('API-006', { body: { name: name }, response: categoryDto(category) });
      form.reset();
      render();
    };
    FORMS['rename-category'] = function (form) {
      const category = categoryById(form.dataset.categoryId);
      const name = form.elements.name.value.trim();
      const call = { params: { categoryId: category.id }, body: { name: name } };
      if (!name) call.errorCode = 'validation_failed';
      else if (nameTaken(name, category.id)) { call.errorCode = 'category_name_taken'; call.errorMessage = 'A category named "' + name + '" already exists'; }
      if (call.errorCode) { showCall('API-007', call); return; }
      category.name = name;
      skusInCategory(category.id).forEach(function (s) { s.categoryName = name; });
      call.response = categoryDto(category);
      showCall('API-007', call);
      render();
    };
    ACTIONS['remove-category'] = function (el) {
      const category = categoryById(el.dataset.categoryId);
      const inCategory = skusInCategory(category.id);
      if (inCategory.length) {
        showCall('API-008', {
          params: { categoryId: category.id }, errorCode: 'category_has_skus',
          errorMessage: 'Category ' + category.name + ' still has SKUs: ' + inCategory.map(function (s) { return s.code; }).join(', ')
        });
        return;
      }
      categories.splice(categories.indexOf(category), 1);
      showCall('API-008', { params: { categoryId: category.id }, response: null });
      render();
    };
    render();
  }

  // ===== Daily report =====
  function initReport() {
    function render(report) {
      const root = document.getElementById('report-view');
      const methodRows = report.byPaymentMethod.map(function (m) {
        return '<tr><td>' + METHOD_LABEL[m.method] + '</td><td class="num">' + m.saleCount + '</td><td class="num">' + rupiah(m.amount) + '</td></tr>';
      }).join('');
      const skuRows = report.bySku.map(function (s) {
        return '<tr><td class="code">' + escapeHtml(s.skuCode) + '</td><td>' + escapeHtml(s.skuName) + '</td><td class="num">' + s.quantity + '</td><td class="num">' + rupiah(s.amount) + '</td></tr>';
      }).join('') || '<tr><td colspan="4" class="muted">No paid sales on this day.</td></tr>';
      const categoryRows = report.byCategory.map(function (c) {
        return '<tr><td>' + escapeHtml(c.categoryName === null ? 'No category' : c.categoryName) + '</td><td class="num">' + c.quantity + '</td><td class="num">' + rupiah(c.amount) + '</td></tr>';
      }).join('') || '<tr><td colspan="3" class="muted">No paid sales on this day.</td></tr>';
      root.innerHTML = '<h2>' + report.date + ' (' + report.timeZone + ', 00:00-24:00 WIB)</h2>'
        + '<div class="tiles"><div class="tile">Paid sales<b>' + report.saleCount + '</b></div><div class="tile">Total sales<b>' + rupiah(report.totalSales) + '</b></div>'
        + '<div class="tile">Line discounts<b>' + rupiah(report.lineDiscountTotal) + '</b></div><div class="tile">Sale discounts<b>' + rupiah(report.saleDiscountTotal) + '</b></div>'
        + '<div class="tile">Total discount<b>' + rupiah(report.totalDiscount) + '</b></div></div>'
        + '<h3>By payment method</h3><table><thead><tr><th>Method</th><th class="num">Sales</th><th class="num">Amount</th></tr></thead><tbody>' + methodRows + '</tbody></table>'
        + '<h3>By SKU (after all discounts)</h3><table><thead><tr><th>Code</th><th>Name</th><th class="num">Qty</th><th class="num">Amount</th></tr></thead><tbody>' + skuRows + '</tbody></table>'
        + '<h3>By category (after all discounts)</h3><table><thead><tr><th>Category</th><th class="num">Qty</th><th class="num">Amount</th></tr></thead><tbody>' + categoryRows + '</tbody></table>'
        + '<p class="hint">Only paid sales count; open and cancelled sales are left out. Each breakdown adds up to the total sales.</p>';
    }
    FORMS.report = function (form) {
      const report = dailyReport(form.elements.date.value);
      showCall('API-028', { query: { date: report.date }, response: report });
      render(report);
    };
    render(dailyReport(TODAY));
  }

  // ===== Start =====
  const PAGES = { 'sign-in': initSignIn, till: initTill, sales: initSales, receipt: initReceipt, skus: initSkus, categories: initCategories, report: initReport };
  document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.dataset.page;
    document.querySelectorAll('nav a').forEach(function (a) {
      if (a.getAttribute('href').split('?')[0] === page + '.html') a.setAttribute('aria-current', 'page');
    });
    const switcher = document.getElementById('role-switcher');
    if (switcher) switcher.addEventListener('change', function () { setRole(switcher.value); });
    if (PAGES[page]) PAGES[page]();
    applyRole();
  });
}());
