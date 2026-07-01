import { Types } from 'mongoose';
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
  { username: 'sashaa', imageId: 1015, caption: 'Golden leaves' },
  { username: 'sashaa', imageId: 1015, caption: 'Autumn sky' },
  { username: 'sashaa', imageId: 1015, caption: 'Yellow birch' },
  { username: 'kenzoere', imageId: 1035, caption: 'Morning in Lisbon' },
  { username: 'kenzoere', imageId: 1043, caption: 'New spot on the map' },
  { username: 'kenzoere', imageId: 1040, caption: 'City walk' },
  { username: 'kenzoere', imageId: 1048, caption: 'Late coffee' },
  { username: 'eloears', imageId: 1050, caption: 'Meet Mochi 🐈' },
  { username: 'eloears', imageId: 1062, caption: 'Cozy evening' },
  { username: 'eloears', imageId: 1060, caption: 'Window light' },
  { username: 'eloears', imageId: 1068, caption: 'Lazy Sunday' },
  { username: 'lofti232', imageId: 1074, caption: 'Night lights' },
  { username: 'lofti232', imageId: 1070, caption: 'Downtown' },
  { username: 'lofti232', imageId: 1078, caption: 'Neon alley' },
  { username: 'lofti232', imageId: 1080, caption: 'After rain' },
  { username: 'maria_k', imageId: 1084, caption: 'Homemade pasta night' },
  { username: 'maria_k', imageId: 292, caption: 'Farmers market finds' },
  { username: 'maria_k', imageId: 312, caption: 'Sunday brunch' },
  { username: 'maria_k', imageId: 431, caption: 'Fresh basil' },
];

export const fixBrokenPostImages = async () => {
  const replacements: Record<number, number> = {
    1088: 292,
    1090: 312,
    1092: 431,
  };

  for (const [oldId, newId] of Object.entries(replacements)) {
    const oldUrl = photo(Number(oldId));
    const newUrl = photo(newId);
    await Post.updateMany({ image: oldUrl }, { $set: { image: newUrl } });
  }
};

export const seedDatabase = async () => {
  const count = await User.countDocuments();
  if (count > 0) return;

  if (process.env.SEED_DB === 'false') return;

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

  const sashaaPosts = await Post.find({ author: sashaa._id }).sort({ createdAt: 1 });
  const sashaaPost = sashaaPosts[0];
  const kenzoPost = await Post.findOne({ author: kenzo._id });

  if (sashaaPost) {
    const likers = [demo, kenzo, elo, lofti, byName.maria_k];
    for (const liker of likers) {
      await Like.create({ user: liker._id, post: sashaaPost._id });
    }
    await Comment.create({
      user: kenzo._id,
      post: sashaaPost._id,
      text: 'heyyyyy',
    });
    await Comment.create({
      user: elo._id,
      post: sashaaPost._id,
      text: 'So beautiful!',
    });
  }

  for (const post of sashaaPosts.slice(1)) {
    await Like.create({ user: demo._id, post: post._id });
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

  console.log('Seed done: 6 users, posts, follows, messages');
  console.log('Test login -> demo@ichgram.com / demo123');

  await syncActivityNotifications();
};

export const syncActivityNotifications = async () => {
  const likeRows = await Like.aggregate<{
    user: Types.ObjectId;
    postId: Types.ObjectId;
    authorId: Types.ObjectId;
  }>([
    { $lookup: { from: 'posts', localField: 'post', foreignField: '_id', as: 'postDoc' } },
    { $unwind: '$postDoc' },
    { $project: { user: 1, postId: '$post', authorId: '$postDoc.author' } },
  ]);

  for (const row of likeRows) {
    if (row.authorId.equals(row.user)) continue;

    const exists = await Notification.exists({
      recipient: row.authorId,
      sender: row.user,
      type: 'like',
      post: row.postId,
    });
    if (!exists) {
      await Notification.create({
        recipient: row.authorId,
        sender: row.user,
        type: 'like',
        post: row.postId,
      });
    }
  }

  const commentRows = await Comment.aggregate<{
    user: Types.ObjectId;
    postId: Types.ObjectId;
    authorId: Types.ObjectId;
    createdAt: Date;
  }>([
    { $lookup: { from: 'posts', localField: 'post', foreignField: '_id', as: 'postDoc' } },
    { $unwind: '$postDoc' },
    { $project: { user: 1, postId: '$post', authorId: '$postDoc.author', createdAt: 1 } },
  ]);

  for (const row of commentRows) {
    if (row.authorId.equals(row.user)) continue;

    const exists = await Notification.exists({
      recipient: row.authorId,
      sender: row.user,
      type: 'comment',
      post: row.postId,
    });
    if (!exists) {
      await Notification.create({
        recipient: row.authorId,
        sender: row.user,
        type: 'comment',
        post: row.postId,
      });
    }
  }

  const follows = await Follow.find();
  for (const follow of follows) {
    const exists = await Notification.exists({
      recipient: follow.following,
      sender: follow.follower,
      type: 'follow',
    });
    if (!exists) {
      await Notification.create({
        recipient: follow.following,
        sender: follow.follower,
        type: 'follow',
      });
    }
  }
};
