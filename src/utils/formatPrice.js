import { APP_CONFIG } from "@/constants/appConfig";

export function formatPrice(price, currency = APP_CONFIG.currency) {
  if (price === null || price === undefined || isNaN(price)) {
    return `${APP_CONFIG.currencySymbol}0.00`;
  }

  const formattedPrice = new Intl.NumberFormat(APP_CONFIG.locale, {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);

  return formattedPrice;
}

export function formatPriceWithoutSymbol(price) {
  if (price === null || price === undefined || isNaN(price)) {
    return "0.00";
  }

  return new Intl.NumberFormat(APP_CONFIG.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export default formatPrice;
