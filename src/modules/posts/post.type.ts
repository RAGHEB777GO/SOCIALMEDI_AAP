// modules/posts/post.type.ts

import { GraphQLObjectType, GraphQLID, GraphQLString, GraphQLNonNull } from 'graphql';

export const PostType = new GraphQLObjectType({
  name: 'Post',
  description: 'Represents a post in the application',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID), description: 'Post ID' },
    title: { type: new GraphQLNonNull(GraphQLString), description: 'Post title' },
    content: { type: GraphQLString, description: 'Post content' },
    authorId: { type: GraphQLID, description: 'Author ID' },
  }),
});
