// modules/users/user.resolvers.ts

import { GraphQLList, GraphQLID } from 'graphql';
import UserService from './user.service';
import { authenticate } from '../../middleware/Authentication';
import { UserType } from './user.type';

export const userResolvers = {
  Query: {
    hello: () => 'Hello World!',
    
    me: async (_: any, __: any, context: any) => {
      await authenticate(context.req, context.res, () => {});
      return UserService.getMe(context.req)
        .then(res => res.user)
        .catch(() => null);
    },
    
    dashboard: async (_: any, __: any, context: any) => {
      await authenticate(context.req, context.res, () => {});
      const res = await UserService.dashBoard(context.req)
        .catch(() => ({ results: { users: [], posts: [] } }));
      return res.results.users;
    },

    // ✅ Added Queries
    getOneUser: async (_: any, { id }: any) => {
      return await UserService.getUserById(id);
    },

    getAllUsers: async () => {
      return await UserService.getAllUsers();
    },
  },

  Mutation: {
    signUp: (_: any, { input }: any, context: any) => {
      context.req.body = input;
      return UserService.signUp(context.req).then(res => res.user);
    },

    signIn: (_: any, { input }: any, context: any) => {
      context.req.body = input;
      return UserService.signIn(context.req).then(res => ({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      }));
    },

    logout: async (_: any, __: any, context: any) => {
      await authenticate(context.req, context.res, () => {});
      return UserService.logout(context.req).then(() => ({ message: 'Logged out successfully' }));
    },

    freezeAccount: async (_: any, { userId }: any, context: any) => {
      context.req.params.userId = userId;
      await authenticate(context.req, context.res, () => {});
      return UserService.freezeAccount(context.req);
    },

    updateRole: async (_: any, { userId, role }: any, context: any) => {
      context.req.params.userId = userId;
      context.req.body.role = role;
      await authenticate(context.req, context.res, () => {});
      return UserService.updateRole(context.req).then(res => res.user);
    },
  },
};
