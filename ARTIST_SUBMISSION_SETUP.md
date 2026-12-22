# Artist Submission Storage Setup

`src/app/artists/page.tsx` and `src/app/artists/[slug]/page.tsx` work immediately with your existing `model Artist` and `model Song` tables.

To store public `/artists/submit` submissions in Neon PostgreSQL, add this model to `prisma/schema.prisma`, then run `npx prisma db push` and `npx prisma generate`:

```prisma
model ArtistSubmission {
  id          Int      @id @default(autoincrement())
  name        String
  language    String
  bio         String?
  photoUrl    String?  @map("photo_url")
  youtubeUrl  String?  @map("youtube_url")
  socialLinks String?  @map("social_links")
  createdAt   DateTime @default(now()) @map("created_at")

  @@map("artist_submissions")
}
```
