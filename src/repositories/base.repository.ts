import mongoose, { Model, Document, UpdateQuery, ClientSession, PipelineStage } from 'mongoose';

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    nextCursor?: string;
  };
}

export class BaseRepository<T extends Document> {
  public readonly model: Model<T>;

  constructor(model: Model<T>) {
    this.model = model;
  }

  // --- CRUD Operations ---

  async create(data: Partial<T>, options?: any & { session?: ClientSession }): Promise<T> {
    const document = new this.model(data);
    return document.save(options);
  }

  async findById(id: string, options: any = {}): Promise<T | null> {
    options.lean = options.lean ?? true;
    return this.model.findById(id, null, options).exec() as Promise<T | null>;
  }

  async findOne(filter: Record<string, any>, options: any = {}): Promise<T | null> {
    options.lean = options.lean ?? true;
    return this.model.findOne(filter, null, options).exec() as Promise<T | null>;
  }

  async find(filter: Record<string, any>, options: any = {}): Promise<T[]> {
    options.lean = options.lean ?? true;
    return this.model.find(filter, null, options).exec() as Promise<T[]>;
  }

  async updateById(
    id: string,
    update: UpdateQuery<T>,
    options: any = { new: true }
  ): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, update, options).exec();
  }

  async deleteById(id: string, options?: any): Promise<T | null> {
    return this.model.findByIdAndDelete(id, options).exec() as unknown as Promise<T | null>;
  }

  async softDeleteById(id: string, options: any = { new: true }): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, { isDeleted: true } as UpdateQuery<T>, options).exec();
  }

  async restoreById(id: string, options: any = { new: true }): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, { isDeleted: false } as UpdateQuery<T>, options).exec();
  }

  // --- Batch Operations ---

  async insertMany(docs: Partial<T>[], options?: any & { session?: ClientSession }): Promise<T[]> {
    return this.model.insertMany(docs, options || {}) as unknown as Promise<T[]>;
  }

  async updateMany(
    filter: Record<string, any>,
    update: UpdateQuery<T>,
    options?: any
  ): Promise<number> {
    const result = await this.model.updateMany(filter, update, options).exec();
    return result.modifiedCount;
  }

  async deleteMany(filter: Record<string, any>, options?: any): Promise<number> {
    const result = await this.model.deleteMany(filter, options).exec();
    return result.deletedCount;
  }

  async upsert(
    filter: Record<string, any>,
    update: UpdateQuery<T>,
    options: any = { new: true, upsert: true }
  ): Promise<T> {
    return this.model.findOneAndUpdate(filter, update, options).exec() as unknown as Promise<T>;
  }

  // --- Queries & Aggregations ---

  async count(filter: Record<string, any>): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }

  async exists(filter: Record<string, any>): Promise<boolean> {
    const result = await this.model.exists(filter).exec();
    return result !== null;
  }

  async aggregate(pipeline: PipelineStage[], options?: any): Promise<any[]> {
    return this.model.aggregate(pipeline, options).exec();
  }

  // --- Pagination ---

  async findPaginated(
    filter: Record<string, any>,
    page: number = 1,
    limit: number = 20,
    sortOptions?: Record<string, 1 | -1>,
    options: any = {}
  ): Promise<PaginationResult<T>> {
    const skip = (page - 1) * limit;
    options.lean = options.lean ?? true;

    const [data, total] = await Promise.all([
      this.model
        .find(filter, null, options)
        .sort(sortOptions as any)
        .skip(skip)
        .limit(limit)
        .exec() as Promise<T[]>,
      this.model.countDocuments(filter).exec(),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findCursorPaginated(
    filter: Record<string, any>,
    cursor?: string, // Base64 encoded JSON string of the last document's sort fields
    limit: number = 20,
    sortField: string = 'createdAt',
    sortOrder: 1 | -1 = -1,
    options: any = {}
  ): Promise<PaginationResult<T>> {
    const query = { ...filter };
    options.lean = options.lean ?? true;

    if (cursor) {
      try {
        const decoded = JSON.parse(Buffer.from(cursor, 'base64').toString('utf8'));
        const operator = sortOrder === 1 ? '$gt' : '$lt';
        query[sortField] = { [operator]: decoded[sortField] };
      } catch (e) {
        console.warn('Invalid pagination cursor');
      }
    }

    const data = (await this.model
      .find(query, null, options)
      .sort({ [sortField]: sortOrder })
      .limit(limit)
      .exec()) as T[];

    const total = await this.model.countDocuments(filter).exec();

    let nextCursor = undefined;
    if (data.length === limit) {
      const lastDoc = data[data.length - 1] as any;
      const cursorPayload = { [sortField]: lastDoc[sortField] };
      nextCursor = Buffer.from(JSON.stringify(cursorPayload)).toString('base64');
    }

    return {
      data,
      pagination: {
        page: 1, // Cursor pagination doesn't strictly map to pages
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        nextCursor,
      },
    };
  }
}
