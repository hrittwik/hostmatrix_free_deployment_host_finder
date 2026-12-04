// Google service IDs are public. Leave unused integrations blank.
(function () {
    const GA_ID = '';
    const ADSENSE_CLIENT = '';
    const ADSENSE_SLOT = '';
    const ADS_ID = ''; // Optional Google Ads conversion tracking, separate from AdSense.
    const ADS_CONVERSIONS = { host_click: '', quiz_complete: '' };

    const analyticsEnabled = /^G-[A-Z0-9]+$/.test(GA_ID);
    const conversionsEnabled = /^AW-\d+$/.test(ADS_ID);
    const hasMeasurement = analyticsEnabled || conversionsEnabled;
    const consentKey = 'freedeploy-analytics';
    let choice = '';
    let tagLoaded = false;
    try { choice = localStorage.getItem(consentKey) || ''; } catch {}

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };

    function appendScript(url, crossOrigin = false) {
        const script = document.createElement('script');
        script.src = url;
        script.async = true;
        if (crossOrigin) script.crossOrigin = 'anonymous';
        document.head.appendChild(script);
    }

    function startMeasurement() {
        if (!hasMeasurement || tagLoaded || choice !== 'yes') return;
        tagLoaded = true;
        gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
        gtag('js', new Date());
        if (analyticsEnabled) {
            gtag('config', GA_ID, {
                send_page_view: false,
                page_location: location.origin + location.pathname,
                allow_google_signals: false,
                allow_ad_personalization_signals: false
            });
        }
        if (conversionsEnabled) gtag('config', ADS_ID);
        appendScript('https://www.googletagmanager.com/gtag/js?id=' + (analyticsEnabled ? GA_ID : ADS_ID));
        if (analyticsEnabled) {
            gtag('event', 'page_view', {
                page_title: document.title,
                page_location: location.origin + location.pathname
            });
        }
        const { analyticsStack, analyticsPage } = document.body.dataset;
        if (analyticsStack) window.trackEvent('stack_page_view', { stack: analyticsStack });
        if (analyticsPage === 'fastapi') window.trackEvent('fastapi_page_view', { framework: 'fastapi' });
    }

    window.trackEvent = function (name, params = {}) {
        if (!tagLoaded || choice !== 'yes') return;
        if (analyticsEnabled) gtag('event', name, params);
        const conversion = ADS_CONVERSIONS[name];
        if (conversionsEnabled && conversion) gtag('event', 'conversion', { send_to: conversion });
    };

    function setupAnalyticsChoice() {
        if (!hasMeasurement) return;
        const panel = document.createElement('section');
        panel.className = 'analytics-choice';
        panel.setAttribute('aria-label', 'Analytics preferences');
        panel.innerHTML = '<p>Allow Google Analytics to measure how people use freedeploy?</p>' +
            '<div><button type="button" class="button primary" data-consent="yes">Allow analytics</button> ' +
            '<button type="button" class="button" data-consent="no">Decline</button></div>';
        const settings = document.createElement('button');
        settings.type = 'button';
        settings.className = 'text-button';
        settings.textContent = 'Analytics preferences';
        settings.setAttribute('aria-expanded', String(!choice));

        function togglePanel(open) {
            panel.hidden = !open;
            settings.setAttribute('aria-expanded', String(open));
        }

        panel.hidden = Boolean(choice);
        settings.addEventListener('click', () => {
            togglePanel(panel.hidden);
            if (!panel.hidden) panel.querySelector('button').focus();
        });
        panel.addEventListener('click', (event) => {
            const decision = event.target.closest('[data-consent]')?.dataset.consent;
            if (!decision) return;
            const changed = choice !== decision;
            choice = decision;
            try { localStorage.setItem(consentKey, decision); } catch {}
            togglePanel(false);
            if (tagLoaded && changed && decision === 'no') {
                if (analyticsEnabled) window['ga-disable-' + GA_ID] = true;
                gtag('consent', 'update', { analytics_storage: 'denied' });
                location.reload();
            } else {
                startMeasurement();
            }
            settings.focus();
        });
        const controls = document.createElement('div');
        controls.className = 'analytics-controls';
        controls.append(settings, panel);
        (document.querySelector('footer') || document.querySelector('main')).appendChild(controls);
        startMeasurement();
    }

    function setupAdSense() {
        const placement = document.querySelector('[data-guide-ad]');
        if (!placement || !/^ca-pub-(?!0{16})\d{16}$/.test(ADSENSE_CLIENT) || !/^\d+$/.test(ADSENSE_SLOT)) return;
        const ad = document.createElement('ins');
        ad.className = 'adsbygoogle guide-ad-unit';
        ad.dataset.adClient = ADSENSE_CLIENT;
        ad.dataset.adSlot = ADSENSE_SLOT;
        ad.dataset.adFormat = 'auto';
        ad.dataset.fullWidthResponsive = 'true';
        placement.appendChild(ad);
        placement.hidden = false;
        appendScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_CLIENT, true);
        (window.adsbygoogle = window.adsbygoogle || []).push({});
    }

    document.addEventListener('DOMContentLoaded', () => {
        setupAnalyticsChoice();
        setupAdSense();
    });

    document.addEventListener('click', (event) => {
        const link = event.target.closest('[data-provider-guide]');
        if (!link) return;
        const stack = document.body.dataset.analyticsStack;
        window.trackEvent('host_click', {
            host_id: link.dataset.providerGuide,
            location: stack ? 'stack_page' : link.dataset.guideSurface || 'fastapi_comparison',
            ...(stack ? { stack } : { framework: 'fastapi' })
        });
    });
})();
