export const ID_MEDICION = "G-58828HHB70";
type Gtag = (...args: unknown[]) => void;
type VentanaAnalytics = Window & { dataLayer?: unknown[]; gtag?: Gtag; [key: `ga-disable-${string}`]: unknown };

export function detenerAnalytics() {
  const w = window as unknown as VentanaAnalytics;
  w.gtag?.("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  w[`ga-disable-${ID_MEDICION}`] = true;
}
export function iniciarAnalytics() {
  const w = window as unknown as VentanaAnalytics;
  w[`ga-disable-${ID_MEDICION}`] = false;
  if (document.getElementById("nandegol-google-analytics")) {
    w.gtag?.("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    return;
  }
  w.dataLayer = w.dataLayer || [];
  w.gtag = function (...args: unknown[]) { w.dataLayer!.push(args); };
  w.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  w.gtag("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  w.gtag("js", new Date());
  w.gtag("config", ID_MEDICION, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement("script");
  script.id = "nandegol-google-analytics";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID_MEDICION}`;
  document.head.appendChild(script);
}
