import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@christrythm.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@christrythm.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });
  console.log('Admin user ready:', admin.email);

  const categoriesData = [
    { name: 'Worship', slug: 'worship', description: 'Deep devotional and worship songs.' },
    { name: 'Praise', slug: 'praise', description: 'Upbeat praise and celebration songs.' },
    { name: 'Inspirational', slug: 'inspirational', description: 'Uplifting Christian songs.' },
    { name: 'Christmas', slug: 'christmas', description: 'Joyful Christmas carols and songs.' },
  ];

  const categories = await Promise.all(
    categoriesData.map((cat) =>
      prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      })
    )
  );

  const artist = await prisma.artist.upsert({
    where: { slug: 'christ-rhythm' },
    update: {},
    create: {
      name: 'Christ Rhythm',
      slug: 'christ-rhythm',
      bio: 'Worship • Praise • Be Blessed',
    },
  });

  const sampleSongs = [
    {
      title: 'Amazing Grace',
      tamilTitle: 'அதிசய கிருபையே',
      slug: 'amazing-grace',
      lyrics: `Amazing grace! How sweet the sound\nThat saved a wretch like me!\nI once was lost, but now am found;\nWas blind, but now I see.`,
      duration: '4:32',
      language: 'English',
      tags: 'grace, hymn, worship',
      artistId: artist.id,
      categoryId: categories[0].id,
      views: 1420,
    },
    {
      title: 'How Great Thou Art',
      tamilTitle: 'என் தேவன் எவ்வளவு பெரியவர்',
      slug: 'how-great-thou-art',
      lyrics: `O Lord my God, when I in awesome wonder\nConsider all the worlds Thy hands have made,\nThen sings my soul, my Savior God, to Thee,\nHow great Thou art, how great Thou art!`,
      duration: '5:12',
      language: 'English',
      tags: 'praise, classic, worship',
      artistId: artist.id,
      categoryId: categories[1].id,
      views: 980,
    },
    {
      title: 'Blessed Assurance',
      tamilTitle: 'ஆசீர்வதிக்கப்பட்ட நிச்சயம்',
      slug: 'blessed-assurance',
      lyrics: `Blessed assurance, Jesus is mine!\nO what a foretaste of glory divine!`,
      duration: '4:20',
      language: 'English',
      tags: 'assurance, hymn',
      artistId: artist.id,
      categoryId: categories[2].id,
      views: 760,
    },
  ];

  for (const s of sampleSongs) {
    await prisma.song.upsert({
      where: { slug: s.slug },
      update: {},
      create: { ...s, status: 'PUBLISHED' },
    });
  }

  const samplePraises = [
    { number: 1, title: 'Lord, You are worthy of all praise', tamilText: 'துதிக்குப் பாத்திரரே உமக்கு ஸ்தோத்திரம்', reference: 'Psalm 18:3' },
    { number: 2, title: 'Father, we thank You for Your unfailing love', tamilText: 'உம் மாறாத கிருபைக்காக ஸ்தோத்திரம்', reference: 'Psalm 136:1' },
    { number: 3, title: 'Jesus, You are the Light of the World', tamilText: 'உலகத்தின் ஒளியானவரே உமக்கு ஸ்தோத்திரம்', reference: 'John 8:12' },
  ];

  for (const p of samplePraises) {
    await prisma.praise.upsert({
      where: { number: p.number },
      update: {},
      create: p,
    });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  await prisma.dailyVerse.upsert({
    where: { verseDate: today },
    update: {},
    create: {
      verse: 'Sing to the Lord a new song; sing to the Lord, all the earth.',
      reference: 'Psalm 96:1',
      devotional: 'Begin your day with a song of thanksgiving—God hears every melody of a grateful heart.',
      verseDate: today,
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
