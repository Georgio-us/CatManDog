export function readCheckoutSession(key) {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null'); }
  catch { return null; }
}

export function writeCheckoutSession(key, value) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch { /* Checkout remains usable without browser storage. */ }
}

// Only address-specific fields travel together. Contacts and coupon stay on the form.
export function deliveryAddress(values) {
  const { city = '', postcode = '', street = '', building = '', apartment = '', note = '' } = values;
  return { city, postcode, street, building, apartment, note };
}

export function changeDeliveryRegion(values, previousRegion, alternate) {
  const region = values.deliveryRegion;
  const address = alternate?.region === region ? deliveryAddress(alternate.address)
    : deliveryAddress({ city: region === 'local' ? 'València' : '' });
  return {
    values: { ...values, ...address, deliveryMode: region },
    alternate: { region: previousRegion, address: deliveryAddress(values) }
  };
}
