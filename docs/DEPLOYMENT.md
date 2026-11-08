# Deployment

## Dokploy staging

Use a Dokploy **Application** connected through the GitHub integration. Grant the Dokploy GitHub App access to the repository you want to deploy, then save the application source settings. [Dokploy GitHub setup](https://docs.dokploy.com/docs/core/github)

| Setting | Value |
| --- | --- |
| Repository | This project’s GitHub repository |
| Branch | `main` |
| Build path | `/` |
| Build type | Nixpacks |
| Publish directory | `dist` |
| Domain path | `/` |
| Container port | `80` |

The Nixpacks build produces `dist/` and Dokploy serves it with Nginx. The Node preview server is for local development. [Dokploy build types](https://docs.dokploy.com/docs/core/applications/build-type) · [Dokploy domain routing](https://docs.dokploy.com/docs/core/domains)

Set these values in the application’s **Environment** tab. The install step needs the development and optional dependencies to sync fonts and run Sharp. [Nixpacks Node settings](https://nixpacks.com/docs/providers/node)

```dotenv
NIXPACKS_NODE_VERSION=22
NIXPACKS_INSTALL_CMD="npm ci --include=dev --include=optional"
NIXPACKS_BUILD_CMD="npm run build"
```

Leave `SITE_ORIGIN` unset on staging. Configure a staging hostname and its HTTPS settings for your environment, then use that hostname to open the storefront. [Dokploy domain routing](https://docs.dokploy.com/docs/core/domains)

## Deploy and verify

1. In **Deployments**, check for a run from the latest `main` push. If one did not start, click **Deploy** in the application’s **General** tab.
2. Wait for the Dokploy deployment to finish. The GitHub Actions run checks the build separately.
3. Open the homepage, `/studio-picks/`, and a direct product URL. Refresh the product page and confirm that its photo and details still load. Open a **Contact Sales** draft and review the item link and recipient.

If Dokploy shows **Deploy Error** with a missing log file, first confirm that the saved GitHub provider, repository, and branch are populated and that the GitHub App installation can access the repository. Open the new run’s logs after retrying.

## Static hosting and URLs

Serve `dist/` at the domain root with directory indexes enabled. Serve the included `404.html` with HTTP 404 for missing paths. The build emits HTML for deep links such as `/products/brass-idols-on-silk/`, `/products/pooja-room-series/ashtalakshmi-series/`, and `/pieces/brass-idols-on-gold-metal-art/1/`. Older collection URLs and prototype hash bookmarks are supported. Use the trailing-slash paths in new links.

## Public release

At public cutover, set `SITE_ORIGIN` to the approved HTTPS origin as a build environment variable, then rebuild and deploy. For a local release build in a POSIX shell, use the following form with the approved domain.

```sh
SITE_ORIGIN=https://example.com npm run build
```

This adds canonical URLs, social preview metadata, and `sitemap.xml`. WhatsApp drafts use the public origin for item links. With `SITE_ORIGIN` unset, HTML pages are marked `noindex`, the sitemap is omitted, and drafts use the current host.

Confirm the studio contact details and WhatsApp recipient, the price-on-request policy, and any published delivery or returns wording before public cutover. Check direct links, the mobile catalogue and image viewer, and a sample WhatsApp draft on the approved domain.
