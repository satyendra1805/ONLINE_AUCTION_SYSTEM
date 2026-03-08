# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

## Environment variables (.env)

This project supports Create React App environment variables.

- Copy `.env.example` to `.env` and edit values as needed.
- Restart the dev server after changing `.env`.

Common variables:

- `REACT_APP_API_BASE_URL` (example: `http://localhost:8081/api`)
- `REACT_APP_DOCS_URL`
- `REACT_APP_GITHUB_REPO_URL`

Important: do not put secrets in React `.env` files. CRA embeds these values into the built JS bundle, so anyone can view them in the browser.

## Payments + Notifications (WhatsApp/Email)

This frontend includes a payment flow UI at `/payment/:transactionId`.

Important: **WhatsApp + Email sending and payment-link creation must be implemented on the backend** (do not do this from the browser; it exposes credentials and is not reliable).

### Expected backend endpoints

The UI calls these endpoints (relative to the axios base URL in `src/api/axiosConfig.js`):

- `POST /payments/transaction/:transactionId/link`
  - Body: `{ "successUrl": string, "cancelUrl": string }`
  - Response: `{ "url": string }` (hosted payment URL)

- `POST /notifications/transaction/:transactionId/payment-link`
  - Sends WhatsApp + Email to the winning bidder containing the payment URL (and/or the `/payment/:transactionId` UI link).

- `POST /notifications/transaction/:transactionId/payment-confirmation`
  - Sends WhatsApp + Email confirming payment.

### Providers (suggested)

- WhatsApp: Twilio WhatsApp (or Meta WhatsApp Business API)
- Email: SendGrid / SES / Nodemailer SMTP
- Payments: Razorpay / Stripe (hosted checkout)

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
