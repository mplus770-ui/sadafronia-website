(function () {
  "use strict";

  // Add the real GTM container ID here only after it is supplied by the owner.
  const GTM_CONTAINER_ID = "";

  window.dataLayer = window.dataLayer || [];
  window.sadafroniaTrack = function (eventName, parameters) {
    window.dataLayer.push(Object.assign({ event: eventName }, window.sadafroniaAttribution || {}, parameters || {}));
  };

  // Consent Mode defaults to denied until a consent interface records a choice.
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500
  });

  if (GTM_CONTAINER_ID && /^GTM-[A-Z0-9]+$/.test(GTM_CONTAINER_ID)) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(GTM_CONTAINER_ID);
    document.head.appendChild(script);
  }

  document.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.startsWith("tel:")) window.sadafroniaTrack("contact_click", { method: "phone" });
    if (href.startsWith("mailto:")) window.sadafroniaTrack("contact_click", { method: "email" });
    if (href.includes("wa.me/")) window.sadafroniaTrack("contact_click", { method: "whatsapp" });
    if (href.includes("facebook.com")) window.sadafroniaTrack("social_click", { platform: "facebook" });
    if (href.includes("youtube.com")) window.sadafroniaTrack("social_click", { platform: "youtube" });
    if (href.includes("contact.html")) window.sadafroniaTrack("contact_intent", { destination: href.split("?")[0] });
  });

  document.addEventListener("click", function (event) {
    const addToCart = event.target.closest("[data-product-modal-cart]");
    if (addToCart) window.sadafroniaTrack("add_to_cart");
    const checkout = event.target.closest(".cart-checkout");
    if (checkout) window.sadafroniaTrack("begin_checkout");
    const product = event.target.closest("[data-product-open]");
    if (product) window.sadafroniaTrack("view_item", {
      item_id: product.dataset.id || "",
      item_name: product.dataset.name || ""
    });
  });

  window.addEventListener("sadafronia:activity", function (event) {
    if(event.detail?.event!=="request_sent")return;
    const form=event.detail.form;
    window.sadafroniaTrack(form==="newsletter"?"sign_up":form==="order"?"order_request":"generate_lead",{ method:form });
  });
  // Capture campaign attribution only; never pass email, name or phone to analytics.
  const params=new URLSearchParams(location.search);
  const fields=["utm_source","utm_medium","utm_campaign","utm_content","utm_term"];
  let attribution={};
  try{attribution=JSON.parse(sessionStorage.getItem("sadafronia_attribution")||"{}");}catch{}
  for(const key of fields){const value=params.get(key);if(value&&/^[\p{L}\p{N}_ .-]{1,100}$/u.test(value))attribution[key]=value;}
  try{sessionStorage.setItem("sadafronia_attribution",JSON.stringify(attribution));}catch{}
  window.sadafroniaAttribution=attribution;

  const trackedDepths = new Set();
  window.addEventListener("scroll", function () {
    const available = document.documentElement.scrollHeight - innerHeight;
    if (available <= 0) return;
    const depth = Math.round((scrollY / available) * 100);
    [25, 50, 75, 90].forEach(function (threshold) {
      if (depth >= threshold && !trackedDepths.has(threshold)) {
        trackedDepths.add(threshold);
        window.sadafroniaTrack("scroll_depth", { percent: threshold });
      }
    });
  }, { passive: true });
})();
