// Shared Google tag setup: GA4 + Google Ads, with Consent Mode v2. Loaded synchronously in <head> on every page.
// Fill in the IDs below (leave the placeholders to disable that product). This is the only place they live.
(function () {
    var GA_ID = 'G-XXXXXXXXXX';            // GA4 Measurement ID (Analytics > Admin > Data streams)
    var ADS_ID = 'AW-XXXXXXXXXX';          // Google Ads conversion ID (Ads > Goals > Conversions > Tag setup)
    var ADS_CONVERSIONS = {                // event name -> "AW-XXXXXXXXXX/conversionLabel"; empty string = not tracked
        host_click: '',                    // visitor clicked through to a hosting provider (best primary conversion)
        quiz_complete: ''                  // visitor finished the wizard
    };

    var on = function (id) { return id && !/X{6,}$/.test(id); };

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };

    // Deny storage by default in the EEA, UK and Switzerland until the Google CMP
    // (AdSense > Privacy & messaging) records the visitor's choice. Elsewhere, granted.
    gtag('consent', 'default', {
        ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
        region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'],
        wait_for_update: 500
    });
    gtag('consent', 'default', {
        ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted'
    });
    gtag('js', new Date());

    var first = on(GA_ID) ? GA_ID : (on(ADS_ID) ? ADS_ID : null);
    if (first) {
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + first;
        document.head.appendChild(s);
    }
    if (on(GA_ID)) gtag('config', GA_ID);
    if (on(ADS_ID)) gtag('config', ADS_ID);   // also enables remarketing audiences once consent is granted

    // Sends a GA4 event and, if configured, the matching Google Ads conversion.
    window.trackEvent = function (name, params) {
        gtag('event', name, params || {});
        var label = ADS_CONVERSIONS[name];
        if (on(ADS_ID) && label) gtag('event', 'conversion', { send_to: label });
    };
})();
