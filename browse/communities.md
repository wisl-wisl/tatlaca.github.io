---
title: Browse by Community
layout: default
nav_order: 3
permalink: /browse/communities/
---

# Browse by Community

From east (Williams Lake) to west (Bella Coola).

Jump to:
{% for com in site.data.communities %}[{{ com.name }}](#{{ com.name | slugify }}){% unless forloop.last %} · {% endunless %}{% endfor %}

{% for com in site.data.communities %}
{% assign matches = site.data.businesses | where: "community", com.name %}
## {{ com.name }} {#{{ com.name | slugify }}}

{% if matches.size == 0 %}
_No listings yet — [add one](/add-listing/)._
{% else %}
<div class="biz-grid">
{% for item in matches %}{% include business-card.html business=item %}{% endfor %}
</div>
{% endif %}
{% endfor %}
