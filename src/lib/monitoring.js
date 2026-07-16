/**
 * Monitoring and error tracking utility.
 * Integrates with Sentry when DSN is configured.
 */

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

let sentryInitialized = false;

export function initMonitoring() {
  if (typeof window === "undefined" || !SENTRY_DSN || sentryInitialized) {
    return;
  }

  try {
    import("@sentry/nextjs").then((Sentry) => {
      Sentry.init({
        dsn: SENTRY_DSN,
        tracesSampleRate: 1.0,
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
      });
      sentryInitialized = true;
    });
  } catch (error) {
    console.error("Failed to initialize Sentry:", error);
  }
}

export function captureException(error, context = {}) {
  if (typeof window === "undefined") {
    console.error("Client-side error:", error, context);
    return;
  }

  if (sentryInitialized) {
    import("@sentry/nextjs").then((Sentry) => {
      Sentry.captureException(error, { extra: context });
    });
  } else {
    console.error("Unhandled error:", error, context);
  }
}

export function captureMessage(message, level = "info", context = {}) {
  if (typeof window === "undefined") return;

  if (sentryInitialized) {
    import("@sentry/nextjs").then((Sentry) => {
      Sentry.captureMessage(message, { level, extra: context });
    });
  } else {
    console.log(`[${level}] ${message}`, context);
  }
}

export function trackEvent(eventName, properties = {}) {
  if (typeof window === "undefined") return;

  if (sentryInitialized) {
    import("@sentry/nextjs").then((Sentry) => {
      Sentry.captureMessage(eventName, {
        level: "info",
        extra: properties,
      });
    });
  }

  if (process.env.NODE_ENV === "development") {
    console.log(`[Analytics] ${eventName}`, properties);
  }
}

const monitoring = {
  initMonitoring,
  captureException,
  captureMessage,
  trackEvent,
};

export default monitoring;