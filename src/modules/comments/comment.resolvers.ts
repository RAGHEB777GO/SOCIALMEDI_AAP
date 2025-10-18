import { commentService } from "./comment.service";
import { CommentType } from "./comment.type";
import { GraphQLList, GraphQLString } from "graphql";

export const commentResolvers = {
  Query: {
    getOneComment: {
      type: CommentType,
      args: { id: { type: GraphQLString } },
      resolve: async (_: any, args: any) => {
        return await commentService.getCommentById(args.id);
      },
    },
    getAllComments: {
      type: new GraphQLList(CommentType),
      resolve: async () => {
        return await commentService.getAllComments();
      },
    },
  },
};
