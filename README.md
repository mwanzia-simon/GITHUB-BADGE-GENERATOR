# GitHub Badge Generator

![GitHub Badge Generator](./docs/images/banner.png)

![License: ISC](https://img.shields.io/badge/license-ISC-blue.svg)
![Node.js](https://img.shields.io/badge/node.js-Express-green.svg)
![MongoDB](https://img.shields.io/badge/database-MongoDB-brightgreen.svg)
![Deployment: Vercel](https://img.shields.io/badge/deployed%20on-Vercel-black.svg)

A customizable GitHub profile badge generator built with **Node.js, Express, MongoDB, Mongoose, and Upstash Redis**. It generates dynamic SVG badges that track profile views and can be embedded directly in a GitHub README.

Live API: [https://github-badge-generator-psi.vercel.app](https://github-badge-generator-psi.vercel.app)

<p>
  <img
    src="https://github-badge-generator-psi.vercel.app/api/badge/octocat?color=blue&style=gradient"
    alt="GitHub Badge Generator profile views"
  />
</p>

## Table of Contents

- [Features](#features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Usage](#api-usage)
- [Customization](#customization)
- [Embedding in GitHub](#embedding-in-github)
- [API Protection](#api-protection)
- [Response and Status Codes](#response-and-status-codes)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Troubleshooting](#troubleshooting)
- [Profile View Packages](#profile-view-packages)
- [Limitations](#limitations)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

## Features

- Dynamic SVG badge generation
- Automatic profile view tracking
- MongoDB persistence for profile view counts
- Customizable label text
- Six supported counter colors
- Flat and gradient badge styles
- XML escaping for badge labels and values
- Atomic view increments using MongoDB's `$inc` operator
- IP-based API rate limiting using Upstash Redis
- SVG responses suitable for GitHub README embedding
- Static API documentation page at the project root

## How It Works

```text
Client request
  -> Express server
  -> IP-based Upstash rate limiter
  -> GitHub username verification
  -> Username route
  -> MongoDB find/update
  -> SVG badge generator
  -> SVG or JSON response
```

1. The client requests `/api/badge/:username`.
2. Upstash limits requests by client IP address.
3. The server verifies the username with the GitHub API.
4. MongoDB finds the username record or creates one.
5. Mongoose atomically increments the `views` field.
6. The badge service generates an SVG response.
7. The response is returned with cache prevention headers.

Successful and unsuccessful GitHub username lookups are cached in memory for five minutes to reduce API requests.

## Tech Stack

- Node.js
- Express.js 5
- MongoDB
- Mongoose
- Upstash Redis and `@upstash/ratelimit`
- SVG
- Native HTML, CSS, and JavaScript documentation UI

## Project Structure

```text
github-badge-generator/
├── public/
│   ├── index.html
│   └── assets/
│       ├── background.jpg
│       └── favicon.png
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── upstash.js
│   ├── controllers/
│   │   ├── badgeController.js
│   │   └── profileViewController.js
│   ├── middleware/
│   │   └── rateLimiter.js
│   ├── models/
│   │   └── profileViews.js
│   ├── routes/
│   │   ├── badgeRouter.js
│   │   └── statsRouter.js
│   ├── services/
│   │   └── badgeService.js
│   └── server.js
├── docs/
│   └── images/
├── .gitignore
├── .env.example
├── LICENSE
├── package.json
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/mwanzia-simon/GITHUB-BADGE-GENERATOR.git
cd GITHUB-BADGE-GENERATOR
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root. See [Environment Variables](#environment-variables) for the required values.

### 4. Start the development server

```bash
npm run dev
```

For a production-style start:

```bash
npm start
```

The API and documentation page will be available at:

```text
http://localhost:5500
```

The port can be changed with the `PORT` environment variable.

## Environment Variables

Create a `.env` file with:

```env
PORT=5500
MONGODB_URI=your_mongodb_connection_string
UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
```

| Variable | Required | Description |
|---|---:|---|
| `PORT` | No | Local HTTP port. Defaults to `5500`. |
| `MONGODB_URI` | Yes | MongoDB Atlas or self-hosted MongoDB connection string. |
| `UPSTASH_REDIS_REST_URL` | Yes | REST URL supplied by Upstash Redis. |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | REST token supplied by Upstash Redis. |

Do not commit `.env` files or credentials. Both `.env` and local environment variants are already excluded by `.gitignore`.

## API Usage

### Generate a badge

**Endpoint**

```http
GET /api/badge/:username
```

**Local example**

```text
http://localhost:5500/api/badge/mwanzia-simon
```

**Production example**

```text
https://github-badge-generator-psi.vercel.app/api/badge/mwanzia-simon
```

Every successful request:

1. Verifies that the username exists on GitHub.
2. Finds or creates the username record.
3. Atomically increments the view counter.
4. Generates an SVG badge.
5. Returns the SVG with `Content-Type: image/svg+xml`.

The badge response uses cache prevention headers so clients can receive an updated count.

Invalid username formats return `400`; usernames not found on GitHub return `404`. If GitHub cannot be reached or is rate-limited, the API returns `503` without incrementing the count.

### Retrieve profile statistics

**Endpoint**

```http
GET /api/stats/:username
```

**Example**

```text
http://localhost:5500/api/stats/mwanzia-simon
```

**Response**

```json
{
  "success": true,
  "views": 42
}
```

This endpoint verifies the GitHub username and retrieves the saved view count without incrementing it. A valid GitHub account with no badge views yet returns a count of `0`.

## Customization

### Query parameters

| Parameter | Description | Values | Default |
|---|---|---|---|
| `label` | Text displayed on the left side | Any text | `PROFILE VIEWS` |
| `color` | Counter background color | `blue`, `green`, `red`, `orange`, `purple`, `gray` | `blue` |
| `style` | Badge appearance | `flat`, `gradient` | `gradient` |

Unknown colors fall back to blue. Unknown styles fall back to gradient. Labels and values are XML-escaped before the SVG is generated.

### Available colors

| Color | Example |
|---|---|
| Blue | `?color=blue` |
| Green | `?color=green` |
| Red | `?color=red` |
| Orange | `?color=orange` |
| Purple | `?color=purple` |
| Gray | `?color=gray` |

![Blue badge](./docs/images/blue-badge.png)
![Green badge](./docs/images/green-badge.png)
![Red badge](./docs/images/red-badge.png)
![Orange badge](./docs/images/orange-badge.png)
![Purple badge](./docs/images/purple-badge.png)
![Gray badge](./docs/images/gray-badge.png)

### Badge styles

| Style | Description |
|---|---|
| `gradient` | Uses the generated badge color as the counter background |
| `flat` | Uses the selected solid badge color |

```text
/api/badge/mwanzia-simon?color=blue&style=gradient
/api/badge/mwanzia-simon?color=green&style=flat
```

### Custom labels

```text
/api/badge/mwanzia-simon?label=VISITORS&color=green
/api/badge/mwanzia-simon?label=PROFILE%20VIEWS&color=purple
```

## Embedding in GitHub

Replace `YOUR_GITHUB_USERNAME` with the username or key used for the badge.

### Markdown

```markdown
![Profile Views](https://github-badge-generator-psi.vercel.app/api/badge/YOUR_GITHUB_USERNAME?color=blue&style=gradient&label=PROFILE%20VIEWS)
```

### HTML

```html
<img
  src="https://github-badge-generator-psi.vercel.app/api/badge/YOUR_GITHUB_USERNAME?color=blue&style=gradient"
  alt="Profile Views"
/>
```

GitHub and external image caches can delay updates. The API sends no-cache headers, but intermediate caching behavior is outside the application's control.

## API Protection

All requests to `/api/badge` and `/api/stats` pass through the global IP-based rate limiter.

The current configuration allows:

```text
10 requests every 20 seconds per IP address
```

The server uses a sliding-window Upstash Redis rate limit. Static assets are handled by `express.static` before the rate-limit middleware, so they do not consume API request capacity.

When the limit is exceeded, the API returns HTTP `429`:

```json
{
  "success": false,
  "message": "Too many request. Please try again later."
}
```

## Response and Status Codes

| Status | Response | Meaning |
|---:|---|---|
| `200` | SVG | Badge generated successfully |
| `200` | JSON | Profile statistics retrieved successfully |
| `429` | JSON | Client exceeded the 10-request/20-second limit |
| `500` | JSON | Database or server error |

Example server error:

```json
{
  "success": false,
  "message": "Error occured: <error details>"
}
```

## Deployment

### Vercel

1. Import the GitHub repository into Vercel.
2. Use `npm start` as the production start command when prompted.
3. Add all required environment variables in the Vercel project settings:
   - `MONGODB_URI`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
4. Redeploy after adding or changing environment variables.

### MongoDB Atlas

1. Create a database and database user.
2. Copy the connection string.
3. Replace the connection-string password.
4. Allow access from the hosting provider or use an appropriate network allowlist.

### Upstash Redis

1. Create an Upstash Redis database.
2. Copy the REST URL and REST token.
3. Add both values to the local or hosting environment.

The server listens on `0.0.0.0`, but deployment platforms may also set or override the application port.

## Screenshots

### API Preview

![API Badge Preview](./docs/images/api-preview.png)

### Badge Examples

Additional badge previews are shown in the [Available colors](#available-colors) table.

## Troubleshooting

### MongoDB connection fails

- Confirm that `MONGODB_URI` is defined exactly as shown above.
- Verify that the database username and password are valid.
- Confirm that MongoDB Atlas network access allows the server.
- Check for special characters that require URL encoding in the connection string.

### Upstash errors or missing configuration

- Confirm both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set.
- Restart the server after changing `.env`.
- Redeploy after adding environment variables to a hosting provider.

### The badge count is not updating

- A badge request increments the username counter.
- A browser, proxy, CDN, or GitHub README cache may display an older image.
- Clear the cache or add the cache-busting parameter `&v=1`, `&v=2`, and so on.

### The API returns `429`

- Wait at least 20 seconds and retry.
- Reduce automated request frequency.
- Requests are grouped by IP address, so multiple badge refreshes can share the same limit.

### The API returns `500`

- Confirm MongoDB is running and reachable.
- Check server logs for database connection or Upstash errors.
- Confirm that all environment variables exist in the deployment environment.

## Profile View Packages

The public UI references profile view promotion packages and a separate pricing image.

The repository does not currently contain payment processing, package fulfillment, or an implementation that adds purchased counts to a profile. The pricing display should therefore be treated as a future or externally managed commercial feature, not as a built-in badge capability.

![Profile view pricing](./docs/images/pricing.png)

## Limitations

- Each badge request increments the view count, which is not a verified GitHub view count.
- Browser reloads, bots, caches, and automated previews can affect the recorded count.
- GitHub username verification depends on GitHub API availability and rate limits.
- There is no authentication or authorization.
- There is no admin dashboard.
- The public stats endpoint reads data but does not increment it.

## Future Improvements

- Independent customization of label and counter backgrounds
- Additional badge themes and styles
- More advanced SVG designs
- Stats endpoint behavior and increment semantics
- Authentication for profile management
- Historical view analytics
- Docker support
- Pagination or administration for saved profiles
- Payment and fulfillment integration for profile view packages

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a descriptive feature branch.
3. Install dependencies with `npm install`.
4. Make focused changes and add tests for new behavior where applicable.
5. Run the application and verify affected endpoints.
6. Submit a pull request with a clear summary and testing steps.

Please open an issue before substantial changes or new API behavior.

## License

This project is licensed under the **ISC License**. See [LICENSE](./LICENSE) for details.

