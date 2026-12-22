# Prayer Request Database Setup

Because your existing `prisma/schema.prisma` does not yet have a `PrayerRequest` model, the API **honestly returns HTTP 503** instead of pretending submissions were saved.

## 1. Add this model to `prisma/schema.prisma`

```prisma
model PrayerRequest {
  id        Int      @id @default(autoincrement())
  name      String?
  message   String
  isPrivate Boolean  @default(true) @map("is_private")
  createdAt DateTime @default(now()) @map("created_at")

  @@map("prayer_requests")
}
```

## 2. Push schema & regenerate Prisma Client

```powershell
npx prisma db push
npx prisma generate
```

## 3. Admin-Only Reading
`GET /api/prayer-requests` checks NextAuth session role (`ADMIN` only) and returns HTTP `403` to all non-admin visitors.
