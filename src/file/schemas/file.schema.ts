// src/file/schemas/file.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FileDocument = File & Document;

@Schema({ collection: File.name, timestamps: true })
export class File {
  @Prop({ required: true })
  filename: string; // Stored filename on disk

  @Prop({ required: true })
  originalName: string; // Original uploaded name

  @Prop({ required: true })
  path: string; // Full path on server

  @Prop({ required: true })
  mimeType: string; // MIME type of the file

  @Prop({ required: true })
  size: number; // File size in bytes

  @Prop({ type: Types.ObjectId, ref: 'AppMedia', required: false })
  relatedMedia?: Types.ObjectId; // Optional linkage back to AppMedia

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  uploaderUser: Types.ObjectId;
}

export const FileSchema = SchemaFactory.createForClass(File);

FileSchema.index({ filename: 1 });

FileSchema.virtual('id').get(function () {
  return this._id.toString();
});

FileSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    // optional: remove _id
    delete (ret as any)._id;
  },
});
