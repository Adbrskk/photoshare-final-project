import User from '../models/User';
import Post from '../models/Post';
import Follow from '../models/Follow';
import Like from '../models/Like';
import Comment from '../models/Comment';
import Message from '../models/Message';
import Notification from '../models/Notification';

const avatar = (name: string) => `https://i.pravatar.cc/150?u=${name}`;
const photo = (id: number) => `https://picsum.photos/id/${id}/600/600`;

const usersData = [
  {
    username: 'demo',
    email: 'demo@ichgram.com',
    password: 'demo123',
    fullName: 'Demo User',
    bio: 'My test account for ICHGRAM',
  },
  {
    username: 'sashaa',
    email: 'sashaa@ichgram.com',
    password: 'pass1234',
    fullName: 'Sasha Miller',
    bio: 'Golden hour lover | NYC',
  },
  {
    username: 'kenzoere',
    email: 'kenzo@ichgram.com',
    password: 'pass1234',
    fullName: 'Ken Zoere',
    bio: 'Travel & coffee',
  },
  {
    username: 'eloears',
    email: 'elo@ichgram.com',
    password: 'pass1234',
    fullName: 'Elo Ears',
    bio: 'Cat mom 🐱',
  },
  {
    username: 'lofti232',
    email: 'lofti@ichgram.com',
    password: 'pass1234',
    fullName: 'Lofti Park',
    bio: 'Street photography',
  },
  {
    username: 'maria_k',
    email: 'maria@ichgram.com',
    password: 'pass1234',
    fullName: 'Maria Kim',
    bio: 'Food blogger',
  },
];

const postsData = [
  { username: 'sashaa', imageId: 1015, caption: "It's golden, Ponyboy!" },
  { username: 'sashaa', imageId: 1025, caption: 'Sunday mood' },
  { username: 'kenzoere', imageId: 1035, caption: 'Morning in Lisbon' },
  { username: 'kenzoere', imageId: 1043, caption: 'New spot on the map' },
  { username: 'eloears', imageId: 1050, caption: 'Meet Mochi 🐈' },
  { username: 'eloears', imageId: 1062, caption: 'Cozy evening' },
  { username: 'lofti232', imageId: 1074, caption: 'Night lights' },
  { username: 'maria_k', imageId: 1084, caption: 'Homemade pasta night' },
  { username: 'maria_k', imageId: 1090, caption: 'Farmers market finds' },
];

export const seedDatabase = async () => {
  const shouldSeed =
    process.env.SEED_DB === 'true' || process.env.USE_MEMORY_DB === 'true';

  if (!shouldSeed) return;

  const count = await User.countDocuments();
  if (count > 0) return;

  console.log('Seeding database...');

  const users = await User.create(
    usersData.map((u) => ({
      ...u,
      avatar: avatar(u.username),
    }))
  );

  const byName = Object.fromEntries(users.map((u) => [u.username, u]));

  for (const item of postsData) {
    const author = byName[item.username];
    await Post.create({
      author: author._id,
      image: photo(item.imageId),
      caption: item.caption,
    });
  }

  const demo = byName.demo;
  const sashaa = byName.sashaa;
  const kenzo = byName.kenzoere;
  const elo = byName.eloears;
  const lofti = byName.lofti232;

  await Follow.create([
    { follower: demo._id, following: sashaa._id },
    { follower: demo._id, following: kenzo._id },
    { follower: demo._id, following: elo._id },
    { follower: sashaa._id, following: demo._id },
    { follower: kenzo._id, following: demo._id },
    { follower: lofti._id, following: demo._id },
    { follower: elo._id, following: sashaa._id },
  ]);

  const sashaaPost = await Post.findOne({ author: sashaa._id });
  const kenzoPost = await Post.findOne({ author: kenzo._id });

  if (sashaaPost) {
    await Like.create({ user: demo._id, post: sashaaPost._id });
    await Like.create({ user: kenzo._id, post: sashaaPost._id });
    await Comment.create({
      user: kenzo._id,
      post: sashaaPost._id,
      text: 'heyyyyy',
    });
    await Notification.create({
      recipient: sashaa._id,
      sender: demo._id,
      type: 'like',
      post: sashaaPost._id,
    });
  }

  if (kenzoPost) {
    await Like.create({ user: sashaa._id, post: kenzoPost._id });
  }

  await Message.create([
    {
      sender: sashaa._id,
      receiver: demo._id,
      text: 'Hey! Welcome to ICHGRAM 👋',
    },
    {
      sender: demo._id,
      receiver: sashaa._id,
      text: 'Thanks Sasha! Loving the app so far',
    },
    {
      sender: kenzo._id,
      receiver: demo._id,
      text: 'Want to grab coffee this weekend?',
    },
    {
      sender: elo._id,
      receiver: demo._id,
      text: 'Your cat posts are amazing 🐱',
    },
  ]);

  await Notification.create([
    { recipient: demo._id, sender: sashaa._id, type: 'follow' },
    { recipient: demo._id, sender: kenzo._id, type: 'follow' },
    { recipient: demo._id, sender: lofti._id, type: 'follow' },
  ]);

  console.log('Seed done: 6 users, posts, follows, messages');
  console.log('Test login -> demo@ichgram.com / demo123');
};
