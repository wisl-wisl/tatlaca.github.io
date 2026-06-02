---
title: Home
layout: default
nav_order: 1
permalink: /
---

# West Chilcotin & Bella Coola Directory

Find any business or service between **Williams Lake** and **Bella Coola** — lodging,
fuel, groceries, trades, health, guiding and more. Start typing to search by name, phone
number, address, community, or service.

<div class="dir-search">
  <input
    type="search"
    id="dir-search-input"
    class="dir-search__input"
    placeholder="🔍 Search businesses, services, phone, address…"
    autocomplete="off"
    aria-label="Search the directory" />
  <p class="dir-search__status" id="dir-search-status"></p>
</div>

<div class="biz-grid" id="dir-search-results"></div>

<aside class="emergency-card" aria-label="Emergency contacts">
  <p class="emergency-card__lead">
    <span class="emergency-card__911">911</span>
    Police, fire or ambulance — call <strong>911</strong>.
  </p>
  <ul class="emergency-card__list">
    <li><strong>Bella Coola General Hospital</strong> — <a href="tel:+12507995311">250-799-5311</a></li>
    <li><strong>West Chilcotin Health Centre</strong> (Tatla Lake) — <a href="tel:+12504761114">250-476-1114</a></li>
    <li><strong>RCMP</strong> — Alexis Creek <a href="tel:+12503944211">250-394-4211</a> · Anahim Lake <a href="tel:+12507423211">250-742-3211</a></li>
    <li><strong>HealthLink BC</strong> <a href="tel:811">811</a> · <strong>Poison Control</strong> <a href="tel:+18005678911">1-800-567-8911</a> · <strong>Report a wildfire</strong> <a href="tel:+18006635555">1-800-663-5555</a></li>
  </ul>
  <p class="emergency-card__note">
    📶 <strong>Cell reception is limited.</strong> <a href="/map/">See the coverage map</a>.
  </p>
</aside>

Browse instead:

[by category](/browse/categories/){: .btn .btn-outline } [by community](/browse/communities/){: .btn .btn-outline } [on the map](/map/){: .btn .btn-outline }

<script src="{{ '/assets/js/search.js' | relative_url }}" data-search-url="{{ '/assets/search-data.json' | relative_url }}"></script>
