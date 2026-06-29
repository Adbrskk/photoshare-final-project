import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPost extends Document {
  author: Types.ObjectId;
  image: string;
  caption: string;
}

const postSchema = new Schema<IPost>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    image: { type: String, required: true },
    caption: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model<IPost>('Post', postSchema);
