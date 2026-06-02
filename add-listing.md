---
title: Add Your Business
layout: default
nav_order: 5
permalink: /add-listing/
---

# Add or Update a Listing

This directory is free for any business or service in the West Chilcotin and Bella
Coola area. Submit the form below and a volunteer maintainer will add or update your
listing. The form asks for:

- Whether you're **adding a new** listing or **updating an existing** one
- Business or service name
- Category (what you offer) and community
- Phone, email, website, and address (whichever apply)
- Hours of operation
- Services / keywords and a one or two sentence description
- Your name and contact, so we can follow up if needed

<!--
  To turn on the embedded form:
  1. Create a Google Form whose questions match the list above.
  2. Form → Send → embed (< >) → copy the iframe's src URL.
  3. Paste it into `google_form_embed_url` in _config.yml.
  Until that value is set, the email fallback below is shown instead.
-->
{% if site.google_form_embed_url and site.google_form_embed_url != "" %}
<div class="form-embed">
  <iframe
    src="{{ site.google_form_embed_url }}"
    width="100%"
    height="1100"
    frameborder="0"
    marginheight="0"
    marginwidth="0"
    title="Add or update a business listing">
    Loading the submission form…
  </iframe>
</div>
{% else %}
> **Form coming soon.** Until the online form is set up, email your listing details to
> [tatlaca@wisl.earth](mailto:tatlaca@wisl.earth?subject=Directory%20listing) and we'll add it.
{% endif %}

---

_Spotted something out of date? Email [tatlaca@wisl.earth](mailto:tatlaca@wisl.earth) and we'll fix it._
