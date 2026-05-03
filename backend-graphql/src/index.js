const express = require("express");
const cors = require("cors");
const { graphqlHTTP } = require("graphql-http");
const { buildSchema } = require("graphql");

const app = express();
app.use(cors());
app.use(express.json());

// ─── GraphQL Schema ───────────────────────────────────────────────────────────
const schema = buildSchema(`
  type Query {
    hello: String
    user(id: Int!): User
    users: [User]
    post(id: Int!): Post
    posts: [Post]
  }

  type User {
    id: Int
    name: String
    email: String
    posts: [Post]
  }

  type Post {
    id: Int
    title: String
    content: String
    author: User
    createdAt: String
  }

  type Mutation {
    createUser(name: String!, email: String!): User
    createPost(title: String!, content: String!, authorId: Int!): Post
  }
`);

// ─── Mock Data ─────────────────────────────────────────────────────────────────
let users = [
  { id: 1, name: "Alice Johnson", email: "alice@example.com" },
  { id: 2, name: "Bob Smith", email: "bob@example.com" },
  { id: 3, name: "Charlie Brown", email: "charlie@example.com" },
];

let posts = [
  {
    id: 1,
    title: "GraphQL Basics",
    content: "Learn GraphQL fundamentals",
    authorId: 1,
    createdAt: "2024-01-15T10:30:00Z",
  },
  {
    id: 2,
    title: "REST vs GraphQL",
    content: "Comparing REST and GraphQL APIs",
    authorId: 2,
    createdAt: "2024-01-16T14:20:00Z",
  },
  {
    id: 3,
    title: "Building APIs",
    content: "Best practices for API design",
    authorId: 1,
    createdAt: "2024-01-17T09:45:00Z",
  },
];

// ─── Resolvers ────────────────────────────────────────────────────────────────
const root = {
  hello: () => "Hello from GraphQL!",

  user: ({ id }) => users.find((u) => u.id === id),

  users: () => users,

  post: ({ id }) => posts.find((p) => p.id === id),

  posts: () => posts,

  createUser: ({ name, email }) => {
    const user = { id: users.length + 1, name, email };
    users.push(user);
    return user;
  },

  createPost: ({ title, content, authorId }) => {
    const post = {
      id: posts.length + 1,
      title,
      content,
      authorId,
      createdAt: new Date().toISOString(),
    };
    posts.push(post);
    return post;
  },

  User: {
    posts: (user) => posts.filter((p) => p.authorId === user.id),
  },

  Post: {
    author: (post) => users.find((u) => u.id === post.authorId),
  },
};

// ─── GraphQL endpoint ─────────────────────────────────────────────────────────
app.use(
  "/api/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true, // Enable GraphQL Playground
  }),
);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", service: "GraphQL Server" });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 GraphQL server running on http://localhost:${PORT}`);
  console.log(`📊 GraphQL endpoint: http://localhost:${PORT}/api/graphql`);
  console.log(`🎮 GraphQL Playground: http://localhost:${PORT}/api/graphql`);
});
