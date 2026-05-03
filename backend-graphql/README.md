# GraphQL Server

A GraphQL API server with sample data for users and posts.

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Server runs on `http://localhost:5001`

## GraphQL Endpoint

- **POST** `/api/graphql` - GraphQL queries and mutations
- Browser: `http://localhost:5001/api/graphql` (GraphQL Playground enabled)

## Example Queries

### Get all users

```graphql
query {
  users {
    id
    name
    email
  }
}
```

### Get user with posts

```graphql
query {
  user(id: 1) {
    id
    name
    email
    posts {
      title
      content
    }
  }
}
```

### Get all posts with authors

```graphql
query {
  posts {
    id
    title
    content
    author {
      name
      email
    }
  }
}
```

### Create a new user

```graphql
mutation {
  createUser(name: "John Doe", email: "john@example.com") {
    id
    name
    email
  }
}
```

## In ApiLabs

1. Set method to **POST**
2. URL: `http://localhost:5001/api/graphql`
3. Add header: `Content-Type: application/json`
4. Body (raw):

```json
{
  "query": "query { users { id name email } }"
}
```
