import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TagDocument = Tag & Document;

// tag.schema.ts
@Schema({ collection: 'tags' })
export class Tag {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  type: 'app' | 'media' | 'article';

  @Prop({ required: true })
  displayName: string;

  @Prop()
  description?: string;
}

export const TagSchema = SchemaFactory.createForClass(Tag);

// Name+Type must NOT be duplicated
TagSchema.index({ name: 1, type: 1 }, { unique: true });
