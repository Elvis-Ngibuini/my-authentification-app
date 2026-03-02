# **App Name**: Vault Auth

## Core Features:

- User Registration & Profile: Securely collect user details (first name, last name, email, password), enforce a strong password policy with real-time feedback, and handle Terms of Service acceptance before initiating email verification. Uses a PostgreSQL database for user storage.
- Login & Session Management: Allow users to sign in with email and password, including a 'remember me' option. Implements account lockout after failed attempts, issues secure JWT access and refresh tokens, and leverages Redis for token management and rate limiting.
- Email OTP Verification: Verify user email addresses using a time-sensitive, 6-digit numeric One-Time Passcode sent via email. Features an intuitive UI with auto-advancing input fields, keyboard navigation, and a resend option.
- Social Login Integration: Enable users to sign up and sign in using popular OAuth providers: Google, GitHub, and Apple. Seamlessly creates new user accounts or links existing ones based on email addresses.
- Password Recovery Workflow: Implement a secure 'Forgot Password' flow, allowing users to reset their password via a unique, time-limited link sent to their registered email address, invalidating all prior sessions upon reset.
- Secure Logout: Provide a robust logout mechanism that clears authentication tokens from the client, blacklists the refresh token server-side in Redis, and redirects the user to the sign-in screen.
- Robust Security Layer: Implement comprehensive security features including bcrypt for password hashing, rate limiting, JWT rotation, CSRF protection, SQL injection prevention (via PostgreSQL), input sanitization, and strict HTTP security headers.

## Style Guidelines:

- Primary color: Muted Olive Green (#AFC175) for subtle elegance and legibility in a dark theme, contrasting against the background.
- Background color: Dark Olive-Charcoal (#1F211A), providing a deep, luxurious foundation, derived from the primary hue but heavily desaturated.
- Accent color: User-specified Gold (#C9A84C), used for highlights, focused elements, and CTAs, providing a rich, opulent contrast.
- Headline font: 'Playfair' (serif) for an elegant, fashionable, and high-end display.
- Body font: 'Source Code Pro' (monospace) for a secure, technical, and clean aesthetic, fitting for an authentication system.
- All authentication forms will reside within a single, centrally positioned card, utilizing tab navigation between 'Sign In' and 'Create Account'. The design is mobile-first and fully responsive, ensuring optimal display across devices.
- Display branded logos for Google, GitHub, and Apple for social sign-in. Utilize a lock icon in the footer and implement standard security badges as trust signals. All icons will complement the dark luxury aesthetic.
- Incorporate smooth, subtle animated transitions between UI tabs and form screens to enhance the user experience. Buttons will feature loading spinners during asynchronous operations to indicate progress.
- All form components feature real-time inline validation with distinct error/success states and clear feedback for password strength. Interactive elements are designed with accessible labels, ARIA attributes, and proper focus management to support keyboard-only navigation.