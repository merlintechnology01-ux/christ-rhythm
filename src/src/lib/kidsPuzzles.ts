export type PuzzleCategory = 'SCRAMBLE' | 'RIDDLE' | 'VERSE_FILL' | 'EMOJI_STORY';

export interface ChristianPuzzle {
  id: number;
  category: PuzzleCategory;
  title: string;
  prompt: string;
  scrambled?: string;
  options?: string[];
  answer: string;
  hint: string;
  reference: string;
}

export const BUILTIN_PUZZLES: ChristianPuzzle[] = [
  // 1-15: Bible Word Scrambles
  { id: 1, category: 'SCRAMBLE', title: 'Ark Builder', prompt: 'Unscramble the name of the man who built the ark:', scrambled: 'H O A N', answer: 'NOAH', hint: 'Genesis 6', reference: 'Genesis 6:14' },
  { id: 2, category: 'SCRAMBLE', title: 'Giant Slayer', prompt: 'Unscramble the shepherd boy who defeated Goliath:', scrambled: 'V I D A D', answer: 'DAVID', hint: 'King of Israel', reference: '1 Samuel 17:45' },
  { id: 3, category: 'SCRAMBLE', title: 'Red Sea Leader', prompt: 'Unscramble the prophet who led Israel out of Egypt:', scrambled: 'S O M E S', answer: 'MOSES', hint: 'Found in a basket', reference: 'Exodus 14:21' },
  { id: 4, category: 'SCRAMBLE', title: 'Lions Den Hero', prompt: 'Unscramble the prophet who prayed three times a day:', scrambled: 'L I E N A D', answer: 'DANIEL', hint: 'Thrown to lions', reference: 'Daniel 6:16' },
  { id: 5, category: 'SCRAMBLE', title: 'Birthplace of Jesus', prompt: 'Unscramble the town where Jesus was born:', scrambled: 'H E B E T L E M H', answer: 'BETHLEHEM', hint: 'City of David', reference: 'Luke 2:4' },
  { id: 6, category: 'SCRAMBLE', title: 'Sign of Promise', prompt: 'Unscramble what God placed in the sky after the flood:', scrambled: 'W O B N I A R', answer: 'RAINBOW', hint: 'Seven colors', reference: 'Genesis 9:13' },
  { id: 7, category: 'SCRAMBLE', title: 'Good News', prompt: 'Unscramble the word meaning "Good News":', scrambled: 'L E P S O G', answer: 'GOSPEL', hint: 'Matthew, Mark, Luke, John', reference: 'Mark 1:15' },
  { id: 8, category: 'SCRAMBLE', title: 'Caring Protector', prompt: 'Unscramble Jesus’ title in Psalm 23 & John 10:', scrambled: 'D R E H P E H S', answer: 'SHEPHERD', hint: 'Leads the sheep', reference: 'John 10:11' },
  { id: 9, category: 'SCRAMBLE', title: 'Big Fish Prophet', prompt: 'Unscramble the prophet swallowed by a great fish:', scrambled: 'H A N O J', answer: 'JONAH', hint: 'Sent to Nineveh', reference: 'Jonah 1:17' },
  { id: 10, category: 'SCRAMBLE', title: 'Holy Spirit Day', prompt: 'Unscramble the feast when the Holy Spirit came:', scrambled: 'T S O C E T N E P', answer: 'PENTECOST', hint: 'Acts 2', reference: 'Acts 2:1' },
  { id: 11, category: 'SCRAMBLE', title: 'First Garden', prompt: 'Unscramble the name of the first garden:', scrambled: 'N E D E', answer: 'EDEN', hint: 'Adam and Eve lived here', reference: 'Genesis 2:8' },
  { id: 12, category: 'SCRAMBLE', title: 'Messenger of God', prompt: 'Unscramble the heavenly messenger:', scrambled: 'L E G N A', answer: 'ANGEL', hint: 'Gabriel is one', reference: 'Luke 1:26' },
  { id: 13, category: 'SCRAMBLE', title: 'Talking to God', prompt: 'Unscramble how we talk with God:', scrambled: 'R E Y A R P', answer: 'PRAYER', hint: 'Philippians 4:6', reference: 'Matthew 6:9' },
  { id: 14, category: 'SCRAMBLE', title: 'Living Word', prompt: 'Unscramble the Holy Book of God:', scrambled: 'E L B I B', answer: 'BIBLE', hint: '66 books', reference: 'Psalm 119:105' },
  { id: 15, category: 'SCRAMBLE', title: 'Easter Joy', prompt: 'Unscramble what happened on the third day:', scrambled: 'N E S I R', answer: 'RISEN', hint: 'The tomb was empty', reference: 'Matthew 28:6' },

  // 16-30: Bible Riddles ("Who Am I?")
  { id: 16, category: 'RIDDLE', title: 'Who Am I? #1', prompt: 'I climbed a sycamore tree because I was short, and Jesus came to my house.', options: ['Peter', 'Zacchaeus', 'Thomas', 'Barnabas'], answer: 'Zacchaeus', hint: 'Tax collector in Jericho', reference: 'Luke 19:1-6' },
  { id: 17, category: 'RIDDLE', title: 'Who Am I? #2', prompt: 'My father gave me a coat of many colors, and I dreamed of stars and sheaves.', options: ['Joseph', 'Benjamin', 'Esau', 'Gideon'], answer: 'Joseph', hint: 'Became ruler in Egypt', reference: 'Genesis 37:3' },
  { id: 18, category: 'RIDDLE', title: 'Who Am I? #3', prompt: 'I told Naomi, "Where you go I will go, and your God will be my God."', options: ['Esther', 'Miriam', 'Ruth', 'Hannah'], answer: 'Ruth', hint: 'Gleaned grain in Bethlehem', reference: 'Ruth 1:16' },
  { id: 19, category: 'RIDDLE', title: 'Who Am I? #4', prompt: 'I heard God call my name in the night and answered, "Speak, Lord, for your servant is listening."', options: ['Samuel', 'Eli', 'Saul', 'Joshua'], answer: 'Samuel', hint: 'Boy prophet in Shiloh', reference: '1 Samuel 3:10' },
  { id: 20, category: 'RIDDLE', title: 'Who Am I? #5', prompt: 'I asked God for wisdom instead of riches, and built the Temple in Jerusalem.', options: ['Hezekiah', 'Solomon', 'Josiah', 'Rehoboam'], answer: 'Solomon', hint: 'Son of David', reference: '1 Kings 3:9' },
  { id: 21, category: 'RIDDLE', title: 'Who Am I? #6', prompt: 'Ravens brought me bread and meat by the brook Cherith.', options: ['Elisha', 'Elijah', 'Isaiah', 'Jeremiah'], answer: 'Elijah', hint: 'Taken up in a whirlwind', reference: '1 Kings 17:6' },
  { id: 22, category: 'RIDDLE', title: 'Who Am I? #7', prompt: 'I became queen and saved my people with courage: "If I perish, I perish."', options: ['Deborah', 'Esther', 'Mary', 'Lydia'], answer: 'Esther', hint: 'Cousin Mordecai helped me', reference: 'Esther 4:16' },
  { id: 23, category: 'RIDDLE', title: 'Who Am I? #8', prompt: 'I marched around Jericho with trumpets for seven days until the walls fell.', options: ['Caleb', 'Joshua', 'Samson', 'Aaron'], answer: 'Joshua', hint: 'Led Israel into Canaan', reference: 'Joshua 6:20' },
  { id: 24, category: 'RIDDLE', title: 'Who Am I? #9', prompt: 'I stepped out of the boat to walk on water toward Jesus.', options: ['Andrew', 'John', 'Peter', 'Philip'], answer: 'Peter', hint: 'Fisherman from Galilee', reference: 'Matthew 14:29' },
  { id: 25, category: 'RIDDLE', title: 'Who Am I? #10', prompt: 'I shared my five barley loaves and two small fish, and Jesus fed 5,000 people.', options: ['A young boy', 'Nicodemus', 'Lazarus', 'Stephen'], answer: 'A young boy', hint: 'Andrew brought him to Jesus', reference: 'John 6:9' },
  { id: 26, category: 'RIDDLE', title: 'Who Am I? #11', prompt: 'I was raised back to life by Jesus after four days in a tomb at Bethany.', options: ['Lazarus', 'Bartimaeus', 'Jairus', 'Cornelius'], answer: 'Lazarus', hint: 'Brother of Mary and Martha', reference: 'John 11:43' },
  { id: 27, category: 'RIDDLE', title: 'Who Am I? #12', prompt: 'I wrote many letters in the New Testament after meeting Jesus on the road to Damascus.', options: ['Luke', 'Paul', 'James', 'Mark'], answer: 'Paul', hint: 'Formerly called Saul', reference: 'Acts 9:3-6' },
  { id: 28, category: 'RIDDLE', title: 'Who Am I? #13', prompt: 'I defeated an army with just 300 men carrying trumpets, jars, and torches.', options: ['Gideon', 'Barak', 'Jephthah', 'Jonathan'], answer: 'Gideon', hint: 'Tested God with a fleece', reference: 'Judges 7:16' },
  { id: 29, category: 'RIDDLE', title: 'Who Am I? #14', prompt: 'I washed seven times in the Jordan River and was healed of leprosy.', options: ['Naaman', 'Gehazi', 'Balaam', 'Ahab'], answer: 'Naaman', hint: 'Elisha sent a message', reference: '2 Kings 5:14' },
  { id: 30, category: 'RIDDLE', title: 'Who Am I? #15', prompt: 'I was the mother of Jesus and sang a song of praise to God.', options: ['Elizabeth', 'Mary', 'Martha', 'Anna'], answer: 'Mary', hint: 'From Nazareth', reference: 'Luke 1:46' },

  // 31-40: Bible Verse Fill-in-the-Blank
  { id: 31, category: 'VERSE_FILL', title: 'Psalm 23:1', prompt: 'The Lord is my _____; I shall not want.', options: ['King', 'Shepherd', 'Teacher', 'Guide'], answer: 'Shepherd', hint: 'Cares for sheep', reference: 'Psalm 23:1' },
  { id: 32, category: 'VERSE_FILL', title: 'John 3:16', prompt: 'For God so _____ the world that He gave His one and only Son.', options: ['helped', 'created', 'loved', 'blessed'], answer: 'loved', hint: '1 John 4:8 says God is...', reference: 'John 3:16' },
  { id: 33, category: 'VERSE_FILL', title: 'Psalm 119:105', prompt: 'Your word is a _____ to my feet and a light to my path.', options: ['lamp', 'shield', 'sword', 'crown'], answer: 'lamp', hint: 'Shines in the dark', reference: 'Psalm 119:105' },
  { id: 34, category: 'VERSE_FILL', title: 'Philippians 4:13', prompt: 'I can do all things through _____ who strengthens me.', options: ['angels', 'Christ', 'wisdom', 'friends'], answer: 'Christ', hint: 'Jesus our Savior', reference: 'Philippians 4:13' },
  { id: 35, category: 'VERSE_FILL', title: 'Genesis 1:1', prompt: 'In the beginning God created the _____ and the earth.', options: ['oceans', 'heavens', 'mountains', 'forests'], answer: 'heavens', hint: 'Above the earth', reference: 'Genesis 1:1' },
  { id: 36, category: 'VERSE_FILL', title: 'Joshua 1:9', prompt: 'Be strong and _____; do not be afraid, for the Lord your God is with you.', options: ['quiet', 'courageous', 'patient', 'wealthy'], answer: 'courageous', hint: 'Brave!', reference: 'Joshua 1:9' },
  { id: 37, category: 'VERSE_FILL', title: 'Matthew 5:14', prompt: 'You are the _____ of the world. A city set on a hill cannot be hidden.', options: ['salt', 'light', 'joy', 'hope'], answer: 'light', hint: 'Shines brightly', reference: 'Matthew 5:14' },
  { id: 38, category: 'VERSE_FILL', title: 'Proverbs 3:5', prompt: '_____ in the Lord with all your heart and lean not on your own understanding.', options: ['Trust', 'Sing', 'Walk', 'Wait'], answer: 'Trust', hint: 'Have faith', reference: 'Proverbs 3:5' },
  { id: 39, category: 'VERSE_FILL', title: '1 John 4:8', prompt: 'Whoever does not love does not know God, because God is _____.', options: ['power', 'love', 'peace', 'truth'], answer: 'love', hint: 'Greatest commandment', reference: '1 John 4:8' },
  { id: 40, category: 'VERSE_FILL', title: 'Psalm 100:1', prompt: 'Shout for _____ to the Lord, all the earth!', options: ['joy', 'peace', 'mercy', 'grace'], answer: 'joy', hint: 'Happy praise', reference: 'Psalm 100:1' },

  // 41-50: Emoji Bible Story Decoder
  { id: 41, category: 'EMOJI_STORY', title: 'Emoji Story #1', prompt: '🌧️ 🚢 🦁 🐘 🕊️ 🌈 — Which Bible story is this?', options: ["Noah's Ark", 'Crossing the Red Sea', 'Jonah and the Fish', 'Creation'], answer: "Noah's Ark", hint: 'Two by two!', reference: 'Genesis 7-9' },
  { id: 42, category: 'EMOJI_STORY', title: 'Emoji Story #2', prompt: '👦 🪨 🪵 ⚔️ 👑 — Which Bible story is this?', options: ['David & Goliath', 'Samson', 'Gideon', 'Joshua'], answer: 'David & Goliath', hint: 'Five smooth stones', reference: '1 Samuel 17' },
  { id: 43, category: 'EMOJI_STORY', title: 'Emoji Story #3', prompt: '⭐ 🐪 👑 👶 🎁 — Which Bible story is this?', options: ['Wise Men Visit Jesus', 'Moses in Egypt', 'Solomon’s Temple', 'Jacob’s Dream'], answer: 'Wise Men Visit Jesus', hint: 'Gold, frankincense, myrrh', reference: 'Matthew 2' },
  { id: 44, category: 'EMOJI_STORY', title: 'Emoji Story #4', prompt: '🥖 🥖 🥖 🥖 🥖 🐟 🐟 👥 — Which Bible story is this?', options: ['Jesus Feeds 5,000', 'The Last Supper', 'Jonah’s Fish', 'Peter’s Catch'], answer: 'Jesus Feeds 5,000', hint: '12 baskets left over', reference: 'John 6' },
  { id: 45, category: 'EMOJI_STORY', title: 'Emoji Story #5', prompt: '🙏 🦁 🦁 🦁 👼 — Which Bible story is this?', options: ["Daniel in the Lions' Den", 'Samson & the Lion', 'David & the Lion', 'Paul in Rome'], answer: "Daniel in the Lions' Den", hint: 'God shut the lions’ mouths', reference: 'Daniel 6' },
  { id: 46, category: 'EMOJI_STORY', title: 'Emoji Story #6', prompt: '🌊 ⛵ ⛈️ 🐋 🙏 — Which Bible story is this?', options: ['Jonah & the Big Fish', 'Jesus Calms the Storm', 'Paul’s Shipwreck', 'Noah’s Ark'], answer: 'Jonah & the Big Fish', hint: 'Three days inside', reference: 'Jonah 1-2' },
  { id: 47, category: 'EMOJI_STORY', title: 'Emoji Story #7', prompt: '🌳 👀 🏠 🍽️ 💰 — Which Bible story is this?', options: ['Zacchaeus', 'Good Samaritan', 'Prodigal Son', 'Rich Young Ruler'], answer: 'Zacchaeus', hint: 'Climbed a sycamore tree', reference: 'Luke 19' },
  { id: 48, category: 'EMOJI_STORY', title: 'Emoji Story #8', prompt: '🐑 🐑 🐑 🔍 🎉 — Which Bible story is this?', options: ['The Lost Sheep', 'David the Shepherd', 'Abraham & Isaac', 'Jacob’s Flock'], answer: 'The Lost Sheep', hint: '99 safe, 1 found!', reference: 'Luke 15' },
  { id: 49, category: 'EMOJI_STORY', title: 'Emoji Story #9', prompt: '🌿 🔥 👟 🗣️ — Which Bible story is this?', options: ['Moses & the Burning Bush', 'Shadrach in the Fire', 'Elijah on Carmel', 'Pentecost'], answer: 'Moses & the Burning Bush', hint: 'Take off your sandals', reference: 'Exodus 3' },
  { id: 50, category: 'EMOJI_STORY', title: 'Emoji Story #10', prompt: '✝️ 🪨 🌅 👼 🎵 — Which Bible story is this?', options: ['Resurrection of Jesus', 'Ascension', 'Palm Sunday', 'Baptism of Jesus'], answer: 'Resurrection of Jesus', hint: 'He is risen indeed!', reference: 'Matthew 28' },
];
