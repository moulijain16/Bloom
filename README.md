
# Bloom 

**Live demo:** https://bloom-ip3ow9.amplify.app/

## SEO features
On-page SEO with titles, descriptions, alt text, sitemap, robots.txt,
product schema and Open Graph tags. Indexing is off (demo project).

For AWS Amplify, set the server-side `SITE_URL` environment variable for
each deployed branch to its public site origin (for example,
`https://your-domain.example`) and redeploy. `amplify.yml` makes this variable
available to Next.js server rendering. Sitemap and robots URLs are generated
at request time from this value; local development defaults to
`http://localhost:3000`.
The sitemap lists existing public routes and database products regardless of
indexing settings. There is currently no blog route to include.
