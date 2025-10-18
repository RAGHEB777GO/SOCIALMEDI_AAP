// src/schema/schema.ts

import { GraphQLSchema, GraphQLObjectType, GraphQLString, GraphQLList, GraphQLID } from "graphql";

// ===== Services =====
import { userResolvers } from "../modules/users/user.resolvers";
import { UserType } from "../modules/users/user.type";
import postService from "../modules/posts/post.service";
import { PostType } from "../modules/posts/post.type";
import { commentService } from "../modules/comments/comment.service";
import { CommentType } from "../modules/comments/comment.type";

// ===== Root Query =====
const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    // Simple test
    hello: { type: GraphQLString, resolve: () => "Hello World!" },

    // ===== Users =====
    getOneUser: {
      type: UserType,
      args: { id: { type: GraphQLID } },
      resolve: (_parent, args) => userResolvers.Query.getOneUser(_parent, args),
    },
    getAllUsers: {
      type: new GraphQLList(UserType),
      resolve: () => userResolvers.Query.getAllUsers(),
    },

    // ===== Posts =====
    getOnePost: {
      type: PostType,
      args: { id: { type: GraphQLID } },
      resolve: (_parent, args) => postService.getOnePost(args.id),
    },
    getAllPosts: {
      type: new GraphQLList(PostType),
      resolve: () => postService.getAllPosts(),
    },

    // ===== Comments =====
    getOneComment: {
      type: CommentType,
      args: { id: { type: GraphQLID } },
      resolve: (_parent, args) => commentService.getCommentById(args.id),
    },
    getAllComments: {
      type: new GraphQLList(CommentType),
      resolve: () => commentService.getAllComments(),
    },
  },
});

// ===== Export Schema =====
export const schema = new GraphQLSchema({
  query: RootQuery,
});
