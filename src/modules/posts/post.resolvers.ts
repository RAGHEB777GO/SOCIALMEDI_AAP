// src/modules/posts/post.resolvers.ts
import { GraphQLList, GraphQLString } from 'graphql';
import { PostType } from './post.type';
import PostService from './post.service';

export const postResolvers = {
  // ✅ Get all posts
  getAllPosts: {
    type: new GraphQLList(PostType),
    resolve: async (): Promise<any[]> => {
      return await PostService.getAllPosts();
    },
  },

  // ✅ Get one post by ID
  getOnePost: {
    type: PostType,
    args: { id: { type: GraphQLString } },
    resolve: async (_: unknown, args: { id: string }): Promise<any> => {
      return await PostService.getOnePost(args.id);
    },
  },
};
