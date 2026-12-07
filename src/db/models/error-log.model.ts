import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const errorLogSchema = new Schema(
  {
    level: {
      type: String,
      enum: ['ERROR', 'WARN'],
      default: 'ERROR',
      required: true,
    },
    statusCode: {
      type: Number,
      required: true,
      index: true,
    },
    errorCode: {
      type: String,
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
    },
    stack: {
      type: String,
    },
    method: {
      type: String,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      index: true,
    },
    userRole: {
      type: String,
    },
    details: {
      type: Schema.Types.Mixed,
    },
    userAgent: {
      type: String,
    },
  },
  {
    collection: 'error_logs',
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  }
);

errorLogSchema.index({ createdAt: -1 });

export type ErrorLogDocument = InferSchemaType<typeof errorLogSchema>;

export const ErrorLogModel: Model<ErrorLogDocument> =
  (mongoose.models.ErrorLog as Model<ErrorLogDocument> | undefined) ||
  mongoose.model<ErrorLogDocument>('ErrorLog', errorLogSchema);
