# Login

After somebody has signed in, your server has to know them again with every request. So they get a ticket. This lesson is about two kinds of tickets, about how long they work, and about the hardest part: taking one back.

## What goes wrong

On Tuesday evening, Anna notices that somebody reads her messages. She presses “Sign out everywhere”, and the site says: done. On Thursday, the stranger is still in.

The site has not lied on purpose. Its tickets are signed texts that work for 30 days. The server checks the signature and the date, and it remembers nothing else. So there is nothing that it could delete.

## The idea: who remembers?

[picture]

| | A session | A signed token, such as a JWT |
| --- | --- | --- |
| On the ticket stands | A long random number | A name, a date and a signature |
| The server | Looks up the number for each request | Only checks the signature and the date |
| Taking it back | Delete the entry, and it ends at once | Not possible before its date, unless you keep a list |
| It is good for | One site and its server | Many services that do not share a store |

“Tokens are modern, sessions are old” is no argument. For most sites, a session is simpler and safer.

## How it works: where the ticket lies

Whoever has the ticket is Anna. So it must not lie where every script can read it.

```http
Set-Cookie: __Host-session=…; HttpOnly; Secure; SameSite=Lax; Path=/
```

With `HttpOnly`, no script can read it. A name that begins with `__Host-` tells the browser to accept it only with `Secure`, for the whole path, and for no other subdomain. And each login gets a new number, so that an old one is worth nothing.

A JWT can lie in such a cookie, too. “Which ticket?” and “where does it lie?” are two different questions.

## How it works: a short ticket, and one that renews it

If a signed token works for five minutes, a thief is out after five minutes. But nobody wants to type a password twelve times in an hour. So there are two:

- The **access token** works for a few minutes and travels with every request.
- The **refresh token** works for weeks. It only travels to one address, where it gets a new access token. The server keeps a list of these, so it can take them back.

Each refresh token should work only once. With every use, the server gives out a new one. If an old one appears again, somebody has a copy, and the server ends all of them.

There is one trap for your page. After five minutes, six requests fail at the same moment. Then only one of them may renew the token, and the others have to wait for it. You build that in [[token-refresh]].

## How it works: sign in with Google

1. Your site sends them to Google, together with a random value that it remembers.
2. They sign in there. You never see the password.
3. Google sends them back to you with a code. The random value has to be the same.
4. Your server exchanges the code for their name and address. The code alone is worth nothing, because a second secret is needed, too. That is **PKCE**.
5. From here on, it is your own login: your server gives them your own ticket.

## How it works: who may do what?

Signing in only answers who somebody is. What they may do is another question, and only the server can answer it, for each request. A button that you hide in the browser protects nothing. It is only polite.

## Choose

| You have | Take | It costs |
| --- | --- | --- |
| One site with its own server | A session in an `HttpOnly` cookie | One look into a store for each request |
| Many services, or apps for phones | Short access tokens, and a refresh token that works once | Much to build, so take a library that many use |
| Tokens of another provider, for a page in the browser | A small server that keeps the tokens, and a session for the browser | One more server |
| People who forget passwords | Sign in with a provider, or passkeys | You depend on somebody, or you explain something new |

## Words to know

- **Authentication:** who are you? **Authorisation:** what may you do?
- **JWT:** a signed text. Everybody can read it, and nobody can change it without breaking the signature.
- **OAuth and OpenID Connect:** the rules for “Sign in with …”.
- **PKCE:** a secret for one login, so that a stolen code is worth nothing.
- **Rotation:** each refresh token works once.

## Say it in one minute

“For one site with its own server I take a session: a random number in an HttpOnly cookie, and the server looks it up. Then signing out works at once, everywhere. If many services have to know somebody without a common store, I take signed tokens, but they live only for some minutes. A refresh token renews them, works once, and can be taken back. No ticket lies in localStorage. For Google and GitHub I use the code flow with PKCE, and then start my own session. And whatever the browser shows, the server decides what somebody may do.”
