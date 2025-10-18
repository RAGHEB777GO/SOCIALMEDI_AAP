import { HydratedDocument, Model, RootFilterQuery } from "mongoose";

export class DbRepository<TDocument> {
  constructor(protected readonly model: Model<TDocument>) {}

  // ===== Create document =====
  async create(data: Partial<TDocument>): Promise<HydratedDocument<TDocument>> {
    return this.model.create(data);
  }

  // ===== Find one document =====
  async findOne(
    filter: RootFilterQuery<TDocument>
  ): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findOne(filter);
  }

  // ===== Find all documents =====
  async findAll(
    filter: RootFilterQuery<TDocument> = {}
  ): Promise<HydratedDocument<TDocument>[]> {
    return this.model.find(filter);
  }

  // ===== Update document by id =====
  async update(
    id: string,
    data: Partial<TDocument>
  ): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  // ===== Delete document by id =====
  async delete(id: string): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findByIdAndDelete(id);
  }
}
