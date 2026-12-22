const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required.'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters.'],
      maxlength: [100, 'First name cannot exceed 100 characters.'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required.'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters.'],
      maxlength: [100, 'Last name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [255, 'Email cannot exceed 255 characters.'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    course: {
      type: String,
      required: [true, 'Course is required.'],
      trim: true,
      minlength: [2, 'Course must be at least 2 characters.'],
      maxlength: [150, 'Course cannot exceed 150 characters.'],
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'Inactive'],
        message: "Status must be either 'Active' or 'Inactive'.",
      },
      default: 'Active',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

studentSchema.index({ status: 1 });
studentSchema.index({ course: 1 });
studentSchema.index({ createdAt: -1 });
studentSchema.index({ lastName: 1, firstName: 1 });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
