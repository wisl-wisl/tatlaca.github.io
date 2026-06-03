source "https://rubygems.org"

gem "jekyll", "~> 4.3"
gem "just-the-docs", "~> 0.10"

group :jekyll_plugins do
  gem "jekyll-sitemap", "~> 1.4"
  gem "jekyll-seo-tag", "~> 2.8"
  gem "jekyll-minifier", "~> 0.1"
end

# Link / HTML checker, run in CI after the build (not a Jekyll plugin).
group :test do
  gem "html-proofer", "~> 5.0"
end

# Windows / JRuby support and faster file watching
gem "webrick", "~> 1.8"
