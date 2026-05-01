import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      maxlength: [180, 'Title cannot exceed 180 characters.'],
    },
    content: {
      type: String,
      required: [true, 'Content is required.'],
      trim: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_, returnedObject) => {
        returnedObject.id = returnedObject._id;
      },
    },
    toObject: {
      versionKey: false,
      transform: (_, returnedObject) => {
        returnedObject.id = returnedObject._id;
      },
    },
  }
);

const Post = mongoose.model('Post', postSchema);

export default Post;
