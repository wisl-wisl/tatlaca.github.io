---
title: Map
layout: default
nav_order: 4
permalink: /map/
---

# Map

Explore businesses and services across the West Chilcotin and Bella Coola area.
Click any marker for contact details. Some pins are shown at the centre of their
community when an exact street location isn't available.

<p class="map-legend">
  <span class="map-legend__cell"></span> Green zones show <strong>approximate</strong> cell
  service (mostly Telus). Reception is generally available only near Williams Lake, Alexis
  Creek, Tatla Lake, Nimpo Lake, Anahim Lake and the Bella Coola valley (Hagensborg–Bella
  Coola). Most of Highway 20 between communities has <strong>no signal</strong> — don't rely
  on a cell phone in an emergency. Tap a zone for details.
</p>

<div id="dir-map"
  data-search-url="{{ '/assets/search-data.json' | relative_url }}"
  data-coverage-url="{{ '/assets/cell-coverage.json' | relative_url }}"
  data-communities-url="{{ '/assets/communities.json' | relative_url }}"></div>

<script src="{{ '/assets/js/map.js' | relative_url }}"></script>
{% if site.google_maps_api_key and site.google_maps_api_key != "" %}
<script async src="https://maps.googleapis.com/maps/api/js?key={{ site.google_maps_api_key }}&loading=async&callback=initDirMap"></script>
{% else %}
<p class="dir-search__status">
  The map is temporarily unavailable. In the meantime, find listings by
  <a href="/browse/communities/">community</a> or
  <a href="/browse/categories/">category</a>.
</p>
{% endif %}
