# Job Tracker Frontend

React + Vite frontend for the Job Tracker application.

## Development

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` and calls the Django API at
`http://127.0.0.1:8000/api` by default.

To use a different API URL, create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

## Scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - create a production build
- `npm run lint` - run ESLint
- `npm run preview` - preview the production build

See the root `README.md` for full project setup and API documentation.
