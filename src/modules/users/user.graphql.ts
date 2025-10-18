import { gql } from "apollo-server-express";

export const userTypeDefs = gql`
  type User {
    _id: ID!
    fName: String
    lName: String
    email: String
    age: Int
    address: String
    phone: String
    gender: String
    role: String
    profileImage: String
  }

  type AuthPayload {
    accessToken: String!
    refreshToken: String!
  }

  type Message {
    message: String!
  }

  input SignUpInput {
    name: String!
    email: String!
    password: String!
    cPassword: String!
    age: Int
    address: String
    phone: String
    gender: String
  }

  input SignInInput {
    email: String!
    password: String!
  }

  type Query {
    hello: String!
    me: User
    dashboard: [User]
  }

  type Mutation {
    signUp(input: SignUpInput!): User
    signIn(input: SignInInput!): AuthPayload
    logout: Message
    freezeAccount(userId: ID): Message
    updateRole(userId: ID!, role: String!): User
  }
`;
