# AgriManage Production Roadmap

## Completed

- [x] Active-user, owner, and mandor authorization checks
- [x] Per-record mandor ownership enforcement
- [x] Session-derived profile updates
- [x] Password-hash removal from client payloads
- [x] Zod validation for writes
- [x] Inactive-account rejection and login throttling
- [x] Secure 2 MB image uploads with signature checks
- [x] Guarded destructive demo seed
- [x] React hook-order fixes
- [x] Dynamic authenticated routes and cache revalidation
- [x] Prisma indexes and migration
- [x] Aggregate dashboard and map queries
- [x] Error boundaries, health endpoint, metadata, and security headers
- [x] CI, environment template, tests, and portfolio README
- [x] Zero production npm advisories

## Remaining before public launch

- [ ] Rotate every credential that appeared in previously tracked `.env`
- [ ] Apply the index migration to the production database
- [ ] Deploy PostgreSQL, Blob storage, and the Next.js app
- [ ] Add live-demo and screenshot links
- [ ] Add owner/mandor browser smoke tests
- [ ] Move rate limiting to shared storage
- [ ] Add monitoring, uptime checks, and scheduled demo reset
- [ ] Write the portfolio case study and record a walkthrough
