# SOS server deployment

Target: `root@149.104.109.103`, website: `https://sos.hyperion.com.ph`.

## DNS

`hyperion.com.ph` uses Cloudflare nameservers (`andy.ns.cloudflare.com` and
`sierra.ns.cloudflare.com`). Keep these nameservers at Hostinger. Add the record
in Cloudflare's DNS panel, since that is the authoritative DNS provider:

| Type | Name | Content | Proxy | TTL |
| --- | --- | --- | --- | --- |
| A | sos | 149.104.109.103 | DNS only during setup | Auto |

Remove any conflicting A, AAAA, or CNAME records for `sos` only. Leave the root
domain, other subdomains, and email records alone. No Hostinger hosting plan or
file upload is required for this server deployment.

## Server layout

- `/srv/sos-landing/repo`: Git checkout of `Clerkcode02/S0S-LANDING-PAGE`, `main`.
- `/srv/sos-landing/shared/.env.local`: private production configuration.
- `/srv/sos-landing/releases/`: independent builds.
- `/srv/sos-landing/current`: symlink to the running release.
- `sos-landing.service`: systemd service running as user `sos`.
- Nginx proxies the domain to `127.0.0.1:3000`.

Allow inbound TCP 80 and 443 in the provider firewall, and keep SSH access on 22.
Port 3000 binds to loopback and does not need a public firewall rule. Allow
outbound HTTPS for installation and SMTP to `smtp.gmail.com:465` for demo email.

Set `NEXT_PUBLIC_SITE_URL=https://sos.hyperion.com.ph` before building. The shared
environment also needs `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `DEMO_EMAIL_TO`.
Keep that file owned by `sos`, mode `600`, and outside Git. Changing the public
site URL requires rebuilding; changing email settings requires a service restart.

## Updates

After committing and pushing changes from your development machine, run on the server:

```sh
bash /srv/sos-landing/repo/deploy/update.sh
```

The script pulls `main` with `--ff-only`, installs and builds in a fresh release,
then switches the symlink and restarts the service. A failed HTTP health check
restores the previous release. Builds that fail before the switch leave the
current release running. Keep older releases for rollback; remove unused ones
manually when disk space requires it. Deployments cause a brief service restart.

```sh
systemctl status sos-landing
journalctl -u sos-landing -n 100 --no-pager
nginx -t
```

## HTTPS

Once the DNS record resolves to the server and ports 80/443 are reachable:

```sh
certbot --nginx -d sos.hyperion.com.ph --redirect
certbot renew --dry-run
systemctl status certbot.timer
```

Certbot adds the HTTPS listener and HTTP redirect to the installed Nginx config.
Do not overwrite that config with the initial HTTP template after certificate
installation. If Cloudflare proxying is enabled later, use SSL/TLS mode
**Full (strict)** so Cloudflare validates the origin certificate.

Verify `/`, `/book-demo`, `/materials`, `/privacy-policy`, `/terms-of-service`,
`/robots.txt`, and `/sitemap.xml`. Email endpoint tests stub the mail transport;
an actual demo submission is still needed to confirm inbox delivery.
