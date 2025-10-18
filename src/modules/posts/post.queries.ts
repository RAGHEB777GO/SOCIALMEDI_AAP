// src/modules/posts/post.queries.ts
import { GraphQLObjectType } from 'graphql';
import { postResolvers } from './post.resolvers';

export const postQueries = new GraphQLObjectType({
  name: 'PostQuery',
  fields: {
    getAllPosts: postResolvers.getAllPosts,
    getOnePost: postResolvers.getOnePost,
  },
});
