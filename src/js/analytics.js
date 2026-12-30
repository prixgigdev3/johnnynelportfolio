// Replit supplies the tracker on published pages. Never send raw links or input text.
(function () {
  'use strict';

  function trackEvent(name, data) {
    if (typeof window === 'undefined') return;
    try {
      window.umami?.track(name, data)?.catch?.(() => {});
    } catch {
      // Tracking must not interrupt navigation or other site actions.
    }
  }

  function placement(el) {
    if (el.closest('footer')) return 'footer';
    if (el.closest('[data-pick]')) return 'package_builder';
    if (el.closest('.close')) return 'closing';
    return 'content';
  }

  // Capture clicks before the video player replaces its launch button.
  document.addEventListener('click', function (event) {
    const el = event.target.closest?.('a[href], .yt button[data-id]');
    if (!el) return;
    const location = placement(el);
    if (el.tagName === 'BUTTON') {
      if (/^[\w-]{11}$/.test(el.dataset.id)) {
        trackEvent('video_clicked', { video_id: el.dataset.id, player: 'embedded' });
      }
    } else if (el.protocol === 'mailto:') {
      const partnership = window.location.pathname === '/brand-kit/' && location !== 'footer';
      trackEvent('email_clicked', { location, purpose: partnership ? 'partnership' : 'general' });
    } else if (el.hostname === 'www.skool.com') {
      trackEvent('community_clicked', { location });
    } else if (el.hostname === 'www.youtube.com') {
      const params = new URL(el.href).searchParams;
      const id = params.get('v');
      if (id && /^[\w-]{11}$/.test(id)) {
        trackEvent('video_clicked', { video_id: id, player: 'youtube' });
      } else {
        trackEvent('youtube_channel_clicked', { location, subscribe: params.get('sub_confirmation') === '1' });
      }
    } else if (el.closest('.rd-pills')) {
      trackEvent('blog_topic_clicked', { topic: el.dataset.t || 'all' });
    } else if (el.closest('.rd-grid')) {
      const post = el.pathname.match(/^\/blog\/([a-z0-9-]+)\/$/);
      if (post) trackEvent('blog_post_clicked', { post: post[1] });
    }
  }, true);

  document.addEventListener('change', function (event) {
    const input = event.target;
    if (input.matches('.rd-tools input') && input.value.trim()) {
      trackEvent('blog_search_used', {
        results: document.querySelectorAll('.rd-grid > li:not([hidden])').length
      });
    } else if (input.matches('[data-pick] input') && ['format', 'extra', 'length'].includes(input.name)) {
      trackEvent('package_option_changed', {
        category: input.name,
        selected: input.checked,
        ...(input.name === 'length' ? { months: input.dataset.n === '1' ? 0 : Number(input.dataset.n) } : {})
      });
    }
  });
})();
