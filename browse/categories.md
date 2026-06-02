---
title: Browse by Category
layout: default
nav_order: 2
permalink: /browse/categories/
---

# Browse by Category

Jump to:
{% for cat in site.data.categories %}[{{ cat.name }}](#{{ cat.name | slugify }}){% unless forloop.last %} · {% endunless %}{% endfor %}

{% for cat in site.data.categories %}
{% assign matches = site.data.businesses | where_exp: "b", "b.category contains cat.name" %}
## {{ cat.icon }} {{ cat.name }} {#{{ cat.name | slugify }}}

{% if matches.size == 0 %}
_No listings yet — [add one](/add-listing/)._
{% else %}
<div class="biz-grid">
{% for item in matches %}{% include business-card.html business=item %}{% endfor %}
</div>
{% endif %}
{% endfor %}
