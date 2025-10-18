// modules/users/user.type.ts

import { GraphQLObjectType, GraphQLID, GraphQLString, GraphQLNonNull } from 'graphql';

export const UserType = new GraphQLObjectType({
  name: 'User',
  description: 'Represents a user in the application',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID), description: 'User ID' },
    username: { type: new GraphQLNonNull(GraphQLString), description: 'Username' },
    email: { type: new GraphQLNonNull(GraphQLString), description: 'User email' },
  }),
});
