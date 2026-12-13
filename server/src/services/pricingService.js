function readChargeMap(chargeMap, key) {
  if (!chargeMap || !key) return 0;
  if (chargeMap instanceof Map) {
    return Number(chargeMap.get(key) || 0);
  }
  return Number(chargeMap[key] || 0);
}

export function calculateItemPricing(product, { size, color, hasCustomDesign, printMethod, placement }) {
  const basePrice = Number(product.price || 0);
  const charges = product.additionalCharges || {};

  const sizeSurcharge = readChargeMap(charges.sizeSurcharges, size);
  const colorSurcharge = readChargeMap(charges.colorSurcharges, color);
  const printMethodCharge = hasCustomDesign
    ? readChargeMap(charges.printMethodCharges, printMethod)
    : 0;
  const placementCharge = hasCustomDesign
    ? readChargeMap(charges.placementCharges, placement)
    : 0;

  const unitPrice =
    basePrice + sizeSurcharge + colorSurcharge + printMethodCharge + placementCharge;

  return {
    basePrice,
    sizeSurcharge,
    colorSurcharge,
    printMethodCharge,
    placementCharge,
    unitPrice,
  };
}

export function calculateCartTotals(items, { coupon = null, shippingPin = '' } = {}) {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 1),
    0
  );

  let discountAmount = 0;
  if (coupon && subtotal >= Number(coupon.minOrderValue || 0)) {
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * Number(coupon.discountValue)) / 100);
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else if (coupon.discountType === 'fixed') {
      discountAmount = Number(coupon.discountValue);
    }
    discountAmount = Math.min(discountAmount, subtotal);
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const shippingAmount = taxableAmount === 0 ? 0 : taxableAmount >= 2500 ? 0 : 99;
  const taxAmount = Math.round(taxableAmount * 0.12);
  const total = taxableAmount + shippingAmount + taxAmount;

  return {
    subtotal,
    discountAmount,
    shippingAmount,
    taxAmount,
    total,
    shippingPin: shippingPin || undefined,
  };
}
