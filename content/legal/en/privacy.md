# Community Cares Privacy Policy

**Version:** 2026-12-31

This Policy explains which personal data Community Cares processes, why, with whom it is shared and how you can use your rights. It follows the Brazilian General Data Protection Law (LGPD — Law No. 13,709/2018). If this translation and the Portuguese version differ, the Portuguese version prevails.

## 1. Who we are

Community Cares is a non-profit project that shows, on a map, places that help people, such as community kitchens and shelters. It is free to use.

- **Controller:** MATHEUS GOMES DE SOUZA CONSULTORIA EM TECNOLOGIA DA INFORMACAO LTDA, CNPJ 58.568.503/0001-48.
- **Privacy contact:** matheuscoworking@outlook.com.
- **Data protection officer (DPO):** the controller is a small-scale processing agent and therefore does not appoint a DPO (ANPD Resolution CD/ANPD No. 2/2022, art. 11). The privacy contact above serves data subjects in place of a DPO.

This Policy applies to the Community Cares app (Android and iOS), the Community Cares website and the admin panel.

## 2. Data we process

### 2.1 Sign-in

You sign in to the app with a GitHub account, and to the website with a GitHub or Google account. The sign-in provider sends us:

- your account identifier;
- your name, your photo and your primary e-mail;
- for the app sign-in, the creation date of your GitHub account.

Our database stores **only the account identifier**. Your name, photo and e-mail go only inside the signed session token, which stays on your device or browser. From the GitHub account creation date, the server calculates the date from which you can join the ranking (account creation + 30 days) and stores only that date.

In the app, the profile screen shows your public GitHub profile (name, username, photo, bio and location). The app reads these data directly from GitHub, on your device. Our server does not store them.

### 2.2 Age confirmation

The service is only for people aged 18 or older. At the app sign-in and at the website sign-in, you confirm your age. For the app, we store the date of the last confirmation and the version of the text you confirmed. For the website, the server checks the confirmation before it completes the sign-in and does not store it.

### 2.3 Achievements and app use

To award achievements and points, the app sends 3 types of event to the server: opening the app, using the map filters and opening the details of a place. From these events, we store:

- the achievements you unlocked, with the date;
- the days on which you used the app;
- the daily count of filter use;
- the identifiers of the places whose details you opened, with the date;
- the number of places you suggested that an admin approved.

Achievements tied to kitchens, shelters and other aid places are **private**: they do not appear in the ranking and do not count points. The list of places you opened is also private.

### 2.4 Ranking (optional)

The monthly ranking is optional and starts turned off. If you turn the ranking on:

- you choose a nickname;
- your nickname, points and position become visible to people signed in to the app;
- we record each time you turn the ranking on or off, with the date, time and version of the consent text.

The ranking shows the top 10 and your position. It does not show your list of achievements. People who are not signed in to the app cannot see the ranking.

### 2.5 Device location

With your permission, the app uses your device location to show where you are on the map. Except for a route request, the location stays on the device, and our server does not receive your position.

When you ask for a route to a place, the app sends our server your position at that moment, the chosen place, the mode (on foot, car or public transport) and the language. The server sends your position and the place coordinates to Google (Routes API), which calculates the route. The server returns the route to the app and does not store your position or the route, not even in the technical logs.

The app map is provided by Google Maps on Android and by Apple Maps on iOS. On the website, the place suggestion page uses Google Maps so that you can mark the place. These providers receive technical data from the device or browser, such as the IP address, to draw the map, under their policies. Google processes the position sent for a route under its terms.

### 2.6 Place suggestions

On the website, you can suggest a place: name, type, address, contact, coordinates and a photo. If you signed in to the website with GitHub, the suggestion stays linked to your account until an admin reviews it. With Google, the suggestion is not linked to your account. An approved place becomes public on the map, without the name of the person who suggested it. Do not include other people's personal data, such as a private phone number, without their permission.

### 2.7 Session

- **App:** the session tokens stay in the device's secure storage.
- **Website:** the session uses an essential cookie (`refresh`, HttpOnly), valid for 30 days.
- **Server:** we store only the hash of the refresh token, never the token, with its expiry date.
- **Signing out in the app:** the app deletes the session from the device and asks the server to delete its session. If this request does not reach the server, for example with no internet, the server session expires in 30 days at most.
- **Signing out on the website:** the website asks the server to delete the session and the cookie. If this request does not reach the server, for example with no internet, the website stores a mark with no personal data in the browser and stays signed out. The website sends the request again when the internet returns and on each new visit. Until the request reaches the server, the browser keeps the cookie, and the session expires in 30 days at most.

### 2.8 Technical logs

The server logs each request: IP address, date and time, method, route, response code and technical headers, such as the browser. The logs remove tokens, passwords and cookies, and do not keep the question text, the answer text or the position sent for a route. We use these logs for security, abuse prevention and error fixing.

### 2.9 Website statistics

The website uses Vercel Web Analytics, to count visits in aggregate, and Vercel Speed Insights, to measure page load times. Neither uses cookies or identifies you: they store data such as the page, the referring site, the approximate country or city, the operating system, the browser, the device type and the performance measurements.

### 2.10 Admins

For the people who administer the service, we store name, username, e-mail and password (as a hash, never in plain text). The e-mail is used for password reset.

### 2.11 AI assistant

The app has a questions and answers page with an AI assistant. The common-question chips answer on the device from the approved FAQ text; they use no model and no model quota. Only typed questions go to a model.

When you type a question, the app sends the text to the server. The server sends the text to third-party AI model providers: Groq and, as fallback, the OpenRouter free models. The model receives the project facts and the approved places. We do not send your position.

The Groq terms do not permit Groq to use the text for training or fine-tuning. By default, Groq does not retain customer data for inference requests. Groq can log inputs for up to 30 days for reliability or abuse checks.

The providers of the OpenRouter free models can keep the text and use it. Do not type personal data in a question.

Community Cares does not store the question text or the answer text. The server keeps a daily count of questions per user only for the current UTC day. It deletes older counts when the server starts or at the next question. It deletes your count when you delete your account.

## 3. Purposes and legal bases

| Purpose | Data | Legal basis (LGPD) |
|---|---|---|
| Create and keep your account, show the map, the profile and the achievements | Sign-in, session, achievements and use | Performance of a contract (art. 7, V) |
| Limit the service to people aged 18 or older | Age confirmation | Performance of a contract (art. 7, V) |
| Show you in the public ranking | Nickname, points and position | Consent (art. 7, I) |
| Prove your consent for the ranking | On and off records, with the text version | Regular exercise of rights (art. 7, VI) |
| Publish suggested places | Place suggestions | Performance of a contract (art. 7, V) |
| Answer the questions you type with the AI assistant | Typed question text (sent to the provider, not stored by Community Cares) and daily question count | Performance of a contract (art. 7, V) |
| Draw the route to a place, when you ask for it | Device position at the time of the request and the chosen place (sent to Google, not stored by Community Cares), and the hourly count of requests | Performance of a contract (art. 7, V) |
| Security, abuse limits and error fixing | Technical logs | Legitimate interest (art. 7, IX) |
| Understand website use and performance in aggregate | Website statistics | Legitimate interest (art. 7, IX) |
| Operate the admin panel | Admin data | Performance of a contract (art. 7, V) |

You can withdraw your ranking consent at any time, in the app profile. The withdrawal does not affect the processing done before it.

## 4. Sharing

We do not sell personal data and we do not show ads. We share data only with the providers the service needs to work:

| Provider | Use |
|---|---|
| Render | Server hosting (United States) |
| Aiven | PostgreSQL database |
| Amazon Web Services (Amazon S3) | Photos of suggested places |
| Vercel | Website and admin panel hosting, and website visit and performance statistics |
| E-mail provider (SMTP) | Password reset e-mail for admins |
| GitHub and Google | Sign-in. These providers process your data under their own policies. |
| Google (Google Maps) and Apple (Apple Maps) | App map, and the map of the website suggestion page (Google Maps) |
| Google (Routes API) | Route calculation in the app: receives the device position and the place coordinates when you ask for a route |
| Groq | AI model provider for the assistant (first provider): receives the typed question text to generate the answers |
| OpenRouter and the providers of its free models | AI model providers for the assistant (fallback): receive the typed question text to generate the answers. The providers of the free models can keep the text and use it. |

We may also share data when the law requires it or by order of a competent authority.

## 5. International transfer

Some providers store or process data outside Brazil, such as in the United States. When the transfer is necessary to perform the contract with you, it is based on LGPD art. 33, IX. The technical logs and the website statistics, which use legitimate interest, follow the data protection terms that these providers offer to their customers. We choose providers with security measures recognized by the market.

## 6. How long we keep data

| Data | Period |
|---|---|
| Account, achievements, use, nickname and consent records | Until the account is deleted |
| Session | Until the server receives the sign-out request or until it expires, in 30 days at most |
| Daily question count | The server keeps it only for the current UTC day. It deletes older counts when the server starts or at the next question, and deletes your count when you delete your account. |
| Question text and answer text | Community Cares does not store it. The AI provider processes the text under its terms. |
| Position and route | Community Cares does not store them. Google processes the position under its terms. |
| Route request count | The server keeps the count only in memory, to limit use, and deletes it 2 hours after the last request at most. |
| Place suggestion | Until the review. An approved place stays public, with no link to your account. |
| Technical logs | For the hosting provider's retention period, 6 months at most |
| Website statistics | Aggregated and not identified, under Vercel Web Analytics and Vercel Speed Insights |

When you delete your account in the app, the server immediately deletes the account, achievements, use data, nickname, consent records, the daily question count and all sessions, including website sessions. Place suggestions lose their link to your account. The database provider's backups can keep data for a short period, until they rotate.

## 7. Your rights

The LGPD gives you the right to (art. 18):

- confirm whether we process your data and access it;
- correct incomplete, inaccurate or outdated data;
- request anonymization, blocking or deletion of unnecessary data or data processed in breach of the law;
- request data portability;
- request deletion of data processed with your consent;
- know with whom we share your data;
- know that you can refuse consent and what happens if you refuse;
- withdraw consent.

The LGPD also gives you the right to request review of decisions made only by automated processing (art. 20).

You can do some actions directly in the app:

- **Delete the account:** Profile → Delete account.
- **Leave the ranking:** turn the ranking off in the profile.

For other requests, write to matheuscoworking@outlook.com. We answer within 15 days. We may ask you to confirm your identity first. You can also file a complaint with the Brazilian Data Protection Authority (ANPD).

## 8. Security

We use encrypted connections (HTTPS), store tokens and passwords only as hashes, remove tokens and passwords from technical logs and limit data access to people the controller authorizes. No system is fully secure. If a security incident with relevant risk occurs, we notify the affected data subjects and the ANPD, as the LGPD requires.

## 9. Minors

Community Cares is only for people aged 18 or older. If we learn that an account belongs to a person under 18, we delete the account.

## 10. Cookies

The website uses only the essential session cookie (`refresh`). The admin panel uses its own essential session cookie (`__Host-admin_token`), valid for 15 minutes. We do not use advertising or tracking cookies. The Google Maps of the suggestion page may use its own browser features, under Google's policy. The app does not use cookies.

## 11. Changes to this Policy

We may update this Policy. The version at the top shows the date of the last change. If a change is relevant, we announce it in the app or on the website before it takes effect. If the ranking consent text changes, we ask for your consent again.

## 12. Contact

Privacy and personal data: matheuscoworking@outlook.com.
