import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required.'],
      trim: true,
      minlength: [3, 'Username must be at least 3 characters long.'],
      maxlength: [50, 'Username cannot exceed 50 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [6, 'Password must be at least 6 characters long.'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_, returnedObject) => {
        returnedObject.id = returnedObject._id;
        returnedObject.name = returnedObject.username;
        delete returnedObject.password;
      },
    },
    toObject: {
      virtuals: true,
      versionKey: false,
      transform: (_, returnedObject) => {
        returnedObject.id = returnedObject._id;
        returnedObject.name = returnedObject.username;
        delete returnedObject.password;
      },
    },
  }
);

userSchema.virtual('name').get(function getName() {
  return this.username;
});

const User = mongoose.model('User', userSchema);

export default User;
